/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved. */
/* Finger tests of the phone app. They open the app's pages in a phone-size Chrome, touch the
   screen the way a finger does (tap, hold, drag, pinch, twist) and check what ends up in the plan.
     node test/ui/fingers.cjs            (needs: npm install playwright, npx playwright install chromium)
   The pages are served by tools/serve.mjs, started here on a free port. */
const { chromium, devices } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const PORT = 8790 + Math.floor(Math.random() * 100);
// some flows only: node test/ui/fingers.cjs kit panels
const ONLY = process.argv.slice(2);
// FINGERS_PART=2/6: the second of six parts of about equal length, for build machines side by side (6.21.0: all of it takes 40 minutes on
// a computer without a graphics chip, and a release waits for it). Seconds of each flow, measured on 26 Dec 2026; a flow not named here counts as 60
const LONG = { blocks: 37, phone: 322, panels: 21, kit: 53, more: 169, camera: 57, build63: 22, build631: 31, build632: 72, build65: 43, build66: 124, build662: 11, build67: 29, build68: 39, build69: 36, build610: 23, build611: 37, build613: 41, build614: 12, build6141: 51, build6142: 74, build6143: 19, build615: 100, build6151: 39, build6160: 121, build6170: 56, build6171: 62, build6172: 23, build6173: 122, build6174: 100, build6175: 22, build6180: 44, build6181: 37, build6182: 24, build6190: 129, build6191: 61, build6200: 103, build6210: 38, rest: 26, picture: 10, late: 7, arka: 49 };
function partOf(names) {
  const m = /^(\d+)\/(\d+)$/.exec(process.env.FINGERS_PART || '');
  if (!m) return null;
  const sums = new Array(Number(m[2])).fill(0), mine = [], long = (x) => LONG[x] || 60;
  for (const x of names.slice().sort((a, b) => long(b) - long(a) || (a < b ? -1 : 1))) { const i = sums.indexOf(Math.min(...sums)); sums[i] += long(x); if (i + 1 === Number(m[1])) mine.push(x); }
  return new Set(mine);
}
const BASE = 'http://localhost:' + PORT + '/index.html';
const out = [];
let failed = 0;
const ok = (name, cond, extra) => { if (!cond) failed++; out.push((cond ? 'PASS ' : 'FAIL ') + name + (cond || extra === undefined ? '' : '  ' + JSON.stringify(extra))); };

/* 6.18.2 (builds 154 and 155, not released): the pictures of the kinds are made once, before the flows, and every
   session starts with them in its store, as a phone does from its second start. Made anew in each session, they were
   drawn in the background of every flow (39 pictures, up to a second each on the build machine) and met its timed
   checks: a tap that read as a hold, a sheet not yet open, a camera not yet back. The flow that checks the making of
   the pictures (build6171) starts without them. */
let THUMBS = null;
/* 6.21.0: the view for a computer without a graphics chip. There one change of a plan costs 0.45 s of drawing with all of the new light (0.13 s with the look before
   it), and the count of the sky's light goes on for seconds while a flow taps: on the build machine sheets opened after the time a check gives them, in half of
   the flows. The flows check the screens. So they go without the light of the sky, as a phone may (look/bake.js), draw one frame a picture and a sun's picture of
   1,024 points, and a door is open or shut at once (its motion draws for a second without a pause, whenever the stair room is picked or left). All of the light and
   the motion: the flows of FULL here, tools/opens.sh and the emulator's pictures */
/* the page's own drawing watched over ten frames: seen: how many were shown while it was empty (emptied by a new size and not drawn again); go: what is done, by a finger, or
   within a frame (inside) */
const bare = (go, num, inside) => new Promise((ok) => {
  const R = RP.scene.three.renderer, set = R.setSize, ren = R.render, was = num ? num() : 0; let empty = false, seen = 0, sets = 0, n = 0;
  R.setSize = function (...a) { empty = true; sets++; return set.apply(this, a); }; R.render = function (...a) { const r = ren.apply(this, a); if (!R.getRenderTarget()) empty = false; return r; };
  const ch = new MessageChannel(), next = () => requestAnimationFrame(() => ch.port2.postMessage(0));
  ch.port1.onmessage = () => { if (empty) seen++; if (++n < 10) next(); else { R.setSize = set; R.render = ren; ok({ seen, sets, was, is: num ? num() : 0 }); } };
  if (inside) requestAnimationFrame(() => { go(); ch.port2.postMessage(0); }); else setTimeout(() => { go(); next(); }, 0);
});
const FULL = new Set(['build6210', 'build615']);
const MOVES = new Set(['build6181', 'build6191', 'build6200', 'camera', 'phone', 'late']);
const quick = (ctx) => ctx.addInitScript(() => { for (const [k, v] of [['SURYAX_GATHER', 1], ['SURYAX_BAKE', 0], ['SURYAX_SUN', 1024], ['SURYAX_DOORS', 0]]) if (window[k] == null) window[k] = v; });
const UNSEEDED = new Set(['build6171']);
// the place of a handle. The view makes its handles anew with every picture it draws (6.21.0: a few more after a change, while the light is counted), so the
// place is read in one go inside the page: asked in two steps, the handle was gone in between, and the tap with it
const boxOf = (p, css) => p.waitForFunction((c) => { const n = document.querySelector(c), r = n && n.getBoundingClientRect(); return r && r.width ? { x: r.x, y: r.y, width: r.width, height: r.height } : null; }, css, { timeout: 8000 }).then((q) => q.jsonValue()).catch(() => null);
async function warmThumbs(browser) {
  const ctx = await browser.newContext({ ...devices['Pixel 7'], deviceScaleFactor: 1 }); await quick(ctx);
  try {
    const p = await ctx.newPage();
    await p.goto(BASE + '?demo=1');
    await p.waitForFunction(() => window.RP && RP.app && RP.thumbs && RP.app.state.screen === 'edit' && RP.app.state.res && RP.scene && RP.scene.ok, null, { timeout: 60000 });
    await p.evaluate(() => RP.thumbs.warm());
    await p.waitForFunction(() => RP.thumbs.pending() === 0 && RP.thumbs.kinds().every((k) => k === 'table' || k === 'theirs' || RP.thumbs.has(k)), null, { timeout: 300000 });
    await p.waitForTimeout(1800);   // kept 1.5 s after the last one
    const v = await p.evaluate(() => localStorage.getItem('suryax.thumbs'));
    if (v && v.length > 20000) THUMBS = v;
  } catch (e) { THUMBS = null; }
  await ctx.close();
}
async function session(browser, fn, name) {
  const ctx = await browser.newContext({ ...devices['Pixel 7'], deviceScaleFactor: 1, permissions: ['camera'] });
  if (THUMBS && !UNSEEDED.has(name)) await ctx.addInitScript((v) => { try { if (!localStorage.getItem('suryax.thumbs')) localStorage.setItem('suryax.thumbs', v); } catch (e) { /* closed */ } }, THUMBS);
  // 6.15.0: a picture of the document drawn as one frame (on this software drawing, twenty gathered frames take seconds
  // a picture); build615 checks the gathered light itself
  if (FULL.has(name)) await ctx.addInitScript(() => { if (window.SURYAX_GATHER == null) window.SURYAX_GATHER = 1; }); else await quick(ctx);
  const p = await ctx.newPage();
  p.setDefaultTimeout(20000);
  const errs = [];
  p.on('console', (m) => { const t = m.text(); if (/ROOFAPP (error|failed|rejection|video failed (?!stopped))|Shader Error/.test(t)) errs.push(t.slice(0, 400)); });   // (a shader that does not compile leaves a thing out of the picture and says no more than this)
  p.on('pageerror', (e) => errs.push('page error: ' + e.message + ' ' + ((e.stack || '').split('\n')[1] || '')));
  const cdp = await ctx.newCDPSession(p);
  // FINGERS_FRAME=800: while the view moves by itself, every frame of the page takes 800 ms more after its scripts
  // have run, as the build machine's software drawing does (FINGERS_SLOW slows the script, not the drawing): an ease
  // of 420 ms then has its first step at once and its last 800 ms later
  if (process.env.FINGERS_FRAME) await ctx.addInitScript((ms) => {
    const raf = window.requestAnimationFrame.bind(window);
    let held = -1;
    window.requestAnimationFrame = (cb) => raf((t) => { cb(t); if (held !== t && window.RP && RP.cam && RP.cam.gliding && RP.cam.gliding()) { held = t; const t0 = performance.now(); while (performance.now() - t0 < ms) { /* the drawing of this frame */ } } });
  }, Number(process.env.FINGERS_FRAME) || 0);
  // FINGERS_RESIZE=900: after the 3D view changed its size the page is held for 900 ms, right after the first frame, as
  // on the build machine, where the first pictures at a new size are the dear ones: a glide that began with the change
  // stands still meanwhile, and a check that reads the camera a fixed time after the tap reads it too early
  if (process.env.FINGERS_RESIZE) await ctx.addInitScript((ms) => {
    addEventListener('DOMContentLoaded', () => { const v = document.getElementById('view'); if (v && window.ResizeObserver) new ResizeObserver(() => setTimeout(() => { const t0 = performance.now(); while (performance.now() - t0 < ms) { /* held */ } }, 0)).observe(v); });
  }, Number(process.env.FINGERS_RESIZE) || 0);
  // FINGERS_SLOW=4: the page runs four times slower, like a cheap phone or a busy build machine
  if (process.env.FINGERS_SLOW) await cdp.send('Emulation.setCPUThrottlingRate', { rate: Number(process.env.FINGERS_SLOW) || 1 });
  // ts (ms since 1970, optional): the time the touch happened, as a phone stamps it; a busy page handles
  // the touch later, but its event carries this time
  const touch = (type, pts, ts) => cdp.send('Input.dispatchTouchEvent', Object.assign({ type, touchPoints: pts.map(([x, y], i) => ({ x, y, id: i })) }, ts ? { timestamp: ts / 1000 } : {}));
  /* a wait gives a screen its time, and then what it is late with: on the build machine a frame can take half a second, a sheet comes in two frames after it was
     asked for, and what folds or slides starts from there. So after a wait of 200 ms or more: three frames, and the end of what still slides (2 s at the most).
     Not for the flows that look at motion on its way */
  const late = MOVES.has(name) ? null : () => new Promise((done) => {
    let n = 0; const end = setTimeout(done, 5000), go = () => {
      if (++n < 3) { requestAnimationFrame(go); return; }
      const on = document.getAnimations ? document.getAnimations().filter((a) => typeof CSSTransition !== 'undefined' && a instanceof CSSTransition && a.playState === 'running') : [];
      Promise.race([Promise.all(on.map((a) => a.finished.catch(() => {}))), new Promise((r) => setTimeout(r, 2000))]).then(() => { clearTimeout(end); done(); });
    };
    if (document.hidden) { clearTimeout(end); done(); return; }
    requestAnimationFrame(go);
  });
  const wait = async (ms) => { await p.waitForTimeout(ms); if (late && ms >= 200 && ms <= 1500) await p.evaluate(late).catch(() => {}); };
  const T = {
    p, wait, touch,
    tap: async (x, y) => { await touch('touchStart', [[x, y]]); await wait(40); await touch('touchEnd', []); await wait(380); },
    drag: async (x0, y0, x1, y1, n = 12, hold = 0) => {
      await touch('touchStart', [[x0, y0]]); await wait(30 + hold);
      for (let i = 1; i <= n; i++) { await touch('touchMove', [[x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n]]); await wait(18); }
      await touch('touchEnd', []); await wait(600);
    },
    two: async (a0, b0, a1, b1, n = 12) => {
      await touch('touchStart', [a0, b0]); await wait(40);
      for (let i = 1; i <= n; i++) { const k = i / n; await touch('touchMove', [[a0[0] + (a1[0] - a0[0]) * k, a0[1] + (a1[1] - a0[1]) * k], [b0[0] + (b1[0] - b0[0]) * k, b0[1] + (b1[1] - b0[1]) * k]]); await wait(18); }
      await touch('touchEnd', []); await wait(500);
    },
    // a plan point (mm) on the screen, in page pixels
    scr: (x, y, z) => p.evaluate(([x, y, z]) => { const r = document.getElementById('view').getBoundingClientRect(), s = RP.scene.toScreen(x, y, z); return s ? [r.left + s[0], r.top + s[1]] : null; }, [x, y, z]),
    blocks: () => p.evaluate(() => RP.app.state.res.W.list.map((w) => ({ id: w.id, kind: w.kind, own: w.own, c: w.c, top: w.top, z0: w.z0, h: w.h, on: w.parent, area: w.area, poly: w.poly, b: w.b }))),
    tables: () => p.evaluate(() => RP.app.state.res.tables.map((g) => ({ size: g.size, id: g.id, ours: g.ours, on: g.on, cx: g.t.cx, cy: g.t.cy, az: g.t.az, count: g.count, ok: g.fit.ok, why: g.fit.why, base: g.base, back: g.back, rows: g.rows, cols: g.cols, foot: g.foot }))),
    st: () => p.evaluate(() => { const s = RP.app.state; return { sel: s.sel, tab: s.tab, mode: s.mode, busy: s.busy, count: s.res.count, solar: s.plan.solar.mode, target: s.plan.solar.target, undo: s.undo.length, cam: RP.cam.state() }; }),
    idle: () => p.waitForFunction(() => RP.app.state.res && !RP.app.state.busy, null, { timeout: 30000 }),
    /* 7.0.0: an object set down where the view looks, its card open: what these flows did with Add before (adding with the finger, its place and its numbers: flows/adding700.cjs); and
       what is done with a thing that is picked, in the bar beside it on the model: turn90, move, copy, delete */
    add: async (kind, o) => { await p.evaluate(([k, o]) => { RP.app.select(null); if (RP.app.state.tab !== 'build') RP.app.setTab('build'); RP.build.addHere(k, o || undefined); }, [kind, o || null]); await wait(700); },
    act: async (key) => { await p.locator('#view .ad-q [data-act="' + key + '"]').click(); },
    // a number on the pad that is open, by its keys and Next (or Done on the last one); null: Skip
    num: async (v) => {
      await p.waitForFunction(() => { const s = [...document.querySelectorAll('.sheet.kpad.in')].pop(); return s && !document.querySelector('.sheet.kpad:not(.in)') && !RP.ui.typing(); }, null, { timeout: 60000 });
      await p.evaluate((l) => { const s = [...document.querySelectorAll('.sheet.kpad.in')].pop(); for (const k of l) [...s.querySelectorAll('.kp-k')].find((x) => x.dataset.key === k).click(); }, v == null ? ['skip'] : String(v).split('').concat('done')); await wait(320);
    },
    /* 7.0.0: a new plan without a lead, through its own screens from Home: the name, the city as it stands, a concrete roof by its four numbers (front, side, parapet, facing; null: left
       as it is). It ends on the second step; o.panels: on the Solar tab with its panels laid out */
    begin: async (o) => {
      o = o || {};
      await p.locator('#newPlan').click(); await p.waitForSelector('.sheet.in [data-f="name"]'); await wait(300);
      await p.locator('.sheet.in [data-f="name"]').fill(o.name || 'Test Customer');
      await p.locator('.sheet.in [data-act="start"]').click();
      await p.waitForFunction(() => RP.app.state.screen === 'edit' && document.querySelector('#tray [data-pick="concrete"]'), null, { timeout: 30000 }); await wait(400);
      await p.locator('#tray [data-pick="concrete"]').click();
      for (const v of o.roof || [null, null, null, null]) await T.num(v);
      await p.waitForFunction(() => !document.querySelector('.sheet.kpad') && !RP.ui.typing(), null, { timeout: 60000 }); await wait(400);
      if (o.panels) await T.laid();
    },
    // the Solar tab with the panels of the plan laid out and their shade counted (a new plan has none until its three steps are gone through)
    laid: async () => { await p.evaluate(() => { while (RP.ui.back()) { /* every sheet */ } RP.app.setTab('solar'); }); await p.waitForFunction(() => RP.app.state.res && !RP.app.state.busy && RP.app.state.res.count > 0 && RP.app.state.res.shade && !RP.app.state.shadeDue, null, { timeout: 90000 }); await wait(400); },
    // 7.0.0: an option of the view (3D, Plan, Structure, Irradiance): they stand folded at the edge of the view, a tap on the tab opens them
    opt: async (id) => { if (!(await p.evaluate(() => RP.app.viewBar()))) { await p.locator('#barTab').click(); await wait(350); } await p.locator(id).click(); },
    // 6.17.0: a sample opened by a link is laid out first (the layout weighs options now and takes more than the 900 ms
    // this used to wait); without a sample the page is ready on Home
    open: async (query) => { const demo = /(^|&)demo=1/.test(query || ''); await p.goto(BASE + (query ? '?' + query : '')); await p.waitForFunction((demo) => { if (!window.RP || !RP.app) return false; const s = RP.app.state, laid = s.screen === 'edit' && s.res && !s.busy && s.res.count > 0; return demo ? laid : s.screen === 'home' || laid; }, demo, { timeout: 120000 }); await wait(900); },
    press: async (keys) => { for (const k of keys) await p.locator('.kp-k', { hasText: new RegExp('^' + k.replace(/[.'+]/g, '\\$&') + '$') }).first().click(); await p.locator('.kp-k.go').click(); await wait(500); },
    cell: (label) => p.locator('.cards .cd', { has: p.locator('small', { hasText: new RegExp('^' + label) }) }).first(),
    // Back to leave the plan: since 6.3 the first Back with nothing open says to press it again
    leave: async (ms = 900) => { await p.evaluate(() => RoofApp.back()); await wait(250); if (await p.evaluate(() => RP.app.state.screen === 'edit' && !document.querySelector('.sheet.in'))) await p.evaluate(() => RoofApp.back()); await wait(ms); },
  };
  try { await fn(T); } catch (e) { failed++; out.push('FAIL (stopped) line ' + ((/fingers\.cjs:(\d+)/.exec(e.stack || '') || [])[1] || '?') + ': ' + e.message.split('\n').map((x) => x.trim()).filter(Boolean).slice(0, 9).join(' | ').slice(0, 900)); }   // where, and what a click waited for
  for (const e of errs) { failed++; out.push('FAIL ' + e); }
  await ctx.close();
}

const find = (list, kind, own) => list.find((b) => b.kind === kind && (own === undefined || b.own === own));

/* Blocks: pick, move with the things on them, hold to lift, onto a block and off it, stretch,
   raise, turn, type in mm and in feet, add a duct, delete and undo. */
async function blocks(T) {
  const { p, tap, drag, scr, st, wait } = T;
  await T.open('demo=1');
  // the drags below are planned on the three-quarter view from the street (the opening view of 5.2):
  // the best view of 5.3 looks from the side the panels face, where the table stands before the mumty
  await p.evaluate(() => RP.cam.fit(RP.app.fitBox(), { now: true })); await wait(300);
  let bl = await T.blocks();
  const house = find(bl, 'house'), mumty = find(bl, 'mumty', true), tank = bl.find((b) => b.kind === 'tank' && b.on === mumty.id);
  await tap(...(await scr(mumty.c[0], mumty.c[1], mumty.top)));
  ok('a tap picks the mumty', (await st()).sel && (await st()).sel.id === mumty.id, (await st()).sel);
  // move it 1.5 m along and 1 m forward: the tank on it comes along
  let a = await scr(mumty.c[0], mumty.c[1], mumty.top), b2 = await scr(mumty.c[0] + 1500, mumty.c[1] - 1000, mumty.top);
  await drag(a[0], a[1], b2[0], b2[1]);
  bl = await T.blocks();
  const m2 = bl.find((b) => b.id === mumty.id), t2 = bl.find((b) => b.id === tank.id);
  const dx = m2.c[0] - mumty.c[0], dy = m2.c[1] - mumty.c[1];
  ok('a drag moves the picked block', Math.hypot(dx, dy) > 600, [dx, dy]);
  ok('the tank on it moves with it', Math.abs(t2.c[0] - tank.c[0] - dx) < 2 && Math.abs(t2.c[1] - tank.c[1] - dy) < 2, [t2.c, tank.c, dx, dy]);
  ok('it stays on the house', m2.on === house.id);
  await p.locator('#btnUndo').click(); await wait(500);
  ok('Undo puts it back', (await T.blocks()).find((b) => b.id === mumty.id).c[0] === mumty.c[0]);
  // hold the tank on the mumty, then drag it down onto the roof
  await tap(...(await scr(house.c[0] + 2000, house.c[1] - 3000, house.top)));
  a = await scr(tank.c[0], tank.c[1], tank.top);
  const roof = await scr(house.c[0] + 1000, house.c[1] + 500, house.top);
  await drag(a[0], a[1], roof[0], roof[1], 14, 520);
  bl = await T.blocks();
  let tk = bl.find((b) => b.id === tank.id);
  ok('held and dragged off the mumty, the tank stands on the roof', tk.on === house.id, tk.on);
  ok('the held tank is picked', ((await st()).sel || {}).id === tank.id);
  // and back up onto the mumty
  a = await scr(tk.c[0], tk.c[1], tk.top);
  const mt = await scr(mumty.c[0] + 300, mumty.c[1] + 200, mumty.top);
  await drag(a[0], a[1], mt[0], mt[1], 14);
  tk = (await T.blocks()).find((b) => b.id === tank.id);
  ok('dragged onto the mumty it stands on it', tk.on === mumty.id, tk.on);
  // stretch the mumty with a dot
  await tap(...(await scr(mumty.c[0] - 600, mumty.c[1] - 600, mumty.top)));
  ok('the mumty is picked again', ((await st()).sel || {}).id === mumty.id);
  const dots = await p.evaluate(() => [...document.querySelectorAll('.hd:not(.up):not(.turn)')].map((n) => { const r = n.getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; }));
  ok('a dot on each wall of the mumty', dots.length === 4, dots.length);
  let best = null;
  for (const bb of dots) if (!best || bb.y > best.y) best = bb;
  await drag(best.x + best.width / 2, best.y + best.height / 2, best.x + best.width / 2 + 10, best.y + best.height / 2 + 45);
  const m3 = (await T.blocks()).find((b) => b.id === mumty.id);
  ok('a dot stretches it', Math.abs(m3.area - mumty.area) > 2e5, [mumty.area, m3.area]);
  // raise it with the arrow
  const up = await boxOf(p, '.hd.up');
  await drag(up.x + up.width / 2, up.y + up.height / 2, up.x + up.width / 2, up.y + up.height / 2 - 50);
  const m4 = (await T.blocks()).find((b) => b.id === mumty.id);
  ok('the arrow raises it', m4.h > m3.h + 200, [m3.h, m4.h]);
  ok('the tank on it goes up with it', (await T.blocks()).find((b) => b.id === tank.id).z0 === m4.z0 + m4.h, 0);
  // type its height in mm, then in feet and inches
  await T.cell('Height').click(); await wait(400);
  await T.press(['2', '7', '0', '0']);
  ok('typed in mm', (await T.blocks()).find((b) => b.id === mumty.id).h === 2700);
  await T.cell('Height').click(); await wait(400);
  await p.locator('.kp-seg button', { hasText: 'ft in' }).click(); await wait(150);
  await T.press(['8', "ft '", '6']);
  ok("typed as 8'6 it is 2,591 mm", (await T.blocks()).find((b) => b.id === mumty.id).h === 2591, (await T.blocks()).find((b) => b.id === mumty.id).h);
  // turn it with the knob a little: it clicks square to the walls again near 90
  const kn = await boxOf(p, '.hd.turn');
  const c = await scr(m4.c[0], m4.c[1], m4.top);
  const r = Math.hypot(kn.x + kn.width / 2 - c[0], kn.y + kn.height / 2 - c[1]);
  const a0 = Math.atan2(kn.y + kn.height / 2 - c[1], kn.x + kn.width / 2 - c[0]);
  const a1 = a0 + 0.45;
  await drag(kn.x + kn.width / 2, kn.y + kn.height / 2, c[0] + Math.cos(a1) * r, c[1] + Math.sin(a1) * r, 14);
  const m5 = (await T.blocks()).find((b) => b.id === mumty.id);
  const ang = (q) => (Math.atan2(q[1][1] - q[0][1], q[1][0] - q[0][0]) * 180) / Math.PI;
  // 6.14.1: the mumty stands against walls 3 and 4 here: turned, a corner would pass a wall, so the knob does not turn it
  ok('6.14.1: against two walls the knob does not turn the mumty (a corner would pass a wall)', Math.abs(ang(m5.poly) - ang(m4.poly)) < 0.01, [ang(m4.poly), ang(m5.poly)]);
  // the AC has the room: the knob turns it
  const ac4 = find(await T.blocks(), 'ac', true);
  await p.evaluate((id) => RP.app.select({ kind: 'block', id }), ac4.id); await p.waitForSelector('.hd.turn', { timeout: 5000 }); await wait(300);
  const kn2 = await boxOf(p, '.hd.turn');
  const c2 = await scr(ac4.c[0], ac4.c[1], ac4.top);
  const r2 = Math.hypot(kn2.x + kn2.width / 2 - c2[0], kn2.y + kn2.height / 2 - c2[1]);
  const b0 = Math.atan2(kn2.y + kn2.height / 2 - c2[1], kn2.x + kn2.width / 2 - c2[0]), b1 = b0 + 0.45;
  await drag(kn2.x + kn2.width / 2, kn2.y + kn2.height / 2, c2[0] + Math.cos(b1) * r2, c2[1] + Math.sin(b1) * r2, 14);
  const ac5 = (await T.blocks()).find((b) => b.id === ac4.id);
  ok('the knob turns it', Math.abs(ang(ac5.poly) - ang(ac4.poly)) > 5, [ang(ac4.poly), ang(ac5.poly)]);
  await p.locator('#btnUndo').click(); await wait(400);
  // add a duct where the view looks
  await p.evaluate(() => RP.app.select(null)); await wait(300);
  await T.add('duct');
  bl = await T.blocks();
  const ducts = bl.filter((b) => b.kind === 'duct');
  ok('a new duct set down where the view looks is on a roof', ducts.length === 2 && ducts.every((d) => d.on), ducts.map((d) => d.on));
  ok('the new duct is picked', ((await st()).sel || {}).id === ducts[1].id);
  await T.act('delete'); await wait(500);
  ok('Delete takes it away', (await T.blocks()).filter((b) => b.kind === 'duct').length === 1);
  await p.locator('#btnUndo').click(); await wait(500);
  ok('Undo brings it back', (await T.blocks()).filter((b) => b.kind === 'duct').length === 2);
}

/* Panels: the size places them again (also after a hand move), a table dragged, turned, a drop
   where it does not fit stays where it was, panels left out. */
async function panels(T) {
  const { p, tap, drag, scr, st, wait } = T;
  await T.open('demo=1&tab=solar');
  await p.locator('#tray .sv-seg [data-kw="5"]').click();
  await T.idle(); await wait(400);
  let s = await st();
  ok('5 kW places 9 panels of 580 W', s.count === 9, s.count);
  // by hand: another table size of the kit on the picked table
  let tb = (await T.tables()).filter((t) => t.ours);
  // 6.17.0: on this shaded roof a 6-panel and a 4-panel table generate more than the 10-panel one (6.16: one 2x5)
  ok('9 panels on the tables that generate the most here, all fitting', tb.reduce((n, t) => n + t.count, 0) === 9 && tb.every((t) => t.ok), tb.map((t) => [t.size, t.count]));
  await tap(...(await scr(tb[0].cx, tb[0].cy, tb[0].base + tb[0].back)));
  ok('a tap picks the table', ((await st()).sel || {}).kind === 'table', (await st()).sel);
  const other = tb[0].size === '2x3' ? '2x4' : '2x3', rest = tb.slice(1).reduce((n, t) => n + t.count, 0), slots = other === '2x4' ? 8 : 6;
  await p.locator('#tray [data-size="' + other + '"]').click(); await wait(500);
  // 6.17.0: the system size follows the table; nothing is locked by a size
  await T.idle(); await wait(300);
  s = await st();
  ok('another table size: the system size follows it, the layout stays automatic', s.solar === 'auto' && s.count === slots + rest && s.target && s.target.panels === slots + rest, [s.solar, s.count, s.target, other]);
  // the size asked again: laid out again by the app, without a question (the bug of build 11; 6.5 asked first)
  await p.locator('.selhead .cb').click(); await wait(300);
  await p.locator('#tray .sv-seg [data-kw="4"]').click(); await wait(500);
  const asked = await p.evaluate(() => RP.ui.sheetOpen());
  await T.idle(); await wait(400);
  s = await st();
  ok('a new size lays the tables out again, without a question', !asked && s.count === 7 && s.solar === 'auto', [asked, s.count, s.solar]);
  // drag the table along the roof
  tb = (await T.tables()).filter((t) => t.ours);
  const t0 = tb[0];
  const a = await scr(t0.cx, t0.cy, t0.base + t0.back);
  await tap(...a);
  const b = await scr(t0.cx, t0.cy + 1200, t0.base + t0.back);
  await drag(a[0], a[1], b[0], b[1], 14);
  let t1 = (await T.tables()).find((t) => t.id === t0.id);
  ok('a drag moves the table', Math.hypot(t1.cx - t0.cx, t1.cy - t0.cy) > 400, [t0.cx, t0.cy, t1.cx, t1.cy]);
  ok('it still fits', t1.ok, t1.why);
  ok('moved by hand', (await st()).solar === 'hand');
  // dropped off the roof it stays where it was
  const c = await scr(t1.cx, t1.cy, t1.base + t1.back);
  const off = await scr(t1.cx - 14000, t1.cy, t1.base + t1.back);
  await drag(c[0], c[1], off[0], off[1], 14);
  const t2 = (await T.tables()).find((t) => t.id === t0.id);
  ok('dropped where it does not fit, it stays', Math.abs(t2.cx - t1.cx) < 2 && Math.abs(t2.cy - t1.cy) < 2, [t1.cx, t2.cx]);
  // turn it a quarter with the knob
  const kn = await boxOf(p, '.hd.turn');
  const cc = await scr(t2.cx, t2.cy, t2.base + t2.back);
  const k = [kn.x + kn.width / 2, kn.y + kn.height / 2];
  const r = Math.hypot(k[0] - cc[0], k[1] - cc[1]), a0 = Math.atan2(k[1] - cc[1], k[0] - cc[0]);
  const steps = [];
  for (let i = 1; i <= 16; i++) { const an = a0 - (Math.PI / 2) * (i / 16); steps.push([cc[0] + Math.cos(an) * r, cc[1] + Math.sin(an) * r]); }
  await T.touch('touchStart', [k]); await wait(40);
  for (const q of steps) { await T.touch('touchMove', [q]); await wait(18); }
  const during = await p.evaluate(() => { const n = document.querySelector('.tagf'); return n && !n.hidden ? n.textContent : ''; });
  await T.touch('touchEnd', []); await wait(300);
  const toast = await p.evaluate(() => { const n = document.querySelector('.toast.in'); return n ? n.textContent : ''; });
  await wait(300);
  const t3 = (await T.tables()).find((t) => t.id === t0.id);
  const turned = Math.abs(((((t3.az - t2.az) % 360) + 540) % 360) - 180);
  ok('the knob turns the table, or says why it cannot', /Azimuth|wall|roof|mumty|leg|block|obstructs|over|low/i.test(during) && ((turned > 30 && t3.ok) || /Rotation unchanged/.test(toast)), [t2.az, t3.az, during, toast]);
  await p.locator('#btnUndo').click(); await wait(400);
  // leave out a panel
  const cnt = (await st()).count;
  await T.cell('Panels').click(); await wait(500);
  const tt = (await T.tables()).find((t) => t.id === t0.id);
  const pn = await p.evaluate((id) => { const g = RP.app.state.res.tables.find((x) => x.id === id); const q = g.panels.find((x) => !x.skip); return { mid: q.mid, i: q.i }; }, tt.id);
  await tap(...(await scr(pn.mid[0], pn.mid[1], pn.mid[2])));
  ok('a tap takes a panel off', (await st()).count === cnt - 1, [(await st()).count, cnt]);
  // 6.3: the empty place carries a +, and the card says how many panels on how many places
  const plus = await p.evaluate(() => [...document.querySelectorAll('.hd.slot')].map((n) => +n.dataset.i));
  const pc = await p.locator('.pcount').textContent();
  ok('a + on the empty place, and the count on the card', plus.includes(pn.i) && new RegExp('^' + (cnt - 1) + ' of \\d+ panels placed').test(pc), [plus, pn.i, pc]);
  const pb = await boxOf(p, '.hd.slot[data-i="' + pn.i + '"]');
  await tap(pb.x + pb.width / 2, pb.y + pb.height / 2);
  // the table may have had an empty place of its own before (its + stays); the + tapped is gone
  const after = await p.evaluate((id) => { const t = RP.app.state.plan.tables.find((x) => x.id === id); return { skip: t && t.skip, slots: [...document.querySelectorAll('.hd.slot')].map((n) => +n.dataset.i) }; }, tt.id);
  ok('a tap on the + puts a panel there', (await st()).count === cnt && !after.slots.includes(pn.i) && after.slots.length === plus.length - 1, [(await st()).count, cnt, pn.i, plus, after]);
  // the empty place moved: one panel off, then a panel on another empty place
  const kitT = await p.evaluate(() => { const g = RP.app.state.res.ours.find((x) => x.kg && x.panels.some((q) => q.skip)); return g ? { id: g.id, skip: g.t.skip.slice(), on: g.panels.filter((q) => !q.skip).map((q) => q.i) } : null; });
  if (kitT) {
    await p.evaluate((id) => { RP.app.select({ kind: 'table', id }); RP.app.setMode('panels'); }, kitT.id); await wait(500);
    const q2 = await p.evaluate(([id, i]) => { const g = RP.app.state.res.tables.find((x) => x.id === id); return g.panels.find((x) => x.i === i).mid; }, [kitT.id, kitT.on[0]]);
    await tap(...(await scr(q2[0], q2[1], q2[2])));
    const sb = await boxOf(p, '.hd.slot[data-i="' + kitT.skip[0] + '"]');
    await tap(sb.x + sb.width / 2, sb.y + sb.height / 2);
    const sk = await p.evaluate((id) => RP.app.state.res.tables.find((x) => x.id === id).t.skip, kitT.id);
    ok('one panel taken off and put on the empty place: the empty place has moved', JSON.stringify(sk) === JSON.stringify([kitT.on[0]]), [kitT, sk]);
  }
}

/* The prefabricated kit and what came with it: the panel picked by size, Fit check, the sets, existing panels, the Steel
   view, a parapet wall by wall, a chajja, and a shape drawn wall by wall with arrows and numbers. */
async function kit(T) {
  const { p, tap, scr, st, wait } = T;
  await T.open('demo=1&tab=solar');
  // the sample site open and its panels placed (on a slow machine the list of plans shows first)
  await p.waitForFunction(() => { const s = RP.app.state; return s.screen === 'edit' && s.res && !s.busy && s.res.ours.length > 0 && s.tab === 'solar'; }, null, { timeout: 60000 });
  await wait(400);
  // 6.17.0: the design parameters of the Solar tab are cells of their own (Panel, Structure, Orientation, Parapet clearance)
  const cell = (label) => p.locator('#tray .sv-cell, .cd', { has: p.locator('small', { hasText: new RegExp('^' + label) }) }).first();
  const options = async () => { await p.locator('#tray [data-act="options"]').click(); await wait(500); await p.waitForFunction(() => !document.querySelector('.sheet.in .sv-wait') && !RP.app.state.busy, null, { timeout: 120000 }); await wait(500); };
  let g = await p.evaluate(() => { const x = RP.app.state.res.ours[0]; return { size: x.size, kind: x.kind, legs: x.legs.length, steel: (x.steel || []).length, tilt: x.tiltDeg, low: x.front, top: x.back }; });
  ok('the demo stands on the kit: a 3 kW table, 4 columns, tilt 12.4', g.kind === 'prefab' && g.size === '2x3' && g.legs === 4 && Math.abs(g.tilt - 12.39) < 0.02 && g.steel > 15, g);
  // a wider panel: the same frames carry fewer across
  await cell('Panel').click(); await wait(400);
  await p.locator('.sheet .chips', { hasText: 'Avaada' }).locator('.chip').first().click();
  await T.idle(); await wait(500);
  let tb = (await T.tables()).filter((t) => t.ours);
  const so = await p.evaluate(() => { const s = RP.app.state.plan.solar; return [s.watt, s.L, s.W, s.panel]; });
  ok('a 720 W panel is 2384 by 1303', so[0] === 720 && so[1] === 2384 && so[2] === 1303, so);
  ok('5 panels of 720 W stand on the 4 kW frames, three across', tb.length === 1 && tb[0].size === '2x4' && tb[0].cols === 3 && tb[0].count === 5, tb.map((t) => [t.size, t.cols, t.count]));
  await p.locator('#btnUndo').click(); await T.idle(); await wait(400);
  // Sizes that fit (6.17.0; was Fit check)
  await p.locator('#tray [data-act="fit"]').click(); await wait(700);
  const rows = await p.locator('.sheet .kv').allTextContents();
  // 6.16.0: every table of 4 to 20 panels
  ok('Sizes that fit lists the four tables and the five joined ones, 4 to 20 panels', rows.length === 9 && rows.map((r) => parseInt(r, 10)).join() === '4,6,8,10,12,14,16,18,20' && rows.filter((r) => /joined/.test(r)).length === 5 && rows.every((r) => /Fits · margin|Does not fit ·|Fits · \d/.test(r)), rows);
  const before = (await T.tables()).filter((t) => t.ours).length;
  const fitRow = p.locator('.sheet .kv.ok').first();
  if (await fitRow.count()) {
    // with the table that stands there (on the empty roof a tap puts it in its place, build6160)
    await p.locator('.sheet.in .kv.ok').first().click(); await wait(400); await T.idle(); await wait(500);
    tb = (await T.tables()).filter((t) => t.ours);
    ok('a tap on a size that fits adds that table', tb.length === before + 1 && tb.every((t) => t.ok), tb.map((t) => [t.size, t.ok, t.why]));
    await p.locator('#btnUndo').click(); await wait(500); await T.idle();
  } else { await p.locator('.sheet .cb').first().click(); await wait(300); }
  // a bigger system: the app's choice, then an option selected in Layout options (6.17.0; was Sets)
  await p.evaluate(() => RP.app.select(null)); await wait(300);
  await p.locator('#tray .sv-seg [data-kw="6"]').click(); await T.idle(); await wait(500);
  tb = (await T.tables()).filter((t) => t.ours);
  ok('6 kW of 580 W: 11 panels, on the tables that generate the most here', tb.reduce((a, t) => a + t.count, 0) === 11 && tb.every((t) => t.ok), tb.map((t) => [t.size, t.count, t.ok, t.why]));
  const unitsAuto = await p.evaluate(() => RP.app.state.res.units);
  await options();
  const optNames = () => p.evaluate(() => [...document.querySelectorAll('.sheet.in .sv-opt')].map((x) => x.dataset.opt + ': ' + x.querySelector('.m b').textContent + ' / ' + x.querySelector('.m small').textContent.replace(/\u00a0/g, ' ')));
  let on = await optNames();
  ok('Layout options: what Auto placed is Current, the other options are the alternatives', /^current: 2 tables · 8 \+ 4 panels \/ Auto · /.test(on[0]) && on.length >= 4 && on.some((x) => /: 1 table · 12 panels \(6 \+ 6\) \//.test(x)), on);
  await p.locator('.sheet.in .sv-opt', { hasText: '1 table · 12 panels (6 + 6)' }).click(); await T.idle(); await wait(600);
  tb = (await T.tables()).filter((t) => t.ours);
  ok('selected there: one 12-panel table, two 6-panel sets joined, 11 panels', tb.length === 1 && tb[0].size === '2x3+2x3' && tb[0].count === 11 && tb[0].ok && (await p.evaluate(() => RP.app.state.res.units)) <= unitsAuto + 1, tb.map((t) => [t.size, t.count, t.ok, t.why]));
  await p.evaluate(() => RP.app.select({ kind: 'table', id: RP.app.state.res.ours[0].id })); await wait(400);
  ok('the card of a joined table names it by its panels and its sets (6.14)', /12-panel table \(two 6-panel sets joined\)/.test(await p.locator('.selhead').innerText()) && /Two 6-panel sets/.test(await p.locator('#tray [data-ways]').innerText()), await p.locator('.selhead').innerText());
  await p.evaluate(() => RP.app.select(null)); await wait(300);
  await options();
  on = await optNames();
  ok('opened again: the selected option is Current, Auto is offered', /^current: 1 table · 12 panels \(6 \+ 6\) \/ Selected option · /.test(on[0]) && (await p.locator('.sheet.in [data-opt="auto"]').count()) === 1, on);
  await p.locator('.sheet.in .sv-opt', { hasText: /^2 tables · 6 \+ 6 panels/ }).click(); await T.idle(); await wait(600);
  tb = (await T.tables()).filter((t) => t.ours);
  ok('selected as two 6-panel tables: 6 and 5 panels', tb.map((t) => t.size + ':' + t.count).sort().join() === '2x3:5,2x3:6' && tb.every((t) => t.ok), tb.map((t) => [t.size, t.count, t.ok, t.why]));
  await p.locator('#tray .sv-seg [data-kw="3"]').click(); await T.idle(); await wait(500);
  ok('a new system size goes back to Auto', (await p.evaluate(() => !RP.app.state.plan.solar.sets && document.querySelector('#tray [data-lay]').dataset.lay === 'auto')) && (await T.tables()).filter((t) => t.ours).length === 1);
  // existing panels: columns and rows by plus and minus, no structure asked
  await p.evaluate(() => RP.app.select({ kind: 'table', id: RP.app.state.res.tables.find((g) => !g.ours).id })); await wait(500);
  const th0 = (await T.tables()).find((t) => !t.ours).count;
  await p.locator('.stp button[aria-label="Columns: increase"]').click(); await wait(400);
  await p.locator('.stp button[aria-label="Rows: increase"]').click(); await wait(400);
  const th1 = (await T.tables()).find((t) => !t.ours).count;
  ok('existing panels: 4 by 2 becomes 5 by 3', th0 === 8 && th1 === 15, [th0, th1]);
  const theirs = await p.locator('.cards .cd > small, .cards .cd > .cdh > small').allTextContents();
  ok('the card of existing panels has its cells and no structure', theirs.join() === 'Columns,Rows,Low edge,High edge,Azimuth,From wall 2,From wall 1,Panels', theirs);
  // Steel view
  await p.evaluate(() => RP.app.select(null));
  await T.opt('#btnSteel'); await wait(300);
  ok('Steel view shows the steel through the glass', await p.evaluate(() => RP.app.state.steel === true));
  await T.opt('#btnSteel'); await wait(300);
  // a parapet wall by wall
  const ids = await p.evaluate(() => { const W = RP.app.state.res.W; return { house: W.house.id, mumty: W.list.find((w) => w.kind === 'mumty' && w.own).id }; });
  await p.evaluate((id) => { RP.app.state.tab = 'build'; RP.app.select({ kind: 'block', id }); }, ids.house);
  ok('the house card says which way the house faces', await cell('House facing').count() === 1);
  // 6.11: the Roof edge row and its sheet, wall by wall
  await p.locator('.cd[data-row="edge"]').click(); await wait(400);
  await p.locator('.sheet.in .chips[data-wall="0"] .chip[data-edge="none"]').click(); await wait(600);
  let par = await p.evaluate((id) => RP.app.block(id).par.edges.map((e) => e.h), ids.house);
  ok('wall 1 has no parapet, the others keep theirs', par[0] === 0 && par[1] === 900 && par.length === 4, par);
  // the Roof edge sheet is still open, wall 1 shown with none: wall 2 is set from it straight away
  ok('the Roof edge sheet stays open, wall 1 shown with none', await p.evaluate(() => { const c = document.querySelector('.sheet.in .chips[data-wall="0"] .chip.on'); return !!c && c.dataset.edge === 'none'; }));
  await p.locator('.sheet.in .lbl.edgel .lk').first().click(); await wait(400);
  await T.press(['1', '5', '0', '0']);
  par = await p.evaluate((id) => RP.app.block(id).par.edges.map((e) => e.h), ids.house);
  ok('wall 2 is 1,500 high', par[1] === 1500 && par[2] === 900, par);
  await p.evaluate(() => RoofApp.back()); await wait(300);
  // a chajja on the mumty
  await p.evaluate((id) => RP.app.select({ kind: 'block', id }), ids.mumty);
  await cell('Sunshade').click(); await wait(400);   // (7.0.0: Sunshade is the word for a chajja, the same in every city)
  await p.locator('.sheet .kv').first().click(); await wait(400);
  await p.locator('.kp-pre .chip', { hasText: '600' }).click(); await wait(600);
  let ex = await p.evaluate(() => RP.app.state.res.W.extra.map((c) => [c.label, Math.round(c.h)]));
  ok('a chajja all round the mumty: four slabs', ex.length === 4 && ex[0][0] === 'Sunshade of the staircase headroom' && ex[0][1] === 100, ex);
  await p.locator('.sheet.in .chips .chip', { hasText: 'Wall 1' }).click(); await wait(900);
  ex = await p.evaluate(() => RP.app.state.res.W.extra.length);
  ok('on wall 1 only: one slab', ex === 1, ex);
  if (await p.locator('.sheet .cb').count()) { await p.locator('.sheet .cb').first().click(); await wait(300); }
  // Draw: the mumty again, wall by wall
  await p.locator('[data-pick="redraw"], .acts2 .chip[data-act="redraw"]').first().click(); await wait(1300);
  ok('Draw is on', (await st()).mode === 'draw');
  const key = async (t) => { await p.locator('.dw-pad .dk', { hasText: new RegExp('^' + t + '$') }).first().click(); await wait(60); };
  const before2 = await p.evaluate((id) => RP.app.block(id).b.pts[0], ids.mumty);
  await key('→'); for (const d of '3400') await key(d);
  await key('↑'); for (const d of '1450') await key(d);
  await key('←'); for (const d of '3400') await key(d);
  await key('Close'); await wait(400);
  await p.locator('button', { hasText: 'Use this shape' }).click(); await T.idle(); await wait(500);
  let pts = await p.evaluate((id) => RP.app.block(id).b.pts, ids.mumty);
  const sides = pts.map((q, i) => Math.round(Math.hypot(pts[(i + 1) % pts.length][0] - q[0], pts[(i + 1) % pts.length][1] - q[1])));
  ok('three walls drawn, the fourth worked out: 3,400 by 1,450', pts.length === 4 && sides.join() === '3400,1450,3400,1450' && pts[0][0] === before2[0] && pts[0][1] === before2[1], [pts, sides]);
  // 6.11: the same four walls drawn again, each the same way round: each wall keeps its chajja (on wall 1 only)
  ok('Draw is over and the chajja stays on wall 1, the same walls drawn again', (await st()).mode == null && (await p.evaluate(() => RP.app.state.res.W.extra.filter((x) => x.kind === 'chajja').length)) === 1);
  // a slip of the pad is asked about; a slanted last wall is taken when it is said to be one
  await p.locator('[data-pick="redraw"], .acts2 .chip[data-act="redraw"]').first().click(); await wait(1300);
  await key('→'); for (const d of '3400') await key(d);
  await key('↑'); for (const d of '1450') await key(d);
  await key('←'); for (const d of '2400') await key(d);
  await key('Close'); await wait(400);
  const note = await p.locator('.tray .nt').textContent();
  ok('square walls that do not close are named', /Walls 1 and 3 differ by 1,000 mm/.test(note), note);
  await p.locator('button', { hasText: 'Last wall is slanted' }).click(); await wait(400);
  await p.locator('button', { hasText: 'Use this shape' }).click(); await T.idle(); await wait(500);
  pts = await p.evaluate((id) => RP.app.block(id).b.pts, ids.mumty);
  const last = Math.round(Math.hypot(pts[0][0] - pts[3][0], pts[0][1] - pts[3][1]));
  ok('a trapezium: the slanted wall comes to 1,761', pts.length === 4 && last === 1761, [pts, last]);
  // a slanted wall by a tap on the view, then its length
  await p.locator('[data-pick="redraw"], .acts2 .chip[data-act="redraw"]').first().click(); await wait(1300);
  await key('→'); for (const d of '3000') await key(d);
  await key('Slanted'); 
  const o = await p.evaluate((id) => { const b = RP.app.block(id).b.pts, e = RP.geo.edge(b, 0); return { o: b[0], d: e.d, z: RP.app.block(id).z0 }; }, ids.mumty);
  const at = (x, y) => scr(o.o[0] + o.d[0] * x - o.d[1] * y, o.o[1] + o.d[1] * x + o.d[0] * y, o.z);
  await tap(...(await at(3300, 1400)));
  for (const d of '1500') await key(d);
  await key('←'); for (const d of '3000') await key(d);
  await key('Close'); await wait(400);
  const need = await p.locator('.tray .btns').textContent();
  ok('a slanted wall: the app asks for the last wall from the tape', /Enter wall 4/.test(need), need);
  await p.locator('.cb.gray').first().click(); await wait(300);
  ok('leaving Draw changes nothing', (await st()).mode == null && (await p.evaluate((id) => RP.app.block(id).b.pts.length, ids.mumty)) === 4);
  // the settings of the kit and the panels open
  // 6.13.0: the kit numbers are a structure type's frame (App settings, Structures); 6.14: on the type's page
  await p.evaluate(() => RP.structui.type('ask-150-hdg')); await wait(500);
  ok('the kit numbers are in Settings', /2,732 mm/.test(await p.locator('.sheet').last().textContent()));
  await p.locator('.sheet .cb').last().click(); await wait(300);
  await p.evaluate(() => RP.kitui.panels()); await wait(500);
  ok('the panels are in Settings, by size', /2,382 × 1,134/.test(await p.locator('.sheet').last().textContent()));
}

/* Version 5.2 and later: the guide and its examples, tree shapes and the tower, the design document,
   the Settings for its approval page and its additional notes. */
async function more(T) {
  const { p, wait } = T;
  // 6.17.3: Training from the home screen (in place of How to use): the sample plans of the first level, the six
  // guides, a guide with its sketch and its steps
  await T.open('');
  await p.locator('#homeMenu').click(); await wait(400);
  await p.locator('.sheet button', { hasText: 'Training' }).click(); await wait(700);
  const tr0 = await p.evaluate(() => ({ plans: [...document.querySelectorAll('.sheet.in .tr-card')].map((x) => x.dataset.plan).join(), levels: document.querySelectorAll('.sheet.in [data-level]').length }));
  await p.locator('.sheet.in [data-tab="guides"]').click(); await wait(400);
  ok('Training lists the three sample plans of the Basic level, and six guides', tr0.plans === 'b1,b2,b3' && tr0.levels === 3 && (await p.locator('.sheet.in .kv[data-guide]').count()) === 6, tr0);
  await p.locator('.sheet.in .kv[data-guide="first"]').click(); await wait(900);
  const fig = await p.evaluate(() => { const i = document.querySelector('.sheet.in .gd-fig'); return i ? [i.naturalWidth, i.naturalHeight, i.complete] : null; });
  ok('the guide First design shows the site sketch and its steps', fig && fig[0] === 760 && fig[1] > 400 && (await p.locator('.sheet.in .gd-steps li').count()) >= 5, fig);
  // the 6 kW plan of the checks, by its link
  await T.open('demo=1&example=sixkw');
  await p.waitForFunction(() => RP.app.state.screen === 'edit' && RP.app.state.res && !RP.app.state.busy && RP.app.state.res.ours.length > 0, null, { timeout: 30000 }); await wait(600);
  let tb = (await T.tables()).filter((t) => t.ours);
  ok('the 6 kW example opens with a 12-panel table, 11 panels of 580 W', tb.length === 1 && tb[0].size === '2x3+2x3' && tb[0].count === 11 && tb[0].ok, tb.map((t) => [t.size, t.count, t.ok, t.why]));
  const sk = await p.evaluate(() => RP.app.state.plan.tables.filter((t) => t.ours !== false).map((t) => t.skip));
  ok('its one empty place is in the middle of the front row of a set', JSON.stringify(sk) === '[[1]]', sk);
  // Settings, Placing the panels: the empty place in the back row instead; the panels are placed again by themselves
  await p.evaluate(() => RP.share.settings('place')); await wait(500);
  await p.locator('.sheet .kv', { hasText: 'Empty slots on a table' }).click(); await wait(400);
  await p.locator('.sheet .c', { hasText: 'Middle of the rear row' }).first().click(); await wait(600);
  await p.waitForFunction(() => !RP.app.state.busy, null, { timeout: 30000 }); await wait(400);
  const sk2 = await p.evaluate(() => RP.app.state.plan.tables.filter((t) => t.ours !== false).map((t) => t.skip));
  ok('Settings put it in the middle of the back row', JSON.stringify(sk2) === '[[7]]', sk2);
  await p.evaluate(() => { RP.app.S.emptyAt = 'front'; RP.app.saveSettings(); RoofApp.back(); }); await wait(300);
  // trees and the tower
  await T.open('demo=1&example=around&tab=build');
  let bl = await T.blocks();
  const tree = bl.find((b) => b.kind === 'tree'), tower = bl.find((b) => b.kind === 'tower');
  ok('the example has trees of two shapes and a mobile tower', bl.filter((b) => b.kind === 'tree').map((b) => b.b.form).sort().join() === 'tall,wide' && tower && tower.h === 30000);
  await p.evaluate((id) => RP.app.select({ kind: 'block', id }), tree.id); await wait(500);
  await T.cell('Shape').click(); await wait(400);
  await p.locator('.sheet .opt, .sheet button', { hasText: 'Palm' }).first().click(); await T.idle(); await wait(500);
  bl = await T.blocks();
  const palm = bl.find((b) => b.id === tree.id).b;
  ok('a tree changes to a palm: a long trunk and a small crown', palm.form === 'palm' && palm.trunk > 0.7 * palm.h, palm);
  await T.cell('Leaves').click(); await wait(400);
  await p.locator('.sheet .opt, .sheet button', { hasText: 'Thin' }).first().click(); await T.idle(); await wait(400);
  ok('its leaves can be thin', (await T.blocks()).find((b) => b.id === tree.id).b.leaves === 'thin');
  await p.evaluate((id) => RP.app.select({ kind: 'block', id }), tower.id); await wait(500);
  ok('the tower card has its type and top width', (await T.cell('Type').count()) === 1 && (await T.cell('Top').count()) === 1);
  await p.evaluate(() => RP.app.select(null)); await wait(300);
  // the design document: project details, the preview, the PDF
  await p.evaluate(() => RP.app.setTab('share')); await wait(400);
  await p.locator('.kv', { hasText: 'Project details' }).click(); await wait(500);
  await p.locator('.sheet .chip', { hasText: 'Ground floor' }).click();
  await p.locator('.sheet .chip', { hasText: 'EMI' }).click();
  await p.locator('.sheet .bt', { hasText: 'Save' }).click(); await T.idle(); await wait(400);
  const d = await p.evaluate(() => RP.app.state.plan.doc);
  ok('project details are kept on the plan', d && d.inverter === 'Ground floor' && d.payment === 'EMI', d);
  await p.locator('.tile', { hasText: 'Design PDF' }).click();
  await p.waitForFunction(() => { const b = document.querySelector('.docv-foot .bt.f'); return b && !b.disabled; }, null, { timeout: 60000 });
  const pages = await p.locator('.docv-page img').count();
  ok('the preview shows all twelve pages before anything is sent (6.6.1: the annual shade analysis on a page of its own)', pages === 12 && /12 pages/.test(await p.locator('.docv-note').innerText()), pages);
  const pdf = await p.evaluate(async () => {
    const pages = await RP.doc.build(), bytes = await RP.doc.pdf(pages, 'Test');
    let head = '', tail = ''; for (let i = 0; i < 8; i++) head += String.fromCharCode(bytes[i]); for (let i = bytes.length - 6; i < bytes.length; i++) tail += String.fromCharCode(bytes[i]);
    return { n: pages.length, small: Math.min(...pages.map((q) => q.blob.size)), size: bytes.length, head, tail, titles: pages.map((q) => q.title), logo: pages.filter((q) => q.marks && q.marks.logo).length, credit: pages.filter((q) => q.marks && q.marks.credit).map((q) => q.n), side: (pages.find((q) => q.title === 'Side view') || {}).marks };
  });
  ok('the PDF holds twelve pages, each a picture', pdf.n === 12 && pdf.small > 15000 && pdf.head === '%PDF-1.4' && /%%EOF/.test(pdf.tail) && pdf.size > 300000, pdf);
  ok('its pages are the views asked for', ['Project details', 'Top view', '3D views', 'Roof dimensions', 'Shadow objects', 'Structure layout plan', 'Side view', 'Structure colour coding', 'Sun and shade', 'Annual shade analysis', 'Notes and approval'].every((t) => pdf.titles.includes(t)), pdf.titles);
  ok('the ST Green logo heads every page', pdf.logo === pdf.n, [pdf.logo, pdf.n]);
  ok('the credit is on page 1 only', JSON.stringify(pdf.credit) === '[1]', pdf.credit);
  ok('the side view: the columns stand on their plates on the roof, the civil block round their foot (6.4; 6.14.1: 140 high)', pdf.side && JSON.stringify(pdf.side.tops) === '[1805,2405]' && pdf.side.block === 140, pdf.side);
  await p.locator('.docv-bar .ib').click(); await wait(300);
  ok('the preview closes', (await p.locator('.docv').count()) === 0);
  // the 3D pictures do not follow the screen: built again after the camera, the time and the Steel view changed
  const same = await p.evaluate(async () => {
    const A = RP.app;
    const marks = async () => { const out = {}; for (const q of await RP.doc.build()) if (['Design summary', 'Top view', '3D views', 'Side view'].includes(q.title)) { const b = new Uint8Array(await q.blob.arrayBuffer()); let h = 7; for (let i = 0; i < b.length; i += 7) h = (Math.imul(h, 31) + b[i]) >>> 0; out[q.title] = h; } return out; };
    const a = await marks();
    RP.cam.setState({ yaw: 2.9, pitch: 0.2, pos: [30, 3, 25] }); A.setTime(16.8); A.state.steel = true; A.rebuild();
    const b = await marks();
    A.state.steel = false; A.rebuild();
    return { a, b, time: A.state.plan.view.time };
  });
  ok('the 3D pictures of the document are the same whatever the screen shows', JSON.stringify(same.a) === JSON.stringify(same.b) && Object.keys(same.a).length === 4, same);
  // Settings, Design PDF, Notes and approval page: left out (10 pages), or as a PDF of its own
  await p.evaluate(() => RP.share.settings('pdf')); await wait(500);
  await p.locator('.sheet .kv', { hasText: 'Notes and approval page' }).click(); await wait(400);
  await p.locator('.sheet .c', { hasText: 'Not included' }).click(); await wait(700);
  ok('Settings, Design PDF: the approval page can be left out', await p.evaluate(() => RP.app.S.approval === 'none'));
  await p.evaluate(() => RoofApp.back()); await wait(300);
  const none = await p.evaluate(async () => (await RP.doc.build()).map((q) => q.title));
  ok('left out, the PDF has eleven pages and no approval page', none.length === 11 && !none.includes('Notes and approval'), none);
  await p.evaluate(() => { RP.app.S.approval = 'separate'; RP.app.saveSettings(); });
  await p.locator('.tile', { hasText: 'Design PDF' }).click();
  await p.waitForFunction(() => { const b = document.querySelector('.docv-foot .bt.f'); return b && !b.disabled; }, null, { timeout: 60000 });
  const sep = { pages: await p.locator('.docv-page img').count(), last: await p.locator('.docv-page small').last().innerText(), button: await p.locator('.docv-sheet button', { hasText: 'Share the approval sheet' }).count(), note: await p.locator('.docv-note').innerText() };
  ok('as its own PDF: eleven pages, then the approval sheet with a button of its own', sep.pages === 12 && sep.last === 'Notes and approval' && sep.button === 1 && /^11 pages and the approval sheet/.test(sep.note), sep);
  await p.locator('.docv-bar .ib').click(); await wait(300);
  await p.evaluate(() => { RP.app.S.approval = 'last'; RP.app.saveSettings(); });
  // App settings, Design PDF, Additional notes: SolarSquare's points 1, 3 and 5; one added, one removed
  await p.evaluate(() => RP.share.settings('pdf')); await wait(500);
  await p.locator('.sheet .kv', { hasText: 'Additional notes' }).click(); await wait(500);
  const p0 = await p.locator('.sheet textarea.pt').evaluateAll((l) => l.map((e) => e.value));
  ok('Additional notes opens with the three points, word for word', p0.length === 3 && p0[0] === 'Additional charges to be included in the project cost and to be paid along with Design Approval Payment' && p0[1] === '16-20 meters will be added in the Budgets for each floor beyond G+2 including all cables and conduits' && /^We have assumed the shortest possible cable routing\. .* following Design Approval$/.test(p0[2]), p0);
  await p.locator('.sheet .bt', { hasText: 'Add a point' }).click(); await wait(300);
  await p.locator('.sheet textarea.pt').last().fill('  Civil work on the roof   is done by ST Green.  ');
  await p.locator('.sheet .pt-row').nth(1).locator('.ib').click(); await wait(300);
  await p.locator('.sheet .bt', { hasText: 'Save' }).click(); await wait(700);
  const pts = await p.evaluate(() => RP.doc.pointsOf());
  ok('the points are saved in their order, spaces tidied', pts.length === 3 && /^Additional charges to be included/.test(pts[0]) && /^We have assumed/.test(pts[1]) && pts[2] === 'Civil work on the roof is done by ST Green.', pts);
  ok('the Design PDF part shows the new count', /3 points/.test(await p.locator('.sheet .kv', { hasText: 'Additional notes' }).last().innerText()));
  await p.evaluate(() => RoofApp.back()); await wait(300);
  // App settings, Company: a logo of the company's own, on Home and at the head of every page, and back
  await p.evaluate(() => RP.share.settings('company')); await wait(500);
  const png = await p.evaluate(() => { const c = document.createElement('canvas'); c.width = 400; c.height = 120; const g = c.getContext('2d'); g.fillStyle = '#ffffff'; g.fillRect(0, 0, 400, 120); g.fillStyle = '#1565C0'; g.fillRect(10, 10, 160, 100); return c.toDataURL('image/png').split(',')[1]; });
  const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.locator('.sheet .chip', { hasText: 'Change logo' }).click()]);
  await fc.setFiles({ name: 'logo.png', mimeType: 'image/png', buffer: Buffer.from(png, 'base64') }); await wait(600);
  await p.locator('.sheet .bt', { hasText: 'Save' }).click(); await wait(600);
  const lg = await p.evaluate(async () => { const pages = await RP.doc.build(null, { sheet: true }); return { saved: /^data:image\/png;base64,/.test(RP.app.S.company.logo || ''), logo: pages[0].marks.logo, home: document.getElementById('homeLogo').src === RP.app.S.company.logo }; });
  ok('App settings, Company: a logo picked on the phone is kept, shown on Home and on the pages', lg.saved && lg.logo && lg.home, lg);
  await p.evaluate(() => RP.share.settings('company')); await wait(500);
  await p.locator('.sheet .chip', { hasText: 'Use the ST Green logo' }).click(); await wait(200);
  await p.locator('.sheet .bt', { hasText: 'Save' }).click(); await wait(500);
  ok('Use the ST Green logo goes back to it', await p.evaluate(() => !RP.app.S.company.logo && /img\/stg-logo\.svg$/.test(document.getElementById('homeLogo').src)));
}

/* The camera: one finger slides, a pinch zooms, a twist turns, a double tap comes closer, the
   Turn pad turns; Top gives a flat plan where the fingers work the same; none of it moves a block. */
async function camera(T) {
  const { p, tap, drag, st, wait } = T;
  await T.open('demo=1');
  // (6.21.0: from the three-quarter view, as in `blocks`: the steps below are planned on it)
  await p.evaluate(() => RP.cam.fit(RP.app.fitBox(), { now: true })); await wait(300);
  const plan0 = JSON.stringify(await p.evaluate(() => RP.app.state.plan.blocks));
  const vr = await p.locator('#view').boundingBox();
  const mid = [vr.x + vr.width / 2, vr.y + vr.height * 0.55];
  let c0 = (await st()).cam;
  // one finger on the ground beside the house: slides
  await drag(vr.x + 60, vr.y + vr.height - 90, vr.x + 160, vr.y + vr.height - 40, 12);
  let c1 = (await st()).cam;
  ok('one finger slides the view', Math.hypot(c1.pos[0] - c0.pos[0], c1.pos[2] - c0.pos[2]) > 0.5 && Math.abs(c1.yaw - c0.yaw) < 1e-6, [c0.pos, c1.pos]);
  // pinch out: closer
  const d0 = Math.hypot(...c1.pos);
  await T.two([mid[0] - 30, mid[1]], [mid[0] + 30, mid[1]], [mid[0] - 110, mid[1]], [mid[0] + 110, mid[1]]);
  let c2 = (await st()).cam;
  ok('a pinch zooms', Math.abs(Math.hypot(...c2.pos) - d0) > 1, [d0, Math.hypot(...c2.pos)]);
  // twist
  await T.two([mid[0] - 80, mid[1]], [mid[0] + 80, mid[1]], [mid[0] - 70, mid[1] + 40], [mid[0] + 70, mid[1] - 40]);
  const c3 = (await st()).cam;
  ok('a twist turns the view', Math.abs(c3.yaw - c2.yaw) > 0.2, [c2.yaw, c3.yaw]);
  // two fingers up together: tilts
  await T.two([mid[0] - 60, mid[1] + 40], [mid[0] + 60, mid[1] + 40], [mid[0] - 60, mid[1] - 60], [mid[0] + 60, mid[1] - 60], 14);
  const c4 = (await st()).cam;
  ok('two fingers up tilt the view', Math.abs(c4.pitch - c3.pitch) > 0.15, [c3.pitch, c4.pitch]);
  // double tap: closer
  const dd = Math.hypot(...c4.pos);
  // the fingers do not wait for the page: the second tap is sent while the first is still being handled
  // (its pick, its card), as on a phone, where a slow page gets both taps with their own times
  // 6.8: each touch carries the time it happened, as a phone stamps it: on a busy build machine the second tap was
  // otherwise handed over more than 330 ms after the first (failed twice on builds 119 and 120)
  const fire = (type, pts, ts) => { T.touch(type, pts, ts).catch(() => {}); };
  const tt = Date.now();
  fire('touchStart', [mid], tt); await wait(30); fire('touchEnd', [], tt + 30); await wait(90);
  fire('touchStart', [mid], tt + 120); await wait(30); await T.touch('touchEnd', [], tt + 150); await wait(300);
  // (the glide closer lasts 320 ms, but on the build machine a frame of the view can take most of a second: build 131
  // read the camera before its first step; wait for it to move, up to 10 s)
  await p.waitForFunction(([d, q]) => { const c = RP.cam.state(); return Math.hypot(...c.pos) < d - 0.5 || Math.hypot(c.pos[0] - q[0], c.pos[1] - q[1], c.pos[2] - q[2]) > 1; }, [dd, c4.pos], { timeout: 10000 }).catch(() => null);
  await wait(600);
  const c5 = (await st()).cam;
  ok('a double tap comes closer', Math.hypot(...c5.pos) < dd - 0.5 || Math.hypot(c5.pos[0] - c4.pos[0], c5.pos[1] - c4.pos[1], c5.pos[2] - c4.pos[2]) > 1, [dd, Math.hypot(...c5.pos)]);
  // the Turn pad
  const tp = await p.locator('#turnPad').boundingBox();
  await drag(tp.x + tp.width / 2, tp.y + tp.height / 2, tp.x + tp.width / 2 - 120, tp.y + tp.height / 2, 12);
  const c6 = (await st()).cam;
  ok('the Turn pad turns the view', Math.abs(c6.yaw - c5.yaw) > 0.3, [c5.yaw, c6.yaw]);
  ok('the camera never went inside a block', await p.evaluate(() => { const c = RP.cam.state(), x = c.pos[0] * 1000, y = -c.pos[2] * 1000, z = c.pos[1] * 1000; return !RP.app.state.res.W.list.some((w) => w.shape === 'prism' && z < w.z1 && z > w.z0 && RP.geo.inPoly(w.poly, x, y)); }));
  ok('none of it moved a block', JSON.stringify(await p.evaluate(() => RP.app.state.plan.blocks)) === plan0);
  // 6.3: a pinch that turns the fingers a little (4 degrees) zooms and does not turn the view
  await p.evaluate(() => RP.app.select(null)); await wait(200);
  const cw0 = (await st()).cam;
  await T.two([mid[0] - 110, mid[1] + 6], [mid[0] + 110, mid[1] - 6], [mid[0] - 40, mid[1] - 1], [mid[0] + 40, mid[1] + 1], 10);
  const cw1 = (await st()).cam;
  ok('a pinch with a slight twist does not turn the view', Math.abs(cw1.yaw - cw0.yaw) < 1e-6 && Math.abs(Math.hypot(...cw1.pos) - Math.hypot(...cw0.pos)) > 0.3, [cw0.yaw, cw1.yaw]);
  // a quick flick: the view glides on after the finger lifts; a finger on the view stops it
  // the touches carry their own times, 16 ms apart, as a phone's do: a busy page (the build machine) handles
  // them later than that, and a flick is measured by these times
  const flick = async () => {
    const y = vr.y + vr.height * 0.45, t0 = Date.now();
    await T.touch('touchStart', [[vr.x + 120, y]], t0);
    for (let i = 1; i <= 6; i++) await T.touch('touchMove', [[vr.x + 120 + i * 28, y]], t0 + i * 16);
    await T.touch('touchEnd', [], t0 + 6 * 16 + 8);
  };
  await flick();
  const fa = (await st()).cam; await wait(450); const fb = (await st()).cam;
  ok('a quick flick glides on after the finger lifts', Math.hypot(fb.pos[0] - fa.pos[0], fb.pos[2] - fa.pos[2]) > 0.2, [fa.pos, fb.pos]);
  await wait(900);
  await flick(); await wait(60);
  // a finger put down and held still, on the ground (on a block, held, it would lift the block)
  const still = await p.evaluate(([w, h]) => { for (const [fx, fy] of [[0.5, 0.2], [0.25, 0.25], [0.75, 0.25], [0.5, 0.45], [0.2, 0.6], [0.8, 0.6]]) { const hit = RP.scene.pick(w * fx, h * fy); if (!hit || hit.kind === 'ground') return [w * fx, h * fy]; } return [w * 0.5, h * 0.2]; }, [vr.width, vr.height]);
  await T.touch('touchStart', [[vr.x + still[0], vr.y + still[1]]]); await wait(40);
  const fc = (await st()).cam; await wait(150); const fd = (await st()).cam;
  await T.touch('touchEnd', []); await wait(400);
  ok('a finger on the view stops the glide', Math.hypot(fd.pos[0] - fc.pos[0], fd.pos[2] - fc.pos[2]) < 1e-6, [fc.pos, fd.pos]);
  await p.evaluate(() => RP.app.select(null)); await wait(200);
  // a tap on the Turn pad: a quarter turn
  const tq0 = (await st()).cam.yaw, tpb = await p.locator('#turnPad').boundingBox();
  await tap(tpb.x + tpb.width / 2, tpb.y + tpb.height / 2); await wait(500);
  // (the quarter turn lasts 460 ms; on the build machine build 131 read it two thirds of the way: wait for it, up to 10 s)
  await p.waitForFunction((y0) => { const y = RP.cam.state().yaw; return Math.abs(Math.abs(Math.atan2(Math.sin(y - y0), Math.cos(y - y0))) - Math.PI / 2) < 0.01; }, tq0, { timeout: 10000 }).catch(() => null);
  const tq1 = (await st()).cam.yaw, turnedQ = Math.abs(Math.atan2(Math.sin(tq1 - tq0), Math.cos(tq1 - tq0)));
  ok('a tap on the Turn pad turns the view a quarter', Math.abs(turnedQ - Math.PI / 2) < 0.01, [tq0, tq1]);
  // zoom right in on a wall: the camera stops before it
  const W = await T.blocks();
  const n1 = W.find((b) => b.kind === 'neighbour');
  for (let i = 0; i < 6; i++) await T.two([mid[0] - 20, mid[1]], [mid[0] + 20, mid[1]], [mid[0] - 150, mid[1]], [mid[0] + 150, mid[1]], 8);
  ok('zooming in hard never goes inside', await p.evaluate(() => { const c = RP.cam.state(), x = c.pos[0] * 1000, y = -c.pos[2] * 1000, z = c.pos[1] * 1000; return !RP.app.state.res.W.list.some((w) => w.shape === 'prism' && z < w.z1 && z > w.z0 + 1 && RP.geo.inPoly(w.poly, x, y)); }), n1 && n1.id);
  // 6.12 (his video of 10 Dec: zoomed in on the table, the view would not tilt to a side view): two fingers up, the
  // way fingers really move (a little apart, a little sideways), tilt; close over our roof the camera swings down to eye
  // height, then turns where it is to look level and up; two fingers down bring it back up
  await p.evaluate(() => { const H = RP.app.state.res.W.house; RP.cam.setState({ yaw: Math.PI, pitch: 0.8, pos: [H.c[0] / 1000, H.top / 1000 + 6, -H.c[1] / 1000 - 1] }); });
  await wait(400);
  const eye = () => p.evaluate(() => { const c = RP.cam.state(), x = c.pos[0] * 1000, y = -c.pos[2] * 1000, z = c.pos[1] * 1000; return { pitch: c.pitch, z, pos: c.pos, over: z - RP.cam.floorAt(x, y, z) * 1000 }; });
  const upTwo = () => T.two([mid[0] - 70, mid[1] + 35], [mid[0] + 70, mid[1] + 39], [mid[0] - 73, mid[1] - 35], [mid[0] + 72, mid[1] - 30], 10);
  const e0 = await eye();
  await upTwo();
  const e1 = await eye();
  ok('two fingers up, a little apart and sideways, still tilt the view', e1.pitch < e0.pitch - 0.25, [e0.pitch, e1.pitch]);
  let e2 = e1;
  for (let i = 0; i < 4 && e2.pitch > 0.06; i++) { await upTwo(); e2 = await eye(); }
  // the camera stops at eye height over the roof, or level with the spot under the fingers when that is higher
  ok('the view tilts to a side view, the camera never under eye height over the roof', e2.pitch < 0.1 && e2.over > 1490, e2);
  await upTwo();
  const e3 = await eye();
  ok('on from there it looks up, the camera where it was', e3.pitch < e2.pitch - 0.2 && Math.hypot(e3.pos[0] - e2.pos[0], e3.pos[1] - e2.pos[1], e3.pos[2] - e2.pos[2]) < 1e-3, [e2, e3]);
  for (let i = 0; i < 5; i++) await T.two([mid[0] - 70, mid[1] - 35], [mid[0] + 70, mid[1] - 35], [mid[0] - 70, mid[1] + 35], [mid[0] + 70, mid[1] + 35], 10);
  const e4 = await eye();
  ok('two fingers down tilt it back: looking down again, the camera up again', e4.pitch > 0.6 && e4.z > e2.z + 1000, [e2, e4]);
  ok('the camera never went inside a block on the way', await p.evaluate(() => { const c = RP.cam.state(), x = c.pos[0] * 1000, y = -c.pos[2] * 1000, z = c.pos[1] * 1000; return !RP.app.state.res.W.list.some((w) => w.shape === 'prism' && z < w.z1 && z > w.z0 && RP.geo.inPoly(w.poly, x, y)); }));
  // Fit and Play: the best view, worked out by the app, wherever the camera was
  const turned = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
  await T.opt('#btnFit'); await wait(900);
  let v = await p.evaluate(() => { const b = RP.views.best(RP.app.state.res, RP.views.how()); return { c: RP.cam.state(), b: { yaw: b.yaw, pitch: b.pitch, seen: b.seen } }; });
  ok('Fit goes to the best view of the roof', turned(v.c.yaw, v.b.yaw) < 1e-3 && Math.abs(v.c.pitch - v.b.pitch) < 1e-3 && v.b.seen > 0.8, v);
  const g = await p.evaluate(() => { const t = RP.app.state.res.ours[0]; return RP.views.yawTo(t.v); });
  ok('it looks at the panels from the side they face', turned(v.c.yaw, g) < 1.4, [v.c.yaw, g]);
  await p.evaluate(() => RP.cam.setState({ yaw: -2.6, pitch: 0.15, pos: [-25, 4, -20] }));
  await p.evaluate(() => RP.app.play(true)); await wait(1100); await p.waitForFunction(() => !RP.cam.gliding(), null, { timeout: 9000 }).catch(() => {}); await p.evaluate(() => RP.app.play(false));
  v = await p.evaluate(() => { const b = RP.views.best(RP.app.state.res, RP.views.how(true)); return { c: RP.cam.state(), b: { yaw: b.yaw, pitch: b.pitch } }; });
  ok('playing the day turns the view to the best angle for the shadows', turned(v.c.yaw, v.b.yaw) < 1e-3 && Math.abs(v.c.pitch - v.b.pitch) < 1e-3, v);
  // the Steel view: a worker under the panels for scale
  await T.opt('#btnSteel'); await wait(500);
  const man = await p.evaluate(() => { let n = 0; RP.scene.three.scene.traverse((o) => { if (o.isMesh && !o.userData.kind && o.parent && o.parent.type === 'Group' && o.parent.parent && o.parent.children.length > 20) n++; }); return { n, spot: RP.views.personSpot(RP.app.state.res, 'under') }; });
  ok('the Steel view shows a worker standing under the panels', man.n >= 20 && man.spot && man.spot.under, man);
  await T.opt('#btnSteel'); await wait(300);
  // Top: a flat plan, straight down with no perspective. The fingers work in it as in 3D.
  await p.evaluate(() => RP.app.select(null)); await wait(300);
  await T.opt('#btnTop'); await wait(1000);
  const fl = await p.evaluate(() => ({ flat: RP.scene.isFlat(), pitch: RP.cam.state().pitch }));
  ok('Top shows a flat plan', fl.flat && fl.pitch > 1.56, fl);
  const W0 = await T.blocks(), house0 = find(W0, 'house'), ac0 = find(W0, 'ac');
  const acS = await T.scr(ac0.c[0], ac0.c[1], ac0.top);
  await tap(...acS);
  ok('a tap picks in the flat plan', ((await st()).sel || {}).id === ac0.id, (await st()).sel);
  const dir = house0.c[0] >= ac0.c[0] ? 1 : -1;
  await drag(acS[0], acS[1], acS[0] + dir * 40, acS[1], 12);
  const ac1 = (await T.blocks()).find((b) => b.id === ac0.id);
  ok('a drag moves the picked block the way the finger went', (ac1.c[0] - ac0.c[0]) * dir > 400 && Math.abs(ac1.c[1] - ac0.c[1]) < 400, [ac0.c, ac1.c]);
  await p.locator('#btnUndo').click(); await wait(400);
  await p.evaluate(() => RP.app.select(null)); await wait(300);
  // the shade is counted again after the undo: on a slow machine that work would fall into the slide
  await p.waitForFunction(() => !RP.app.state.busy && !RP.app.state.shadeDue, null, { timeout: 30000 }); await wait(200);
  const f0 = [vr.x + vr.width * 0.3, vr.y + vr.height * 0.5], f1 = [f0[0] + 90, f0[1] - 60];
  const gp = await p.evaluate(([x, y]) => RP.scene.pick(x, y).p, [f0[0] - vr.x, f0[1] - vr.y]);
  // the finger stops before it lifts, as when a person puts a point where they want it
  await T.touch('touchStart', [f0]); await wait(30);
  for (let i = 1; i <= 10; i++) { await T.touch('touchMove', [[f0[0] + ((f1[0] - f0[0]) * i) / 10, f0[1] + ((f1[1] - f0[1]) * i) / 10]]); await wait(18); }
  await wait(160); await T.touch('touchEnd', []); await wait(600);
  const gs = await T.scr(gp[0], gp[1], gp[2]);
  ok('one finger slides the flat plan: the point under the finger stays under it', !!gs && Math.hypot(gs[0] - f1[0], gs[1] - f1[1]) < 4 && (await p.evaluate(() => RP.scene.isFlat())), { gp, gs, f1 });
  const y0 = (await st()).cam.pos[1];
  await T.two([mid[0] - 30, mid[1]], [mid[0] + 30, mid[1]], [mid[0] - 100, mid[1]], [mid[0] + 100, mid[1]]);
  const z1 = await p.evaluate(() => ({ flat: RP.scene.isFlat(), y: RP.cam.state().pos[1] }));
  ok('a pinch zooms the flat plan and it stays flat', z1.flat && z1.y < y0 - 1, [y0, z1]);
  await T.two([mid[0] - 60, mid[1] + 40], [mid[0] + 60, mid[1] + 40], [mid[0] - 60, mid[1] - 60], [mid[0] + 60, mid[1] - 60], 14);
  const t1 = await p.evaluate(() => ({ flat: RP.scene.isFlat(), pitch: RP.cam.state().pitch }));
  ok('two fingers up tilt it back to 3D', !t1.flat && t1.pitch < 1.45, t1);
  ok('none of the flat plan moved a block', JSON.stringify(await p.evaluate(() => RP.app.state.plan.blocks)) === plan0);
}

/* 6.5 (Bharat, 8 Dec 22:15 and 9 Dec 04:10): a system is the sum of its tables, each with its own set,
   panels and column height; nothing placed by hand is replaced without a question; two solid things
   never share the same space; the house locked in place; things around the house by their distance in
   metres and their direction. */
async function build65(T) {
  const { p, st, wait } = T;
  const calm = () => p.waitForFunction(() => RP.app.state.res && !RP.app.state.busy && !RP.app.state.shadeDue, null, { timeout: 40000 }).then(() => wait(300));
  await T.open('demo=1&tab=solar');
  await calm();
  // 6.17.0: the tables of the system as a table under the Layout cell, Add table its last row
  const lay0 = await p.evaluate(() => document.querySelector('#tray [data-lay]').innerText.replace(/\s+/g, ' ').trim());
  let tiles = await p.evaluate(() => [...document.querySelectorAll('#tray .sv-tb .sv-tr')].map((x) => [...x.children].map((c) => c.textContent.trim()).filter(Boolean).join('|')).concat([...document.querySelectorAll('#tray .sv-tb .sv-add button')].map((x) => x.textContent.trim())));
  ok('Solar: Layout, then the system\'s tables with their panels, shade and generation, then Add table', lay0 === 'Layout Auto · optimised Options' && tiles.length === 3 && /^Table 1\|6\|\d\|[\d,]+$/.test(tiles[0]) && tiles[1] === 'Add table' && tiles[2] === 'Sizes that fit', [lay0, tiles]);
  // Add table: at its optimised position, never on Table 1 (6.16.0); 6.17.0: not locked, and the system size follows
  await p.locator('#tray [data-add="table"]').click(); await wait(500); await calm();
  let tb = (await T.tables()).filter((t) => t.ours);
  const s0 = await st();
  ok('Add table adds a table at its optimised position: both fit, none locked, the system size is the panels on the roof', tb.length === 2 && tb.every((t) => t.ok) && s0.solar === 'auto' && s0.target && s0.target.panels === tb.reduce((n, t) => n + t.count, 0), [tb.map((t) => [t.size, t.ok, t.why]), s0.target]);
  const t1 = tb[0].id, t2 = tb[1].id;
  ok('the new table is picked, its card open', ((await st()).sel || {}).id === t2);
  const cells = await p.evaluate(() => [...document.querySelectorAll('#tray .cards .cd')].map((c) => c.querySelector('small').textContent));
  ok('the card of a table: its set, panels, column height, panel height, facing, walls, columns and civil blocks', cells.slice(0, 5).join() === 'Table size,Panels,Column height,Panel height,Azimuth' && cells.slice(-2).join() === 'Columns and civil blocks,Parts list' && cells.filter((c) => /^Blocks to wall/.test(c)).length === 2, cells);
  ok('placed by the app, the card needs no Position cell: its head says Fits', await p.evaluate(() => !document.querySelector('#tray > .sv-row[data-lay]') && / · Fits/.test(document.querySelector('#tray .selhead .m span').textContent)));
  await p.evaluate(() => RP.app.select(null)); await wait(300);
  // 6.17.0: the panels placed are the system size now (6.5 showed "panels of 6" in amber and a check)
  ok('the system size follows the tables: nothing in amber, no check about the count', await p.evaluate(() => { const n = document.querySelector('#tray [data-count]'), s = RP.app.state; return !!n && n.dataset.count === 'ok' && s.res.count === s.res.want && !s.res.issues.some((i) => /panels placed; \d+ needed/.test(i.text)); }));
  // a column height of its own, on Table 2 only; standard on Table 1
  await p.evaluate((id) => RP.app.select({ kind: 'table', id }), t2); await wait(500);
  await T.cell('Column height').click(); await wait(500);
  await p.locator('.sheet.in .kp-pre .chip', { hasText: /^\+300$/ }).click(); await wait(600); await calm();
  let h = await p.evaluate(([a, b]) => { const g1 = RP.app.table(a), g2 = RP.app.table(b); return { e1: g1.t.extra, e2: g2.t.extra, c1: [g1.kg.colF, g1.kg.colB], c2: [g2.kg.colF, g2.kg.colB], f1: Math.round(g1.front), f2: Math.round(g2.front), cell: [...document.querySelectorAll('#tray .cards .cd')].map((c) => c.innerText.replace(/\n/g, ' / ')).find((x) => /^Column height/.test(x)) }; }, [t1, t2]);
  ok('Table 2 has columns 300 longer, Table 1 the standard 1,800 and 2,400', h.e1 === undefined && h.e2 === 300 && h.c1.join() === '1800,2400' && h.c2.join() === '2100,2700' && h.f2 === h.f1 + 300 && /This table: \+300 mm/.test(h.cell), h);
  ok('a table with its own column height is kept as built: locked, Position says why', await p.evaluate((id) => RP.app.table(id).t.locked === 'set' && document.querySelector('#tray > .sv-row[data-lay]').innerText.replace(/\s+/g, ' ').trim() === 'Position Locked · own settings Unlock', t2));
  const sm = await p.evaluate(() => RP.doc.summary(RP.app.state.plan, RP.app.state.res).structure);
  ok('the design PDF gives the column heights per table, in mm (6.6)', /· Column height: Table 1 1,800 mm \(front\) and 2,400 mm \(rear\); Table 2 2,100 mm \(front\) and 2,700 mm \(rear\)$/.test(sm), sm);
  await T.cell('Column height').click(); await wait(500);
  await p.locator('.sheet.in .kp-link button', { hasText: 'Same as the system' }).click(); await wait(600); await calm();
  ok('Same as the system: Table 2 follows the system again', await p.evaluate((id) => RP.app.table(id).t.extra === undefined && RP.app.table(id).kg.colF === 1800, t2));
  // a table that does not fit: the reason and what solves it, each one tap
  await p.evaluate((id) => RP.app.change((pl) => { const t = pl.tables.find((x) => x.id === id); t.size = '2x5'; t.skip = []; t.cx = 4790; t.cy = 7000; pl.tables = pl.tables.filter((x) => x.ours === false || x.id === id); }, { keepPanels: true }), t2);
  await calm();
  await p.evaluate((id) => RP.app.select({ kind: 'table', id }), t2); await wait(600);
  let fx = await p.evaluate(() => ({ head: document.querySelector('.selhead').innerText, fixes: [...document.querySelectorAll('.btns.fix .bt')].map((b) => b.textContent) }));
  ok('a 5 kW set too low over the mumty: the reason in mm, longer columns offered, Position says it does not fit', /Too low over the staircase headroom: \d+ mm short/.test(fx.head) && /^Column extension \+[\d,]+ mm$/.test(fx.fixes[0]) && fx.fixes.length === 1 && (await p.evaluate(() => document.querySelector('#tray > .sv-row[data-lay]').dataset.lay)) === 'unfit', fx);
  await p.locator('.btns.fix [data-fix="raise"]').click(); await wait(600); await calm();
  ok('a tap on it: this table\'s columns longer, and it fits', await p.evaluate((id) => { const g = RP.app.table(id); return g.fit.ok && g.t.extra > 0 && g.t.extra <= 300; }, t2), await p.evaluate((id) => [RP.app.table(id).t.extra, RP.app.table(id).fit.why], t2));
  // 6.17.0: a new size with a locked table: it stays, the rest is laid out round it, without a question (6.5 asked)
  await p.evaluate(() => RP.app.select(null)); await wait(300);
  await p.locator('#tray .sv-seg [data-kw="6"]').click(); await wait(500);
  const asked65 = await p.evaluate(() => RP.ui.sheetOpen());
  await calm();
  ok('6 kW with Table 2 locked: no question, the table stays, the other panels are laid out round it', !asked65 && await p.evaluate((id) => { const s = RP.app.state, g = s.res.ours.find((x) => x.id === id); return s.plan.solar.target.kw === 6 && !!g && !!g.t.locked && s.res.count === 11 && s.res.ours.length >= 2 && s.res.ours.filter((x) => x.id !== id).every((x) => !x.t.locked); }, t2), await p.evaluate(() => RP.app.state.res.ours.map((g) => g.size + ':' + g.count + ':' + (g.t.locked || ''))));
  // panels moved from one table to another: Add or remove panels works on all our tables
  await p.evaluate(() => RP.app.change((pl) => { pl.tables = pl.tables.filter((x) => x.ours === false); pl.tables.push({ id: 'ta', ours: true, on: 'b1', cx: 2400, cy: 2445, az: 0, size: '2x3', skip: [1] }, { id: 'tb', ours: true, on: 'b1', cx: 6800, cy: 2445, az: 0, size: '2x3', skip: [] }); for (const t of pl.tables) if (t.ours !== false) t.locked = 'pos'; RP.solar.sizeFromTables(pl); }, { keepPanels: true }));
  await calm();
  const okTwo = await p.evaluate(() => RP.app.state.res.ours.map((g) => g.fit.ok + ':' + g.count).join());
  await p.evaluate(() => RP.app.select({ kind: 'table', id: 'tb' })); await wait(500);
  await T.cell('Panels').click(); await wait(600);
  const slots = await p.evaluate(() => [...document.querySelectorAll('.hd.slot')].map((n) => n.dataset.t + ':' + n.dataset.i));
  ok('Add or remove panels shows the empty places of every table of ours', slots.join() === 'ta:1', [okTwo, slots]);
  const q = await p.evaluate(() => RP.app.table('tb').panels.find((x) => !x.skip).mid);
  await T.tap(...(await T.scr(q[0], q[1], q[2]))); await wait(200); await calm();
  const sb = await boxOf(p, '.hd.slot[data-t="ta"][data-i="1"]');
  if (sb) await T.tap(sb.x + sb.width / 2, sb.y + sb.height / 2);
  await wait(300); await calm();
  const moved = await p.evaluate(() => ({ a: RP.app.table('ta').count, b: RP.app.table('tb').count, pc: document.querySelector('.pcount') && document.querySelector('.pcount').textContent }));
  ok('a panel taken off Table 2 and put on Table 1\'s empty place; the count is the system\'s', moved.a === 6 && moved.b === 5 && /^11 of 11 panels placed/.test(moved.pc), moved);
  await p.evaluate(() => { RP.app.setMode(null); RP.app.select(null); }); await wait(300);
  // two solid things never share the same space: the tank slid at roof level into the mumty stops at its wall
  await p.evaluate(() => RP.app.setTab('build')); await wait(300);
  await p.evaluate(() => RP.cam.fit(RP.app.fitBox(), { now: true })); await wait(400);
  await p.evaluate(() => RP.app.change((pl) => { const t = pl.blocks.find((b) => b.id === 'b3'); t.on = 'b1'; t.cx = 4600; t.cy = 10400; }));
  await calm();
  const B = async (id) => (await T.blocks()).find((b) => b.id === id);
  const m = await B('b2'), tk0 = await B('b3');
  let a = await T.scr(tk0.c[0], tk0.c[1], tk0.top), b = await T.scr(m.c[0], m.c[1], tk0.top - 1000);
  await T.drag(a[0], a[1], b[0], b[1], 16, 620); await calm();
  const tk1 = await B('b3');
  const clash = await p.evaluate(() => RP.plan.overlaps(RP.app.state.res.W).map(([x, y]) => x.id + '/' + y.id));
  ok('held and slid into the mumty, the tank stops against it, on the roof', tk1.on === 'b1' && tk1.c[0] < tk0.c[0] - 300 && !clash.length, [tk0.c, tk1.c, tk1.on, clash]);
  // pointed at the mumty's top, it goes up onto it, inside it
  a = await T.scr(tk1.c[0], tk1.c[1], tk1.top); b = await T.scr(m.c[0] + 300, m.c[1], m.top);
  await T.drag(a[0], a[1], b[0], b[1], 16, 620); await calm();
  const tk2 = await B('b3');
  ok('pointed at the mumty\'s top, the tank goes up onto it', tk2.on === 'b2' && !(await p.evaluate(() => RP.plan.overlaps(RP.app.state.res.W).length)), [tk2.c, tk2.on]);
  // a block that shares space (an old plan, a typed distance) is named in the checks and red
  await p.evaluate(() => RP.app.change((pl) => { const ac = pl.blocks.find((b) => b.id === 'b5'); const mu = RP.app.state.res.W.by.get('b2'); const dx = mu.c[0] - RP.app.state.res.W.by.get('b5').c[0], dy = mu.c[1] - RP.app.state.res.W.by.get('b5').c[1]; if (ac.pts) ac.pts = ac.pts.map((v) => [v[0] + dx, v[1] + dy]); else { ac.cx += dx; ac.cy += dy; } }));
  await calm();
  const named = await p.evaluate(() => ({ issues: RP.app.state.res.issues.map((i) => i.text).filter((t) => /overlaps/.test(t)), clash: RP.app.state.res.clash }));
  ok('an AC unit put inside the headroom: "The AC unit overlaps the staircase headroom. Move it clear." and red', named.issues.length === 1 && /^The AC unit overlaps the staircase headroom\. Move it clear\.$/.test(named.issues[0]) && named.clash.includes('b5'), named);
  await p.locator('#btnUndo').click(); await wait(400); await calm();
  // the house is locked: a hold and a slide on its roof move the view, not the house
  const H0 = await B('b1');
  let roof = null;
  for (const [dx, dy] of [[-2500, 500], [-2000, -2000], [2500, -1500], [-2500, -4000], [0, -4500], [3000, -4500], [-3000, 3000]]) { const s2 = await T.scr(H0.c[0] + dx, H0.c[1] + dy, H0.top); const k = s2 && await p.evaluate(([x, y]) => { const r = document.getElementById('view').getBoundingClientRect(), hh = RP.scene.pick(x - r.left, y - r.top); return hh && hh.kind === 'block' ? hh.id : null; }, s2); if (k === 'b1') { roof = [s2, [H0.c[0] + dx, H0.c[1] + dy]]; break; } }
  ok('a bare spot on the roof to hold', !!roof);
  if (roof) {
    const cam0 = await p.evaluate(() => JSON.stringify(RP.cam.state().pos));
    const to = await T.scr(roof[1][0], roof[1][1] - 2500, H0.top);
    await T.drag(roof[0][0], roof[0][1], to[0], to[1], 12, 620); await calm();
    const lockMsg = await p.evaluate(() => [...document.querySelectorAll('.toast')].map((x) => x.textContent).join());
    ok('locked: the house stays where it is, the view moves, and it says how to unlock it', (await B('b1')).c.join() === H0.c.join() && cam0 !== await p.evaluate(() => JSON.stringify(RP.cam.state().pos)) && /^House position is locked\. To unlock: App settings/.test(lockMsg), lockMsg);
    // App settings, Buildings, House position: Can be moved
    await p.evaluate(() => RP.share.settings('build')); await wait(600);
    await p.locator('.sheet.in .kv', { hasText: 'House position' }).click(); await wait(500);
    await p.locator('.sheet.in .c', { hasText: 'Can be moved' }).click(); await wait(700);
    for (let i = 0; i < 3 && await p.evaluate(() => RP.ui.sheetOpen()); i++) { await p.evaluate(() => RoofApp.back()); await wait(400); }
    await p.evaluate(() => { RP.app.select(null); RP.cam.fit(RP.app.fitBox(), { now: true }); }); await wait(500); await calm();
    const s3 = await T.scr(roof[1][0], roof[1][1], H0.top), to3 = await T.scr(roof[1][0], roof[1][1] - 2500, H0.top);
    await T.drag(s3[0], s3[1], to3[0], to3[1], 12, 620); await calm();
    const H2 = await B('b1');
    ok('App settings, House position, Can be moved: then a hold moves the house', !(await p.evaluate(() => RP.app.S.lockHouse)) && Math.hypot(H2.c[0] - H0.c[0], H2.c[1] - H0.c[1]) > 500, [H0.c, H2.c]);
    await p.evaluate(() => { RP.app.S.lockHouse = true; RP.app.saveSettings(); });
  }
  // a mobile tower by its distance from our house in metres, and its direction
  await p.evaluate(() => { RP.app.select(null); RP.build.addHere('tower'); }); await wait(800); await calm();
  const tw = await p.evaluate(() => ({ id: RP.app.state.sel.id, cells: [...document.querySelectorAll('#tray .cards .cd')].map((c) => c.innerText.replace(/\n/g, ' / ')) }));
  ok('the card of a mobile tower: distance from our house in metres, its direction from north', tw.cells.some((x) => /^Distance from the house \/ \d+\.\d m( \/|$)/.test(x)) && tw.cells.some((x) => /^Direction from the house \/ \d+° [NESW]+( \/ from north)?$/.test(x)) && !tw.cells.some((x) => /^Gap to wall/.test(x)), tw.cells);
  await T.cell('Distance from the house').click(); await wait(500);
  // (a slow build machine opened the pad after the read: wait for it, as for every pad read at once)
  await p.waitForSelector('.sheet.in .kp-seg .on', { timeout: 15000 }).catch(() => null);
  const unit = await p.evaluate(() => (document.querySelector('.sheet.in .kp-seg .on') || {}).textContent);
  await T.press(['2', '5']); await calm();
  const fh = await p.evaluate((id) => RP.plan.fromHouse(RP.app.state.res.W, RP.app.block(id)), tw.id);
  ok('typed in metres: 25 m from our house, the direction kept', unit === 'm' && Math.abs(fh.d - 25000) < 2, [unit, fh]);
}

/* 6.6 (Bharat, 8 Dec 22:15, 9 Dec 04:10 and 09:39): the annual shade analysis in the Sun tab and on the
   PDF; the column heights in mm; measuring around the house in How to use, and the distance of a thing
   round the house as the gap to its nearest side; the 2 kW set offered by a setting. */
async function build66(T) {
  const { p, wait } = T;
  const calm = () => p.waitForFunction(() => RP.app.state.res && !RP.app.state.busy && !RP.app.state.shadeDue, null, { timeout: 40000 }).then(() => wait(300));
  await T.open('demo=1&example=around&tab=sun');
  await calm();
  await p.waitForFunction(() => !!RP.app.yearNow(), null, { timeout: 60000 }); await wait(500);
  // 6.16.0: a link beside The year; what shades the panels is on the tab itself
  const row = await p.locator('#tray [data-year]').innerText(), objs = await p.evaluate(() => [...document.querySelectorAll('#tray [data-objects] .kv')].map((x) => x.innerText.replace(/\n/g, ' / ')));
  // (6.14: the roof measured inside the parapet, 300 wider and longer inside than before: the auto layout keeps the
  // table out of the neighbour's winter morning shadow; the numbers below are of that layout)
  ok('Sun: Annual shade analysis beside The year; the tower on the tab with its periods and hours', /^Annual shade analysis/.test(row.trim()) && /^Mobile tower \/ 4 Feb to 2 Apr, 10 Sep to 7 Nov · 10:50 am to 12:40 pm \/ 9 panels · up to 1 h 30 min$/.test(objs[0]), [row, objs]);
  ok('21 December finds no panel in shade; the tower is found by the year alone', await p.evaluate(() => RP.app.state.res.shade.decPanels === 0));
  await p.locator('#tray [data-year]').click(); await wait(900);
  const sh = await p.evaluate(() => ({ st: (document.querySelector('.sheet.in .yr-st') || {}).innerText, cv: !!document.querySelector('.sheet.in canvas.yr-chart'), rows: [...document.querySelectorAll('.sheet.in .kv[data-obj]')].map((x) => x.innerText.replace(/\n/g, ' / ')) }));
  ok('its sheet: the statement, the chart, the tower with its periods, hours, panels and longest a day', /Shade between 9 am and 3 pm for about 5 months a year/.test(sh.st) && /30 Dec to 2 Apr, 10 Sep to 7 Nov/.test(sh.st) && sh.cv && /^Mobile tower \/ 4 Feb to 2 Apr, 10 Sep to 7 Nov · 10:50 am to 12:40 pm \/ 9 of 9 panels · 1 h 30 min$/.test(sh.rows[0]) && /^Lightning arrester \/ Thin shadow line · All year · 12:50 pm to 3 pm \/ 1 of 9 panels · 2 h 20 min$/.test(sh.rows[2]), sh);
  await p.locator('.sheet.in .kv[data-obj]').first().click(); await wait(900); await calm();
  const v = await p.evaluate(() => ({ day: RP.app.state.plan.view.day, time: RP.app.state.plan.view.time, chip: (document.querySelector('#tray .row .chip.on') || {}).textContent }));
  ok('a tap on the tower: the Sun tab on its worst day and hour, a chip for that day', /^(2|3|4|9|10)-\d+$/.test(v.day) && v.time >= 10.8 && v.time <= 12.7 && /^\d+ (Feb|Mar|Apr|Sep|Oct)$/.test(v.chip || ''), v);
  // the PDF (6.6.1): the shade page as before, with its numbers, then the analysis on a page of its own
  const pdf = await p.evaluate(async () => { const l = await RP.doc.build(), sh = l.find((q) => q.title === 'Sun and shade') || { marks: {} }, yr = l.find((q) => q.title === 'Annual shade analysis') || { marks: {} }; return { titles: l.map((q) => q.title), year: !!yr.marks.year, months: !!sh.marks.months, shYear: !!sh.marks.year, end: [sh.marks.end, yr.marks.end] }; });
  ok('the PDF: the Sun and shade page with its numbers, then the Annual shade analysis on a page of its own; 12 pages', pdf.titles.length === 12 && pdf.year && pdf.months && !pdf.shYear && pdf.titles[9] === 'Sun and shade' && pdf.titles[10] === 'Annual shade analysis' && pdf.end.every((e) => e > 600 && e <= 1634 + 34), pdf);
  // design checks that do not fit under the shade page's numbers go to the end of the analysis page
  const chk = await p.evaluate(async () => {
    const res = RP.app.state.res, was = res.issues.slice();
    for (let i = 1; i <= 6; i++) res.issues.push({ level: 'warn', text: 'Test check ' + i + ': table 2 stands 120 mm past wall 3 of the house, as measured on site.' });
    const one = async () => { const l = await RP.doc.build(), m = (t) => (l.find((q) => q.title === t) || { marks: {} }).marks; return { sh: m('Sun and shade').checks || 0, yr: m('Annual shade analysis').checks || 0, notes: m('Notes and approval').checks || 0, end: [m('Sun and shade').end, m('Annual shade analysis').end] }; };
    try { const last = await one(); RP.app.S.approval = 'none'; const none = await one(); return { last, none }; } finally { RP.app.S.approval = 'last'; res.issues.length = 0; was.forEach((q) => res.issues.push(q)); }
  });
  ok('design checks that do not fit on the Sun and shade page: before the approval, or at the end of the analysis page without it; every page within its frame', chk.last.sh + chk.last.notes === 6 && chk.last.notes > 0 && !chk.last.yr && chk.none.sh + chk.none.yr === 6 && chk.none.yr > 0 && chk.last.end.concat(chk.none.end).every((e) => e <= 1634 + 34), chk);   // marks.end: where a next line would start
  const sm = await p.evaluate(() => RP.doc.summary(RP.app.state.plan, RP.app.state.res).structure);
  ok('the structure with its column heights in mm, as a specification', /· Column height 1,800 mm \(front\) and 2,400 mm \(rear\)$/.test(sm) && !/standard/.test(sm), sm);
  await p.evaluate(() => RP.share.settings('pdf')); await wait(500);
  await p.locator('.sheet.in .kv', { hasText: 'Annual shade analysis' }).click(); await wait(450);
  await p.locator('.sheet .c', { hasText: /^Not shown/ }).last().click(); await wait(700);
  const off = await p.evaluate(async () => { const l = await RP.doc.build(); return { S: RP.app.S.pdfYear, titles: l.map((q) => q.title), months: l.some((q) => q.marks.months) }; });
  ok('App settings, Design PDF and video, Annual shade analysis, Not shown: 11 pages, no analysis page', off.S === false && off.titles.length === 11 && !off.titles.includes('Annual shade analysis') && off.months, off);
  await p.evaluate(() => { RP.app.S.pdfYear = true; RP.app.saveSettings(); RoofApp.back(); }); await wait(400);
  const msg = await p.evaluate(() => RP.report.message(RP.app.state.plan, RP.app.S, RP.app.state.res, RP.app.yearNow()));
  ok('the message for the customer says the shade over the year, the main line of the app (7.0.0)', /\n\u26C5 Up to \d+ of 9 panels partly shaded, \d+ \w+ to \d+ \w+( and \d+ \w+ to \d+ \w+)*\n/.test(msg), msg);
  // 6.17.3: Training, the guide Site measurement (in place of Measuring the surroundings of How to use)
  await p.evaluate(() => RP.trainui.open('guides')); await wait(500);
  await p.locator('.sheet.in .kv[data-guide=measure]').click(); await wait(900);
  const g = await p.evaluate(() => ({ title: (document.querySelector('.sheet.in h2') || {}).textContent, figs: document.querySelectorAll('.sheet.in img.gd-fig').length, text: document.querySelector('.sheet.in').innerText }));
  ok('Training, Site measurement: its four drawings (7.0.0: three), the measuring position, the distance in any direction', g.title === 'Site measurement' && g.figs === 4 && /at the centre of the roof/.test(g.text) && /from the corner when the object is beyond a corner/.test(g.text) && /Measure distance/.test(g.text), [g.title, g.figs]);
  await p.evaluate(() => RoofApp.back()); await wait(400);
  // a mobile tower: its distance is the gap from our house to its nearest side
  const tw = await p.evaluate(() => { const W = RP.app.state.res.W, w = W.list.find((x) => x.kind === 'tower'), f = RP.plan.fromHouse(W, w); return { id: w.id, d: f.d, b: f.bearing, gap: Math.round(RP.geo.polyDist(W.house.poly, w.poly)) }; });
  ok('a mobile tower: its distance from our house is the gap to its nearest side', Math.abs(tw.d - tw.gap) <= 1 && tw.d > 1000, tw);
  await p.evaluate((id) => { RP.app.setTab('build'); RP.app.select({ kind: 'block', id }); }, tw.id); await wait(600);
  await T.cell('Distance from the house').click(); await p.waitForSelector('.sheet.in .sheet-head .small', { timeout: 15000 }).catch(() => {}); await wait(300);
  const pad = await p.evaluate(() => ({ sub: (document.querySelector('.sheet.in .sheet-head .small') || {}).textContent, link: (document.querySelector('.sheet.in .kp-link button') || {}).textContent }));
  ok('its pad says what is measured, with How to measure', pad.sub === 'The shortest gap from the outer wall of the house to the nearest side of the mobile tower: perpendicular to the facing wall, or from the corner when it is beyond a corner.' && pad.link === 'How to measure', pad);
  await T.press(['2', '0']); await calm();
  const tw2 = await p.evaluate((id) => RP.plan.fromHouse(RP.app.state.res.W, RP.app.block(id)), tw.id);
  ok('20 m typed: 20 m from our house, the direction kept', Math.abs(tw2.d - 20000) <= 2 && Math.abs(((tw2.bearing - tw.b + 540) % 360) - 180) < 0.3, [tw, tw2]);
  await T.cell('Direction from the house').click(); await wait(500);
  await p.locator('.sheet.in .bt', { hasText: "Use the phone's compass" }).click(); await wait(600);
  const cmp = await p.evaluate(() => ({ h: (document.querySelector('.tool .top h2') || {}).textContent, s: (document.querySelector('.tool .top p') || {}).textContent }));
  ok('the phone\'s compass for the tower: its own title, stand in the middle of our roof', cmp.h === 'Direction of the mobile tower' && /^Stand at the centre of the roof\./.test(cmp.s || ''), cmp);
  await p.locator('.tool .top .x').click(); await wait(400);
  // the 4-panel table: a set of the type with its own switch (Structures, ASK 6 × 8 ft · HDG, Tables, 4-panel); 6.14.2 (Bharat,
  // 11 Dec: "switch it on we can install 4 panels plant too"): offered by default
  ok('the 4-panel table is offered by default', await p.evaluate(() => RP.kitui.twoOffered()));
  await p.evaluate(() => RP.structui.set('ask-150-hdg', '2x2')); await wait(600);
  await p.locator('.sheet.in [data-sw="offered"]').click(); await wait(600);
  const two = await p.evaluate(() => { const q = RP.plan.newPlan(RP.app.S, { l: 9000, w: 12000, floors: 2, faces: 180 }); return { on: RP.kitui.twoOffered(), sizes: RP.solar.sizesOf(q), sw: !!document.querySelector('.sheet.in [data-sw="offered"] .sx-sw.on') }; });
  ok('App settings, Structure types, the 4-panel table, Offered in plans off: new plans do not have it', !two.on && two.sizes[0] === '2x3' && !two.sw, two);
  await p.locator('.sheet.in [data-sw="offered"]').click(); await wait(500);
  ok('and Offered again', await p.evaluate(() => RP.kitui.twoOffered()));
  await p.evaluate(() => { while (document.querySelector('.sheet.in')) RoofApp.back(); });
}

/* 6.3: the Build tab. A balcony hangs on a wall and slides along the walls; a pole is set down outside
   the house, picked by a touch beside it and moved by its handle; a hoarding stands on legs; nothing in
   the trays is cut at the edge of the screen; no empty message pill. */
/* 6.6.2 (Bharat, 9 Dec, 19:14): the 4 kW set in the ZAM kit, in a plan made before too; the table's card says
   Add or remove panels and shows which places are empty; the panels placed made the system size by one tap. */
async function build662(T) {
  const { p, wait } = T;
  const calm = () => p.waitForFunction(() => RP.app.state.res && !RP.app.state.busy && !RP.app.state.shadeDue, null, { timeout: 40000 }).then(() => wait(300));
  // settings saved before 6.6.2 keep the ZAM kit of that day: the 4 kW set is put into it
  await T.open('demo=1&tab=solar'); await calm();
  // (6.13.0: and their kit becomes the two structure types, named ASK 6 × 8 ft · HDG and · ZAM since 6.18.0)
  const mig = await p.evaluate(async () => {
    const s = JSON.parse(JSON.stringify(RP.app.S)); s.version = 9; delete s.types; delete s.typeId; s.kit = JSON.parse(JSON.stringify(RP.kit.KIT)); s.kit.sets.zam.sizes = ['2x3', '2x5'];
    await RP.store.set('settings5', s); await RP.app.loadSettings();
    const T = RP.types, S = RP.app.S, now = { v: S.version, zam: T.offered(T.byId(S, 'ask-160-zam')), hdg: T.offered(T.byId(S, 'ask-150-hdg')), kit: 'kit' in S, def: S.typeId };
    await RP.store.set('settings5', null); await RP.app.loadSettings();
    return now;
  });
  ok('settings saved before 6.6.2: the 4 kW set is in the ZAM type; the kit is now the two types', mig.v === 16 && mig.zam.join() === '2x2,2x3,2x4,2x5' && mig.hdg.join() === '2x2,2x3,2x4,2x5' && !mig.kit && mig.def === 'ask-150-hdg', mig);
  // a ZAM plan as made before 6.6.2 (its own kit lists the 3 and 5 kW sets), asked for 4 kW
  await p.evaluate(() => RP.app.change((pl) => { pl.solar.kit = JSON.parse(JSON.stringify(RP.kit.KIT)); pl.solar.structure.set = 'zam'; pl.solar.kit.sets.zam.sizes = ['2x3', '2x5']; delete pl.solar.sets; }));
  await calm();
  await p.locator('#tray .sv-seg [data-kw="4"]').click(); await wait(1200); await calm();
  let g = (await T.tables()).filter((x) => x.ours);
  ok('4 kW on ZAM: the 4 kW set, 7 panels', g.length === 1 && g[0].size === '2x4' && g[0].count === 7, g.map((x) => [x.size, x.count]));
  ok("the plan's own kit is not changed for it", await p.evaluate(() => RP.app.state.plan.solar.kit.sets.zam.sizes.join() === '2x3,2x5'));
  await p.locator('#tray .sv-tr', { hasText: 'Table 1' }).first().click(); await wait(800);
  const card = await p.evaluate(() => ({ sets: [...document.querySelectorAll('#tray .setpick button')].map((b) => b.innerText.replace(/\s+/g, ' ').trim() + (b.classList.contains('on') ? ' *' : '')), pan: (document.querySelector('#tray [data-panels]') || {}).innerText, map: [...document.querySelectorAll('#tray [data-panels] .pmap i')].map((i) => (i.classList.contains('on') ? 1 : 0)).join(''), chip: !!document.querySelector('#tray [data-act="panels"]'), wide: (() => { const c = document.querySelector('#tray [data-panels]'), t = document.getElementById('tray'); return c ? Math.round(c.getBoundingClientRect().width) >= Math.round(t.getBoundingClientRect().width) - 26 : false; })(), seen: (() => { const c = document.querySelector('#tray [data-panels]'), t = document.getElementById('tray'); return c ? c.getBoundingClientRect().bottom <= t.getBoundingClientRect().bottom + 1 : false; })() }));
  ok("the table's card: Table size has the 6, 8 and 10-panel tables of its kit and the joined ones (6.16.0)", card.sets.join(' | ') === '6-panel 2 × 3 | 8-panel 2 × 4 * | 10-panel 2 × 5 | 12-panel 6 + 6 | 14-panel 8 + 6 | 16-panel 8 + 8 | 18-panel 10 + 8 | 20-panel 10 + 10', card.sets);
  ok('the Panels cell says Add or remove panels, across the card, in sight without a scroll', /Panels\s+Add or remove panels ›\s+7 of 8 slots/.test(card.pan || '') && card.wide && card.seen, card);
  ok('the slots drawn small: 8 slots, 7 with a panel', card.map.length === 8 && card.map.replace(/0/g, '').length === 7, card.map);
  ok('Add or remove panels is among the actions of the card too', card.chip);
  // the small drawing is the table as seen from its front: the empty place where the + stands
  await p.locator('#tray [data-panels]').click(); await wait(800);
  const m = await p.evaluate(() => { const g = RP.app.state.res.tables.find((x) => x.ours), sk = g.panels.filter((q) => q.skip).map((q) => q.i); return { mode: RP.app.state.mode, skip: sk, cols: g.cols, plus: [...document.querySelectorAll('#overlay [data-i]')].map((e) => +e.dataset.i), hint: document.querySelector('#tray .hint').innerText, head: document.querySelector('#tray .pcount b').innerText, fix: !!document.querySelector('#tray [data-fix="size"]') }; });
  const at = (i) => (1 - Math.floor(i / m.cols)) * m.cols + (i % m.cols);
  ok('a tap on the cell: Add or remove panels, a + on the empty place', m.mode === 'panels' && m.plus.join() === m.skip.join() && m.skip.length === 1, m);
  ok('the drawing has its empty place where the table has it', card.map[at(m.skip[0])] === '0', [card.map, m.skip]);
  ok('the card says how a panel is removed and added', /^Tap a panel to remove it\. Tap \+ on an empty slot to add one\.$/.test(m.hint), m.hint);
  ok('7 of 7 panels placed: nothing to set right', m.head === '7 of 7 panels placed' && !m.fix, m);
  // 6.17.0: a panel taken off: the system size follows at once (6.6.2: "6 of 7" and a button to set it)
  const pt = await p.evaluate(() => { const g = RP.app.state.res.tables.find((x) => x.ours), q = g.panels.find((x) => !x.skip && x.r === 0), r = document.getElementById('view').getBoundingClientRect(), s = RP.scene.toScreen(q.mid[0], q.mid[1], q.mid[2]); return [r.left + s[0], r.top + s[1]]; });
  await T.tap(...pt); await wait(700); await calm();
  let h = await p.evaluate(() => ({ head: document.querySelector('#tray .pcount b').innerText, off: document.querySelector('#tray .pcount').classList.contains('off'), fix: !!document.querySelector('#tray [data-fix="size"]'), target: RP.app.state.plan.solar.target, count: RP.app.state.res.count, locked: RP.app.state.res.ours[0].t.locked, sizes: RP.app.state.res.tables.filter((x) => x.ours).map((x) => x.size + ':' + x.count), issue: (RP.app.state.res.issues || []).some((i) => /panels placed;/.test(i.text)) }));
  ok('a panel taken off: the system is 6 panels, the table as it stood and kept as built, no check about the count', h.head === '6 of 6 panels placed' && !h.off && !h.fix && h.target && h.target.panels === 6 && h.count === 6 && h.sizes.join() === '2x4:6' && h.locked === 'set' && !h.issue, h);
  await p.locator('#tray .bt.f', { hasText: 'Done' }).click(); await wait(500);
  await p.evaluate(() => RP.app.select(null)); await wait(400);
  // Solar, Structure names the sets of the steel
  await p.locator('#tray .sv-cell[data-cell="structure"]').click(); await wait(800);
  const sets = await p.locator('.sheet.in [data-sets]').first().innerText().catch(() => '');
  ok('Solar, Structure: the tables of the steel are named by panels', /^Tables: 6-panel table \(2 × 3\), 8-panel table \(2 × 4\), 10-panel table \(2 × 5\)\. Columns C 160/.test(sets), sets);
}

/* 6.8: the Electrical layout, laid by hand: switched on in the plan's menu, a tab of its own, the parts placed by a
   tap on a wall or the ground, cables laid by taps and joined along the building, See-through, the PDF's page and
   page 2's lengths, the summary for Arka; switched off again */
async function build68(T) {
  const { p, wait } = T;
  const calm = () => p.waitForFunction(() => RP.app.state.res && !RP.app.state.busy && !RP.app.state.shadeDue, null, { timeout: 40000 }).then(() => wait(300));
  await T.open('demo=1'); await calm();
  ok('off by default: no Electrical tab, no page in the PDF', await p.evaluate(() => document.querySelector('#tabs [data-tab="elec"]').hidden && !RP.doc.pageNames().includes('Electrical layout') && !RP.app.state.plan.elec));
  await p.evaluate(() => RP.share.planMenu()); await wait(700);
  const row = await p.locator('.sheet.in [data-m="elec"]').innerText().catch(() => '');
  ok("the plan's menu, This plan: Electrical layout, Off", /Electrical layout[\s\S]*Off/.test(row), row);
  await p.locator('.sheet.in [data-m="elec"]').click(); await wait(900); await calm();
  let st = await p.evaluate(() => ({ tab: RP.app.state.tab, shown: !document.querySelector('#tabs [data-tab="elec"]').hidden, parts: [...document.querySelectorAll('#tray [data-part]')].map((x) => x.innerText.replace(/\s+/g, ' ')), cables: [...document.querySelectorAll('#tray [data-cable]')].map((x) => x.dataset.cable) }));
  ok('on: the Electrical tab, five parts not placed, the cables of the plan', st.tab === 'elec' && st.shown && st.parts.length === 5 && st.parts.every((t) => /Not placed/.test(t)) && st.cables.includes('ac') && st.cables.some((c) => /^dc:/.test(c)) && st.cables.includes('la:la1'), st);
  // the front wall in view, from in front of the house
  const front = () => p.evaluate(() => { const H = RP.app.state.res.W.house; RP.cam.go(RP.cam.frame([H.bb[0], H.bb[1] - 7000, 0, H.bb[2], H.bb[1], H.top], { yaw: 0.15, pitch: 0.3, margin: 0.06 }), { now: true, keepOut: false }); });
  const onWall = (s, z) => p.evaluate(([s, z]) => { const H = RP.app.state.res.W.house, a = H.poly[0], b = H.poly[1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], n = [u[1], -u[0]], r = document.getElementById('view').getBoundingClientRect(), q = RP.scene.toScreen(a[0] + u[0] * s + n[0] * 10, a[1] + u[1] * s + n[1] * 10, z); return q ? [r.left + q[0], r.top + q[1]] : null; }, [s, z]);
  await front(); await wait(500);
  // the inverter on the outside of the front wall, on the first floor
  await p.locator('#tray [data-part="inv"]').click(); await wait(500);
  ok('a tap on a part not placed: Place the inverter, tap the wall', await p.evaluate(() => RP.app.state.mode === 'elec' && /Place the inverter/.test(document.querySelector('#tray .selhead').innerText)));
  const W0 = await p.evaluate(() => { const H = RP.app.state.res.W.house, a = H.poly[0], b = H.poly[1]; return { L: Math.hypot(b[0] - a[0], b[1] - a[1]), top: H.top, fh: RP.app.state.res.elec.J.F.fhOf(H), floors: Math.round(H.top / RP.app.state.res.elec.J.F.fhOf(H)) }; });
  let pt = await onWall(W0.L * 0.7, W0.fh + 1200);
  await T.tap(pt[0], pt[1]); await wait(700); await calm();
  let inv = await p.evaluate(() => { const P = RP.app.state.res.elec.parts.find((x) => x.id === 'inv'); return { at: P.at, where: P.where, sel: RP.app.state.sel, cells: [...document.querySelectorAll('#tray .cards .cd > small')].map((x) => x.innerText).join() }; });
  ok('the inverter on wall 1, outside, G+1, 1,500 above the floor; its card', inv.at && inv.at.wall === 0 && inv.at.side === 'out' && /^Wall 1 of the house, outside, G\+1, 1,500 above the floor$/.test(inv.where) && inv.sel && inv.sel.kind === 'part' && inv.cells === 'Model,Face,Floor,Height above the floor,From the corner', inv);
  // the meter board low on the same wall, near its first corner; earthing pit 2 on the ground in front
  await p.evaluate(() => RP.app.select(null)); await wait(300);
  await p.locator('#tray [data-part="meter"]').click(); await wait(400);
  pt = await onWall(W0.L * 0.15, 1300);
  await T.tap(pt[0], pt[1]); await wait(600); await calm();
  await p.evaluate(() => RP.app.select(null)); await wait(300);
  await p.locator('#tray [data-part="pit2"]').click(); await wait(400);
  pt = await p.evaluate(() => { const H = RP.app.state.res.W.house, r = document.getElementById('view').getBoundingClientRect(), q = RP.scene.toScreen((H.bb[0] + H.bb[2]) * 0.6, H.bb[1] - 1800, 0); return [r.left + q[0], r.top + q[1]]; });
  await T.tap(pt[0], pt[1]); await wait(600); await calm();
  st = await p.evaluate(() => RP.app.state.res.elec.parts.filter((x) => x.at).map((x) => x.id + ':' + (x.at.on === 'ground' ? 'ground' : 'wall' + x.at.wall)));
  ok('the meter board on wall 1, earthing pit 2 on the ground', st.includes('meter:wall0') && st.includes('pit2:ground'), st);
  // the AC cable: down the wall and along it, in one tap of Finish
  await p.evaluate(() => RP.app.select(null)); await wait(300);
  await p.locator('#tray [data-cable="ac"]').click(); await wait(500);
  await p.locator('#tray [data-act="finish"]').click(); await wait(600); await calm();
  let ac = await p.evaluate(() => { const c = RP.app.state.res.elec.cables.find((x) => x.id === 'ac'); return { state: c.state, kinds: (c.legs || []).map((g) => g.kind), L: c.L, order: c.order, way: (document.querySelector('#tray p.way') || {}).innerText, sel: RP.app.state.sel }; });
  ok('the AC cable laid: down and along the outside of wall 1, its way in words, the cable to order', ac.state === 'laid' && ac.kinds.every((k) => k === 'wall-out') && ac.order >= Math.ceil(ac.L / 1000 * 1.1 + 2) && /^Down the outside of wall 1, \d+\.\d m; along the outside of wall 1/.test(ac.way) && ac.sel.kind === 'cable', ac);
  // the inverter's earthing: down the wall, across the ground to pit 2
  await p.evaluate(() => RP.app.select(null)); await wait(300);
  await p.locator('#tray [data-cable="e:inverter"]').click(); await wait(500);
  await p.locator('#tray [data-act="finish"]').click(); await wait(600); await calm();
  ok("the inverter's earthing laid: down the wall, across the ground", await p.evaluate(() => { const c = RP.app.state.res.elec.cables.find((x) => x.id === 'e:inverter'); return c.state === 'laid' && c.legs.map((g) => g.kind).join() === 'wall-out,ground'; }));
  // the DC cable: a tap on the roof, a tap on the outside of the wall above the inverter, then a tap on the inverter
  await p.evaluate(() => RP.app.select(null)); await wait(300);
  const dcId = await p.evaluate(() => RP.app.state.res.elec.cables.find((x) => x.kind === 'dc').id);
  await p.locator('#tray [data-cable="' + dcId + '"]').click(); await wait(500);
  await p.evaluate(() => { const H = RP.app.state.res.W.house; RP.cam.go(RP.cam.frame([H.bb[0], H.bb[1] - 3000, 0, H.bb[2], H.bb[3], H.top + 1500], { yaw: 0.15, pitch: 0.85, margin: 0.06 }), { now: true, keepOut: false }); }); await wait(600);
  pt = await p.evaluate((L) => { const H = RP.app.state.res.W.house, a = H.poly[0], b = H.poly[1], u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], n = [-u[1], u[0]], r = document.getElementById('view').getBoundingClientRect(), q = RP.scene.toScreen(a[0] + u[0] * L * 0.7 + n[0] * 2200, a[1] + u[1] * L * 0.7 + n[1] * 2200, H.top); return [r.left + q[0], r.top + q[1]]; }, W0.L);
  await T.tap(pt[0], pt[1]); await wait(600); await calm();
  await front(); await wait(500);
  pt = await onWall(W0.L * 0.7, W0.top - 400);
  await T.tap(pt[0], pt[1]); await wait(600); await calm();
  const dcPts = await p.evaluate((id) => RP.app.state.res.elec.cables.find((x) => x.id === id).pts.map((q) => (q.wall == null ? 'roof' : 'wall' + q.wall + q.side)), dcId);
  ok('two taps: a point on the roof, a point on the outside of wall 1', dcPts.join() === 'roof,wall0out', dcPts);
  pt = await p.evaluate(() => { const E = RP.app.state.res.elec, P = E.parts.find((x) => x.id === 'inv'), r = document.getElementById('view').getBoundingClientRect(), q = RP.scene.toScreen(P.xyz[0], P.xyz[1] - 90, P.xyz[2]); return [r.left + q[0], r.top + q[1]]; });
  await T.tap(pt[0], pt[1]); await wait(700); await calm();
  let dc = await p.evaluate((id) => { const c = RP.app.state.res.elec.cables.find((x) => x.id === id); return { state: c.state, kinds: [...new Set((c.legs || []).map((g) => g.kind))], rise: c.rise, order: c.order, L: c.L, way: c.way }; }, dcId);
  ok('a tap on the inverter finishes the DC cable: on the structure, across the roof, over the parapet, down the outside; 2 runs', dc.state === 'laid' && dc.rise > 2000 && dc.kinds.includes('roof') && dc.kinds.includes('over') && dc.kinds.includes('wall-out') && dc.order === 2 * Math.ceil(dc.L / 1000 * 1.1 + 2) && /^On the structure of Table 1/.test(dc.way), dc);
  // the totals to order, See-through
  await p.evaluate(() => RP.app.select(null)); await wait(400);
  const tot = await p.evaluate(() => Object.fromEntries([...document.querySelectorAll('#tray [data-total]')].map((x) => [x.dataset.total, x.innerText])));
  ok('Cable to order: DC, AC and Earthing in metres; LA not laid', /^\d+ m$/.test(tot.dc) && /^\d+ m$/.test(tot.ac) && /^\d+ m$/.test(tot.earth) && tot.la === 'Not laid', tot);
  await p.locator('#tray [data-act="see"]').click(); await wait(500);
  ok('See-through: the house as glass', await p.evaluate(() => RP.app.state.seeHouse === true));
  // laying a cable the app will not guess: from the roof to inside below it
  await p.locator('#tray [data-cable="la:la1"]').click(); await wait(400);
  const need = await p.evaluate(() => { const E = RP.app.state.res.elec; return E.J.join({ on: RP.app.state.res.W.house.id, at: [1000, 3000] }, { on: RP.app.state.res.W.house.id, wall: 1, side: 'in', s: 2000, z: 1500 }).need; });
  ok('no guess: from the roof to a point inside below it the app asks how the cable gets in', /Below the roof: say how the cable gets inside/.test(need || ''), need);
  await p.evaluate(() => RP.elecui.stop()); await wait(300);
  // the design PDF: a page Electrical layout before Notes and approval, page 2's lengths and inverter location
  const names = await p.evaluate(() => RP.doc.pageNames());
  ok('the PDF: Electrical layout before Notes and approval', names.indexOf('Electrical layout') === names.length - 2 && names[names.length - 1] === 'Notes and approval', names);
  const sm = await p.evaluate(() => RP.doc.summary(RP.app.state.plan, RP.app.state.res));
  ok("Arka's summary: the inverter's place and the lengths to order", sm.inverter_location === 'G+1, wall 1 of the house, outside' && sm.dc_m > 0 && sm.ac_m > 0 && sm.earth_m > 0, sm);
  const pages = await p.evaluate(() => RP.doc.build().then((list) => list.map((q) => ({ t: q.title, m: q.marks.elec || null }))));
  const ep = pages.find((q) => q.t === 'Electrical layout');
  ok('the page Electrical layout is drawn with every cable, three laid', ep && ep.m && ep.m.laid === 3 && ep.m.shown === ep.m.cables, ep);
  // off again: no tab, no page; what was laid is kept
  await p.evaluate(() => RP.share.planMenu()); await wait(600);
  await p.locator('.sheet.in [data-m="elec"]').click(); await wait(700); await calm();
  st = await p.evaluate(() => ({ hidden: document.querySelector('#tabs [data-tab="elec"]').hidden, tab: RP.app.state.tab, page: RP.doc.pageNames().includes('Electrical layout'), kept: RP.app.state.plan.elec && RP.app.state.plan.elec.cables.filter((c) => c.laid).length }));
  ok('off again: no tab, no page; what was laid is kept', st.hidden && st.tab !== 'elec' && !st.page && st.kept === 3, st);
}

async function build67(T) {
  const { p, wait } = T;
  const calm = () => p.waitForFunction(() => RP.app.state.res && !RP.app.state.busy && !RP.app.state.shadeDue, null, { timeout: 40000 }).then(() => wait(300));
  await T.open('demo=1&tab=solar'); await calm();
  // the LA is there by default: on the top purlin of Table 1, at its west end, 1 m
  const tile = await p.locator('#tray [data-la]').first().innerText().catch(() => '');
  ok('Solar: a row Lightning arrester, 1 m on Table 1, top purlin', /^Lightning arrester\s+1 m · Table 1, top purlin/.test(tile), tile);
  await p.locator('#tray [data-la]').first().click(); await wait(700);
  let c = await p.evaluate(() => ({ sel: RP.app.state.sel, head: document.querySelector('#tray .selhead').innerText.replace(/\s+/g, ' '), cells: [...document.querySelectorAll('#tray .cards .cd > small')].map((x) => x.innerText) }));
  ok("the LA's card: its height and where it is", c.sel.kind === 'la' && /Lightning arrester · 1 m Table 1, top purlin, west end/.test(c.head) && c.cells.join() === 'Mounting,Height,Position,Tip above the roof', c);
  // a tap on the rod in the view picks it
  await p.evaluate(() => RP.app.select(null)); await wait(300);
  const rod = await p.evaluate(() => { const L = RP.app.la('la1'), r = document.getElementById('view').getBoundingClientRect(), s = RP.scene.toScreen(L.foot[0], L.foot[1], (L.foot[2] + L.tip[2]) / 2); return s ? [r.left + s[0], r.top + s[1]] : null; });
  const hit = rod ? await p.evaluate(([x, y]) => { const r = document.getElementById('view').getBoundingClientRect(), q = RP.scene.pick(x - r.left, y - r.top); return q ? { kind: q.kind, id: q.id } : null; }, rod) : null;
  ok('the LA is picked by a finger on it (a column 300 across round the rod)', hit && hit.kind === 'la' && hit.id === 'la1', hit);
  // 2 m
  await p.evaluate(() => RP.app.select({ kind: 'la', id: 'la1' })); await wait(400);
  await p.locator('#tray .cd', { has: p.locator('small', { hasText: /^Height$/ }) }).first().click(); await wait(500);
  await p.locator('.sheet.in button', { hasText: /^2 m/ }).first().click(); await wait(500); await calm();
  ok('Height 2 m: the LA of the plan is written out, 2,000 long', await p.evaluate(() => { const L = RP.app.la('la1'); return Array.isArray(RP.app.state.plan.la) && RP.app.state.plan.la[0].h === 2000 && L.tip[2] - L.foot[2] === 2000; }));
  // Move to another purlin end: a gold mark at each end of every purlin (8 on one table, less its own)
  await p.locator('#tray [data-act="la-move"]').click(); await wait(700);
  const marks = await p.$$eval('#overlay .hd.slot.la', (n) => n.map((x) => [x.dataset.t, +x.dataset.k, +x.dataset.side]));
  ok('Move: gold marks at the purlin ends in sight, not on its own end', marks.length >= 3 && marks.length <= 7 && !marks.some((m) => m[1] === 3 && m[2] === -1), marks);
  const mk = await p.evaluate(() => { const m = [...document.querySelectorAll('#overlay .hd.slot.la')].find((x) => x.dataset.k === '3' && x.dataset.side === '1') || document.querySelector('#overlay .hd.slot.la'); const r = m.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, +m.dataset.k, +m.dataset.side]; });
  await T.tap(mk[0], mk[1]); await wait(600); await calm();
  ok('a tap on a mark: the LA is clamped there, the mode ends', await p.evaluate((mk) => { const L = RP.app.la('la1'); return L.k === mk[2] && L.side === mk[3] && !RP.app.state.mode; }, mk), mk);
  // its worked-out shadow: a line on the glass on a June afternoon, and none at night
  const sh = await p.evaluate(() => { const st = RP.app.state, out = {}; st.plan.view.day = '6-21'; st.plan.view.time = 14; RP.app.sunNow(); out.day = RP.scene.laShadowTris(); st.plan.view.time = 20; RP.app.sunNow(); out.night = RP.scene.laShadowTris(); st.plan.view.day = '12-21'; st.plan.view.time = 10; RP.app.sunNow(); return out; });
  ok("its shadow is worked out with the sun: a line in the day, none at night", sh.day > 0 && sh.night === 0, sh);
  // on a pillar: by default level with the top of the panels, then slid on the roof
  await p.locator('#tray .cd', { has: p.locator('small', { hasText: /^Mounting$/ }) }).first().click(); await wait(500);
  await p.locator('.sheet.in button', { hasText: /^On a pillar/ }).first().click(); await wait(600); await calm();
  let L = await p.evaluate(() => { const L = RP.app.la('la1'), g = RP.app.state.res.ours[0]; return { on: L.on, ph: L.ph, auto: L.autoPh, top: Math.round(g.back / 50) * 50, in: RP.geo.inPoly(RP.app.state.res.W.house.inner, L.at[0], L.at[1]), cells: [...document.querySelectorAll('#tray .cards .cd > small')].map((x) => x.innerText).join() }; });
  ok('On a pillar: inside the parapet, its top level with the panels, distances from two walls on the card', L.on === 'pillar' && L.auto && L.ph === L.top && L.in && /Pillar height,From wall \d,From wall \d,Tip above the roof/.test(L.cells), L);
  await p.evaluate(() => { const L = RP.app.la('la1'), H = RP.app.state.res.W.house; RP.cam.go(RP.cam.frame([H.bb[0], H.bb[1], H.top, H.bb[2], H.bb[3], L.tip[2]], { yaw: 0.3, pitch: 0.95, margin: 0.05 }), { now: true, keepOut: false }); }); await wait(700);
  const a0 = await p.evaluate(() => RP.app.la('la1').at.slice());
  const mv = await p.evaluate(() => { const L = RP.app.la('la1'), r = document.getElementById('view').getBoundingClientRect(), s = RP.scene.toScreen(L.at[0], L.at[1], L.base + L.ph * 0.6), s2 = RP.scene.toScreen(L.at[0] + 1200, L.at[1] - 900, L.base + L.ph * 0.6); return [r.left + s[0], r.top + s[1], r.left + s2[0], r.top + s2[1]]; });
  await T.drag(mv[0], mv[1], mv[2], mv[3]); await calm();
  const a1 = await p.evaluate(() => RP.app.la('la1').at.slice());
  ok('held and slid: the pillar moves on the roof', Math.hypot(a1[0] - a0[0], a1[1] - a0[1]) > 400, [a0, a1]);
  // removed, and Undo brings it back
  await p.locator('#tray [data-act="la-remove"]').click(); await wait(500); await calm();
  const gone = await p.evaluate(() => ({ list: RP.app.state.plan.la, res: RP.app.state.res.la.length, add: !!document.querySelector('#tray [data-add="la"]') }));
  ok('Remove: no LA, and the Solar tab offers Add LA', Array.isArray(gone.list) && gone.list.length === 0 && gone.res === 0 && gone.add, gone);
  await p.evaluate(() => RP.app.undo()); await wait(500); await calm();
  ok('Undo brings the LA back', await p.evaluate(() => RP.app.state.res.la.length === 1));
  // the panels of the model as their makers show them: dual glass, silver frame; HJT darker
  const look = await p.evaluate(() => [RP.kit.lookOf(RP.kit.panelById(null, 'waaree-144')), RP.kit.lookOf(RP.kit.panelById(null, 'reliance-hjt'))]);
  ok('panel looks: Waaree 580 silver frame, clear glass, TOPCon, 24 rows; Reliance HJT, 22 rows', look[0].frame === 'silver' && look[0].rear === 'glass' && look[0].cells === 'topcon' && look[0].rows === 24 && look[1].cells === 'hjt' && look[1].rows === 22, look);
  // App settings: the inverters with their sizes, the default of each kind
  await T.leave(); await wait(600);
  // 6.13.0: Inverters is a row of its own in App settings, Equipment
  await p.evaluate(() => RP.share.settings('inverters')); await wait(800);
  const inv = await p.evaluate(() => ({ heads: [...document.querySelectorAll('.sheet.in .lbl')].map((x) => x.innerText), rows: [...document.querySelectorAll('.sheet.in .kv')].map((x) => x.innerText.replace(/\s+/g, ' ')) }));
  ok('App settings, Inverters: on-grid and hybrid, Havells and Deye by default, with sizes', inv.heads.some((x) => /On-grid · default Havells/i.test(x)) && inv.heads.some((x) => /Hybrid · default Deye/i.test(x)) && inv.rows.some((r) => /Sungrow SG3\.0RS-S.*320 × 225 × 120 mm/.test(r)) && inv.rows.some((r) => /Cellcronic.*IP20/.test(r)), inv.heads);
  await p.evaluate(() => RP.ui.back && RP.ui.back()); await wait(300);
  await p.evaluate(() => RP.ui.back && RP.ui.back()); await wait(300);
  // a gate: double, on the wall the view looks at, on the ground; the card turns it into a single door gate
  await T.open('demo=1'); await calm();
  await p.evaluate(() => { const H = RP.app.state.res.W.house; RP.cam.go(RP.cam.frame([H.bb[0], H.bb[1] - 6000, 0, H.bb[2], H.bb[1], 7000], { yaw: 0.2, pitch: 0.25, margin: 0.05 }), { now: true, keepOut: false }); }); await wait(600);
  await T.add('gate2'); await calm();
  let gt = await p.evaluate(() => { const s = RP.app.state.sel, w = s && RP.app.block(s.id); return w && { kind: w.kind, leaves: w.b.leaves, z0: Math.round(w.z0), h: w.h, L: Math.round(RP.geo.edge(w.poly, 0).len), att: w.b.att, clash: (RP.app.state.res.clash || []).length, cells: [...document.querySelectorAll('#tray .cards .cd > small')].map((x) => x.innerText).join() }; });
  ok('a double gate: 3,000 wide, 2,100 high, on the ground, on a wall, taking no space', gt && gt.kind === 'gate' && gt.leaves === 2 && gt.z0 === 0 && gt.h === 2100 && gt.L === 3000 && gt.att && gt.clash === 0 && gt.cells === 'Width,Height,From the corner,Type', gt);
  await p.locator('#tray .cd', { has: p.locator('small', { hasText: /^Type$/ }) }).first().click(); await wait(500);
  await p.locator('.sheet.in button', { hasText: /^Single door gate/ }).first().click(); await wait(600); await calm();
  gt = await p.evaluate(() => { const s = RP.app.state.sel, w = s && RP.app.block(s.id); return w && { leaves: w.b.leaves, L: Math.round(RP.geo.edge(w.poly, 0).len) }; });
  ok('Type, Single door gate: one leaf, 1,000 wide', gt && gt.leaves === 1 && gt.L === 1000, gt);
  ok('a gate throws no shade', await p.evaluate(() => !RP.shade.casters(RP.app.state.res.W, []).some((c) => { const w = RP.app.state.res.W.by.get(c.id); return w && w.kind === 'gate'; })));
}

async function build63(T) {
  const { p, tap, st, wait } = T;
  await T.open('demo=1');
  const vw = await p.evaluate(() => innerWidth);
  const cut = () => p.evaluate((vw) => [...document.querySelectorAll('#tray .chip, #tray .cd, #tray .tile, #tray .bt, #tray .sv-strip > *, #tray .sv-seg button, #tray .sv-row, #tray .sv-tr, #tray .sv-kv, #tray .sv-cell, #tray .sv-lk')].filter((n) => { const r = n.getBoundingClientRect(); return r.width > 0 && (r.left < -1 || r.right > vw + 1); }).map((n) => n.textContent.slice(0, 30)), vw);
  ok('Build: nothing in the tray is cut at the edge of the screen', (await cut()).length === 0, await cut());
  await p.locator('.tabs button', { hasText: 'Solar' }).click(); await wait(500);
  ok('Solar: nothing in the tray is cut at the edge of the screen', (await cut()).length === 0, await cut());
  await p.evaluate(() => RP.app.select({ kind: 'table', id: RP.app.state.res.ours[0].id })); await wait(500);
  ok('the card of a table: nothing cut at the edge of the screen', (await cut()).length === 0, await cut());
  await p.evaluate(() => RP.app.select(null)); await wait(200);
  await p.locator('.tabs button', { hasText: 'Build' }).click(); await wait(400);
  // the three-quarter view from the street: the front and one side of the house in sight
  await p.evaluate(() => RP.cam.fit(RP.app.fitBox(), { now: true })); await wait(300);
  // a balcony: on the wall that faces the camera, at the first floor, its railing on the open sides
  await T.add('balcony');
  const bal = await p.evaluate(() => { const w = RP.app.block(RP.app.state.sel.id), host = RP.app.block(w.parent), wo = RP.plan.wallOf(host.poly, w.b.pts); return { id: w.id, z1: w.z1, wall: wo.i, out: !RP.geo.inPoly(host.poly, w.c[0], w.c[1]), rail: w.par && w.par.edges.map((e) => e.h), head: document.querySelector('.selhead .m span').textContent, cells: [...document.querySelectorAll('#tray .cards .cd > small')].map((x) => x.textContent) }; });
  ok('a balcony hangs outside a wall of the house at the first floor, with a railing on its open sides', bal.out && bal.z1 === 3200 && JSON.stringify(bal.rail) === '[0,1000,1000,1000]' && /^Wall \d of the house · 3,000 × 1,200$/.test(bal.head), bal);
  ok('the balcony card: length, projection, floor level, railing, slab, from the corner', ['Length', 'Projection', 'Floor level', 'Railing', 'Slab', 'From the corner'].every((x) => bal.cells.includes(x)), bal.cells);
  // held and slid past the corner: it goes round onto the next wall, still outside and at its floor
  const path = await p.evaluate(() => { const w = RP.app.block(RP.app.state.sel.id), host = RP.app.block(w.parent), wo = RP.plan.wallOf(host.poly, w.b.pts), e = RP.geo.edge(host.poly, (wo.i + 1) % host.poly.length), r = document.getElementById('view').getBoundingClientRect(); const a = RP.scene.toScreen(w.c[0], w.c[1], w.z1), q = [e.a[0] + e.d[0] * e.len * 0.5 + e.n[0] * 700, e.a[1] + e.d[1] * e.len * 0.5 + e.n[1] * 700], b = RP.scene.toScreen(q[0], q[1], w.z1); return a && b ? [[r.left + a[0], r.top + a[1]], [r.left + b[0], r.top + b[1]]] : null; });
  if (path) await T.drag(path[0][0], path[0][1], path[1][0], path[1][1], 16, 520);
  const bal2 = await p.evaluate(() => { const w = RP.app.block(RP.app.state.sel.id), host = RP.app.block(w.parent), wo = RP.plan.wallOf(host.poly, w.b.pts); return { wall: wo.i, z1: w.z1, out: !RP.geo.inPoly(host.poly, w.c[0], w.c[1]), P: Math.round(wo.P), L: Math.round(wo.L) }; });
  ok('held and slid, the balcony goes round the corner onto the next wall', !!path && bal2.wall === (bal.wall + 1) % 4 && bal2.out && bal2.z1 === 3200 && bal2.P === 1200 && bal2.L === 3000, [bal.wall, bal2]);
  await p.locator('#btnUndo').click(); await wait(400);
  await p.evaluate(() => RP.app.select(null)); await wait(200);
  // a pole: set down outside the house; a touch beside it picks it; its handle moves it
  await T.add('pole');
  const pole = await p.evaluate(() => { const w = RP.app.block(RP.app.state.sel.id), H = RP.app.state.res.W.house; return { id: w.id, c: w.c, z0: w.z0, z1: w.z1, inside: RP.app.state.res.W.roots.some((x) => x.shape === 'prism' && RP.geo.inPoly(x.poly, w.c[0], w.c[1])) }; });
  ok('a pole is set down outside the buildings', !pole.inside, pole);
  await p.evaluate(() => RP.app.select(null)); await wait(300);
  const ps = await T.scr(pole.c[0], pole.c[1], pole.z1 - 1500);
  await tap(ps[0] + 14, ps[1]);
  ok('a tap 14 px beside the thin pole picks it', ((await st()).sel || {}).id === pole.id, (await st()).sel);
  const mh = await boxOf(p, '.hd.move');
  ok('a small block has a move handle', !!mh);
  if (mh) {
    await T.drag(mh.x + mh.width / 2, mh.y + mh.height / 2, mh.x + mh.width / 2 - 50, mh.y + mh.height / 2, 10);
    const c2 = await p.evaluate((id) => RP.app.block(id).c, pole.id);
    ok('the move handle moves it', Math.hypot(c2[0] - pole.c[0], c2[1] - pole.c[1]) > 300, [pole.c, c2]);
  }
  await p.evaluate(() => RP.app.select(null)); await wait(200);
  // a hoarding: its board up on legs
  await T.add('hoarding');
  const ho = await p.evaluate(() => { const w = RP.app.block(RP.app.state.sel.id); return { legs: RP.plan.legsOf(w).length, z0: w.z0, cells: [...document.querySelectorAll('#tray .cards .cd > small')].map((x) => x.textContent) }; });
  ok('a hoarding: board length, board height, height to the board, legs', ho.legs === 2 && ho.z0 === 3000 && ['Board length', 'Board height', 'Height to the board', 'Legs'].every((x) => ho.cells.includes(x)), ho);
  await T.cell('Height to the board').click(); await wait(400);
  await T.press(['4', '5', '0', '0']);
  ok('typed, the height to the board raises the board on its legs', await p.evaluate(() => { const w = RP.app.block(RP.app.state.sel.id); return w.z0 === 4500 && RP.plan.legsOf(w)[0].z1 === 4500; }));
  // no panels: no message pill, not an empty one
  await p.evaluate(() => { RP.app.change((pl) => { pl.tables = pl.tables.filter((t) => t.ours === false); pl.solar.mode = 'hand'; }); }); await wait(900);
  ok('with nothing to say the message pill is not shown', await p.evaluate(() => document.getElementById('statePill').hidden));
}

/* 6.3.1: his test of 6.3. A sheet of options comes back after one of its values is changed (it went
   one step further back, to the house card); a balcony slid onto a neighbour's wall; a chajja by its
   floor; the worker 1,676 mm; walls for the column distances on an L-shaped roof. */
async function build631(T) {
  const { p, st, wait } = T;
  await T.open('demo=1');
  const sheets = () => p.evaluate(() => [...document.querySelectorAll('.sheet.in h2')].map((x) => x.textContent));
  const house = await p.evaluate(() => RP.app.state.res.W.house.id);
  await p.evaluate((id) => RP.app.select({ kind: 'block', id }), house); await wait(500);
  // Roof edge, the parapet's height: back on the Roof edge sheet with it, then Back to the house card
  await p.locator('.cd[data-row="edge"]').click(); await wait(500);
  await p.locator('.sheet.in .kv[data-kv="parh"]').click(); await wait(500);
  await T.press(['1', '0', '0', '0']); await wait(300);
  const s1 = await sheets(), v1 = await p.evaluate(() => { const b = document.querySelector('.sheet.in .kv[data-kv="parh"]'); return b ? b.textContent : ''; });
  ok('a height typed from the Roof edge sheet comes back to the Roof edge sheet, with the new height', s1.length === 1 && /^Roof edge/.test(s1[0]) && /1,000/.test(v1), [s1, v1]);
  await p.locator('.sheet.in .kv[data-kv="part"]').click(); await wait(500);
  await p.evaluate(() => RoofApp.back()); await wait(400);
  ok('Back from its number pad comes back to the Roof edge sheet too', (await sheets()).join() === 'Roof edge, house', await sheets());
  await p.evaluate(() => RoofApp.back()); await wait(400);
  const s2 = await st();
  ok('and Back from the sheet comes back to the house card, still picked', !(await sheets()).length && s2.sel && s2.sel.id === house && await p.evaluate(() => /Inside length/.test(document.getElementById('tray').textContent)), [await sheets(), s2.sel]);
  await T.cell('Sunshade').click(); await wait(500);
  await p.locator('.sheet.in .kv', { hasText: 'Projection' }).first().click(); await wait(500);
  await T.press(['4', '5', '0']); await wait(300);
  await p.locator('.sheet.in .chip', { hasText: /^Wall 2$/ }).click(); await wait(500);
  const ch = await p.evaluate((id) => RP.app.block(id).b.ch, house);
  ok('the Chajja sheet stays open while its projection and walls are set', (await sheets()).join() === 'Sunshade, house' && ch && ch.out === 450 && Array.isArray(ch.es) && ch.es[1], [await sheets(), ch]);
  await p.evaluate(() => RoofApp.back()); await wait(400);
  // the Solar tab: the Structure sheet stays open under the civil block's pad
  await p.evaluate(() => { RP.app.select(null); RP.app.setTab('solar'); }); await wait(500);
  await p.locator('#tray .sv-cell[data-cell="structure"]').click(); await wait(500);
  await p.locator('.sheet.in .kv', { hasText: 'Height' }).first().click(); await wait(500);
  await T.press(['4', '5', '0']); await wait(500);
  ok('the Structure sheet comes back after the civil block height, with it', (await sheets()).join() === 'Structure' && await p.evaluate(() => RP.app.state.plan.solar.structure.civil.h === 450 && /450 mm/.test([...document.querySelectorAll('.sheet.in .kv')].map((x) => x.textContent).join())), await sheets());
  // 6.4.1 (Bharat, 8 Dec, 13:37: "let us decrease a little bit height also"): the column height
  // adjustment goes below zero; six chips on one line, None marked; +/- and 150 make both columns shorter
  const low0 = await p.evaluate(() => RP.app.state.res.ours[0].kg.lowEdge);
  await p.locator('.sheet.in .kv', { hasText: 'Column extension' }).click(); await wait(500);
  const pre = await p.evaluate(() => { const r = document.querySelector('.sheet.in .kp-pre'); return r && { chips: [...r.querySelectorAll('.chip')].map((x) => x.textContent), sel: [...r.querySelectorAll('.chip.sel')].map((x) => x.textContent), grid: r.classList.contains('grid'), fits: r.scrollWidth <= r.clientWidth + 1 }; });
  ok('the column extension (6.18.0; the column height adjustment before): six chips on one line, 300 shorter to 600 longer, None marked', !!pre && pre.chips.join() === '−300,−150,None,+150,+300,+600' && pre.sel.join() === 'None' && pre.grid && pre.fits, pre);
  await T.press(['+/−', '1', '5', '0']); await wait(600);
  const adj = await p.evaluate(() => ({ sheets: [...document.querySelectorAll('.sheet.in h2')].map((x) => x.textContent), extra: RP.app.state.plan.solar.structure.extra, text: [...document.querySelectorAll('.sheet.in .kv')].map((x) => x.textContent).join(' | '), low: RP.app.state.res.ours[0].kg.lowEdge }));
  ok('+/− then 150: both columns 150 shorter, the panels 150 lower, back on the Structure sheet', adj.sheets.join() === 'Structure' && adj.extra === -150 && /−150 mm/.test(adj.text) && /1,650 front, 2,250 rear/.test(adj.text) && Math.abs(adj.low - (low0 - 150)) < 1, [adj, low0]);
  await p.locator('.sheet.in .kv', { hasText: 'Column extension' }).click(); await wait(500);
  await p.locator('.sheet.in .kp-pre .chip', { hasText: /^None$/ }).click(); await wait(600);
  ok('None gives the kit\'s columns back', await p.evaluate(() => RP.app.state.plan.solar.structure.extra === 0 && /1,800 front, 2,400 rear/.test([...document.querySelectorAll('.sheet.in .kv')].map((x) => x.textContent).join())));
  await p.evaluate(() => RoofApp.back()); await wait(300);
  // and in App settings, Defaults for new plans (6.13.0: Structures; 6.14.2: Defaults)
  await p.evaluate(() => RP.share.settings('defaults')); await wait(600);
  const arow = await p.evaluate(() => { const r = [...document.querySelectorAll('.sheet.in .kv')].find((x) => /Column extension/.test(x.textContent)); return r ? r.textContent : ''; });
  ok('App settings, Defaults for new plans: Column extension, None by default, longer than the kit\'s or, with a minus value, shorter', /longer than the kit/.test(arow) && /minus value/.test(arow) && /None$/.test(arow), arow);
  for (let i = 0; i < 3 && await p.evaluate(() => RP.ui.sheetOpen()); i++) { await p.evaluate(() => RoofApp.back()); await wait(400); }
  await p.evaluate(() => RP.app.setTab('build')); await wait(400);
  // a balcony slid from the house onto the open wall of a neighbour facing the camera
  await p.evaluate(() => RP.cam.fit(RP.app.fitBox(), { now: true })); await wait(300);
  await p.evaluate(() => { RP.app.select(null); RP.build.addHere('balcony'); }); await wait(800);
  const path = await p.evaluate(() => {
    const st = RP.app.state, W = st.res.W, w = W.by.get(st.sel.id), G = RP.geo, cam = RP.cam.state(), cp = [cam.pos[0] * 1000, -cam.pos[2] * 1000];
    let best = null;
    for (const n of W.list.filter((x) => x.kind === 'neighbour' && x.z1 > w.z1)) for (let i = 0; i < n.poly.length; i++) {
      const e = G.edge(n.poly, i), m = [(e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2], v = [cp[0] - m[0], cp[1] - m[1]];
      if ((v[0] * e.n[0] + v[1] * e.n[1]) / Math.hypot(v[0], v[1]) < 0.3 || e.len < 3500) continue;
      if (W.roots.some((r) => r.id !== n.id && r.shape === 'prism' && G.inPoly(r.poly, m[0] + e.n[0] * 300, m[1] + e.n[1] * 300))) continue;
      const d = Math.hypot(m[0] - w.c[0], m[1] - w.c[1]);
      if (!best || d < best.d) best = { id: n.id, d, q: [m[0] + e.n[0] * 600, m[1] + e.n[1] * 600] };
    }
    const r = document.getElementById('view').getBoundingClientRect(), a = RP.scene.toScreen(w.c[0], w.c[1], w.z1), b = best && RP.scene.toScreen(best.q[0], best.q[1], w.z1);
    return a && b ? { id: best.id, z1: w.z1, a: [r.left + a[0], r.top + a[1]], b: [r.left + b[0], r.top + b[1]] } : null;
  });
  if (path) await T.drag(path.a[0], path.a[1], path.b[0], path.b[1], 18);
  const bn = path && await p.evaluate(() => { const st = RP.app.state, w = st.res.W.by.get(st.sel.id); return { on: w.parent, z1: w.z1, head: document.querySelector('.selhead .m span').textContent }; });
  ok('held and slid onto a neighbour\'s wall, the balcony goes onto it at the same floor', !!path && bn.on === path.id && bn.z1 === path.z1 && /^Wall \d of Neighbour \d · 3,000 × 1,200$/.test(bn.head), [path, bn]);
  await p.locator('#btnUndo').click(); await wait(300);
  await p.locator('#btnUndo').click(); await wait(300);
  // a chajja: on the floor picked, 2,100 above it
  await p.evaluate(() => { RP.app.select(null); RP.build.addHere('chajja'); }); await wait(800);
  const cells = await p.evaluate(() => [...document.querySelectorAll('#tray .cards .cd > small')].map((x) => x.textContent));
  ok('the chajja card: floor and height above the floor', cells.includes('Floor') && cells.includes('Height above the floor'), cells);
  await T.cell('Floor').click(); await wait(400);
  await p.locator('.sheet.in .c', { hasText: 'G+1' }).first().click(); await wait(500);
  ok('on G+1 the chajja is 2,100 above the first floor', await p.evaluate(() => { const w = RP.app.block(RP.app.state.sel.id); return w.b.lift === 3200 + 2100 && w.z0 === 5300; }));
  await p.evaluate(() => RP.app.select(null)); await wait(200);
  ok('the worker stands 1,727 mm (5 ft 8 in)', await p.evaluate(() => RP.scene.PERSON_H === 1727));
  // an L-shaped roof: every column measured from walls it stands in front of, never a minus
  await T.open('demo=1&example=shape');
  await p.waitForFunction(() => RP.app.state.res && RP.app.state.res.ours && RP.app.state.res.ours.length && !RP.app.state.busy, null, { timeout: 30000 }).catch(() => null);
  const refs = await p.evaluate(() => RP.app.state.res.ours.map((g) => RP.plan.distsFrom(g.blockFoot, g.surf.inner, true).map((d) => ({ i: d.i, d: d.d, full: d.full }))));
  ok('on the L-shaped roof the columns are measured from two walls they face, with no minus', refs.length && refs.every((r) => r.length === 2 && r.every((d) => d.d >= 0 && d.full)), refs);
}

/* 6.3.2 (Bharat, 8 Dec, 00:04 and 00:33): existing panels on any roof, the menus, worked examples and
   the sample not saved, generation as SolarSquare, the floor height of the plan and of a building, the
   tolerance line and the months on the PDF. */
async function build632(T) {
  const { p, wait } = T;
  const sheets = () => p.evaluate(() => [...document.querySelectorAll('.sheet.in h2')].map((x) => x.textContent));
  const plans = () => p.evaluate(async () => (await RP.store.listPlans()).map((r) => r.id).sort());
  await T.open('demo=1');
  await p.waitForFunction(() => !RP.app.state.shadeDue && RP.app.state.res.units > 0, null, { timeout: 30000 });
  // generation: 1,310 units per kW a year for Uttar Pradesh, spread over the months, then the roof
  const gen = await p.evaluate(() => { const r = RP.app.state.res; return { units: r.units, sum: r.unitsMonth.reduce((a, v) => a + v, 0), kwp: r.kwp, n: r.unitsMonth.length, per: RP.app.S.unitsPerKwp, day: r.unitsDay }; });
  ok('the units of a year are the twelve months added, from 1,310 units per kW', gen.n === 12 && Math.abs(gen.units - gen.sum) < 0.5 && gen.per === 1310 && gen.units < gen.kwp * 1310 && gen.units > gen.kwp * 1000 && gen.day[0] < gen.day[1], gen);
  await p.evaluate(() => RP.app.setTab('solar')); await wait(400);
  await p.locator('#tray [data-gen]').click(); await wait(600);
  const gs = await p.evaluate(() => ({ head: document.querySelector('.sheet.in h2').textContent, bars: document.querySelectorAll('.sheet.in .gen .bar').length, year: (document.querySelector('.sheet.in [data-gen="year"]') || {}).textContent }));
  ok('a tap on the units opens Generation: twelve bars and the units a year', gs.head === 'Generation' && gs.bars === 12 && gs.year === await p.evaluate(() => RP.units.num(Math.round(RP.app.state.res.units / 10) * 10)), gs);
  await p.evaluate(() => RoofApp.back()); await wait(300);
  // existing panels: listed in the Solar tab and under Around, picked by a tap, with where they stand
  const tiles = await p.evaluate(() => [...document.querySelectorAll('#tray [data-theirs]')].map((x) => x.textContent));
  ok('the Solar tab lists the existing panels by number and building', tiles.length === 1 && /^Existing 1\d+ · Neighbour \d$/.test(tiles[0]), tiles);
  await p.locator('#tray [data-theirs]').first().click(); await wait(900);
  const head = await p.evaluate(() => document.querySelector('.selhead .m span').textContent);
  ok('their card says where they stand: shade only', /^On the roof of Neighbour \d · shade only$/.test(head) && await p.evaluate(() => !!document.querySelector('.hd.up')), head);
  await p.evaluate(() => { RP.app.select(null); RP.app.setTab('build'); }); await wait(400);
  // (7.0.0: panels on a neighbour's roof are his building's: they are picked on the model; ours are among the objects of the second step)
  ok('and a tap on them on the model opens the same card', await p.evaluate(() => { const g = RP.app.state.res.tables.find((x) => !x.ours && x.surf && !x.surf.own); if (!g) return false; RP.app.select({ kind: 'table', id: g.id }); const t = document.querySelector('.selhead .m span').textContent; RP.app.select(null); return /shade only$/.test(t); }));
  // existing panels on our roof take their space: our table cannot stand over them
  const over = await p.evaluate(() => {
    const A = RP.app, st = A.state, g = st.res.ours[0];
    A.change((pp) => { pp.tables.push({ id: 'tx', ours: false, on: g.on, cx: g.t.cx, cy: g.t.cy, az: 0, rows: 1, cols: 2, portrait: true, skip: [], front: 600, back: 900, kind: 'low' }); pp.solar.mode = 'hand'; }, { keepPanels: true });
    const g2 = A.state.res.ours[0];
    return { ok: g2.fit.ok, why: g2.fit.why };
  });
  ok('our table over existing panels on our roof does not fit', !over.ok && /existing panels/.test(over.why), over);
  await p.locator('#btnUndo').click(); await T.idle(); await wait(300);
  // the floor height of this plan, from the Build tray: the plan's, not App settings
  // (builds 129 and 130 read no sheet here on the build machine: wait for the page to be still, and for the sheet)
  await p.waitForFunction(() => RP.app.state.res && !RP.app.state.busy && !RP.app.state.shadeDue, null, { timeout: 30000 }).catch(() => null);
  const fhOpen = async () => { await p.evaluate(() => { RP.app.setTab('build'); RP.app.select(null); RP.adding.go(0); }); await wait(300); await T.cell('Floor height').click(); return p.waitForFunction(() => [...document.querySelectorAll('.sheet.in h2')].some((x) => x.textContent === 'Floor height of this plan'), null, { timeout: 10000 }).then(() => true, () => false); };
  if (!(await fhOpen())) await fhOpen();
  await wait(300);
  ok('the tray opens the floor height of this plan', (await sheets()).join() === 'Floor height of this plan', await sheets());
  await p.locator('.sheet.in .kp-pre .chip', { hasText: "11'" }).click(); await T.idle(); await wait(400);
  const fh = await p.evaluate(() => ({ plan: RP.app.state.plan.floorH, app: RP.app.S.floorH, house: RP.app.state.res.W.house.h, floors: RP.app.state.res.W.house.b.floors }));
  ok('it changes this plan only: the house grows with it, App settings stays', fh.plan === 3353 && fh.app === 3200 && fh.house === fh.floors * 3353, fh);
  // the Height pad of the house: six short chips on one line, and one line for the floor height
  const house = await p.evaluate(() => RP.app.state.res.W.house.id);
  await p.evaluate((id) => RP.app.select({ kind: 'block', id }), house); await wait(400);
  await T.cell('Height').click(); await wait(500);
  await p.waitForSelector('.sheet.in .kp-pre .chip', { timeout: 15000 }).catch(() => null); await wait(200);
  const pad = await p.evaluate(() => { const c = [...document.querySelectorAll('.sheet.in .kp-pre .chip')]; return { n: c.map((x) => x.textContent), tops: [...new Set(c.map((x) => Math.round(x.getBoundingClientRect().top)))].length, right: Math.max(...c.map((x) => x.getBoundingClientRect().right)), w: window.innerWidth, link: (document.querySelector('.sheet.in .kp-pre .kp-lk') || {}).textContent, linkRight: (document.querySelector('.sheet.in .kp-pre .kp-lk') || { getBoundingClientRect: () => ({ right: 0, top: 0 }) }).getBoundingClientRect().right }; });
  ok('the floors are six short chips on one line, inside the screen', pad.n.join() === 'G,G+1,G+2,G+3,G+4,G+5' && pad.tops === 1 && pad.right <= pad.w, pad);
  // 6.17.4: the floor height stands beside the chips (one line less on the pad); a tap changes it
  ok('beside them, inside the screen: the floor height, a tap changes it', pad.link === 'Floor 3,353' && pad.linkRight <= pad.w && pad.linkRight > pad.right, pad);
  await p.locator('.sheet.in .kp-pre .kp-lk').click(); await wait(500);
  await p.locator('.sheet.in .kp-pre .chip', { hasText: "10' · " }).click(); await wait(600);
  const own = await p.evaluate((id) => ({ fh: RP.app.block(id).b.floorH, link: (document.querySelector('.sheet.in .kp-pre .kp-lk') || {}).textContent, h2: [...document.querySelectorAll('.sheet.in h2')].map((x) => x.textContent) }), house);
  ok('a floor height for this building only, and the Height pad comes back with it', own.fh === 3048 && own.link === 'Floor 3,048' && own.h2.join() === 'Height of the house', own);
  await p.evaluate(() => RoofApp.back()); await wait(300);
  await p.evaluate(() => RP.app.select(null)); await wait(200);
  // the PDF: the tolerance line on page 5, the months on the shade page (and not when App settings says so)
  const pdf = await p.evaluate(async () => { const l = await RP.doc.build(); return { t: l[4].marks.tolerance, m: !!(l.find((q) => q.title === 'Sun and shade') || {}).marks.months }; });
  ok('page 5 says the tolerance (±300 mm) and the Sun and shade page has the months', pdf.t === 300 && pdf.m, pdf);
  const pdf2 = await p.evaluate(async () => { RP.app.S.pdfGen = false; RP.app.S.tolerance = 0; const l = await RP.doc.build(); RP.app.S.pdfGen = true; RP.app.S.tolerance = 300; return { t: l[4].marks.tolerance, m: l.some((q) => q.marks.months) }; });
  ok('both can be left out in App settings, Design PDF', !pdf2.t && !pdf2.m, pdf2);
  // the plan's menu: the outputs as tiles, the plan's rows with where they stand, Delete apart
  await p.locator('#btnMore').click(); await wait(500);
  const menu = await p.evaluate(() => ({ q: [...document.querySelectorAll('.sheet.in .qa button')].map((x) => x.textContent), rows: [...document.querySelectorAll('.sheet.in .c')].map((x) => x.dataset.m), v: [...document.querySelectorAll('.sheet.in .c .v')].map((x) => x.textContent) }));
  ok('the plan\'s menu: tiles for the outputs, rows with their state, Delete last', menu.q.join() === 'Design PDF,Image,Plan file' && menu.rows[0] === 'Customer' && menu.rows[menu.rows.length - 1] === 'delete' && menu.v.some((v) => /^\d+ empty$|^Complete$/.test(v)) && menu.rows.includes('Duplicate') && menu.v.some((v) => /of 6 done/.test(v)), menu);
  await p.evaluate(() => RoofApp.back()); await wait(300);
  // 6.17.3: a sample plan of Training from Home's menu (in place of the sample site and a worked example): not saved;
  // Back twice comes back to Training; its menu keeps a copy as a plan
  await T.leave();
  const before = await plans();
  const openB1 = async () => {
    await p.locator('.sheet.in .tr-card[data-plan="b1"]').click();
    await p.waitForFunction(() => RP.app.state.screen === 'edit' && RP.app.state.res && !RP.app.state.busy && RP.app.state.temp); await wait(900);
  };
  await p.locator('#homeMenu').click(); await wait(400);
  await p.locator('.sheet.in .c[data-m="Training"]').click(); await wait(700);
  await openB1();
  const tb = await p.evaluate(() => [document.getElementById('ttName').textContent, document.getElementById('ttSub').textContent, RP.app.state.temp.kind, RP.app.state.plan.id]);
  ok('a sample plan says it is not saved, under its own name', tb[0] === 'Independent house, 3 kW' && tb[1] === 'Sample plan · Not saved' && tb[2] === 'training' && tb[3] === 'training-b1', tb);
  ok('it opens with its brief over it', (await sheets()).join() === 'Independent house, 3 kW', await sheets());
  await p.evaluate(() => RoofApp.back()); await wait(400);
  await p.evaluate(() => RP.app.change((pp) => { pp.site.customer = 'Changed'; })); await wait(900);
  await T.leave(1200);
  ok('Back twice comes back to Training, and the sample plan is not in the list', await p.evaluate(() => RP.app.state.screen) === 'home' && (await sheets()).join() === 'Training' && JSON.stringify(await plans()) === JSON.stringify(before), [await sheets(), await plans()]);
  await openB1();
  await p.evaluate(() => RoofApp.back()); await wait(400);
  await p.locator('#btnMore').click(); await wait(500);
  const tm = await p.evaluate(() => ({ title: document.querySelector('.sheet.in h2').textContent, rows: [...document.querySelectorAll('.sheet.in [data-m]')].map((x) => x.dataset.m).join(), save: document.querySelector('.sheet.in [data-m="save"]').textContent }));
  ok('the menu of a sample plan: Duplicate as a new plan, Brief, Training', tm.title === 'Sample plan' && tm.rows === 'save,brief,training' && tm.save === 'Duplicate as a new plan', tm);
  await p.locator('.sheet.in [data-m="save"]').click(); await wait(1500);
  const saved = await p.evaluate(() => ({ temp: !!RP.app.state.temp, id: RP.app.state.plan.id, name: document.getElementById('ttName').textContent }));
  ok('Duplicate as a new plan keeps it in the list, as a plan of its own', !saved.temp && !/^training-/.test(saved.id) && saved.name === 'Sample plan: Independent house, 3 kW' && (await plans()).includes(saved.id) && (await plans()).length === before.length + 1, saved);
  // once after the update: the examples and sample copies saved before leave the list, a linked one stays
  const clean = await p.evaluate(async () => {
    const PL = RP.plan, S = RP.app.S, put = async (id, o) => { const q = PL.samplePlan(S); q.id = id; Object.assign(q, o || {}); await RP.store.savePlan(q); };
    await put('example-tight'); await put('plan-old-sample'); await put('plan-sample-lead', { lead: { id: 'x', code: 'AG1', name: 'A' } });
    await RP.store.set('clean.632', null);
    await RP.app.cleanOnce();
    return (await RP.store.listPlans()).map((r) => r.id);
  });
  ok('the old example and sample copies are removed once; one on a lead stays', !clean.includes('example-tight') && !clean.includes('plan-old-sample') && clean.includes('plan-sample-lead') && clean.includes(saved.id), clean);
}

/* The rest: a new plan, the number pad's units, tracing a building, the sheets, the Back button. */
/* 6.9 (Bharat, 10 Dec: "build 6.9 ... what will be better for the cables view", "create good examples ... in order of
   difficulties"): the worked example of the Electrical layout; Inside view; a part placed on an inside wall of the
   storey cut open; Wall view; a cable picked (Show the route); the length tags; the checks; App settings, Electrical
   layout; the message; the video's shot; the nine examples in three levels. */
/* 6.10 (his message of 10 Dec 2026, 14:46): Draw closes on corner 1, a gate closes an opening in the wall, the door
   of the mumty is moved and checked */
async function build610(T) {
  const { p, wait } = T;
  const calm = () => p.waitForFunction(() => RP.app.state.res && !RP.app.state.busy && !RP.app.state.shadeDue, null, { timeout: 40000 }).then(() => wait(300));
  await T.open('demo=1'); await calm();
  const mid = await p.evaluate(() => RP.app.state.res.W.list.find((w) => w.kind === 'mumty' && w.own).id);
  const pickM = async () => { await p.evaluate((id) => { RP.app.setTab('build'); RP.app.select({ kind: 'block', id }); }, mid); await wait(700); };
  const key = async (t) => { await p.locator('.dw-pad .dk', { hasText: new RegExp('^' + t + '$') }).first().click(); await wait(60); };
  const tray = () => p.evaluate(() => { const t = document.querySelector('#tray'); return { say: (t.querySelector('.nt') || {}).textContent || '', walls: [...t.querySelectorAll('.row .chip')].filter((c) => /^Wall/.test(c.textContent)).length }; });
  // three walls, then a tap on corner 1 (ringed in gold): closed, four walls
  await pickM();
  await p.locator('[data-pick="redraw"], .acts2 .chip[data-act="redraw"]').first().click(); await wait(1200);
  await key('→'); for (const d of '3000') await key(d); await key('Next');
  await key('↑'); for (const d of '2900') await key(d); await key('Next');
  await key('←'); for (const d of '3000') await key(d);
  const c1 = await p.evaluate((id) => { const w = RP.app.block(id), r = document.getElementById('view').getBoundingClientRect(), q = RP.scene.toScreen(w.b.pts[0][0], w.b.pts[0][1], w.z0); return [r.left + q[0], r.top + q[1]]; }, mid);
  await T.tap(c1[0] + 8, c1[1] - 6); await wait(500);
  let tr = await tray();
  ok('Draw: three walls and a tap on corner 1 close the outline with four walls, not a fifth', tr.walls === 4 && /^Shape closed/.test(tr.say), tr);
  await p.locator('button', { hasText: 'Use this shape' }).click(); await calm();
  let pts = await p.evaluate((id) => RP.app.block(id).b.pts, mid);
  ok('the mumty saved with four corners', pts.length === 4, pts);
  // four walls round: the last Next closes it by itself
  await pickM();
  await p.locator('[data-pick="redraw"], .acts2 .chip[data-act="redraw"]').first().click(); await wait(1200);
  for (const [k, n] of [['→', '3000'], ['↑', '2900'], ['←', '3000'], ['↓', '2900']]) { await key(k); for (const d of n) await key(d); await key('Next'); }
  await wait(400);
  tr = await tray();
  ok('Draw: four walls back at corner 1 close by themselves, every wall as typed', tr.walls === 4 && /All walls as entered/.test(tr.say), tr);
  await p.locator('button', { hasText: 'Use this shape' }).click(); await calm();
  pts = await p.evaluate((id) => RP.app.block(id).b.pts, mid);
  ok('saved with four corners again', pts.length === 4 && (await p.evaluate(() => RP.app.state.mode)) == null, pts);
  // the door: its cell, its sheet; on the wall against the parapet; opening in
  await pickM();
  await p.locator('.cards .cd', { hasText: 'Door' }).click(); await wait(600);
  const sheetNow = () => p.evaluate((id) => ({ note: (document.querySelector('.sheet.in .nt') || {}).textContent, chips: [...document.querySelectorAll('.sheet.in .chips .chip')].map((c) => c.textContent + (c.classList.contains('on') ? '*' : '')), door: RP.app.block(id).b.door || null }), mid);
  let sh = await sheetNow();
  ok('the Door sheet: wall 1 (south), out onto the roof, hinges on the left, clear', /^Door swing area clear\.$/.test(sh.note) && sh.chips.includes('Wall 1 · S*') && sh.chips.includes('Out onto the roof*') && sh.chips.includes('Left*') && !sh.door, sh);
  await p.locator('.sheet.in .chips .chip', { hasText: /^Wall 3/ }).click(); await calm(); await wait(400);
  sh = await sheetNow();
  ok('on wall 3 the parapet stops it: said in the sheet, the door kept on the mumty', /the parapet of the house at wall 3 stops it/.test(sh.note) && sh.door && sh.door.wall === 2 && sh.chips.includes('Wall 3 · N*'), sh);
  let red = await p.evaluate(() => { let k = 0; const bad = RP.look.palette.MARK.bad.slice(1).toLowerCase(); RP.scene.three.scene.traverse((x) => { if (x.isMesh && x.renderOrder === 5 && x.material && x.material.color && x.material.color.getHexString() === bad) k++; }); return k; });
  ok('the floor the door sweeps is drawn red on the roof', red >= 1, red);
  await p.locator('.sheet.in .chips .chip', { hasText: 'Into the staircase headroom' }).click(); await calm(); await wait(400);
  sh = await sheetNow();
  ok('opening into the mumty: nothing to check on the roof', /opens into the staircase headroom/.test(sh.note) && sh.door.out === false, sh);
  await p.locator('.sheet.in .cb').first().click(); await wait(300);
  // back on wall 1, and Table 1 turned round with its low edge over the swing
  await p.evaluate((id) => RP.app.change((pl) => { pl.blocks.find((x) => x.id === id).door = { wall: 0 }; Object.assign(pl.tables.find((x) => x.ours !== false), { cx: 2400, cy: 6200, az: 180 }); }, { keepPanels: true }), mid); await calm();
  const iss = await p.evaluate(() => RP.app.state.res.issues.filter((i) => i.ref && i.ref.door).map((i) => i.text));
  ok('a table low over the swing: the check names it, with its height and the door\'s', iss.length === 1 && /Table 1 is 1,615 mm above the roof over its swing; the door is 2,100 mm high/.test(iss[0]), iss);
  await pickM();
  const cellAsk = await p.evaluate(() => { const c = [...document.querySelectorAll('.cards .cd')].find((x) => /^Door/.test(x.textContent)); return !!c && c.classList.contains('ask'); });
  ok('the Door cell of the mumty is marked', cellAsk);
  // a gate: an opening in the wall with a floor behind it (6.21.0, look/doors.js): it stands open while it is selected, shut otherwise; it opens and shuts
  await p.evaluate(() => { RP.app.select(null); RP.build.addHere('gate2'); }); await calm();
  const gate = await p.evaluate(() => { const D = RP.look.doors, g = D.list().filter((d) => d.type === 'gate'); if (g.length !== 1) return { n: g.length }; const sel = D.isOpen(g[0].key); RP.app.select(null); const a = D.isOpen(g[0].key); RP.scene.door(g[0].key, true); const b = D.isOpen(g[0].key); RP.scene.door(g[0].key, false); return { n: 1, sel, a, b, c: D.isOpen(g[0].key), at: g[0].at }; });
  ok('a gate closes an opening in the wall, and opens and shuts', gate.n === 1 && gate.sel === true && gate.a === false && gate.b === true && gate.c === false, gate);
}

/* 6.11 (his message of 10 Dec, 17:40): the Build cards in sections, the roof edge wall by wall, a parapet on the
   mumty, the tank's pipe and measured size, the duct's shade, a shed fixed to a wall, the door's swing only when
   asked or blocked, Start over, the plans by lead on Home. */
async function build611(T) {
  const { p, wait } = T;
  const calm = () => p.waitForFunction(() => RP.app.state.res && !RP.app.state.busy && !RP.app.state.shadeDue, null, { timeout: 40000 }).then(() => wait(300));
  await T.open('demo=1&tab=build'); await calm();
  const ids = await p.evaluate(() => { const W = RP.app.state.res.W; return { house: W.house.id, mumty: W.list.find((w) => w.kind === 'mumty' && w.own).id, tank: W.list.find((w) => w.kind === 'tank' && w.own).id, duct: W.list.find((w) => w.shape === 'hole').id }; });
  const pick = async (id) => { await p.evaluate((x) => { RP.app.setTab('build'); RP.app.select({ kind: 'block', id: x }); }, id); await wait(600); };
  // 6.14.2: the cells of a card in their order, a row of three taken cell by cell
  const rows = () => p.evaluate(() => [...document.querySelectorAll('.cards > .cd, .cards > .tri > .cd')].map((c) => (c.dataset.row || (c.querySelector('small') || {}).textContent || '')));
  // the house card: its sizes first (6.14.2), its facing, its roof edge, then the outline
  await pick(ids.house);
  let r = await rows();
  ok('the house card: the inside length and width and the height, House facing, Roof edge, Sunshade, then Outline and Roof type (6.14.2, 7.0.0)', r.slice(0, 8).join() === 'Inside length,Inside width,Height · G+1,House facing,edge,Sunshade,outline,Roof type', r);
  ok('Edit corners and Redraw outline in sight, not in the action row', await p.locator('.cd[data-row="outline"] [data-pick="corners"]').count() === 1 && await p.locator('.cd[data-row="outline"] [data-pick="redraw"]').count() === 1 && await p.locator('.acts2 .chip', { hasText: 'Redraw' }).count() === 0);
  ok('the house card has Appearance, walls and roof floor in one row (7.0.0)', await p.locator('.cards .cd[data-row="appear"]').count() === 1);
  // 6.14: the house, locked in place, has no dots or arrow to catch a stray finger; 6.14.1: its walls are numbered only
  // where a number is needed (flow build6141)
  const hh = await p.evaluate(() => ({ dots: document.querySelectorAll('#overlay .hd').length, walls: [...document.querySelectorAll('#overlay .wl.wn')].map((x) => x.textContent) }));
  ok('6.14: the locked house: no stretch dots, no raise arrow; 6.14.1: no wall marks while it is merely picked (they show while Roof edge or another sheet is open)', hh.dots === 0 && hh.walls.length === 0, hh);
  // the roof edge: wall 2 a railing, a section on wall 1
  await p.locator('.cd[data-row="edge"]').click(); await wait(500);
  await p.locator('.sheet.in .chips[data-wall="1"] .chip[data-edge="rail"]').click(); await calm();
  let par = await p.evaluate((id) => { const w = RP.app.block(id); return { ks: w.b.par.ks, e: w.par.edges.map((e) => (e.rail ? 'rail ' + e.h : e.wall)) }; }, ids.house);
  ok('wall 2 is a railing of 1,000; the other walls keep their parapet of 900', par.e.join() === '900,rail 1000,900,900', par);
  await p.locator('.sheet.in [data-act="addsec"]').click(); await calm();
  par = await p.evaluate((id) => RP.app.block(id).b.par.secs, ids.house);
  ok('Add a section: a stretch of wall 1, 1,500 high', par && par.length === 1 && par[0].i === 0 && par[0].h === 1500, par);
  ok('the section sheet over the Roof edge sheet', (await p.evaluate(() => [...document.querySelectorAll('.sheet.in h2')].map((x) => x.textContent))).join() === 'Roof edge, house,Section of the roof edge');
  await p.evaluate(() => RoofApp.back()); await wait(400);
  await p.evaluate(() => RoofApp.back()); await wait(400);
  const words = await p.locator('.cd[data-row="edge"]').innerText();
  ok('the Roof edge row in words', /Parapet 900 · walls 1, 3, 4/.test(words) && /Railing 1,000 · wall 2/.test(words) && /Section 1,500 on wall 1/.test(words), words);
  // a parapet on the mumty: two courses of brick, half a brick thick
  await pick(ids.mumty);
  ok('the mumty: no parapet yet, its door not drawn while it is only picked', /No parapet/.test(await p.locator('.cd[data-row="edge"]').innerText()) && await p.evaluate(() => { let k = 0; RP.scene.three.scene.traverse((x) => { if (x.isMesh && x.renderOrder === 4) k++; }); return k; }) === 0);
  await p.locator('.cd[data-row="edge"]').click(); await wait(500);
  for (const i of [0, 1, 2, 3]) { await p.locator('.sheet.in .chips[data-wall="' + i + '"] .chip[data-edge="par"]').click(); await calm(); }
  par = await p.evaluate((id) => { const w = RP.app.block(id); return { h: w.par.h, t: w.par.t, e: w.par.edges.map((e) => e.wall) }; }, ids.mumty);
  ok('a parapet all round the mumty: 200 high, 115 thick', par.e.join() === '200,200,200,200' && par.t === 115, par);
  await p.locator('.sheet.in .cb').first().click(); await wait(300);
  // its door: drawn while the Door sheet is open
  await p.locator('.cards .cd', { hasText: 'Door' }).click(); await wait(700);
  ok('the door\'s swing is drawn while its sheet is open', await p.evaluate(() => { let k = 0; RP.scene.three.scene.traverse((x) => { if (x.isMesh && x.renderOrder === 4) k++; }); return k; }) >= 1);
  await p.locator('.sheet.in .cb').first().click(); await wait(500);
  ok('and gone when it closes', await p.evaluate(() => { let k = 0; RP.scene.three.scene.traverse((x) => { if (x.isMesh && x.renderOrder === 4) k++; }); return k; }) === 0);
  // the tank: its size to measure, its pipe on the side asked, placed by a tap
  await pick(ids.tank);
  r = await rows();
  ok('the tank card: Diameter and Height first, marked until measured', r[0] === 'Diameter' && r[1] === 'Height' && r[2] === 'Litres' && await p.locator('.cards .cd.ask').count() >= 2, r);
  // 6.14: in parts; 6.14.2: Size, Position, then its air vent pipe
  ok('6.14.2: the tank card in parts: Size, Position, then Air vent pipe', (await p.evaluate(() => [...document.querySelectorAll('.cards > .cdsec')].map((x) => x.dataset.sec))).join() === 'size,pos,pipe');
  await p.locator('.cd[data-row="pipe"] [data-pick="pipe"]').click(); await calm();
  let pipe = await p.evaluate((id) => { const w = RP.app.block(id), P = RP.plan.pipeOf(w); return P ? { gap: Math.round(P.gap), d: P.d, h: P.z1 - P.z0 } : null; }, ids.tank);
  ok('Beside the tank: 75 mm, 1,500 high, 100 from the tank', pipe && pipe.gap === 100 && pipe.d === 75 && pipe.h === 1500, pipe);
  // 6.14: its side by the wall of the roof it faces, as everywhere (the mumty's wall 4 faces west)
  await p.locator('.cards .cd', { hasText: /^Toward/ }).click();
  // (waited for, not timed: the first picture with a pipe makes a program ready, on the build machine for longer than the 400 ms this used to give)
  await p.locator('.sheet.in .opt, .sheet.in button', { hasText: /^Wall \d/ }).first().waitFor({ timeout: 8000 }).catch(() => {}); await wait(400);
  const toward = await p.evaluate(() => [...document.querySelectorAll('.sheet.in .opt, .sheet.in button')].map((x) => x.textContent.trim()).filter((t) => /^Wall \d/.test(t)));
  ok('6.14: Toward lists the walls of the roof the tank stands on, each with its compass point', toward.length === 4 && toward.every((t) => /^Wall \d · [NESW]{1,2}$/.test(t)), toward);
  await p.locator('.sheet.in .opt, .sheet.in button', { hasText: /· W$/ }).first().click(); await calm();
  pipe = await p.evaluate((id) => { const w = RP.app.block(id), P = RP.plan.pipeOf(w); return { dx: Math.round(w.b.pipe.dx), dy: Math.round(w.b.pipe.dy), gap: Math.round(P.gap) }; }, ids.tank);
  ok('the pipe on the west side, the same gap', pipe.dx < -600 && Math.abs(pipe.dy) < 5 && pipe.gap === 100, pipe);
  // 6.14: a tap in the parapet or off the roof does not put the pipe there
  await p.locator('#tray [data-act="placepipe"]').click(); await wait(400);
  // 6.21.0: the longer lens shows less round the roof: the first place off it that lies on the free part of the view
  const offs = await p.evaluate((id) => { const w = RP.app.block(id), P = RP.app.state.res.W.by.get(w.parent), b = P.bb, mx = (b[0] + b[2]) / 2, my = (b[1] + b[3]) / 2, o = []; for (const d of [1500, 700, 350]) for (const q of [[b[0] - d, my], [mx, b[1] - d], [b[2] + d, my], [mx, b[3] + d], [b[0] - d, w.c[1]], [w.c[0], b[1] - d]]) o.push([q[0], q[1], w.base]); return o; }, ids.tank);
  let offAt = null;
  for (const q of offs) { const at = await T.scr(...q); if (at && await p.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return !!e && e.tagName === 'CANVAS'; }, at)) { offAt = at; break; } }
  ok('a place off the roof on the free part of the view', !!offAt, offs[0]);
  await T.tap(offAt[0], offAt[1]); await calm();
  pipe = await p.evaluate((id) => { const w = RP.app.block(id); return { dx: Math.round(w.b.pipe.dx), dy: Math.round(w.b.pipe.dy), mode: RP.app.state.mode, toast: (document.querySelector('.toast') || {}).textContent || '' }; }, ids.tank);
  ok('6.14: a tap off the roof keeps the pipe where it was and says why', pipe.dx < -600 && Math.abs(pipe.dy) < 5 && pipe.mode === 'pipe' && /inside the parapet/.test(pipe.toast), pipe);
  await p.evaluate(() => RP.app.setMode(null)); await wait(300);
  await p.locator('#tray [data-act="placepipe"]').click(); await wait(400);
  ok('Place the pipe by a tap: the mode is on', await p.evaluate(() => RP.app.state.mode === 'pipe'));
  const spot = await p.evaluate((id) => { const w = RP.app.block(id); return [w.c[0] - 900, w.c[1] - 300, w.base]; }, ids.tank);
  const at = await T.scr(...spot);
  await T.tap(at[0], at[1]); await calm();
  pipe = await p.evaluate((id) => { const w = RP.app.block(id); return { dx: Math.round(w.b.pipe.dx), dy: Math.round(w.b.pipe.dy), mode: RP.app.state.mode }; }, ids.tank);
  ok('a tap on the roof puts the pipe there', Math.abs(pipe.dx + 900) < 120 && Math.abs(pipe.dy + 300) < 120 && pipe.mode == null, pipe);
  // the duct: a tin shade on four posts
  await pick(ids.duct);
  ok('6.14.2: the duct card in parts: Size, Position, Duct, Shade over the duct, More; its own height named Duct height', (await p.evaluate(() => [...document.querySelectorAll('.cards > .cdsec')].map((x) => x.dataset.sec))).join() === 'size,pos,duct,dshade,more' && await p.locator('.cards .cd', { hasText: /^Duct height/ }).count() === 1);
  await p.locator('.cd[data-row="dshade"] [data-pick="tin"]').click(); await calm();
  const ds = await p.evaluate((id) => (RP.app.state.res.W.extra || []).filter((x) => x.of === id && x.kind === 'dshade').length, ids.duct);
  ok('a tin shade over the duct', ds === 1, ds);
  // 6.14: a duct wall taller than the shade's low side lifts the shade, never through it
  await p.evaluate((id) => RP.app.change((pl) => { const b = pl.blocks.find((x) => x.id === id); b.kerb = 900; b.shade.h = 1000; }), ids.duct); await calm();
  const lift = await p.evaluate((id) => { const w = RP.app.block(id), x = (RP.app.state.res.W.extra || []).find((y) => y.id === id + '~s'), sh = RP.plan.sheetOf(x); return { lo: Math.round(sh.lo - w.base), wall: w.h, cell: [...document.querySelectorAll('.cards .cd')].map((c) => c.innerText.replace(/\s+/g, ' ')).find((t) => /^Shade height/.test(t)) }; }, ids.duct);
  ok('6.14: the shade rises to clear a duct 900 high: its low side 100 above it, and the card says so', lift.lo >= lift.wall + 100 && lift.lo < lift.wall + 115 && /raised to clear the duct/.test(lift.cell || ''), lift);
  // 6.14: the duct stays inside the parapet when slid at a wall
  const dd = await p.evaluate((id) => { const w = RP.app.block(id), P = RP.app.state.res.W.by.get(w.parent), e = RP.geo.edge(P.inner, 1); return { c: [w.c[0], w.c[1], w.top], to: [w.c[0] + e.n[0] * 6000, w.c[1] + e.n[1] * 6000, w.top] }; }, ids.duct);
  const d0 = await T.scr(...dd.c), d1 = await T.scr(...dd.to);
  await T.drag(d0[0], d0[1], d1[0], d1[1], 16); await calm();
  const inside = await p.evaluate((id) => { const w = RP.app.block(id), P = RP.app.state.res.W.by.get(w.parent), e = RP.geo.edge(P.inner, 1); let gap = Infinity; for (const v of w.poly) gap = Math.min(gap, -((v[0] - e.a[0]) * e.n[0] + (v[1] - e.a[1]) * e.n[1])); return { in: RP.geo.inside(RP.geo.ccw(w.poly.map((x) => x.slice())), P.inner, 5), gap: Math.round(gap) }; }, ids.duct);
  ok('6.14: a duct slid at a wall stops at its inside face', inside.in && inside.gap >= -5 && inside.gap < 60, inside);
  // a shed, fixed to the nearest wall
  await T.add('shed'); await calm();
  await p.locator('.cd[data-row="form"] [data-pick="wall"]').click(); await calm();
  const shed = await p.evaluate(() => { const b = RP.app.state.plan.blocks.find((x) => x.kind === 'shed'); return { form: b.form, slope: b.slope, posts: RP.plan.sheetOf(RP.app.block(b.id)).posts.length }; });
  ok('a tin shed fixed to a wall: 10°, posts on its open side', shed.form === 'wall' && shed.slope === 10 && shed.posts === 2, shed);
  // Start over, Clear the roof, then Undo
  await p.evaluate(() => RP.app.select(null)); await wait(300);
  await p.locator('#btnMore').click(); await wait(700);
  await p.locator('.sheet.in [data-m="over"]').click(); await wait(600);
  await p.locator('.sheet.in [data-m="roof"]').click(); await calm();
  let left = await p.evaluate(() => { const W = RP.app.state.res.W; return { ours: W.list.filter((w) => w.own && w.id !== W.house.id && !w.b.att && w.kind !== 'floor' && w.kind !== 'part').length, tables: RP.app.state.res.ours.length, neighbours: W.list.filter((w) => w.kind === 'neighbour').length }; });
  ok('Clear the roof: nothing on our roof, the neighbours stay', left.ours === 0 && left.tables === 0 && left.neighbours >= 2, left);
  await p.evaluate(() => RP.app.undo()); await calm();
  left = await p.evaluate(() => RP.app.state.res.W.list.filter((w) => w.kind === 'mumty' && w.own).length);
  ok('Undo brings it all back', left === 1, left);
  // Home: two plans on one lead under its code, a plan without a lead apart
  await p.evaluate(async () => {
    const base = await RP.store.loadPlan(RP.app.state.plan.id) || JSON.parse(JSON.stringify(RP.app.state.plan));
    const mk = (id, lead, title) => Object.assign(JSON.parse(JSON.stringify(base)), { id, lead, updated: new Date().toISOString(), site: Object.assign({}, base.site, { customer: 'Ramesh Kumar', title }) });
    const L = { id: 'lead-611', code: 'AG1611', name: 'Ramesh Kumar' };
    await RP.store.savePlan(mk('plan-611-a', L, 'Option 1'));
    await RP.store.savePlan(mk('plan-611-b', L, 'Option 2'));
    await RP.store.savePlan(mk('plan-611-c', null, ''));
  });
  await p.evaluate(() => RP.app.showHome()); await wait(900);
  const home = await p.evaluate(() => ({ labels: [...document.querySelectorAll('#homeBody .lbl')].map((x) => (x.querySelector('span') || x).textContent), head: (document.querySelector('#homeBody .c.leadh') || {}).innerText || '', ins: [...document.querySelectorAll('#homeBody .c.plan.in .t')].map((x) => x.textContent), loose: !!document.querySelector('#homeBody [data-list="loose"] [data-plan="plan-611-c"]') }));
  // 6.18.1: one list. A lead with several plans is one row that opens to its plans, by name; a plan without a lead is a row of the same list
  await p.locator('#homeBody .c.leadh').click(); await wait(400);
  home.ins = await p.evaluate(() => [...document.querySelectorAll('#homeBody .c.plan.in .t')].map((x) => x.textContent));
  ok('Home: one list, Plans; the lead\'s two plans are one row with its code, that opens to them by name', home.labels.join() === 'Plans' && /^Ramesh Kumar\nAG1611 · .*2 plans$/.test(home.head) && home.ins.join() === 'Option 1,Option 2', home);
  ok('Home: a plan without a lead is a row of the same list', await p.evaluate(() => !!document.querySelector('#homeBody [data-list="plans"] [data-plan="plan-611-c"]')), home);
}

async function build69(T) {
  const { p, wait } = T;
  const calm = () => p.waitForFunction(() => RP.app.state.res && !RP.app.state.busy && !RP.app.state.shadeDue, null, { timeout: 40000 }).then(() => wait(300));
  await T.open('demo=1&example=wiring&tab=elec'); await calm();
  let st = await p.evaluate(() => { const E = RP.app.state.res.elec; return { tab: RP.app.state.tab, placed: E.placed, laid: E.laid, tags: RP.scene.elecTags(), duct: E.cables.find((c) => c.kind === 'dc').way, rows: [...document.querySelectorAll('#tray [data-cable]')].map((x) => x.innerText.replace(/\s+/g, ' ')) }; });
  ok('the worked example: every part placed, every cable laid, a length tag for each on the view', st.tab === 'elec' && st.placed === 5 && st.laid === 5 && st.tags === 5 && st.rows.every((t) => /m to order/.test(t)), st);
  ok('the DC cable down the duct: across the roof, down the duct, along the ceiling of G+1, down the inside of wall 3', /across the roof of the house, \d+\.\d m; down the duct, 0\.3 m; along the ceiling of G\+1, \d+\.\d m; down the inside of wall 3/.test(st.duct), st.duct);
  // Inside view: G+1 cut open; the roof and the panels taken away; the storeys to choose
  await p.locator('#tray [data-act="inside"]').click(); await wait(900); await calm();
  st = await p.evaluate(() => ({ inside: RP.app.state.inside, storeys: [...document.querySelectorAll('#tray [data-storey]')].map((x) => x.innerText), sel: (document.querySelector('#tray [data-storey].sel') || {}).innerText }));
  ok('Inside view opens the inverter\'s storey, G+1; the storeys G, G+1, G+2 to choose', st.inside && st.inside.n === 1 && st.storeys.join() === 'G,G+1,G+2' && st.sel === 'G+1', st);
  // a tap where the roof was goes through to the storey: on the inside face of a wall, it is a point inside
  const pk = await p.evaluate(() => { const H = RP.app.state.res.W.house, r = document.getElementById('view').getBoundingClientRect(), q = RP.scene.toScreen(H.bb[0] + 120, (H.bb[1] + H.bb[3]) / 2, 3200 + 1500); const hit = RP.scene.pick(q[0], q[1]); const pt = RP.elec.pointOf(RP.app.state.res.W, hit, 'out'); return { hit: hit && hit.kind, pt, x: r.left + q[0], y: r.top + q[1] }; });
  ok('in Inside view a tap on a wall of the storey is on its inside face', pk.hit === 'block' && pk.pt && pk.pt.side === 'in' && pk.pt.wall === 3, pk);
  // the meter board moved inside, on that wall, by a tap
  await p.evaluate(() => RP.elecui.place('meter')); await wait(400);
  await T.tap(pk.x, pk.y); await wait(700); await calm();
  st = await p.evaluate(() => { const P = RP.app.state.res.elec.parts.find((x) => x.id === 'meter'); return { at: P.at, where: P.where }; });
  ok('a part placed by a tap in Inside view: on the inside face, on G+1', st.at && st.at.side === 'in' && st.at.wall === 3 && /^Wall 4 of the house, inside, G\+1/.test(st.where), st);
  await p.evaluate(() => { RP.app.undo(); RP.app.select(null); }); await wait(500); await calm();
  // G: the storey below; then back to the whole house: the panels and the roof again
  await p.locator('#tray [data-storey="0"]').click(); await wait(600);
  ok('another storey: G', await p.evaluate(() => RP.app.state.inside && RP.app.state.inside.n === 0));
  await p.locator('#tray [data-act="inside"]').click(); await wait(600); await calm();
  ok('Inside view off: the whole house again; it never stays on another tab', await p.evaluate(() => { const off = !RP.app.state.inside; RP.elecui.inside(1); RP.app.setTab('solar'); const off2 = !RP.app.state.inside; RP.app.setTab('elec'); return off && off2; }));
  await calm();
  // a cable picked: bold, the others faint, Show the route frames it, Wall view of its wall
  await p.locator('#tray [data-cable="ac"]').click(); await wait(600);
  const cam0 = await p.evaluate(() => RP.cam.state());
  await p.locator('#tray [data-act="follow"]').click(); await wait(900);
  st = await p.evaluate(() => ({ sel: RP.app.state.sel, cam: RP.cam.state(), tags: RP.scene.elecTags(), see: RP.app.state.seeHouse }));
  ok('a cable picked: its tag alone on the view; Show the route moves the view to it, the house as glass (the cable goes inside)', st.sel.kind === 'cable' && st.sel.id === 'ac' && st.tags === 1 && st.see && Math.hypot(st.cam.pos[0] - cam0.pos[0], st.cam.pos[1] - cam0.pos[1], st.cam.pos[2] - cam0.pos[2]) > 0.5, st);
  await p.locator('#tray [data-act="wall"]').click(); await wait(700);
  st = await p.evaluate(() => { const c = document.querySelector('canvas.wallv'); return c ? Object.assign({ w: c.width, h: c.height, sub: document.querySelector('.sheet.in .sheet-head .small').innerText, rows: [...document.querySelectorAll('.sheet.in .kv')].map((x) => x.innerText.replace(/\s+/g, ' ')) }, c.dataset) : null; });
  ok('Wall view: the wall of the cable drawn to scale, its runs listed with their lengths on that face', st && st.w > 250 && st.h > 120 && Number(st.runs) >= 1 && /^Wall \d of the house, (inside|outside), [\d,]+ mm long/.test(st.sub) && st.rows.some((t) => /AC cable[\s\S]*m on this face/.test(t)), st);
  await p.locator('.sheet.in [data-wv="prev"]').click(); await wait(400);
  await p.locator('.sheet.in [data-wv="in"]').click(); await wait(400);
  st = await p.evaluate(() => { const c = document.querySelector('canvas.wallv'); return { wall: c.dataset.wall, side: c.dataset.side, parts: c.dataset.parts, rows: [...document.querySelectorAll('.sheet.in .kv')].map((x) => x.innerText.replace(/\s+/g, ' ')) }; });
  ok('the wall before, inside: wall 3, the inverter with its height and distance', st.wall === '2' && st.side === 'in' && st.parts === '1' && st.rows.some((t) => /^Inverter[\s\S]*G\+1, 1,500 above the floor · 6,000 from the end at wall 2/.test(t)), st);
  await p.locator('.sheet.in [data-wv="whole"]').click(); await wait(400);
  ok('Close up and Whole wall', await p.evaluate(() => document.querySelector('.sheet.in [data-wv="whole"]').classList.contains('sel')));
  await p.evaluate(() => document.querySelectorAll('.sheet .cb').forEach((b) => b.click())); await wait(500);
  await p.evaluate(() => RP.app.select(null)); await wait(500);
  // the checks: a keep free area across the DC cable's way; a tap on the check opens the cable
  await p.evaluate(() => { const A = RP.app, H = A.state.res.W.house; A.change((pl) => { pl.blocks.push(RP.plan.makeBlock(pl, 'free', [3850, 9500], { on: H.id, l: 1200, w: 1200 })); }, { keepPanels: true }); });
  await calm();
  st = await p.evaluate(() => RP.app.state.res.issues.filter((q) => q.ref && q.ref.elec && q.level === 'warn').map((q) => q.text));
  ok('a check: the DC cable crosses the keep free area', st.some((t) => /^The DC cable \(Table 1 to the DCDB\) crosses the keep free area\. Lay it round\.$/.test(t)), st);
  await p.evaluate(() => RP.share.checks()); await wait(700);
  const hasList = await p.locator('.sheet.in .issue', { hasText: 'keep free area' }).count();
  if (hasList) { await p.locator('.sheet.in .issue', { hasText: 'keep free area' }).click(); await wait(600); }
  ok('the check list names it; a tap opens the cable in the Electrical tab', hasList === 1 && (await p.evaluate(() => RP.app.state.tab === 'elec' && RP.app.state.sel && RP.app.state.sel.kind === 'cable')), hasList);
  await p.evaluate(() => { RP.app.select(null); RP.app.undo(); }); await wait(500); await calm();
  // App settings, Electrical layout: the cable to order by its rule
  const o0 = await p.evaluate(() => RP.app.state.res.elec.cables.find((c) => c.id === 'ac').order);
  await p.evaluate(() => RP.share.settings('elec')); await wait(600);
  const rowsS = await p.evaluate(() => [...document.querySelectorAll('.sheet.in .kv')].map((x) => x.innerText.replace(/\s+/g, ' ')));
  ok('App settings, Electrical layout: the extra, at each end, the inverters (6.14.2: On new plans is in Defaults for new plans)', /extra[\s\S]*10%/.test(rowsS[0]) && /at each end[\s\S]*1,000 mm/.test(rowsS[1]) && /Inverters/.test(rowsS[2]), rowsS);
  await p.evaluate(() => { document.querySelectorAll('.sheet .cb').forEach((b) => b.click()); RP.share.settings('defaults'); }); await wait(700);
  const elecNew = await p.evaluate(() => { const r = document.querySelector('.sheet.in [data-row="elec"]'); return r ? r.innerText.replace(/\s+/g, ' ') : ''; });
  ok('App settings, Defaults for new plans: Electrical layout on new plans, Off', /On new plans[\s\S]*Off$/.test(elecNew), elecNew);
  await p.evaluate(() => { document.querySelectorAll('.sheet .cb').forEach((b) => b.click()); RP.share.settings('elec'); }); await wait(600);
  await p.evaluate(() => { RP.app.S.cableRule = { slack: 20, ends: 1 }; RP.app.saveSettings(); RP.app.evaluate(); }); await calm();
  st = await p.evaluate(() => { const c = RP.app.state.res.elec.cables.find((x) => x.id === 'ac'); return { L: c.L, order: c.order, text: RP.app.state.res.elec.ruleText }; });
  ok('the cable to order follows App settings: 20% and 1 m at each end', st.order === Math.ceil((st.L / 1000) * 1.2 + 2) && st.order >= o0 && st.text === 'the route plus 20% and 1 m at each end', st);
  await p.evaluate(() => { RP.app.S.cableRule = { slack: 10, ends: 1 }; RP.app.saveSettings(); RP.app.evaluate(); document.querySelectorAll('.sheet .cb').forEach((b) => b.click()); }); await calm();
  // the message and the video
  st = await p.evaluate(() => ({ msg: RP.report.message(RP.app.state.plan, RP.app.S, RP.app.state.res), shots: RP.video.shots({ quick: true }).map((s) => s.name) }));
  ok('the message: where the inverter hangs, the cable lengths; the video has a shot of the wiring', /\uD83D\uDD0C Inverter: G\+1, wall 3 of the house, inside\n\uD83D\uDCCF Cable lengths: DC \d+ m, AC \d+ m/.test(st.msg) && st.shots.join() === 'round,structure,sun,wiring,card', st);
  // the design PDF: its page, with no check of the layout when it is not in the PDF
  ok('the design PDF has the page Electrical layout', await p.evaluate(() => RP.doc.pageNames().includes('Electrical layout')));
  // 6.17.3: Training lists nine sample plans in three levels of three (in place of the nine worked examples)
  st = [];
  for (const lv of ['basic', 'intermediate', 'advanced']) { await p.evaluate((lv) => { while (RP.ui.back()) { /* shut */ } RP.trainui.open(lv); }, lv); await wait(500); st.push(lv + ':' + await p.evaluate(() => [...document.querySelectorAll('.sheet.in .tr-card')].map((x) => x.dataset.plan).join('/'))); }
  ok('Training: Basic, Intermediate, Advanced, three sample plans each', st.join() === 'basic:b1/b2/b3,intermediate:i1/i2/i3,advanced:a1/a2/a3', st);
  await p.evaluate(() => document.querySelectorAll('.sheet .cb').forEach((b) => b.click())); await wait(400);
  // the plans of the checks, each opening whole
  for (const id of ['sixone', 'over', 'big', 'free']) {
    await T.open('demo=1&example=' + id); await calm();
    st = await p.evaluate(() => { const r = RP.app.state.res; return { kwp: r.kwp, count: r.count, want: r.want, tables: r.ours.map((g) => g.size + (g.fit.ok ? '' : '!') + (g.t.extra ? '+' + g.t.extra : '')) }; });
    const want = { sixone: '2x5', over: '2x3+750', big: '2x3+2x3,2x4', free: '2x3+600' }[id];
    ok('the example ' + id + ' opens whole: ' + want, st.tables.join() === want && st.count === st.want, st);
  }
}

async function rest(T) {
  const { p, tap, st, wait } = T;
  await T.open('');
  ok('the Home screen carries the ST Green logo', await p.evaluate(() => { const i = document.querySelector('img[src$="stg-logo.svg"]'); return !!i && i.complete && i.naturalWidth > 0 && i.getBoundingClientRect().height > 30; }));
  // (7.0.0: the three steps in the place of the form; more of them in flows/adding700.cjs)
  await T.begin({ name: 'Test Customer', roof: [7500, 12000, 0, 180] });
  await p.evaluate(() => RP.adding.go(0)); await wait(500);
  await T.cell('Floors').click(); await wait(500);
  const fls = await p.locator('.sheet.in .c .t, .sheet.in .opt .t').allTextContents();
  ok('Floors offers G to G+5', fls.join() === 'G,G+1,G+2,G+3,G+4,G+5', fls);
  await p.locator('.sheet.in .c', { hasText: 'G+2' }).first().click(); await wait(500);
  await T.laid();
  const bl = await T.blocks();
  const h = bl.find((b) => b.kind === 'house');
  ok('a new plan: house of 7.5 m front, G+2', Math.round(h.poly[1][0] - h.poly[0][0]) === 7500 && h.b.floors === 3, [h.poly, h.b.floors]);
  ok('the panels are placed on a new plan', (await st()).count === 6, (await st()).count);
  ok('a parapet of 0 is none', !h.b.par);
  await p.evaluate(() => { RP.app.setTab('build'); RP.adding.go(0); }); await wait(600);
  // trace a neighbour on the ground beside the house
  await p.locator('.cd', { hasText: 'Trace' }).click(); await wait(900);
  ok('Trace starts tracing', (await st()).mode === 'trace');
  const pts = [[-5500, 0], [-500, 0], [-500, 8000], [-5500, 8000]];
  for (const q of pts) await tap(...(await T.scr(q[0], q[1], 15)));
  await tap(...(await T.scr(pts[0][0], pts[0][1], 15)));
  await wait(400);
  await p.locator('.sheet .c', { hasText: 'A neighbour' }).click(); await wait(500);
  await p.locator('.sheet .c', { hasText: 'G+3' }).click(); await wait(500);
  const nb = (await T.blocks()).find((b) => b.kind === 'neighbour');
  ok('a traced neighbour, G+3', nb && nb.b.floors === 4 && Math.abs(Math.abs(nb.area) - 5000 * 8000) < 3e6, nb && [nb.area, nb.b.floors]);
  await p.locator('.btns .bt', { hasText: 'Done' }).click(); await wait(300);
  ok('Done ends tracing', (await st()).mode == null);
  // the Back button: closes a sheet, then unpicks, then leaves the plan
  await tap(...(await T.scr(h.c[0], h.c[1], h.top)));
  await p.evaluate(() => RP.adding.all()); await wait(400);
  await p.evaluate(() => RoofApp.back()); await wait(400);
  ok('Back closes the sheet', (await p.locator('.sheet.in').count()) === 0);
  await p.evaluate(() => RoofApp.back()); await wait(300);
  ok('Back unpicks', (await st()).sel == null);
  await p.evaluate(() => RoofApp.back()); await wait(400);
  ok('the first Back with nothing open stays in the plan and says so', await p.evaluate(() => RP.app.state.screen === 'edit' && /Back again/.test((document.querySelector('.toast') || {}).textContent || '')));
  await p.evaluate(() => RoofApp.back()); await wait(700);
  ok('Back again leaves the plan for the list', await p.evaluate(() => RP.app.state.screen === 'home'));
  ok('the plan is in the list', (await p.locator('.plan').count()) >= 1);
  // the check list opens; the plan holds this customer's details only, the App settings are on Home
  await T.open('demo=1&tab=share');
  await p.locator('.kv[data-row="checks"]').click(); await wait(500);
  ok('the Checklist opens (6.15.1: the six steps of the plan)', (await p.locator('.sheet .c.step .ck').count()) === 6 && (await p.locator('.sheet .c.step .t', { hasText: 'Surroundings' }).count()) === 1);
  await p.evaluate(() => RoofApp.back()); await wait(300);
  const shareRows = await p.locator('.kv .k').evaluateAll((l) => l.map((e) => e.firstChild.textContent));
  ok('the plan has Project details and no settings of the app', shareRows.includes('Project details') && !shareRows.some((t) => /settings/i.test(t)), shareRows);
  await p.locator('#btnMore').click(); await wait(400);
  // the menu reads the plan's sync first: on a busy build machine it can take more than 400 ms to open
  await p.waitForSelector('.sheet.in [data-m="delete"]', { timeout: 15000 }).catch(() => null);
  const pm = await p.locator('.sheet.in button').allTextContents();
  ok('the plan menu has no settings of the app either', pm.length > 3 && !pm.some((t) => /settings/i.test(t)), pm);
  await p.evaluate(() => RoofApp.back()); await wait(300);
  await T.leave(700);
  await p.locator('#homeMenu').click(); await wait(400);
  await p.locator('.sheet button', { hasText: 'App settings' }).click(); await wait(500);
  const parts = await p.locator('.sheet [data-part] .t').evaluateAll((l) => l.map((e) => e.textContent));
  // 6.17.5: Pending setup stands before the groups while something is not set (its own flow, build6175)
  const groups = await p.locator('.sheet.in .lbl:not([data-group])').evaluateAll((l) => l.map((e) => e.textContent));
  // 6.13.0: ten parts in four groups, each saying what is set now
  // 6.14.2: five groups (the fifth paper's 3.9)
  // 7.0.0: Company settings, a group of its own: the company and the cities it works in
  ok('App settings open from Home, in six groups', groups.join() === 'Equipment,Defaults,Company settings,Design rules,Documents,Device' && parts.join() === 'Structure types,Column spacing,Panel models,Inverters,Defaults for new plans,Company,Cities,Clearances,Sun and generation,Electrical layout,Design PDF and video,Design link,Device', [groups, parts]);
  const now = await p.locator('.sheet.in [data-part="defaults"] .s').textContent();
  ok('each row says what is set now', /^ASK 6 × 8 ft · HDG · 580 W · floor 3,200$/.test(now), now);
  ok('App settings name the version and the developer', /^Version .*Developed by Shravan Chaudhary\.$/.test(await p.locator('.sheet .cap').last().innerText()));
  await p.locator('.sheet [data-part="structures"]').click(); await wait(800);
  const eq = await p.locator('.sheet').last().textContent();
  ok('a part opens on its own sheet', /Elevated/.test(eq) && /Site-cut 6 × 8 ft/.test(eq) && /ASK 6 × 8 ft · HDG/.test(eq) && /ASK 6 × 8 ft · ZAM/.test(eq) && !/Empty slots/.test(eq), eq.slice(0, 200));
  await p.evaluate(() => RoofApp.back()); await wait(300);
  ok('Back goes to the list of parts', (await p.locator('.sheet.in [data-part]').count()) === 13);
}

/* 6.13.0 (Bharat, 10 Dec, 21:03, 21:36 and 21:41): structure types. App settings, Structures: his two types,
   Ready; the hat purlin with every size; a code read as the drawing prints it; the number pad with the section in
   its head; a size wrong makes the type a Draft; a new type by its seven steps; a plan picks a type; the foot on a
   pedestal raises the table; the purlins punched for one panel width; a plan told when its type changed. */
async function build613(T) {
  const { p, wait } = T;
  const calm = () => p.waitForFunction(() => RP.app.state.res && !RP.app.state.busy && !RP.app.state.shadeDue, null, { timeout: 40000 }).then(() => wait(300));
  const shut = async () => { for (let i = 0; i < 8 && await p.evaluate(() => RP.ui.sheetOpen()); i++) { await p.evaluate(() => RP.ui.back()); await wait(260); } };
  await T.open('demo=1&tab=solar'); await calm();
  await p.evaluate(() => RP.share.settings('equip')); await wait(800);
  const L = await p.evaluate(() => ({ title: document.querySelector('.sheet.in .sheet-head h2').textContent, types: [...document.querySelectorAll('.sheet.in .sx-type')].map((x) => x.querySelector('b').textContent + ' | ' + [...x.querySelectorAll('.sx-pill')].map((q) => q.textContent).join()), sets: [...document.querySelectorAll('.sheet.in .sx-type small')].map((x) => x.textContent) }));
  ok('Structure types (the old link to Panels and structure opens it): his two types by their height (6.18.0), each In stock, the hot dip one the default, their tables by panels (6.14.2: the 4-panel offered)', L.title === 'Structure types' && L.types.join(' / ') === 'ASK 6 × 8 ft · HDG | In stock,Default / ASK 6 × 8 ft · ZAM | In stock' && L.sets.filter((x) => x === 'Tables of 4, 6, 8, 10 panels').length === 2, L);
  // 6.14: the type's page, one page as the 6.12 kit: Frame, Steel, Tables, Other; no steps, no drawings, no checks page
  await p.locator('.sheet.in .sx-type', { hasText: 'ASK 6 × 8 ft · HDG' }).click(); await wait(900);
  const page = await p.evaluate(() => ({ lbl: [...[...document.querySelectorAll('.sheet.in')].pop().querySelectorAll('.lbl > span:first-child')].map((x) => x.textContent), f: [...document.querySelectorAll('.sheet.in [data-f]')].map((x) => x.dataset.f), parts: [...document.querySelectorAll('.sheet.in .sx-steel [data-part]')].map((x) => x.dataset.part + ':' + x.querySelector('b em').textContent.trim() + ' · ' + x.querySelectorAll('small')[1].textContent), sets: [...document.querySelectorAll('.sheet.in [data-set]')].map((x) => x.querySelector('.k').firstChild.textContent + ' = ' + x.querySelector('.vv').textContent), arts: document.querySelectorAll('.sheet.in .sx-art').length, secs: document.querySelectorAll('.sheet.in [data-sec]').length, geo: (document.querySelector('.sheet.in [data-geo]') || {}).textContent }));
  // 6.14.2: the parts list first, then the column distances drawn from above (the one drawing of the page)
  ok("a type's page: Parts list, Column spacing, Frame, Steel, Tables, Other on one page", page.lbl.join() === 'Parts list,Column spacing,Frame,Steel,Tables,Other' && page.arts === 1 && !page.secs && /^With the \d+ W panel: tilt 12\.\d°/.test(page.geo || ''), page);
  ok('its frame as on the 6.12 kit page: columns, spacing, rafter, the four purlin lines, the side bracing', ['colFront', 'colBack', 'A', 'rafter', 'D', 'seat', 'E0', 'E1', 'E2', 'E3', 'colDown', 'rafterBack'].every((k) => page.f.includes(k)), page.f);
  // 6.14.2: galvalume without a note (Bharat, 11 Dec); a size read from a photo or assumed is said
  ok('its steel as a table, each part with its code and coating; galvalume without a note', page.parts.join(' / ') === 'column:C 150×60×15×2 · Hot dip / rafter:C 75×40×15×2 · Hot dip / purlin:Hat 70×40×20×6×0.9 · Galvalume · size to be measured / side:L 32×32×3 · Hot dip / rear:C 75×40×15×1.6 · ZAM / plate:200 × 200 × 5 · Hot dip · value to be measured', page.parts);
  ok('its tables named by panels, the 4-panel offered (6.14.2)', page.sets.join(' / ') === '4-panel table (2 × 2) = Offered / 6-panel table (2 × 3) = Offered / 8-panel table (2 × 4) = Offered / 10-panel table (2 × 5) = Offered', page.sets);
  // a number of the frame typed on the page itself
  await p.locator('.sheet.in [data-f="colFront"]').click(); await wait(500);
  await T.press(['1', '7', '0', '0']); await wait(500);
  ok('the front column typed on the page: 1,700', await p.evaluate(() => RP.types.byId(RP.app.S, 'ask-150-hdg').frame.colFront === 1700 && /1,700 mm/.test(document.querySelector('.sheet.in [data-f="colFront"] .vv').textContent)));
  await p.evaluate(() => { RP.types.byId(RP.app.S, 'ask-150-hdg').frame.colFront = 1800; RP.app.saveSettings(); });
  // a part: its code and sizes, its drawing again (6.14.2); galvalume without the PM Surya Ghar note
  await p.locator('.sheet.in [data-part="purlin"]').click(); await wait(900);
  const hat = await p.evaluate(() => ({ letters: [...document.querySelectorAll('.sheet.in [data-letter]')].map((x) => x.dataset.letter), code: document.querySelector('.sheet.in .sx-code b').textContent, art: [...document.querySelectorAll('.sheet.in')].pop().querySelectorAll('.sx-art, .sx-code img').length, coat: [...document.querySelectorAll('.sheet.in .kv')].map((x) => x.textContent).find((t) => /^Coating/.test(t)) || '' }));
  ok('the hat purlin: its sizes by letter, its code, its section drawn; Galvalume, no PM Surya Ghar note', hat.letters.join() === 'H,A,B,F,L,t' && hat.code === 'Hat 70×40×20×6×0.9' && hat.art === 1 && !/PM Surya Ghar/.test(hat.coat) && /Galvalume/.test(hat.coat), hat);
  await p.locator('.sheet.in .sx-code').click(); await wait(600);
  await p.locator('.sheet.in .inp').last().fill('70HAT-40x20x06x0.6mm'); await p.locator('.sheet.in .bt', { hasText: 'Read the code' }).click(); await wait(900);
  let d = await p.evaluate(() => RP.types.byId(RP.app.S, 'ask-150-hdg').parts.purlin.d);
  ok('a code typed as the drawing prints it fills the sizes; the foot of the sides is kept', d.H === 70 && d.A === 40 && d.F === 20 && d.L === 6 && d.t === 0.6 && d.B === 56, d);
  await p.locator('.sheet.in [data-letter="t"]').click(); await wait(700);
  await T.press(['0', '.', '9']); await wait(500);
  d = await p.evaluate(() => RP.types.byId(RP.app.S, 'ask-150-hdg').parts.purlin.d);
  ok('0.9 typed', d.t === 0.9, d.t);
  // a lip longer than its flange: said on the type's page, which new plans then do not take; put right, used again
  await shut();
  await p.evaluate(() => RP.structui.part('ask-150-hdg', 'column')); await wait(800);
  await p.locator('.sheet.in [data-letter="C"]').click(); await wait(600);
  await T.press(['7', '0']); await wait(600);
  await shut();
  await p.evaluate(() => RP.structui.type('ask-150-hdg')); await wait(800);
  let st = await p.evaluate(() => ({ red: [...document.querySelectorAll('.sheet.in .nt.red')].map((x) => x.textContent), ready: RP.types.ready(RP.types.byId(RP.app.S, 'ask-150-hdg'), RP.app.S), def: RP.types.defaultType(RP.app.S).id }));
  ok("a lip longer than its flange is said on the type's page; new plans take the ZAM type meanwhile", st.red.some((x) => /Every part has its sizes and coating/.test(x)) && !st.ready && st.def === 'ask-160-zam', st);
  await shut();
  await p.evaluate(() => RP.structui.part('ask-150-hdg', 'column')); await wait(800);
  await p.locator('.sheet.in [data-letter="C"]').click(); await wait(600);
  await T.press(['1', '5']); await wait(600);
  ok('put right: used again', await p.evaluate(() => RP.types.ready(RP.types.byId(RP.app.S, 'ask-150-hdg'), RP.app.S) && RP.types.defaultType(RP.app.S).id === 'ask-150-hdg'));
  // 6.14: a table: frames, bays, the purlin pieces and how they meet
  await shut();
  await p.evaluate(() => RP.structui.set('ask-150-hdg', '2x5')); await wait(900);
  const t5 = await p.evaluate(() => ({ title: document.querySelector('.sheet.in .sheet-head h2').textContent, geo: document.querySelector('.sheet.in [data-geo]').textContent, joint: document.querySelector('.sheet.in [data-f="joint"] .vv').textContent, arts: document.querySelectorAll('.sheet.in .sx-art').length, holes: document.querySelectorAll('.sheet.in [data-holes]').length }));
  ok("the 10-panel table: its purlin line, its two pieces lapped over a frame; no holes to type", t5.title === '10-panel table (2 × 5)' && /^Purlin line 5,950, 725 past each end frame\./.test(t5.geo) && t5.joint === 'Lapped over a frame' && !t5.arts && !t5.holes, t5);
  await p.locator('.sheet.in [data-f="joint"]').click(); await wait(500);
  await p.locator('.sheet.in .c', { hasText: 'Spliced, end to end' }).last().click(); await wait(700);
  const sp = await p.evaluate(() => ({ j: RP.types.byId(RP.app.S, 'ask-150-hdg').sets['2x5'].joint, geo: document.querySelector('.sheet.in [data-geo]').textContent }));
  ok('spliced: the pieces end to end, the purlin line 6,100', sp.j === 'splice' && /^Purlin line 6,100, 800 past each end frame\./.test(sp.geo), sp);
  await p.evaluate(() => { RP.types.byId(RP.app.S, 'ask-150-hdg').sets['2x5'].joint = 'lap'; RP.app.saveSettings(); });
  // a new type: a copy of one we have, its page opened
  await shut();
  await p.evaluate(() => RP.structui.list()); await wait(700);
  await p.locator('.sheet.in [data-act="new"]').click(); await wait(700);
  await p.locator('.sheet.in .c', { hasText: 'ASK 6 × 8 ft · HDG' }).last().click(); await wait(1200);
  const nt = await p.evaluate(() => { const S = RP.app.S, t = RP.types.list(S).find((x) => RP.types.nameOf(x) === 'ASK 6 × 8 ft · HDG (copy)'); return t ? { id: t.id, ready: RP.types.ready(t, S), title: ([...document.querySelectorAll('.sheet.in .sheet-head h2')].pop() || {}).textContent } : null; });
  ok('New structure type: a copy of ASK 6 × 8 ft · HDG, its page open to change what differs', nt && nt.ready && nt.title === 'ASK 6 × 8 ft · HDG (copy)', nt);
  // a plan picks a structure type: Solar, Structure lists the Ready types
  await shut();
  const openStructure = async () => { await p.evaluate(() => { const c = document.querySelector('#tray .sv-cell[data-cell="structure"]'); if (c) c.click(); }); await wait(900); };
  await openStructure();
  // 6.18.0: one product in its coatings is one row, the coating a choice on it; a type with a name of its own a row of its own
  const types = await p.evaluate(() => [...document.querySelectorAll('.sheet.in .st-prod')].map((x) => x.querySelector('.t').textContent + ': ' + [...x.querySelectorAll('.st-coat')].map((b) => b.textContent + (x.classList.contains('on') && b.classList.contains('on') ? ' *' : '')).join('|') + ' (' + x.querySelector('.sx-pill').textContent + ')'));
  ok('Solar, Structure: the structures by height under Elevated, the coatings a choice on the row, the plan\'s own marked, each with its availability', types.join(' / ') === 'ASK 6 × 8 ft: HDG *|ZAM (In stock) / ASK 6 × 8 ft · HDG (copy): HDG (In stock)' && (await p.evaluate(() => [...document.querySelectorAll('.sheet.in .lbl[data-group]')].map((x) => x.dataset.group).join())) === 'elevated', types);
  await p.locator('.sheet.in [data-type="ask-160-zam"]').click(); await calm(); await wait(400);
  let pl = await p.evaluate(() => { const s = RP.app.state.plan.solar, g = RP.app.state.res.ours[0]; return { type: s.kit.type && s.kit.type.id, set: s.structure.set, col: g.kg.kit.parts.column.kind, ok: g.fit.ok, tick: !!document.querySelector('.sheet.in .st-prod.on [data-type="ask-160-zam"].on') }; });
  ok('ZAM picked on the row of ASK 6 × 8 ft: the plan keeps its kit, its steel, its plain C columns', pl.type === 'ask-160-zam' && pl.set === 'zam' && pl.col === 'c' && pl.tick, pl);
  // the foot: on a pedestal the plates stand on the blocks, all of it the block's height higher (Bharat, 21:41; the
  // block 130 high by default for new plans, 22:40; 6.14.1: 250 × 250 × 140, his word of 16 Dec)
  const low0 = await p.evaluate(() => RP.app.state.res.ours[0].kg.lowEdge);
  await p.locator('.sheet.in [data-foot] .chip', { hasText: 'On a pedestal' }).click(); await calm(); await wait(400);
  const ped = await p.evaluate(() => { const g = RP.app.state.res.ours[0]; return { low: g.kg.lowEdge, foot: RP.app.state.plan.solar.structure.foot, plate: g.steel.find((m) => m.type === 'plate').a[2], hint: [...document.querySelectorAll('.sheet.in .hint')].map((x) => x.textContent).join(' ') }; });
  ok('on a pedestal: the base plates on the blocks, the panels 140 higher (the block of 6.14.1), said in the sheet', ped.foot === 'pedestal' && Math.abs(ped.low - low0 - 140) < 1 && ped.plate === 140 && /stand 140 mm higher/.test(ped.hint), [ped, low0]);
  await p.locator('.sheet.in [data-foot] .chip', { hasText: 'Anchored to the roof' }).click(); await calm();
  // the type changed in App settings: the plan keeps its copy and is told, until it is applied
  await shut();
  await p.evaluate(() => { const t = RP.types.byId(RP.app.S, 'ask-160-zam'); t.frame.colFront = 1700; RP.app.saveSettings(); });
  await openStructure();
  const told = await p.evaluate(() => ({ note: !!document.querySelector('.sheet.in [data-changed]'), col: RP.app.state.plan.solar.kit.frame.colFront }));
  await p.locator('.sheet.in [data-act="apply"]').click(); await calm(); await wait(400);
  const applied = await p.evaluate(() => RP.app.state.plan.solar.kit.frame.colFront);
  ok('a type changed in App settings: the plan keeps its copy, says so, and takes it when applied', told.note && told.col === 1800 && applied === 1700, [told, applied]);
  await p.evaluate(() => { const t = RP.types.byId(RP.app.S, 'ask-160-zam'); t.frame.colFront = 1800; RP.app.saveSettings(); });
  // panels of another width than the purlins are punched for: said
  await shut();
  await p.evaluate(() => RP.app.change((x) => { Object.assign(x.solar, { panel: 'avaada-g12', watt: 720, L: 2384, W: 1303, T: 35 }); delete x.solar.sets; }));
  await calm();
  await openStructure();
  const holes = await p.evaluate(() => (document.querySelector('.sheet.in [data-holes]') || {}).textContent || '');
  ok('panels 1,303 wide on purlins punched for 1,134: order them punched, or drill on site', /punched for panels 1,134 wide/.test(holes) && /1,303 wide/.test(holes), holes);
  // a plan made before 6.13.0: its kit has the two steels; ZAM reads as the ZAM type, ASK 6 × 8 ft · ZAM
  await shut();
  await p.evaluate(() => RP.app.change((x) => { x.solar.kit = JSON.parse(JSON.stringify(RP.kit.KIT)); x.solar.structure.set = 'zam'; delete x.solar.sets; }));
  await calm();
  await openStructure();
  const old = await p.evaluate(() => ({ tick: [...document.querySelectorAll('.sheet.in .st-prod.on .st-coat.on')].map((x) => x.dataset.type), changed: !!document.querySelector('.sheet.in [data-changed]'), name: document.querySelector('#tray .sv-cell[data-cell="structure"] b').textContent }));
  ok('a plan made before: its ZAM is ASK 6 × 8 ft · ZAM, by its own columns (6.18.0), nothing to apply', old.tick.join() === 'ask-160-zam' && !old.changed && old.name === 'ASK 6 × 8 ft · ZAM', old);
  // the new type deleted
  await shut();
  await p.evaluate((id) => RP.structui.type(id), nt && nt.id); await wait(800);
  await p.locator('.sheet.in [data-act="delete"]').click(); await wait(600);
  await p.locator('.sheet.in .bt', { hasText: /^Delete$/ }).last().click(); await wait(600);
  ok('a type deleted is gone from App settings', await p.evaluate(() => RP.types.list(RP.app.S).length === 2));
  await shut();
}

/* 6.14 (Bharat, 11 Dec): the roof measured inside the parapet; a parapet on the chajja edge; tables named by panels. */
async function build614(T) {
  const { p, wait } = T;
  const calm = () => p.waitForFunction(() => RP.app.state.res && !RP.app.state.busy && !RP.app.state.shadeDue, null, { timeout: 40000 }).then(() => wait(300));
  await T.open('demo=1&tab=build'); await calm();
  const hid = await p.evaluate(() => RP.app.state.res.W.house.id);
  await p.evaluate((x) => { RP.app.setTab('build'); RP.app.select({ kind: 'block', id: x }); }, hid); await wait(600);
  const cells = await p.evaluate(() => [...document.querySelectorAll('.cards > .cd, .cards > .tri > .cd')].map((c) => (c.querySelector('small') || {}).textContent + '=' + ((c.querySelector('b') || {}).textContent || '')));
  const out = await p.evaluate(() => { const w = RP.app.state.res.W.house; return { ins: w.ins, poly: w.bb.map(Math.round), plan: RP.app.state.plan.inside }; });
  ok('the sample house: its roof measured inside the parapet (7,700 × 11,700), its walls where they stood', out.ins && out.plan && out.poly.join() === '0,0,8000,12000' && cells.some((c) => /^Inside length=7,700/.test(c)) && cells.some((c) => /^Inside width=11,700/.test(c)), [cells, out]);
  const outline = await p.locator('.cd[data-row="outline"]').innerText();
  ok('the outline row gives the area inside the parapet', /90\.1 m² inside/.test(outline), outline);
  // the inside width typed on the pad says where it is measured
  await p.locator('.cards .cd', { hasText: 'Inside width' }).first().click(); await wait(500);
  const sub = await p.evaluate(() => (document.querySelector('.kp .kp-sub, .sheet.in .kp-sub, .kp-head p') || {}).textContent || document.body.innerText);
  ok('its pad: inside the parapet, from wall to wall', /Inside the parapet, from wall to wall/.test(sub));
  await p.evaluate(() => RP.ui.back()); await wait(400);
  // a chajja on wall 1, then its parapet on the chajja edge
  await p.evaluate((x) => RP.app.change((pl) => { const b = pl.blocks.find((q) => q.id === x); b.ch = { out: 600, t: 120, down: 0, es: [true, false, false, false] }; }), hid); await calm();
  await p.locator('.cd[data-row="edge"]').click(); await wait(700);
  const st0 = await p.evaluate(() => ({ stands: [...document.querySelectorAll('.sheet.in [data-stands]')].map((x) => x.dataset.stands), on: [...document.querySelectorAll('.sheet.in [data-stands="0"] .chip.on')].map((x) => x.textContent) }));
  ok('Roof edge: Stands on, for the wall with a chajja only; on the wall by default', st0.stands.join() === '0' && st0.on.join() === 'The wall', st0);
  await p.locator('.sheet.in [data-stands="0"] .chip', { hasText: 'The sunshade edge' }).click(); await calm(); await wait(500);
  const st1 = await p.evaluate((x) => { const b = RP.app.state.plan.blocks.find((q) => q.id === x), w = RP.app.state.res.W.house; return { pe: b.ch.pe, body: !!w.body, strip: RP.app.state.res.W.extra.some((c) => c.kind === 'chajja' && c.edge), on: [...document.querySelectorAll('.sheet.in [data-stands="0"] .chip.on')].map((q) => q.textContent), dashed: !!document.querySelector('.sheet.in .edgeart polygon[stroke-dasharray]') }; }, hid);
  ok('on the chajja edge: the wall below stands in, the chajja is a strip of the roof, drawn dashed in Roof edge', st1.pe && st1.pe[0] === true && st1.body && st1.strip && st1.on.join() === 'The sunshade edge' && st1.dashed, st1);
  await p.evaluate(() => RP.ui.back()); await wait(500);
  const words = await p.locator('.cd[data-row="edge"]').innerText();
  ok('the Roof edge row says it', /On the sunshade edge · wall 1/.test(words), words);
  // a table whose front columns stand on the chajja: refused with the reason
  const why = await p.evaluate(() => { const g = RP.app.state.res.ours.find((x) => !x.fit.ok); return g ? g.fit.why : RP.app.state.res.ours.map((x) => x.fit.ok).join(); });
  ok('a table with its columns on that chajja is told so, or the tables stand clear of it', /on the (chajja|sunshade) of wall 1, .* a cantilever/.test(why) || /^true(,true)*$/.test(why), why);
  await p.evaluate((x) => RP.app.change((pl) => { const b = pl.blocks.find((q) => q.id === x); b.ch = null; }), hid); await calm();
  // Solar: the tables named by their panels
  await p.evaluate(() => RP.app.setTab('solar')); await wait(700);
  // 6.17.0: the tables as a table, each row with its panels; the card of a table names it by its panels
  const tiles = await p.evaluate(() => [...document.querySelectorAll('#tray .sv-tr[data-table]')].map((x) => [...x.children].map((c) => c.textContent.trim()).filter(Boolean).slice(0, 2).join('|')));
  ok('Solar: each table with its panels', tiles.length && tiles.every((x) => /^Table \d+\|\d+( of \d+)?$/.test(x)), tiles);
  await p.locator('#tray .sv-tr[data-table]').first().click(); await wait(500);
  const head = await p.evaluate(() => (document.querySelector('#tray .selhead .m span') || {}).textContent || '');
  ok('a table\'s card names it by its panels', /^\d+-panel table/.test(head), head);
}

/* The map picture: start a plan from it, trace the house, tap its front wall, type its length:
   the house takes the traced shape and the picture the scale of the tape. */
async function picture(T) {
  const { p, tap, st, wait } = T;
  await T.open('');
  // (7.0.0: from the first step of the plan, Satellite image; it was a button of the form New plan)
  await T.begin({ name: 'Picture Test' }); await p.evaluate(() => RP.adding.go(0)); await wait(500);
  const fc = p.waitForEvent('filechooser');
  await T.cell('Satellite image').click(); await wait(600); await p.locator('.sheet.in button', { hasText: 'Choose the picture' }).click(); await wait(300);
  await (await fc).setFiles(path.join(__dirname, '..', '..', 'android', 'app', 'src', 'main', 'res', 'mipmap-xxxhdpi', 'ic_launcher.png'));
  await p.waitForFunction(() => RP.app.state.plan && RP.app.state.plan.picture, null, { timeout: 15000 });
  await wait(1200);
  ok('the picture lies under the site', await p.evaluate(() => !!RP.app.state.plan.picture.key));
  await p.locator('.cd', { hasText: 'Trace' }).click(); await wait(900);
  const pc = await p.evaluate(() => RP.app.state.plan.picture);
  const pts = [[pc.ox - 4000, pc.oy - 5000], [pc.ox + 4000, pc.oy - 5000], [pc.ox + 4000, pc.oy + 5000], [pc.ox - 4000, pc.oy + 5000]];
  for (const q of pts) await tap(...(await T.scr(q[0], q[1], 15)));
  await tap(...(await T.scr(pts[0][0], pts[0][1], 15)));
  await p.locator('.sheet .c .t').getByText('The house', { exact: true }).click(); await wait(500);
  await p.locator('.wl.plain').first().click(); await wait(500);
  await T.press(['9', '0', '0', '0']);
  const hs = await p.evaluate(() => { const w = RP.app.state.res.W.house, e = RP.geo.edge(w.poly, 0); return { front: Math.round(e.len), m: w.b.m }; });
  ok('the traced house takes the taped front wall', hs.front === 9000 && hs.m.e0 === 1, hs);
  await T.laid();
  ok('panels on the traced house', (await st()).count > 0);
}

/* A phone that lays the screen out late: the 3D view has no size yet when the plan opens (seen on the
   emulator: the camera went nowhere and the view stayed empty). Once the view has its size the site
   is on it. */
async function late(T) {
  const { p, wait } = T;
  await p.addInitScript(() => {
    document.addEventListener('DOMContentLoaded', () => {
      const s = document.createElement('style');
      s.textContent = '#view{width:0 !important;height:0 !important;min-height:0 !important;flex:0 0 0 !important;overflow:hidden !important}';
      document.head.appendChild(s);
      setTimeout(() => s.remove(), 2500);
    });
  });
  await T.open('demo=1&view=top');
  await wait(3000);
  const c = await p.evaluate(() => ({ cam: RP.cam.state(), blind: RP.cam.blind, size: RP.scene.size() }));
  ok('a view with no size at first: the camera is still somewhere', c.cam.pos.every(Number.isFinite) && !c.blind && c.size[1] > 100, c);
  const h = await p.evaluate(() => { const w = RP.app.state.res.W.house; return [w.c[0], w.c[1], w.top]; });
  const s = await T.scr(h[0], h[1], h[2]);
  const r = await p.evaluate(() => { const b = document.getElementById('view').getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom]; });
  ok('and the house is on the screen', !!s && s[0] > r[0] && s[0] < r[2] && s[1] > r[1] && s[1] < r[3], { s, r });
}

/* ---------- 6.0: Arka ----------
   A fake Arka answers the app's calls (the login server and the database functions of
   supabase/migrations/20261207100000_suryax_roof_plans.sql in the ark repository): the same paths,
   bodies and refusals. Like Arka's database it keeps the keys of a saved plan in an order of its own. */
const sortKeys = (v) => (Array.isArray(v) ? v.map(sortKeys) : v && typeof v === 'object' ? Object.keys(v).sort().reverse().reduce((o, k) => { o[k] = sortKeys(v[k]); return o; }, {}) : v);
function fakeArka() {
  const today = new Date(); today.setHours(11, 30, 0, 0);
  const lead1 = { id: '0b8c6a52-1111-4c3e-9d1a-000000000001', code: 'AG1042', name: 'Surya Prakash', phone: '9811199901', area: 'Kamla Nagar', address: '12 Kamla Nagar, Agra', stage: 'visit', status: 'open' };
  const lead2 = { id: '0b8c6a52-2222-4c3e-9d1a-000000000002', code: 'AG1043', name: 'Meena Gupta', phone: '9811199902', area: 'Dayal Bagh', address: 'Dayal Bagh, Agra', stage: 'call', status: 'open' };
  // another executive's lead: a technical survey of it is asked of this person (site access)
  const lead3 = { id: '0b8c6a52-3333-4c3e-9d1a-000000000003', code: 'AG1050', name: 'Ritu Agrawal', phone: '9811199903', area: 'Sikandra', address: '4 Sikandra, Agra', stage: 'visit', status: 'open' };
  const surveyAt = new Date(today.getTime() + 3 * 3600 * 1000);
  return {
    users: { '9811100001': { id: 'u1', pw: 'arka123456', temp: true, banned: false, staff: 's1' }, '9811100002': { id: 'u2', pw: 'secret999', temp: false, banned: false, staff: 's2' } },
    staff: { s1: { staff_id: 's1', name: 'Gaurav Sharma', phone: '9811100001', active: true, use: true }, s2: { staff_id: 's2', name: 'Aryan Verma', phone: '9811100002', active: true, use: false } },
    tokens: {}, refresh: {}, n: 0,
    leads: [Object.assign({}, lead2, { visit_today: null }), Object.assign({}, lead1, { visit_today: today.toISOString() }), Object.assign({}, lead3, { visit_today: null, survey_at: surveyAt.toISOString() })],
    facts: {
      [lead1.id]: Object.assign({}, lead1, { phones: ['9811199901'], floors: 3, discom: 'Torrent Power', works: true,
        requirement: { line: 'r1', version: 2, name: 'Option 1', system_kw: 5, system_type: 'on_grid', panel_brand: 'Waaree', panel_watt: '620', panel_count: 8, structure_material: 'zam', structure_mounting: 'elevated', structure_height: '6x8' } }),
      [lead2.id]: Object.assign({}, lead2, { phones: ['9811199902'], floors: null, works: true, requirement: null }),
      [lead3.id]: Object.assign({}, lead3, { phones: ['9811199903'], floors: 2, works: true, requirement: null,
        survey: { id: 'sc1', check_at: surveyAt.toISOString(), what: ['shadow_area'], note: 'Roof plan before the quote', asked_by: 'Aryan' } }),
    },
    plans: {}, saves: [], resets: [], denied: [], pdfs: [], drive: true,
    // 6.20.0: the design links (Arka's 20261225130000_design_links.sql): { code: row }, the sittings, what was called
    links: {}, visits: {}, linkCalls: [],
  };
}
/* the design links as Arka keeps them: a link belongs to one design of a plan (by its version, or the design's own
   mark); the newest that is switched on is the current one; the first approval stands */
const LINKS = {
  letters: '23456789ABCDEFGHJKMNPQRSTUVWXYZ',
  state(S, l) { return { code: l.code, plan_id: l.plan_id, lead_id: l.lead_id, rev: l.rev, plan_version: l.plan_version, mark: l.mark, made_at: l.made_at, made_by: l.made_by, sent_at: l.sent_at || null, sent_by: l.sent_by || null, off: !!l.off,
    viewing: !!l.seen_at && Date.now() - Date.parse(l.seen_at) < 75000, opened: l.opened, first_opened: l.first_opened || null, last_opened: l.last_opened || null, seen_at: l.seen_at || null, seconds: l.seconds, parts: l.parts,
    approved: l.approved ? Object.assign({}, l.approved) : null, requests: l.requests.slice().reverse() }; },
  newer(S, l) { return Object.values(S.links).filter((n) => n.plan_id === l.plan_id && n.rev > l.rev && !n.off).sort((a, b) => b.rev - a.rev)[0] || null; },
  page(S, l) { const n = LINKS.newer(S, l), a = l.approved; return { code: l.code, rev: l.rev, made_at: l.made_at, now: new Date().toISOString(), approved: a ? { at: a.at, name: a.name, how: a.how } : null, newer: n ? { code: n.code, rev: n.rev, made_at: n.made_at } : null, asked: l.requests.slice().reverse().map((q) => ({ at: q.at, text: q.text, done: !!q.done_at })) }; },
};
/* the page's four functions: no login; the code opens its design and nothing else. undefined: not one of them */
function linkPage(S, fn, b, json, err) {
  if (!/^design_page(_seen|_approve|_request)?$/.test(fn)) return undefined;
  const l = S.links[String(b.p_code || '').trim().toUpperCase()], now = new Date().toISOString(), on = l && !l.off;
  S.linkCalls.push([fn, b]);
  if (fn === 'design_page') {
    if (!on) return json(200, null);
    if (b.p_visit) { const k = l.code + b.p_visit; if (!S.visits[k]) { S.visits[k] = { at: Date.now() }; l.opened++; l.first_opened = l.first_opened || now; } l.last_opened = l.seen_at = now; }
    return json(200, Object.assign(LINKS.page(S, l), { design: l.design }));
  }
  if (fn === 'design_page_seen') { if (!on) return json(200, null); if (S.visits[l.code + b.p_visit]) { l.seen_at = l.last_opened = now; if (b.p_seconds > 0) { l.seconds += b.p_seconds; if (b.p_part) l.parts[b.p_part] = (l.parts[b.p_part] || 0) + b.p_seconds; } } return json(200, LINKS.page(S, l)); }
  if (!on) return err('not_found');
  if (fn === 'design_page_approve') {
    if (l.approved) return json(200, LINKS.page(S, l));
    if (LINKS.newer(S, l)) return err('replaced');
    const name = String(b.p_name || '').replace(/\s+/g, ' ').trim();
    if (name.length < 2) return err('invalid_value');
    l.approved = { at: now, name, how: 'link', by: null, sign: b.p_sign || null };
    return json(200, LINKS.page(S, l));
  }
  const text = String(b.p_text || '').trim();
  if (text.length < 2 || text.length > 1000) return err('invalid_value');
  l.requests.push({ id: ++S.n, at: now, name: b.p_name || null, text, pin: b.p_pin || null, done_at: null });
  return json(200, LINKS.page(S, l));
}
/* the staff's functions, with the login. undefined: not one of them */
function linkStaff(S, fn, b, json, err, who) {
  if (!/^design_(link|request|host)/.test(fn)) return undefined;
  const now = new Date().toISOString(), of = (id) => Object.values(S.links).filter((l) => l.plan_id === id).sort((x, y) => y.rev - x.rev);
  if (!/^design_links_/.test(fn)) S.linkCalls.push([fn, b]);
  // the address of the page for the whole team: only by whoever may change Settings
  if (fn === 'design_host') {
    if (!Object.values(S.staff).find((x) => x.name === who).settings) return err('not_allowed');
    if (b.p_host && !/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(b.p_host)) return err('invalid_value');
    S.host = b.p_host || ''; return json(200, S.host || null);
  }
  if (fn === 'design_links_of') return S.plans[b.p_plan] ? json(200, of(b.p_plan).map((l) => LINKS.state(S, l))) : err('not_found');
  if (fn === 'design_links_mine') return json(200, [...new Set(Object.values(S.links).map((l) => l.plan_id))].map((id) => { const l = of(id)[0], d = S.leads.find((x) => x.id === l.lead_id), st = LINKS.state(S, l); if (st.approved) delete st.approved.sign; return Object.assign(st, { lead_code: d.code, lead_name: d.name }); }));
  if (fn === 'design_link_make') {
    const r = S.plans[b.p_plan], d = b.p_design;
    if (!r) return err('not_found');
    if (!d || typeof d !== 'object' || Array.isArray(d)) return err('invalid_value');
    if (JSON.stringify(d).length > 900000) return err('design_too_big');
    if ((b.p_version || 0) !== r.version) return err('stale_version', r.version);
    const n = of(r.id)[0];
    if (n && (n.plan_version === r.version || (d.mark && n.mark === d.mark))) { n.off = false; if (!n.approved) Object.assign(n, { design: d, plan_version: r.version, mark: d.mark || null }); return json(200, LINKS.state(S, n)); }
    let code = '';
    while (code.length < 10) code += LINKS.letters[Math.floor(Math.random() * LINKS.letters.length)];
    S.links[code] = { code, plan_id: r.id, lead_id: r.lead_id, rev: n ? n.rev + 1 : 1, plan_version: r.version, mark: d.mark || null, design: JSON.parse(JSON.stringify(d)), made_at: now, made_by: who, opened: 0, seconds: 0, parts: {}, requests: [], approved: null };
    for (const x of of(r.id).slice(1)) for (const q of x.requests) q.done_at = q.done_at || now;
    return json(200, LINKS.state(S, S.links[code]));
  }
  if (fn === 'design_request_done') { for (const l of Object.values(S.links)) { const q = l.requests.find((x) => x.id === b.p_id); if (q) { q.done_at = b.p_done === false ? null : now; return json(200, LINKS.state(S, l)); } } return err('not_found'); }
  const l = S.links[b.p_code];
  if (!l) return err('not_found');
  if (fn === 'design_link_sent') { l.sent_at = now; l.sent_by = who; return json(200, LINKS.state(S, l)); }
  if (fn === 'design_link_off') { l.off = b.p_off !== false; return json(200, LINKS.state(S, l)); }
  if (fn === 'design_link_approve') {
    if (l.approved && l.approved.how === 'link') return err('approved_by_client');
    if (b.p_how == null) { l.approved = null; return json(200, LINKS.state(S, l)); }
    if (!['visit', 'paper', 'whatsapp'].includes(b.p_how)) return err('invalid_value');
    if (LINKS.newer(S, l)) return err('replaced');
    if (!l.approved) l.approved = { at: now, name: b.p_name || S.facts[l.lead_id].name, how: b.p_how, by: who, sign: b.p_sign || null };
    return json(200, LINKS.state(S, l));
  }
  return undefined;
}
function issue(S, phone) {
  const n = ++S.n, u = S.users[phone];
  S.tokens['acc' + n] = phone; S.refresh['ref' + n] = phone;
  return { access_token: 'acc' + n, refresh_token: 'ref' + n, expires_in: 3600, token_type: 'bearer', user: { id: u.id, user_metadata: { temp_password: u.temp } } };
}
async function arkaRoute(route, S) {
  const req = route.request(), url = new URL(req.url()), method = req.method();
  const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': 'GET,POST,PUT,PATCH,DELETE,OPTIONS' };
  if (method === 'OPTIONS') return route.fulfill({ status: 204, headers: cors });
  const json = (status, data) => route.fulfill({ status, headers: Object.assign({ 'Content-Type': 'application/json' }, cors), body: JSON.stringify(data) });
  const none = () => route.fulfill({ status: 204, headers: cors });
  let body = {};
  try { body = url.pathname.startsWith('/functions/') ? {} : req.postData() ? JSON.parse(req.postData()) : {}; } catch (e) { body = {}; }
  if (!req.headers()['apikey']) return json(401, { message: 'No API key found in request' });
  const who = S.tokens[(req.headers()['authorization'] || '').replace(/^Bearer /, '')];
  if (url.pathname === '/auth/v1/token') {
    if (url.searchParams.get('grant_type') === 'password') {
      const phone = String(body.email || '').split('@')[0], u = S.users[phone];
      if (String(body.email || '').split('@')[1] !== 'staff.stgreenenergy.in' || !u || u.pw !== body.password) return json(400, { code: 400, error_code: 'invalid_credentials', msg: 'Invalid login credentials' });
      if (u.banned) return json(400, { code: 400, error_code: 'user_banned', msg: 'User is banned' });
      return json(200, issue(S, phone));
    }
    const phone = S.refresh[body.refresh_token];
    if (!phone || S.users[phone].banned) return json(400, { code: 400, error_code: 'refresh_token_not_found', msg: 'Invalid Refresh Token' });
    delete S.refresh[body.refresh_token];
    return json(200, issue(S, phone));
  }
  if (url.pathname === '/auth/v1/user' && method === 'PUT') {
    if (!who) return json(401, { code: 401, error_code: 'bad_jwt', msg: 'invalid JWT' });
    const u = S.users[who];
    if (body.password === u.pw) return json(422, { code: 422, error_code: 'same_password', msg: 'New password should be different from the old password.' });
    if (body.password) u.pw = body.password;
    if (body.data && 'temp_password' in body.data) u.temp = body.data.temp_password;
    return json(200, { id: u.id, user_metadata: { temp_password: u.temp } });
  }
  // the drive function: a shared design PDF, kept in Drive, its link written on the plan
  if (url.pathname === '/functions/v1/drive') {
    if (!who) return json(401, { error: 'not_logged_in' });
    const id = url.searchParams.get('plan'), r = S.plans[id];
    if (url.searchParams.get('action') !== 'roof_pdf' || !r) return json(404, { error: 'not_found' });
    if (!S.drive) return json(409, { error: 'secrets_missing', missing: ['GOOGLE_REFRESH_TOKEN'] });
    const buf = req.postDataBuffer();
    if (!buf || buf.slice(0, 5).toString() !== '%PDF-') return json(400, { error: 'not_a_pdf' });
    r.pdf_file = 'drv' + id; r.pdf_link = 'https://drive.google.com/file/d/drv' + id + '/view'; r.pdf_version = r.version;
    S.pdfs.push({ id, bytes: buf.length, type: req.headers()['content-type'], version: url.searchParams.get('version') });
    return json(200, { id: r.pdf_file, name: 'x.pdf', link: r.pdf_link, version: r.version });
  }
  if (url.pathname === '/auth/v1/logout') { if (who) delete S.tokens[(req.headers()['authorization'] || '').replace(/^Bearer /, '')]; return none(); }
  if (!url.pathname.startsWith('/rest/v1/rpc/')) return json(404, { message: 'not found' });
  const fn = url.pathname.slice(13);
  const err = (code, detail) => json(400, { code: 'P0001', message: code, details: detail == null ? null : String(detail), hint: null });
  if (fn === 'ask_password_reset') { S.resets.push(body.p_phone); return none(); }
  const page = linkPage(S, fn, body, json, err);
  if (page !== undefined) return page;
  if (!who) return json(401, { code: 'PGRST301', message: 'JWT expired', details: null, hint: null });
  const st = S.staff[S.users[who].staff];
  // (an Arka from before the design link says nothing of its address: S.host is not there)
  if (fn === 'suryax_me') return json(200, S.host === undefined ? st : Object.assign({ settings: false }, st, { design_page: S.host }));
  if (!st.active) return err('not_staff');
  if (!st.use) return err('suryax_off');
  const link = linkStaff(S, fn, body, json, err, st.name);
  if (link !== undefined) return link;
  const plansOf = (lid) => Object.values(S.plans).filter((r) => r.lead_id === lid);
  const leadOf = (lid) => S.leads.find((l) => l.id === lid);
  if (fn === 'suryax_leads') {
    const q = String(body.p_query || '').toLowerCase();
    const list = S.leads.filter((l) => !q || l.code.toLowerCase().includes(q) || l.name.toLowerCase().includes(q)).map((l) => Object.assign({}, l, { plans: plansOf(l.id).length }));
    list.sort((a, b) => (a.visit_today ? 0 : a.survey_at ? 1 : 2) - (b.visit_today ? 0 : b.survey_at ? 1 : 2));
    return json(200, list);
  }
  if (fn === 'suryax_lead') {
    const f = S.facts[body.p_lead];
    if (!f) return err('not_found');
    return json(200, Object.assign({}, f, { plans: plansOf(f.id).map((r) => ({ id: r.id, version: r.version, title: r.title, summary: r.summary, updated_at: r.updated_at, updated_by: r.updated_by, pdf_link: r.pdf_link || null })) }));
  }
  if (fn === 'roof_plan_save') {
    if (!S.facts[body.p_lead]) return err('not_found');
    if (S.denied.includes(body.p_lead)) return err('not_allowed');
    const r = S.plans[body.p_id];
    if (r && r.lead_id !== body.p_lead) return err('other_lead');
    if (r && (body.p_base || 0) !== r.version) return err('stale_version', r.version);
    const v = r ? r.version + 1 : 1;
    S.plans[body.p_id] = { id: body.p_id, lead_id: body.p_lead, version: v, plan: sortKeys(body.p_plan), summary: sortKeys(body.p_summary || {}), title: body.p_title, app: body.p_app, updated_at: new Date().toISOString(), updated_by: st.name };
    S.saves.push({ id: body.p_id, base: body.p_base, version: v, lead: body.p_lead });
    return json(200, { id: body.p_id, lead_id: body.p_lead, version: v, updated_at: S.plans[body.p_id].updated_at });
  }
  if (fn === 'roof_plan_get') {
    const r = S.plans[body.p_id];
    if (!r) return err('not_found');
    return json(200, Object.assign({}, r, { code: leadOf(r.lead_id).code, lead_name: leadOf(r.lead_id).name }));
  }
  if (fn === 'roof_plans_mine') return json(200, Object.values(S.plans).map((r) => ({ id: r.id, lead_id: r.lead_id, code: leadOf(r.lead_id).code, lead_name: leadOf(r.lead_id).name, version: r.version, title: r.title, summary: r.summary, updated_at: r.updated_at, updated_by: r.updated_by })));
  return json(404, { code: 'PGRST202', message: 'Could not find the function' });
}

/* SuryaX with Arka: only a login with Use SuryaX opens it; the temporary password is changed first;
   a new plan starts from the lead (today's visit first) and takes its facts; every save goes to the
   lead, waits on the phone without a network, never overwrites another phone's save; plans come back
   from Arka; switched off in Arka, the app closes and the plans stay. */
async function arka(T) {
  const { p, wait } = T;
  const S = fakeArka();
  await p.addInitScript(() => { window.SURYAX_ARKA = { url: 'https://arka.test/', key: 'sb_publishable_test' }; });
  await p.route('https://arka.test/**', (route) => arkaRoute(route, S));
  const screen = () => p.evaluate(() => RP.app.state.screen);
  const login = async (phone, pw) => {
    await p.locator('#login input[type=tel]').fill(phone);
    await p.locator('#login .lg-pw input').fill(pw);
    await p.locator('#login [data-go=login]').click();
    // (the answer, then Home behind the login, which gives way within a second)
    await p.waitForFunction(() => RP.app.state.screen !== 'login' || document.querySelector('#login .lg-msg').textContent, null, { timeout: 15000 }).catch(() => null);
    await wait(700);
  };
  // the plan on the screen saved once the shade is counted, and the outbox sent now
  const flush = async () => {
    await p.waitForFunction(() => !RP.app.state.plan || (!RP.app.state.busy && !RP.app.state.shadeDue), null, { timeout: 30000 });
    await p.evaluate(() => RP.app.save(true)); await wait(150); await p.evaluate(() => RP.arka.flush()); await wait(300);
  };
  await p.goto(BASE);
  await p.waitForFunction(() => window.RP && RP.app && RP.app.state.screen === 'login');
  await wait(300);
  ok('a build with Arka opens on the login screen, not on the plans', /^(Good (morning|afternoon|evening)|Happy .+|Merry Christmas)$/.test((await p.locator('#login h1').innerText()).trim()) && (await p.locator('#login [data-go=login]').innerText()) === 'Log in' && (await p.locator('#home').isHidden()));
  await login('98111 00001', 'wrong');
  ok('a wrong password is said plainly', /Incorrect phone number or password/.test(await p.locator('#login .lg-msg').innerText()), await p.locator('#login .lg-msg').innerText());
  await login('9811100002', 'secret999');
  ok('a login without Use SuryaX does not get in, and is told why', (await screen()) === 'login' && /not enabled/.test(await p.locator('#login .lg-msg').innerText()));
  // forgot the password: Shravan is asked
  await p.locator('#login .bt', { hasText: 'Forgot password?' }).click(); await wait(500);
  await p.locator('.sheet.in input').fill('+91 98111 00001');
  await p.locator('.sheet.in .bt', { hasText: 'Send request' }).click(); await wait(700);
  ok('Forgot password asks Shravan for a new one', S.resets.join() === '9811100001' && (await p.locator('.sheet.in h2').last().innerText()) === 'Request sent', S.resets);
  await p.locator('.sheet.in .bt', { hasText: 'OK' }).click(); await wait(400);
  // the password Shravan set in Arka is the password: no form to choose another (7 Dec)
  await login('9811100001', 'arka123456');
  ok('the password set by the admin logs in at once: nobody chooses their own', (await screen()) === 'home' && (await p.locator('#login').isHidden())
    && (await p.locator('#login h1').innerText().catch(() => '')) !== 'Choose your password' && S.users['9811100001'].pw === 'arka123456', await screen());
  ok('the empty list offers the plans in Arka', (await p.locator('#homeBody .bt', { hasText: 'Restore plans from Arka' }).count()) === 1);
  // New plan: the lead first, today's visit at the top
  await p.locator('#newPlan').click(); await wait(900);
  const leads = await p.locator('.sheet.in .c.lead').evaluateAll((l) => l.map((e) => e.dataset.lead + '|' + e.innerText.replace(/\s+/g, ' ')));
  ok('New plan lists his leads, today\'s visit first, then the technical survey asked of him', leads.length === 3 && leads[0].startsWith('AG1042|') && /Visit/.test(leads[0]) && leads[1].startsWith('AG1050|') && /Survey/.test(leads[1]), leads);
  await p.locator('.sheet.in .c.lead').first().click(); await wait(900);
  // 7.0.0: no form: the plan begins with what the lead says; where Arka has no city for it, that one is asked
  const form = await p.evaluate(() => { const sh = document.querySelector('.sheet.in'); return sh ? { title: sh.querySelector('h2').textContent, sub: (sh.querySelector('.sheet-head .small') || {}).textContent, inputs: sh.querySelectorAll('input').length } : null; });
  ok('a lead picked: nothing is asked but the city where Arka has none', !form || (form.title === 'New plan' && /AG1042/.test(form.sub) && form.inputs === 0), form);
  if (form) await p.locator('.sheet.in [data-act="start"]').click();
  await p.waitForFunction(() => RP.app.state.screen === 'edit' && document.querySelector('#tray [data-pick="concrete"]'), null, { timeout: 30000 }); await wait(500);
  ok('the plan is the lead\'s: its name, its floors, its size', await p.evaluate(() => { const s = RP.app.state.plan; return s.site.customer === 'Surya Prakash' && s.blocks[0].floors === 3; }));
  await p.locator('#tray [data-pick="concrete"]').click(); for (let i = 0; i < 4; i++) await T.num(null);
  await T.laid();
  await wait(1500);
  const pl = await p.evaluate(() => { const s = RP.app.state.plan; return { id: s.id, lead: s.lead, doc: s.doc, exec: s.site.executive, mobile: s.site.mobile, target: s.solar.target, panel: s.solar.panel, watt: s.solar.watt, set: s.solar.structure.set }; });
  ok('the plan is on the lead, its code the ST Green ID', pl.lead && pl.lead.code === 'AG1042' && pl.doc.id === 'AG1042' && pl.mobile === '9811199901', pl);
  ok('Prepared by is the person logged in', pl.exec === 'Gaurav Sharma', pl.exec);
  ok('the panels, their model and the steel come from the requirement in Arka', pl.target.panels === 8 && pl.panel === 'waaree-g12r' && pl.watt === 620 && pl.set === 'zam', pl);
  ok('and the design holds the 8 panels offered', (await p.evaluate(() => RP.app.state.res.count)) === 8);
  await flush();
  const first = S.plans[pl.id];
  ok('the plan is saved on the lead in Arka, version 1', !!first && first.version === 1 && first.lead_id === pl.lead.id && S.saves[0].base === 0, S.saves);
  ok('with its summary for the lead page', first && first.summary.kwp > 0 && first.summary.panels > 0 && first.summary.customer === 'Surya Prakash' && first.summary.executive === 'Gaurav Sharma' && 'units' in first.summary && typeof first.summary.fits === 'boolean', first && first.summary);
  ok('and the app that saved it', first && /^SuryaX /.test(first.app || ''), first && first.app);
  await p.evaluate(() => RP.app.change((q) => { q.site.notes = 'Gate on the left'; }, { keepPanels: true }));
  await flush();
  // the plan's menu: the linked lead and the sync, with nothing to send by hand
  await p.locator('#btnMore').click(); await wait(600);
  const menu = await p.evaluate(() => ({ tags: [...document.querySelectorAll('.sheet.in .mhead .tg')].map((x) => x.textContent), row: (document.querySelector('.sheet.in .c[data-m="Linked lead"]') || {}).textContent }));
  await p.locator('.sheet.in .c[data-m="Linked lead"]').click(); await wait(600);
  const linked = await p.evaluate(() => { const sh = document.querySelectorAll('.sheet.in'); const e = sh[sh.length - 1]; return { title: e.querySelector('h2').textContent, sync: (e.querySelector('[data-arka]') || {}).textContent, kind: (e.querySelector('[data-arka]') || { dataset: {} }).dataset.arka, pdf: (e.querySelector('[data-pdf]') || {}).textContent, buttons: [...e.querySelectorAll('.bt')].map((b) => b.textContent) }; });
  ok('the plan menu names the linked lead and its sync (6.3.2: as tags at its head, and a row)', menu.tags.join() === 'AG1042,Synced' && /AG1042/.test(menu.row || ''), menu);
  ok('Linked lead says the plan is synced, with no button to send it by hand', linked.title === 'Linked lead' && linked.kind === 'ok' && /^Synced with Arka\. Version \d/.test(linked.sync)
    && linked.buttons.join('|') === 'Change lead' && /^Not shared\. Share PDF/.test(linked.pdf), linked);
  await p.evaluate(() => RoofApp.back()); await wait(400);
  // Share PDF: the PDF goes to Drive through Arka and its link onto the plan
  await p.evaluate(() => { const b = new Uint8Array(900); b.set([37, 80, 68, 70, 45, 49, 46, 52]); return RP.arka.pdfShared(RP.app.state.plan, b); });
  await flush(); await wait(600);
  const pdf1 = await p.evaluate(() => RP.arka.pdfState(RP.app.state.plan.id));
  ok('a shared design PDF is uploaded through Arka and linked on the plan', S.pdfs.length === 1 && S.pdfs[0].id === pl.id && S.pdfs[0].bytes === 900 && /application\/pdf/.test(S.pdfs[0].type)
    && /^https:\/\/drive\.google\.com\//.test(S.plans[pl.id].pdf_link) && pdf1.kind === 'ok', { pdfs: S.pdfs, pdf1 });
  S.drive = false;
  await p.evaluate(() => { const b = new Uint8Array(900); b.set([37, 80, 68, 70, 45]); return RP.arka.pdfShared(RP.app.state.plan, b); });
  await flush(); await wait(600);
  const pdf2 = await p.evaluate(() => RP.arka.pdfState(RP.app.state.plan.id));
  ok('with Google Drive not connected in Arka the reason is said, and nothing is retried for ever', pdf2.kind === 'err' && /Google Drive is not connected/.test(pdf2.text)
    && (await p.evaluate((id) => RP.store.get('arka.pdf.' + id), pl.id)) === null, pdf2);
  S.drive = true;
  ok('a change is the next version, from the version before', S.plans[pl.id].version === 2 && S.saves[S.saves.length - 1].base === 1, S.saves);
  let n0 = S.saves.length;
  await flush();
  await p.evaluate(() => RP.app.setTime(14.5)); await flush();
  ok('no change, or only the sun\'s hour: no new version', S.saves.length === n0, S.saves.length - n0);
  // no network: it waits on the phone, then goes by itself
  await p.context().setOffline(true); await wait(200);
  await p.evaluate(() => RP.app.change((q) => { q.site.notes = 'Gate on the right'; }, { keepPanels: true }));
  await flush();
  ok('with no network the change waits on the phone', S.saves.length === n0 && (await p.evaluate(async () => (await RP.arka.state(RP.app.state.plan.id)).kind)) === 'wait');
  await T.leave(900);
  const home = await p.evaluate(() => ({ note: (document.querySelector('#homeBody .nt') || {}).innerText || '', tag: [...document.querySelectorAll('#homeBody .plan .tg')].map((t) => t.textContent), sub: (document.querySelector('#homeBody .plan .s') || {}).textContent }));
  ok('Home says the plan waits for the network', /pending sync/.test(home.note) && home.tag.includes('Sync pending') && /^AG1042/.test(home.sub), home);
  await p.context().setOffline(false); await wait(2000);
  const home2 = await p.evaluate(() => ({ note: (document.querySelector('#homeBody .nt') || {}).innerText || '', tag: [...document.querySelectorAll('#homeBody .plan .tg')].map((t) => t.textContent) }));
  ok('back online it goes by itself', S.saves.length === n0 + 1 && S.plans[pl.id].plan.site.notes === 'Gate on the right' && !home2.note && !home2.tag.includes('Sync pending'), { saves: S.saves.length - n0, home2 });
  // another phone saved after this one: nothing is overwritten, both are kept
  const other = JSON.parse(JSON.stringify(S.plans[pl.id]));
  other.version += 1; other.plan.site.notes = 'Changed on the other phone'; other.updated_by = 'Rajkumar Chahar';
  S.plans[pl.id] = other;
  await p.locator('#homeBody .plan').first().click();
  await p.waitForFunction(() => RP.app.state.screen === 'edit' && RP.app.state.res && !RP.app.state.busy, null, { timeout: 30000 }); await wait(800);
  await p.evaluate(() => RP.app.change((q) => { q.site.notes = 'Changed on this phone'; }, { keepPanels: true }));
  await flush(); await wait(2500);
  const both = await p.evaluate(async () => ({ open: RP.app.state.plan.id, notes: RP.app.state.plan.site.notes, list: (await RP.store.listPlans()).map((r) => r.id) }));
  const onLead = Object.values(S.plans).filter((r) => r.lead_id === pl.lead.id);
  const back = await p.evaluate((id) => RP.store.loadPlan(id).then((q) => q && q.site.notes), pl.id);
  ok('another phone saved first: this phone\'s work becomes a second plan on the lead', both.open !== pl.id && both.notes === 'Changed on this phone' && onLead.length === 2 && S.plans[pl.id].plan.site.notes === 'Changed on the other phone', { both, onLead: onLead.map((r) => r.id + ' v' + r.version) });
  ok('and the other phone\'s plan is on this phone under its own id', back === 'Changed on the other phone' && both.list.includes(pl.id) && both.list.includes(both.open), back);
  await T.leave(800);
  // a plan only in Arka (a new phone, a reinstall): Plans in Arka brings it
  // as another phone saved it: a plan of SuryaX with its panels placed, on the other lead
  const sample = JSON.parse(JSON.stringify(S.plans[pl.id].plan));
  sample.id = 'plan-20261201-arka1'; sample.lead = { id: S.leads[0].id, code: 'AG1043', name: 'Meena Gupta' }; sample.site.customer = 'Meena Gupta';
  S.plans[sample.id] = { id: sample.id, lead_id: S.leads[0].id, version: 3, plan: sortKeys(sample), summary: S.plans[pl.id].summary, title: 'Meena Gupta', updated_at: new Date().toISOString(), updated_by: 'Rajkumar Chahar' };
  await p.locator('#homeMenu').click(); await wait(400);
  await p.locator('.sheet.in .c', { hasText: 'Plans in Arka' }).click(); await wait(900);
  const rows = await p.locator('.sheet.in .c[data-plan]').evaluateAll((l) => l.map((e) => e.dataset.plan + '|' + e.innerText.replace(/\s+/g, ' ')));
  ok('Plans in Arka lists the plans of his leads, and says which are on this phone', rows.length === 3 && rows.some((r) => r.startsWith('plan-20261201-arka1|') && !/On this phone/.test(r)) && rows.filter((r) => /On this phone/.test(r)).length === 2, rows);
  await p.locator('.sheet.in .c[data-plan="plan-20261201-arka1"]').click();
  await p.waitForFunction(() => RP.app.state.screen === 'edit' && RP.app.state.plan && RP.app.state.plan.id === 'plan-20261201-arka1' && RP.app.state.res && !RP.app.state.busy, null, { timeout: 30000 }); await wait(1200);
  const got = await p.evaluate(() => ({ code: RP.app.state.plan.lead && RP.app.state.plan.lead.code, blocks: RP.app.state.plan.blocks.length }));
  n0 = S.saves.length;
  await flush();
  ok('a plan from Arka opens on this phone, on its lead, and opening it makes no new version', got.code === 'AG1043' && got.blocks > 0 && S.saves.length === n0, { got, saves: S.saves.slice(n0) });
  // a lead he no longer works: the save is refused, kept on the phone, and said
  S.denied.push(S.leads[0].id);
  await p.evaluate(() => RP.app.change((q) => { q.site.notes = 'One more'; }, { keepPanels: true }));
  await flush();
  await T.leave(900);
  const bad = await p.evaluate(() => ({ note: (document.querySelector('#homeBody .nt') || {}).innerText || '', tags: [...document.querySelectorAll('#homeBody .plan .tg')].map((t) => t.textContent) }));
  ok('a save Arka refuses stays on the phone and Home says so', /failed to sync/.test(bad.note) && bad.tags.includes('Sync failed'), bad);
  // switched off in Arka: back to the login screen, with the reason; the plans stay on the phone
  S.staff.s1.use = false;
  await p.evaluate(() => RP.arka.check()); await wait(900);
  const off = await p.evaluate(async () => ({ screen: RP.app.state.screen, msg: document.querySelector('#login .lg-msg').innerText, plans: (await RP.store.listPlans()).length }));
  ok('Use SuryaX switched off in Arka: the login screen, with the reason', off.screen === 'login' && /not enabled/.test(off.msg), off);
  ok('and the plans stay on the phone', off.plans === 3, off.plans);
  S.staff.s1.use = true;
  await login('9811100001', 'arka123456');
  ok('logged in again, the plans are there (6.18.1: a lead\'s several plans under its one row)', (await screen()) === 'home' && (await p.evaluate(() => document.querySelectorAll('#homeBody .c.plan').length + [...document.querySelectorAll('#homeBody .c.leadh:not(.open)')].reduce((a, x) => a + Number(x.dataset.n), 0))) === 3);
  // Arka opens SuryaX on a lead (the technical survey, the lead page): its details are filled in
  await p.evaluate(() => RP.arka.open('suryax://lead/0b8c6a52-3333-4c3e-9d1a-000000000003')); await wait(1200);
  if (await p.evaluate(() => !!document.querySelector('.sheet.in [data-act="start"]'))) { await p.locator('.sheet.in [data-act="start"]').click(); await wait(900); }
  await p.waitForFunction(() => RP.app.state.screen === 'edit' && RP.app.state.res, null, { timeout: 30000 }).catch(() => null);
  const viaArka = await p.evaluate(() => { const s = RP.app.state.plan; return s ? { name: s.site.customer, lead: s.lead && s.lead.code, floors: s.blocks[0].floors, first: !!document.querySelector('#tray [data-pick="concrete"]') } : null; });
  ok('a lead opened from Arka starts a new plan with its details in it', viaArka && viaArka.name === 'Ritu Agrawal' && viaArka.lead === 'AG1050' && viaArka.floors === 2 && viaArka.first, viaArka);
  await p.evaluate(async () => { const id = RP.app.state.plan.id; await RP.app.showHome(); if (RP.store.deletePlan) await RP.store.deletePlan(id); }); await wait(500);
  await p.evaluate((id) => RP.arka.open('suryax://plan/' + id), pl.id);
  await p.waitForFunction((id) => RP.app.state.screen === 'edit' && RP.app.state.plan && RP.app.state.plan.id === id && RP.app.state.res && !RP.app.state.busy, pl.id, { timeout: 30000 }); await wait(600);
  ok('a plan opened from Arka opens here', (await p.evaluate(() => RP.app.state.plan.lead.code)) === 'AG1042');
  ok('a link that is not a lead or a plan is not taken', (await p.evaluate(() => RP.arka.open('suryax://settings/x'))) === false && (await p.evaluate(() => RP.arka.open('https://example.com/plan/abcd'))) === false);
  await T.leave(900);
  // 6.2: a plan restored from the SuryaX folder of the phone. Arka is asked what it has before anything is sent
  const L1 = '0b8c6a52-1111-4c3e-9d1a-000000000001', RID = 'plan-20261207-rest1';
  const again = async (change) => {
    await p.evaluate(async ([id, lead, change]) => {
      let q = await RP.store.loadPlan(id);
      if (!q) { q = await RP.store.loadPlan((await RP.store.listPlans())[0].id); q.id = id; q.site.customer = 'Restored Plan'; q.lead = { id: lead, code: 'AG1042', name: 'Surya Prakash' }; q.updated = '2026-12-07T06:00:00.000Z'; delete q.summary; }
      if (change) { q.site.notes = change.notes; q.updated = change.updated; }
      await RP.store.savePlan(q);
      await RP.arka.forget(id);            // as after a reinstall: this phone no longer knows the version
      await RP.arka.restored(q);
      await RP.arka.flush();
    }, [RID, L1, change || null]);
    await wait(500);
    return p.evaluate(async (id) => ({ state: (await RP.arka.state(id)).kind, notes: (await RP.store.loadPlan(id)).site.notes || '' }), RID);
  };
  const sv0 = S.saves.length;
  let rs = await again();
  ok('a restored plan Arka does not have is saved to its lead as a new plan', S.plans[RID] && S.plans[RID].version === 1 && rs.state === 'ok', [S.plans[RID] && S.plans[RID].version, rs]);
  rs = await again();
  ok('a restored plan Arka already has is marked synced, with no new version', S.plans[RID].version === 1 && S.saves.length === sv0 + 1 && rs.state === 'ok', [S.plans[RID].version, S.saves.length - sv0, rs]);
  S.plans[RID].plan = sortKeys(Object.assign({}, S.plans[RID].plan, { updated: '2026-12-08T09:00:00.000Z', site: Object.assign({}, S.plans[RID].plan.site, { notes: 'From the office' }) }));
  S.plans[RID].version = 2;
  rs = await again();
  ok('a newer version in Arka wins over the folder\'s copy', rs.notes === 'From the office' && S.plans[RID].version === 2 && S.saves.length === sv0 + 1 && rs.state === 'ok', [rs, S.plans[RID].version]);
  rs = await again({ notes: 'On the roof', updated: '2026-12-09T10:00:00.000Z' });
  ok('a newer copy in the folder goes to Arka on top of its version', S.plans[RID].version === 3 && S.plans[RID].plan.site.notes === 'On the roof' && rs.state === 'ok', [S.plans[RID].version, rs]);
  await p.evaluate(() => RP.app.drawHome()); await wait(300);
  // Log out from App settings
  await p.locator('#homeMenu').click(); await wait(400);
  await p.locator('.sheet.in .c', { hasText: 'App settings' }).click(); await wait(600);
  // 6.14.2: the person is in This phone
  ok('App settings, This phone, says who is logged in', /Gaurav Sharma/.test(await p.locator('.sheet.in [data-part="phone"] .s').innerText()));
  await p.locator('.sheet.in [data-part="phone"]').click(); await wait(600);
  ok('App settings, This phone: who is logged in, with Log out', /Gaurav Sharma/.test(await p.locator('.sheet.in [data-part=account]').innerText()));
  await p.locator('.sheet.in [data-part=account] .bt', { hasText: 'Log out' }).click(); await wait(500);
  await p.locator('.sheet.in .bt', { hasText: /^Log out$/ }).last().click(); await wait(900);
  ok('Log out: the login screen, no sheet left over it', (await screen()) === 'login' && (await p.locator('.sheet.in').count()) === 0 && !(await p.evaluate(() => RP.arka.me())));
  // a demo link opens the sample site only
  await p.goto(BASE + '?demo=1');
  await p.waitForFunction(() => window.RP && RP.app && RP.app.state.res && !RP.app.state.busy && RP.app.state.res.count > 0, null, { timeout: 30000 });
  ok('a demo link opens the sample site without a login', (await screen()) === 'edit');
  await p.evaluate(() => RoofApp.back()); await wait(300); await T.leave(900);
  ok('and Back from it goes to the login screen, not to the plans', (await screen()) === 'login');
}

/* ---------- 6.2: the phone's own side: the video and the SuryaX folder ----------
   A fake phone answers what the Android shell does (MainActivity.Bridge): its encoder takes the frames,
   its folder Documents/SuryaX keeps files (here in the browser's own store, so they outlast the app's
   data as the real folder outlasts the app), a share takes several files. */
function fakePhone() {
  const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
  const F = (window.__phone = { starts: [], frames: [], ended: 0, cancelled: 0, shared: {}, folder: load('fakeFolder', { Plans: {}, PDF: {}, Videos: {} }), state: localStorage.getItem('fakeState') || 'ok', asked: 0, sent: [], sentOne: [], opened: [], sounds: [], soundIn: {}, snd: null });
  // 6.4: the music, as the AAC encoder would take it: its rate, channels and length, its loudest sample, and
  // the loudest of its first and last 20 frames (both near silence: the fades)
  const loud = (s, i0, i1) => { let m = 0; for (let i = i0; i < i1; i++) { let v = s.charCodeAt(2 * i) | (s.charCodeAt(2 * i + 1) << 8); if (v > 32767) v -= 65536; m = Math.max(m, Math.abs(v)); } return m; };
  const keep = () => localStorage.setItem('fakeFolder', JSON.stringify(F.folder));
  const ok = () => F.state === 'ok';
  window.RoofNative = {
    videoStart(name, w, h, fps) { F.starts.push([name, w, h, fps]); F.now = name; F.snd = null; return 'ok'; },
    videoFrame(b64, times) { F.frames.push([b64.slice(0, 4), b64.length, times]); return true; },
    videoSoundStart(rate, ch) { F.snd = { name: F.now, rate, ch, bytes: 0, head: -1, tail: 0, peak: 0 }; return 'ok'; },
    videoSound(b64) { const s = atob(b64), n = s.length >> 1, x = F.snd; if (!x) return false; if (x.head < 0) x.head = loud(s, 0, Math.min(40, n)); x.tail = loud(s, Math.max(0, n - 40), n); x.peak = Math.max(x.peak, loud(s, 0, n)); x.bytes += s.length; return true; },
    videoSoundEnd() { if (!F.snd) return 'no sound'; F.snd.done = true; F.sounds.push(F.snd); return 'ok'; },
    videoEnd() { F.ended++; F.shared[F.now] = 2400000; F.soundIn[F.now] = !!(F.snd && F.snd.done); F.snd = null; return F.now; },
    videoCancel() { F.cancelled++; F.snd = null; },
    sharedHasSound(name) { return !!F.soundIn[name]; },
    sharedSize(name) { return F.shared[name] || 0; },
    openShared(name) { F.opened.push(name); return !!F.shared[name]; },
    keepAwake() {},
    // 6.19.1: a start: told that the page has painted; the colours of its bars, with the time asked for
    painted() { F.painted = (F.painted || 0) + 1; }, centre() { return 0; }, bars(top, foot, ms) { (F.bars = F.bars || []).push([top, foot, ms]); },
    folderState() { return F.state; }, folderPath() { return 'Documents/SuryaX'; }, folderAsk() { F.asked++; },
    folderWriteText(part, name, text) { if (!ok()) return false; F.folder[part][name] = text; keep(); return true; },
    folderWrite(part, name, b64) { if (!ok()) return false; F.folder[part][name] = 'bytes ' + b64.length; keep(); return true; },
    folderKeepShared(part, shared, name) { if (!ok() || !F.shared[shared]) return false; F.folder[part][name] = 'copy of ' + shared; keep(); return true; },
    folderToShared(part, name, as) { if (!ok() || !F.folder[part][name]) return false; F.shared[as] = 2400000; return true; },
    folderList(part) { return ok() ? JSON.stringify(Object.keys(F.folder[part]).map((name) => ({ name, size: String(F.folder[part][name]).length, time: 1 }))) : '[]'; },
    folderReadText(part, name) { return ok() ? F.folder[part][name] || '' : ''; },
    folderDelete(part, name) { if (!ok()) return false; delete F.folder[part][name]; keep(); return true; },
    shareFiles(json, text) { F.sent.push({ list: JSON.parse(json).map((f) => ({ name: f.name, mime: f.mime, data: f.data ? f.data.length : 0 })), text }); return true; },
    shareFilesTo(json, text, pkg) { F.sent.push({ list: JSON.parse(json).map((f) => ({ name: f.name, mime: f.mime, data: f.data ? f.data.length : 0 })), text, to: pkg }); return true; },
    // (the phone writes the file into its share folder before it shares it)
    shareFile(name, mime, b64, text) { F.sentOne.push({ name, mime, n: b64.length, text }); F.shared[name] = b64.length; return true; },
    // build 161: the message as a share of its own (to an app, or through the share sheet); the share folder's list
    shareText(text) { F.texts.push({ text }); },
    shareTextTo(text, pkg) { F.texts.push({ text, to: pkg }); return true; },
    sharedList() { return JSON.stringify(Object.keys(F.shared).map((name) => ({ name, size: F.shared[name] }))); },
    sharedDelete(name) { delete F.shared[name]; return true; },
    // 6.19.0: the WhatsApp apps on the phone, and what was opened in a chat of theirs
    chatApps() { return F.apps; },
    chatText(pkg, phone, text) { if (!F.apps.split(',').includes(pkg)) return false; F.chats.push({ pkg, phone, text }); return true; },
    chatFile(pkg, phone, name, mime, text) { if (!F.apps.split(',').includes(pkg) || !F.shared[name]) return false; F.chats.push({ pkg, phone, name, mime, text }); return true; },
    sharedWrite(name, b64) { F.shared[name] = b64.length; return true; },
  };
  F.texts = []; F.chats = []; F.apps = localStorage.getItem('fakeApps') == null ? 'com.whatsapp' : localStorage.getItem('fakeApps');
}
async function phone(T) {
  const { p, wait } = T;
  // 6.19.0: first a phone without WhatsApp: everything goes by the share sheet, as in 6.18.2; the chat follows below
  await p.addInitScript(() => { if (localStorage.getItem('fakeApps') == null) localStorage.setItem('fakeApps', ''); });
  await p.addInitScript(fakePhone);
  await T.open('demo=1');
  const F = () => p.evaluate(() => { const f = window.__phone; return { starts: f.starts, n: f.frames.length, total: f.frames.reduce((a, x) => a + x[2], 0), jpeg: f.frames.every((x) => x[0] === '/9j/' && x[1] > 4000), ended: f.ended, cancelled: f.cancelled, sent: f.sent, sentOne: f.sentOne, texts: f.texts || [], chats: f.chats || [], shared: Object.keys(f.shared), opened: f.opened, folder: Object.fromEntries(Object.entries(f.folder).map(([k, v]) => [k, Object.keys(v)])), asked: f.asked }; });
  const view = () => p.evaluate(() => { const c = document.querySelector('#view canvas'), r = document.getElementById('view').getBoundingClientRect(); return { cam: RP.cam.state(), time: RP.app.state.plan.view.time, size: RP.scene.size().map(Math.round), box: [Math.round(r.width), Math.round(r.height)], buf: [c.width, c.height] }; });
  const tile = () => p.locator('.tray .tile', { hasText: 'Video' }).click();
  ok('on the phone the app can make a video and keep its folder', await p.evaluate(() => RP.video.can() && RP.backup.on()));
  await p.evaluate(() => { RP.video.quick = true; RP.app.setTab('share'); }); await wait(400);
  const before = await view();
  await tile();
  // the first video of a run: on the build machine (no graphics card) it has taken more than three minutes, and more
  // than six on a busy one (builds 129 and 130)
  await p.waitForSelector('[data-video=ready]', { timeout: 900000 }); await wait(400);
  let f = await F();
  ok('the Video tile makes the video: 720 by 960, 24 frames a second', f.starts.length === 1 && f.starts[0].join() === 'Divesh-Gupta-solar-design.mp4,720,960,24' && f.ended === 1, f.starts);
  const made = await p.evaluate(async () => RP.store.get('video.' + RP.app.state.plan.id));
  ok('every frame is a picture, and the frames add up to its length', f.jpeg && f.n >= 12 && f.total === made.frames && Math.abs(made.seconds - made.frames / 24) < 0.06, [f.n, f.total, made]);
  // 6.4: the music under it, as long as the film, from silence and back to it; 6.19.2: First Light, its parts under their shots
  const snd = await p.evaluate(() => window.__phone.sounds);
  ok('the music goes under it: 44,100 a second, two channels, as long as the film, faded in and out', snd.length === 1 && snd[0].rate === 44100 && snd[0].ch === 2 && Math.abs(snd[0].bytes / 4 - (made.frames / 24) * 44100) <= 1 && snd[0].head < 400 && snd[0].tail < 400 && snd[0].peak > 3000 && made.music === 'light' && made.want === 'light', [snd, made]);
  const shots = await p.evaluate(() => RP.video.shots({ quick: true }));
  ok('the shots: round the roof, the structure, the sun of 21 December, the last card', shots.map((x) => x.name).join() === 'round,structure,sun,card' && shots[0].left >= 0.4 && shots[0].right >= 0.4 && shots[0].left + shots[0].right <= 3.7, shots);
  const whole = await p.evaluate(() => RP.video.shots());
  ok('every shot is a whole number of the music\'s bars of two seconds', whole.every((x) => Math.abs(x.secs / 2 - Math.round(x.secs / 2)) < 1e-6) && /^(6|8),4,8,4$/.test(whole.map((x) => x.secs).join()), whole.map((x) => x.secs));
  const after = await view();
  ok('the screen is as it was: the camera, the hour, the size of the view', JSON.stringify(after) === JSON.stringify(before) && (await p.locator('.vidv').count()) === 0, [before, after]);
  const head = await p.locator('.sheet.in .sheet-head').innerText();
  ok('the sheet says the video stays on the phone, and where its copy is', /never uploaded/.test(head) && /Documents\/SuryaX/.test(head) && f.folder.Videos.join() === 'Divesh-Gupta 3.48kWp.mp4', [head, f.folder.Videos]);
  // build 159 (his word of 24 Dec, 03:28: "while sharing we have switch to send message. by default it's on")
  const swv = await p.evaluate(() => { const b = document.querySelector('.sheet.in [data-act="sendmsg"]'); return b ? [b.getAttribute('role'), b.getAttribute('aria-checked'), b.querySelector('.t').textContent, !!b.querySelector('.sw.on')] : null; });
  ok('the video\'s sheet has the switch Send message, on', !!swv && swv.join() === 'switch,true,Send message,true', swv);
  await p.locator('.sheet.in .bt', { hasText: 'Share video' }).click(); await wait(500);
  f = await F();
  ok('Share video sends the file the phone holds', f.sent.length === 1 && f.sent[0].list.length === 1 && f.sent[0].list[0].name === 'Divesh-Gupta-solar-design.mp4' && f.sent[0].list[0].mime === 'video/mp4' && f.sent[0].list[0].data === 0, f.sent);
  // build 159: the video alone goes with a short message of its own: the greeting, one headline, the shade, the team
  const vt = f.sent[0].text.split('\n');
  ok('the video goes with its own short message', vt[0] === 'Hi Divesh Gupta ji,' && vt[2] === 'Your rooftop solar design in 3D is ready! \uD83C\uDFA5' && vt.some((l) => /^(\u2600\uFE0F|\u26C5) /.test(l)) && vt.includes('Team ST Green Energy') && vt.length <= 10 && !/[\u2013\u2014]|units|kWp/.test(f.sent[0].text), f.sent[0].text);
  // nothing changed: the same video, not made again
  await tile(); await p.waitForSelector('[data-video=ready]'); await wait(400);
  await p.locator('.sheet.in .chip', { hasText: 'Play' }).click(); await wait(300);
  f = await F();
  ok('with no change to the plan the video is not made again; Play opens it', f.starts.length === 1 && f.opened.join() === 'Divesh-Gupta-solar-design.mp4', [f.starts.length, f.opened]);
  await p.evaluate(() => RoofApp.back()); await wait(400);
  // build 161 (his test of build 160: "it's rendering video everytime when sharing"): a change the video does not
  // show (a note, a mark of what was measured) makes no new video
  await p.evaluate(() => RP.app.change((q) => { q.site.notes = 'For the team'; const hb = q.blocks.find((b) => b.kind === 'house'); hb.m = Object.assign({}, hb.m, { par: 1 }); }, { keepPanels: true })); await wait(500);
  await tile(); await p.waitForSelector('[data-video=ready]'); await wait(400);
  ok('a change the video does not show (a note, a measured mark) makes no new video', (await F()).starts.length === 1 && (await p.evaluate(() => RP.video.why(RP.app.state.plan))) === '', (await F()).starts.length);
  await p.evaluate(() => RoofApp.back()); await wait(400);
  // the plan's copy in the folder, by itself
  await p.evaluate(() => RP.app.save(true)); await wait(3200);
  f = await F();
  const copy = await p.evaluate(() => { const k = Object.keys(window.__phone.folder.Plans)[0], q = JSON.parse(window.__phone.folder.Plans[k]); return { k, id: q.id, customer: q.site.customer, blocks: q.blocks.length, tables: q.tables.length }; });
  ok('the plan is copied to the folder by itself after a save', f.folder.Plans.length === 1 && copy.k === 'Divesh-Gupta demo.json' && copy.id === 'demo' && copy.blocks > 3 && copy.tables > 0, [f.folder.Plans, copy]);
  // a change to the plan: the video is made again; the copy follows the customer's name
  await p.evaluate(() => RP.app.change((q) => { q.site.customer = 'Divesh K Gupta'; }, { keepPanels: true })); await wait(600);
  await tile(); await p.waitForSelector('[data-video=ready]', { timeout: 180000 }); await wait(3200);
  f = await F();
  ok('after a change to the plan the video is made again', f.starts.length === 2 && f.starts[1][0] === 'Divesh-K-Gupta-solar-design.mp4', f.starts);
  ok('and the copy of the plan follows its new name, one file a plan', f.folder.Plans.join() === 'Divesh-K-Gupta demo.json', f.folder.Plans);
  await p.evaluate(() => RoofApp.back()); await wait(400);
  // Cancel while it is made
  // (build 161: the wall colour with the note: the note alone is no change of what the video shows)
  await p.evaluate(() => { RP.video.quick = false; RP.app.change((q) => { q.site.notes = 'Again'; q.blocks.find((b) => b.kind === 'house').wall = 'peach'; }, { keepPanels: true }); }); await wait(600);
  const n0 = f.n;
  await tile();
  await p.waitForFunction((n) => window.__phone.frames.length >= n + 3, n0, { timeout: 120000 });
  const whyNow = await p.evaluate(() => { const e = document.querySelector('.vidv p[data-why]'); return e ? [e.dataset.why, e.textContent] : null; });
  ok('while it is made again the screen says why: the plan changed since the last video', !!whyNow && whyNow[0] === 'plan' && /^Plan changed since the last video\. Keep this screen open\./.test(whyNow[1]), whyNow);
  // (a tap on Cancel as the page gets it: on the build machine, while every frame of the film is drawn, the
  // locator's wait for the button to stand still took more than 20 s, build 128)
  await p.waitForFunction(() => [...document.querySelectorAll('.vidv .bt')].some((b) => /Cancel/.test(b.textContent)), null, { timeout: 60000 });
  await p.evaluate(() => [...document.querySelectorAll('.vidv .bt')].find((b) => /Cancel/.test(b.textContent)).click());
  await p.waitForFunction(() => !document.querySelector('.vidv') && !RP.video.busy(), null, { timeout: 60000 }); await wait(500);
  f = await F();
  const stopped = await view();
  ok('Cancel stops it: no video, the screen as it was', f.cancelled === 1 && f.ended === 2 && (await p.locator('[data-video=ready]').count()) === 0 && JSON.stringify(stopped) === JSON.stringify(before), [f.cancelled, f.ended, stopped]);
  // the phone's Back button stops it as well
  await p.evaluate(() => RP.app.change((q) => { q.site.notes = 'Once more'; q.blocks.find((b) => b.kind === 'house').wall = 'grey'; }, { keepPanels: true })); await wait(600);
  const n1 = (await F()).n;
  await tile();
  await p.waitForFunction((n) => window.__phone.frames.length >= n + 2, n1, { timeout: 120000 });
  const took = await p.evaluate(() => RoofApp.back());
  await p.waitForFunction(() => !document.querySelector('.vidv') && !RP.video.busy(), null, { timeout: 60000 }); await wait(500);
  ok('Back stops it too, and stays in the plan', took === true && (await p.evaluate(() => RP.app.state.screen)) === 'edit' && (await F()).cancelled === 2);
  f = await F();
  // the design PDF and the video in one message
  await p.evaluate(() => { RP.video.quick = true; RP.doc.open(); });
  await p.waitForFunction(() => { const b = document.querySelector('.docv-foot .bt.f'); return b && !b.disabled; }, null, { timeout: 240000 }); await wait(400);
  ok('on the phone the preview\'s button is Share', (await p.locator('.docv-foot .bt.f').innerText()).trim() === 'Share');
  await p.locator('.docv-foot .bt.f').click(); await wait(600);
  const opts = await p.locator('.sheet.in .c .t').allInnerTexts();
  ok('Share: where it goes, the switch Send message, on, then the PDF, or the PDF and the video', opts.join('|') === 'Send from the share sheet|Send message|Design PDF|Design PDF and video' && (await p.locator('.sheet.in [data-act="sendmsg"]').getAttribute('aria-checked')) === 'true', opts);
  await p.locator('.sheet.in .c', { hasText: 'Design PDF and video' }).click();
  /* build 159 (his report of 24 Dec: with both, WhatsApp sent the message alone): the PDF goes with its message as
     one share, a sheet stands for the video, and the video follows as a share of its own: by itself, to the app the
     PDF went to, when the phone app says the person is back from it (RoofApp.shareDone) */
  await p.waitForFunction(() => window.__phone.sentOne.length === 1 && RP.share.nextDue(), null, { timeout: 180000 }); await wait(500);
  f = await F();
  /* build 161 (his test of build 160: the PDF arrived without its text, the video with it): the PDF goes alone, and
     the message goes as the second share: on the video here, as a text when the PDF goes alone */
  const one = f.sentOne[0];
  ok('PDF and video: the video is made for the plan as it is, then the PDF goes alone, without a text', f.starts.length === 5 && f.sent.length === 1 && one.name === 'Divesh-K-Gupta-solar-design.pdf' && one.mime === 'application/pdf' && one.n > 60000 && one.text === '' && (await p.evaluate(() => RP.app.state.plan.sent.n)) === 2, [f.starts.length, f.sent.length, one.name, one.n, one.text]);
  const nx = await p.evaluate(() => ({ head: document.querySelector('.sheet.in .sheet-head').innerText, bt: (document.querySelector('.sheet.in [data-act="sharenext"]') || {}).innerText, due: RP.share.nextDue() }));
  ok('a sheet stands for the video: Share video, step 2 of 2', /Share video/.test(nx.head) && /Step 2 of 2/.test(nx.head) && /Share video/.test(nx.bt || '') && nx.due === 'video', nx);
  await p.evaluate(() => window.RoofApp.shareDone('com.whatsapp')); await wait(600);
  f = await F();
  const two = f.sent[1], tt = (two.text || '').split('\n');
  // (the video alone went above, and the plan was changed after it: this is the second design the client gets)
  ok('back from the app the PDF went to, the video follows by itself, to that app, with the message on it', f.sent.length === 2 && two.to === 'com.whatsapp' && two.list.length === 1 && two.list[0].name === 'Divesh-K-Gupta-solar-design.mp4' && two.list[0].mime === 'video/mp4' && two.list[0].data === 0 && tt[0] === 'Hi Divesh K Gupta ji,' && tt[2] === 'Your revised solar design is ready! \uD83D\uDCD0' && tt.includes('\uD83D\uDCC4 Design document attached') && tt.includes('\uD83C\uDFA5 3D video attached') && tt[tt.length - 1] === 'Team ST Green Energy' && tt.length <= 12 && !/[\u2013\u2014]|units|kWp|next message/.test(two.text) && !(await p.evaluate(() => RP.share.nextDue() || !!document.querySelector('.sheet.in [data-act="sharenext"]'))), two);
  ok('the shared PDF is copied to the folder too', f.folder.PDF.join() === 'Divesh-K-Gupta 3.48kWp.pdf', f.folder.PDF);
  ok('a second word that the person is back shares nothing more', (await p.evaluate(() => window.RoofApp.shareDone('com.whatsapp'))) === false && (await F()).sent.length === 2);
  // again; the phone does not say which app the PDF went to: the video follows through the share sheet, not made again
  await p.locator('.docv-foot .bt.f').click(); await wait(600);
  await p.locator('.sheet.in .c', { hasText: 'Design PDF and video' }).click();
  await p.waitForFunction(() => window.__phone.sentOne.length === 2 && RP.share.nextDue(), null, { timeout: 240000 }); await wait(500);
  await p.evaluate(() => window.RoofApp.shareDone('')); await wait(600);
  f = await F();
  ok('with no app named by the phone the video follows through the share sheet', f.starts.length === 5 && f.sent.length === 3 && f.sent[2].to === undefined && f.sent[2].list.length === 1 && /\.mp4$/.test(f.sent[2].list[0].name) && f.sent[2].text === two.text && f.sentOne[1].text === '' && !(await p.evaluate(() => RP.share.nextDue())), [f.starts.length, f.sent[2], f.sentOne[1] && f.sentOne[1].text]);
  // the PDF alone: the PDF, then the message as a text, to the app the PDF went to
  await p.locator('.docv-foot .bt.f').click(); await wait(600);
  await p.locator('.sheet.in .c', { hasText: /^Design PDF$/ }).first().click(); await wait(1500);
  f = await F();
  const tx = await p.evaluate(() => ({ head: document.querySelector('.sheet.in .sheet-head').innerText, bt: (document.querySelector('.sheet.in [data-act="sharenext"]') || {}).innerText, due: RP.share.nextDue() }));
  ok('Design PDF alone: the PDF without a text, and a sheet for the message: Send message, step 2 of 2', f.sentOne.length === 3 && f.sentOne[2].name === 'Divesh-K-Gupta-solar-design.pdf' && f.sentOne[2].text === '' && f.sent.length === 3 && tx.due === 'text' && /Send message/.test(tx.head) && /Step 2 of 2/.test(tx.head) && /Send message/.test(tx.bt || ''), [f.sentOne.map((x) => x.text), tx]);
  await p.evaluate(() => window.RoofApp.shareDone('com.whatsapp')); await wait(500);
  f = await F();
  ok('back from that app the message follows by itself, as a text to it', f.texts.length === 1 && f.texts[0].to === 'com.whatsapp' && f.texts[0].text === two.text.replace(/\n\uD83D\uDCC4 Design document attached\n\uD83C\uDFA5 3D video attached/, '').replace(/\n\n\n/, '\n\n') && !(await p.evaluate(() => RP.share.nextDue())), f.texts);
  // the same design sent again counts as the same; after a change of the plan it is one design more
  await p.evaluate(() => RP.doc.close()); await wait(300);
  const sentA = await p.evaluate(() => RP.app.state.plan.sent);
  // build 161: the document of the plan as it stands is kept: opened again it stands at once, a share does not end it
  const t0 = Date.now();
  await p.evaluate(() => RP.doc.open());
  await p.waitForFunction(() => { const b = document.querySelector('.docv-foot .bt.f'); return b && !b.disabled; }, null, { timeout: 240000 });
  const keptDoc = await p.evaluate(() => ({ kept: document.querySelector('.docv').dataset.kept || '', note: document.querySelector('.docv-note').textContent, pages: document.querySelectorAll('.docv-page img').length, again: document.querySelector('[data-act="docagain"]').disabled, work: document.querySelector('.docv-work').className }));
  ok('the design document opens at once from the pages kept, with the time they were rendered and Render again', keptDoc.kept === '1' && /^\d+ pages · rendered \d+ [A-Z][a-z]{2}, \d+:\d\d [ap]m\. Review, then share\.$/.test(keptDoc.note) && keptDoc.pages >= 8 && keptDoc.again === false && /gone/.test(keptDoc.work), [keptDoc, Date.now() - t0]);
  await p.evaluate(() => RP.doc.close()); await wait(300);
  await p.evaluate(() => RP.app.change((q) => { q.site.address = 'Dayal Bagh, Agra'; })); await wait(400);
  await p.evaluate(() => { RP.video.quick = true; RP.doc.open(); });
  await p.waitForFunction(() => { const b = document.querySelector('.docv-foot .bt.f'); return b && !b.disabled; }, null, { timeout: 240000 }); await wait(400);
  ok('after a change of the plan the document is rendered again', (await p.evaluate(() => document.querySelector('.docv').dataset.kept || '')) === '' && /^\d+ pages\. Review, then share\.$/.test(await p.evaluate(() => document.querySelector('.docv-note').textContent)));
  await p.locator('.docv-foot .bt.f').click(); await wait(600);
  await p.locator('.sheet.in .c', { hasText: /^Design PDF$/ }).first().click(); await wait(1500);
  // the sheet's own button: the message through the share sheet of the phone
  await p.locator('.sheet.in [data-act="sharenext"]').click(); await wait(500);
  f = await F();
  const rv = f.texts[1] ? f.texts[1].text : '', sentB = await p.evaluate(() => RP.app.state.plan.sent);
  ok('the same design sent three times is one design; sent after a change of the plan it is the next, and its message goes as revised, by the sheet\'s button', !!sentA && sentA.n === 2 && !!sentB && sentB.n === 3 && sentB.of !== sentA.of && f.sentOne.length === 4 && f.sentOne[3].text === '' && f.texts.length === 2 && f.texts[1].to === undefined && /\nYour revised solar design is ready! \uD83D\uDCD0\n/.test(rv) && rv.split('\n').pop() === 'Team ST Green Energy', [sentA, sentB, f.texts]);
  // the switch Send message: off, the PDF goes alone and no message follows; on again the next time
  await p.locator('.docv-foot .bt.f').click(); await wait(600);
  await p.locator('.sheet.in [data-act="sendmsg"]').click(); await wait(250);
  const swOff = await p.evaluate(() => { const b = document.querySelector('.sheet.in [data-act="sendmsg"]'); return [b.getAttribute('aria-checked'), !!b.querySelector('.sw.on'), ['pdf', 'video'].map((k) => RP.share.words(k)).join('')]; });
  await p.locator('.sheet.in .c', { hasText: /^Design PDF$/ }).first().click(); await wait(1500);
  f = await F();
  const noStep = await p.evaluate(() => RP.share.nextDue());
  await p.locator('.docv-foot .bt.f').click(); await wait(600);
  const swOn = await p.evaluate(() => { const b = document.querySelector('.sheet.in [data-act="sendmsg"]'); return [b.getAttribute('aria-checked'), !!b.querySelector('.sw.on'), RP.share.words('pdf')]; });
  ok('Send message switched off: the PDF goes alone and no message follows; the switch is on again when the sheet opens next', swOff.join() === 'false,false,' && f.sentOne.length === 5 && f.sentOne[4].text === '' && f.sentOne[4].name === 'Divesh-K-Gupta-solar-design.pdf' && noStep === '' && f.texts.length === 2 && swOn[0] === 'true' && swOn[1] === true && /solar design/.test(swOn[2]) && (await p.evaluate(() => RP.app.state.plan.sent.n)) === 3, [swOff, f.sentOne.length, f.sentOne[4], noStep, swOn]);
  await p.evaluate(() => RoofApp.back()); await wait(400);
  // a second step the phone closed the app on stands again at the next start, for 15 minutes
  const stepBack = await p.evaluate(async () => {
    await RP.store.set('share.next', { kind: 'text', at: Date.now() - 16 * 60000, files: null, text: 'old' });
    const old = await RP.share.restoreNext();
    await RP.store.set('share.next', { kind: 'text', at: Date.now() - 60000, files: null, text: 'kept message' });
    const now = await RP.share.restoreNext();
    await new Promise((ok2) => setTimeout(ok2, 500));
    return { old, now, due: RP.share.nextDue(), head: (document.querySelector('.sheet.in .sheet-head') || {}).innerText || '' };
  });
  await p.locator('.sheet.in [data-act="sharenext"]').click(); await wait(500);
  f = await F();
  ok('a second step kept from before the app was closed stands again, and sends its message; one older than 15 minutes does not', stepBack.old === false && stepBack.now === true && stepBack.due === 'text' && /Send message/.test(stepBack.head) && f.texts.length === 3 && f.texts[2].text === 'kept message' && (await p.evaluate(async () => (await RP.store.get('share.next')) || null)) === null, [stepBack, f.texts.length]);
  /* 6.19.0 (Bharat, 24 Dec, 22:08: "it's not opening the chat of the number put in for the plan"): with WhatsApp on the
     phone and a mobile number in the plan everything goes to the chat of that number: the message, the PDF, the video,
     each its own opening of WhatsApp, the next one when the person is back */
  await p.evaluate(() => { window.__phone.apps = 'com.whatsapp,com.whatsapp.w4b'; });
  const before3 = await F();
  await p.locator('.docv-foot .bt.f').click(); await wait(600);
  const toRow = await p.evaluate(() => { const b = document.querySelector('.sheet.in [data-act="sendto"]'); return [b.querySelector('.t').textContent, b.querySelector('.s').textContent, b.dataset.to]; });
  ok('with WhatsApp on the phone the sheet says whose chat it goes to: the customer, the number of the plan', toRow.join('|') === 'Send to Divesh K Gupta|WhatsApp \u00b7 98765 43210|919876543210', toRow);
  await p.locator('.sheet.in .c', { hasText: 'Design PDF and video' }).click();
  await p.waitForFunction(() => window.__phone.chats.length === 1 && RP.share.running(), null, { timeout: 240000 }); await wait(400);
  f = await F();
  const stepsOf = () => p.evaluate(() => ({ head: document.querySelector('.sheet.in .sheet-head').innerText, rows: [...document.querySelectorAll('.sheet.in .step')].map((r) => r.innerText.replace(/\s+/g, ' ').trim()), bt: (document.querySelector('.sheet.in [data-act="runnext"]') || {}).innerText, run: RP.share.running() }));
  let sp = await stepsOf();
  const m1 = f.chats[0];
  ok('PDF and video to the chat: the message first, typed in the chat of the customer\'s number', m1.pkg === 'com.whatsapp' && m1.phone === '919876543210' && /^Hi Divesh K Gupta ji,\n\nYour revised solar design is ready! \uD83D\uDCD0\n/.test(m1.text) && /\uD83D\uDCC4 Design document attached\n\uD83C\uDFA5 3D video attached/.test(m1.text), m1);
  ok('a sheet lists the steps: Message opened, Design PDF next, 3D video after it', /Send to Divesh K Gupta/.test(sp.head) && sp.rows.join('|') === 'Message Opened in WhatsApp|Design PDF Next|3D video' && /Send design PDF/.test(sp.bt || '') && sp.run.i === 1 && sp.run.n === 3, sp);
  // back at once: nothing was sent, so nothing follows by itself; back after a while: the next step
  const soon = await p.evaluate(() => { const r = window.RoofApp.shareDone('com.whatsapp'); return [r, RP.share.running().going]; }); await wait(1300);
  const still = (await F()).chats.length; await wait(1500);
  ok('back from WhatsApp within two seconds: the next step waits for its button', soon.join() === 'true,false' && still === 1, [soon, still]);
  await p.evaluate(() => window.RoofApp.shareDone('com.whatsapp')); await wait(1500);
  f = await F(); sp = await stepsOf();
  ok('back from WhatsApp the PDF follows by itself, to the same chat, without a text', f.chats.length === 2 && f.chats[1].phone === '919876543210' && f.chats[1].name === 'Divesh-K-Gupta-solar-design.pdf' && f.chats[1].mime === 'application/pdf' && f.chats[1].text === '' && sp.rows.join('|') === 'Message Opened in WhatsApp|Design PDF Opened in WhatsApp|3D video Next', [f.chats[1], sp.rows]);
  await wait(2600); await p.evaluate(() => window.RoofApp.shareDone('com.whatsapp')); await wait(1500);
  f = await F();
  ok('then the video, and the sheet is gone; nothing went by the share sheet, the video was not made again', f.chats.length === 3 && f.chats[2].phone === '919876543210' && f.chats[2].name === 'Divesh-K-Gupta-solar-design.mp4' && f.chats[2].mime === 'video/mp4' && f.chats[2].text === '' && (await p.evaluate(() => RP.share.running())) === null && !(await p.evaluate(() => !!document.querySelector('.sheet.in [data-act="runnext"]'))) && f.sentOne.length === before3.sentOne.length && f.sent.length === before3.sent.length && f.starts.length === before3.starts.length, [f.chats.slice(2), f.starts.length]);
  ok('a further word that the person is back sends nothing more', (await p.evaluate(() => window.RoofApp.shareDone('com.whatsapp'))) === false && (await F()).chats.length === 3);
  // the message switched off: the file alone; another WhatsApp chosen stays chosen
  await p.locator('.docv-foot .bt.f').click(); await wait(600);
  await p.locator('.sheet.in [data-act="sendto"]').click(); await wait(500);
  const wopts = await p.locator('.sheet.in').last().locator('.c .t').allInnerTexts();
  await p.locator('.sheet.in').last().locator('.c', { hasText: 'WhatsApp Business' }).click(); await wait(700);
  await p.locator('.sheet.in [data-act="sendmsg"]').click(); await wait(250);
  const wrow = await p.evaluate(() => document.querySelector('.sheet.in [data-act="sendto"] .s').textContent);
  await p.locator('.sheet.in .c', { hasText: /^Design PDF$/ }).first().click();
  await p.waitForFunction(() => window.__phone.chats.length === 4, null, { timeout: 60000 }); await wait(400);
  f = await F();
  ok('Send to: WhatsApp, WhatsApp Business, another contact, the number; with Send message off the PDF goes alone, one step', wopts.join('|') === 'WhatsApp|WhatsApp Business|Another contact|Change mobile number' && wrow === 'WhatsApp Business \u00b7 98765 43210' && f.chats[3].pkg === 'com.whatsapp.w4b' && f.chats[3].name === 'Divesh-K-Gupta-solar-design.pdf' && (await p.evaluate(() => RP.share.running())) === null, [wopts, wrow, f.chats[3]]);
  // the sheet closed (Back): the run ends there
  await p.locator('.docv-foot .bt.f').click(); await wait(600);
  await p.locator('.sheet.in .c', { hasText: /^Design PDF$/ }).first().click();
  await p.waitForFunction(() => window.__phone.chats.length === 5 && RP.share.running(), null, { timeout: 60000 }); await wait(400);
  await p.evaluate(() => RoofApp.back()); await wait(400);
  await p.evaluate(() => window.RoofApp.shareDone('com.whatsapp')); await wait(1300);
  f = await F();
  ok('the sheet closed ends the run: the PDF does not follow the message', f.chats.length === 5 && !!f.chats[4].text && (await p.evaluate(() => RP.share.running())) === null, f.chats.slice(4));
  // a run the phone closed the app on stands again, at its step
  const again = await p.evaluate(async () => {
    const step = { to: { num: '919876543210', pkg: 'com.whatsapp' }, name: 'Divesh K Gupta', steps: [{ kind: 'text', text: 'x' }, { kind: 'pdf', name: 'Divesh-K-Gupta-solar-design.pdf', mime: 'application/pdf' }], i: 1 };
    await RP.store.set('share.run', Object.assign({ at: Date.now() - 16 * 60000 }, step));
    const old = await RP.share.restoreNext();
    await RP.store.set('share.run', Object.assign({ at: Date.now() - 60000 }, step));
    const now = await RP.share.restoreNext();
    await new Promise((r) => setTimeout(r, 500));
    return { old, now, run: RP.share.running(), rows: [...document.querySelectorAll('.sheet.in .step')].map((r) => r.innerText.replace(/\s+/g, ' ').trim()) };
  });
  await p.locator('.sheet.in [data-act="runnext"]').click(); await wait(500);
  f = await F();
  ok('a run kept from before the app was closed stands again at its step; one older than 15 minutes does not', again.old === false && again.now === true && again.rows.join('|') === 'Message Opened in WhatsApp|Design PDF Next' && f.chats.length === 6 && f.chats[5].mime === 'application/pdf' && (await p.evaluate(async () => (await RP.store.get('share.run')) || null)) === null, [again, f.chats.length]);
  await p.evaluate(() => { window.__phone.apps = ''; RP.doc.close(); }); await wait(300);
  // 6.4: App settings, Design PDF and video, Video music: No music; the video is made again, silent
  await p.evaluate(() => RP.share.settings('pdf')); await wait(600);
  const mrow = p.locator('.sheet.in .kv', { hasText: 'Video music' });
  ok('App settings, Design PDF and video: Video music is First Light', /First Light/.test(await mrow.innerText()), await mrow.innerText());
  await mrow.click(); await wait(500);
  const tr = await p.evaluate(() => [...document.querySelectorAll('.sheet.in [data-track]')].map((x) => [x.dataset.track, x.querySelector('.t').textContent, !!x.querySelector('[data-listen]'), !!x.querySelector('.ck.on')]));
  ok('the tracks: our own, its quiet version, the song of before, none; each but the last with a button to listen to it', JSON.stringify(tr) === JSON.stringify([['light', 'First Light', true, true], ['soft', 'First Light · Piano and strings', true, false], ['bnb', 'Brand New Beginning · Öman', true, false], ['none', 'No music', false, false]]), tr);
  // listened to: it plays, the other one stops it, the same button stops it, and the choice stays as it was
  const lis = (k) => p.locator('.sheet.in [data-listen="' + k + '"]'), on = () => p.evaluate(() => [...document.querySelectorAll('.sheet.in [data-listen]')].filter((x) => x.dataset.on).map((x) => x.dataset.listen + (x.querySelector('.gly-eq') ? ':plays' : ':waits')).join());
  await lis('light').click(); await p.waitForFunction(() => document.querySelector('.sheet.in [data-listen="light"] .gly-eq'), null, { timeout: 30000 }).catch(() => null);
  const l1 = await on(); await lis('soft').click(); await p.waitForFunction(() => document.querySelector('.sheet.in [data-listen="soft"] .gly-eq'), null, { timeout: 30000 }).catch(() => null);
  const l2 = await on(); await lis('soft').click(); await wait(200);
  const l3 = await on();
  ok('Listen: one track at a time, stopped by its own button; nothing is chosen by it', l1 === 'light:plays' && l2 === 'soft:plays' && l3 === '' && (await p.evaluate(() => RP.video.musicKey())) === 'light', [l1, l2, l3]);
  await p.locator('.sheet.in .c', { hasText: 'No music' }).click(); await wait(800);
  await p.evaluate(() => { RoofApp.back(); RP.app.setTab('share'); }); await wait(500);
  await tile(); await p.waitForSelector('[data-video=ready]', { timeout: 180000 }); await wait(400);
  f = await F();
  const quiet = await p.evaluate(async () => ({ music: RP.app.S.videoTrack, v: await RP.store.get('video.' + RP.app.state.plan.id), sounds: window.__phone.sounds.length }));
  ok('with No music the video is made again, without sound', quiet.music === 'none' && f.starts.length === 6 && quiet.v.music === 'none' && quiet.v.want === 'none' && quiet.sounds === 3, [f.starts.length, quiet]);
  await p.evaluate(() => { RoofApp.back(); RP.app.S.videoTrack = null; RP.app.saveSettings(); }); await wait(400);
  // App settings, This phone
  await T.leave(900);
  await p.evaluate(() => RP.share.settings('phone')); await wait(600);
  ok('App settings, This phone: the backup folder is On', /Backup folder/.test(await p.locator('.sheet.in [data-part=backup]').innerText()) && /On$/.test((await p.locator('.sheet.in [data-part=backup]').innerText()).trim()));
  await p.locator('.sheet.in [data-part=backup]').click(); await wait(700);
  const counts = await p.locator('.sheet.in [data-backup=on] .kv').allInnerTexts();
  ok('its sheet counts what is kept', counts.map((x) => x.replace(/\s+/g, ' ')).join('|') === 'Plans 1|Design PDFs 1|Videos 2', counts);
  await p.evaluate(() => { RoofApp.back(); }); await wait(400);

  // the app removed and installed again: its own data is gone, the folder is still there, and the phone
  // has to allow the folder again
  await p.goto(BASE.replace('index.html', 'version.json'));
  await p.evaluate(() => new Promise((done) => { localStorage.setItem('fakeState', 'ask'); const r = indexedDB.deleteDatabase('roofplanner'); r.onsuccess = r.onerror = r.onblocked = () => done(); }));
  await T.open('');
  ok('after a reinstall the app has no plans', (await p.locator('#homeBody .plan').count()) === 0 && (await p.evaluate(() => RP.backup.state())) === 'ask');
  await p.waitForSelector('.sheet.in [data-backup=ask]', { timeout: 8000 }); await wait(300);
  ok('the first time on Home the folder is explained and asked for', /retained after an uninstall/.test(await p.locator('.sheet.in').innerText()));
  await p.locator('.sheet.in .bt', { hasText: 'Allow file access' }).click(); await wait(500);
  // the person allows it on the phone's own screen and comes back
  await p.evaluate(() => { window.__phone.state = 'ok'; localStorage.setItem('fakeState', 'ok'); RoofApp.resume(); });
  await p.waitForSelector('.sheet.in [data-backup=offer]', { timeout: 8000 }); await wait(300);
  f = await F();
  ok('the phone\'s own screen is opened once, and the plans found in the folder are offered', f.asked === 1 && /1 plan in Documents\/SuryaX is not in the plan list/.test(await p.locator('.sheet.in').innerText()), [f.asked, await p.locator('.sheet.in').innerText()]);
  await p.locator('.sheet.in .bt', { hasText: 'Restore the plan' }).click(); await wait(1500);
  const back = await p.evaluate(async () => { const l = await RP.store.listPlans(), q = await RP.store.loadPlan('demo'); return { n: l.length, customer: l[0] && l[0].customer, notes: q && q.site.notes, tables: q && q.tables.length, row: (document.querySelector('#homeBody .plan .t') || {}).textContent }; });
  ok('Restore brings the plan back as it was last saved', back.n === 1 && back.customer === 'Divesh K Gupta' && back.notes === 'Once more' && back.tables > 0 && back.row === 'Divesh K Gupta', back);
  await p.reload(); await p.waitForFunction(() => window.RP && RP.app && RP.app.state.screen === 'home'); await wait(1800);
  ok('it is not asked or offered again', (await p.locator('.sheet.in').count()) === 0);
  // a plan deleted from the phone (build 161: "when we delete plan it gets deleted from the phone please with it's
  // video and pdf"): its copy goes from the folder, and with it its video, its design PDF and the kept pages of its
  // document, in the app and in the folder. A video made under the customer's earlier name is not the plan's any more
  // (the flow has read the folder as after a new install: the app holds no files of the plan and no record of them.
  // The files it would hold are put back, with the pages of a document)
  await p.evaluate(async () => { const F2 = window.__phone; F2.shared['Divesh-K-Gupta-solar-design.mp4'] = 2400000; F2.shared['Divesh-K-Gupta-solar-design.pdf'] = 400000; await RP.store.putBlob('doc.demo.1', new Blob(['page'])); await RP.store.set('doc.demo', { key: 'k', at: 1, n: 1, pages: [{ n: 1, N: 1, title: 'Page' }], sheet: null }); await RP.store.set('doc.index', ['demo']); });
  const pre = await F(), preDocs = await p.evaluate(() => RP.doc.keptCount());
  await p.locator('#homeBody .plan .ib').first().click(); await wait(500);
  await p.locator('.sheet.in .c', { hasText: 'Delete' }).click(); await wait(500);
  await p.locator('.sheet.in .bt', { hasText: /^Delete$/ }).last().click(); await wait(1500);
  f = await F();
  const gone = await p.evaluate(async () => ({ video: await RP.store.get('video.demo'), pdf: await RP.store.get('pdf.demo'), doc: await RP.store.get('doc.demo'), docs: await RP.doc.keptCount(), page: await RP.store.getBlob('doc.demo.1') }));
  ok('a deleted plan leaves the folder with its design PDF and its video', f.folder.Plans.length === 0 && pre.folder.PDF.length === 1 && f.folder.PDF.length === 0 && pre.folder.Videos.length === 2 && f.folder.Videos.join() === 'Divesh-Gupta 3.48kWp.mp4', [pre.folder, f.folder]);
  ok('and the app no longer holds its video, its PDF or the pages of its document', pre.shared.includes('Divesh-K-Gupta-solar-design.mp4') && pre.shared.includes('Divesh-K-Gupta-solar-design.pdf') && !f.shared.includes('Divesh-K-Gupta-solar-design.mp4') && !f.shared.includes('Divesh-K-Gupta-solar-design.pdf') && !gone.video && !gone.pdf && !gone.doc && preDocs === 1 && gone.docs === 0 && !gone.page, [pre.shared, f.shared, gone, preDocs]);
  // App settings, Device, Videos and design PDFs ("in settings to purge the videos and pdfs from phone only the plan
  // stays"): what the app and the folder still hold, and all of it deleted
  await p.evaluate(async () => { const q = RP.plan.newPlan(RP.app.S); q.id = 'keepme'; q.site.customer = 'Stays Here'; await RP.store.savePlan(q); window.__phone.shared['Earlier-Name-solar-design.mp4'] = 2400000; });
  await p.evaluate(() => RP.share.settings('phone')); await wait(600);
  await p.locator('.sheet.in [data-part="rendered"]').click(); await wait(800);
  const rhead = await p.locator('.sheet.in .sheet-head').innerText(), rrows = await p.locator('.sheet.in .kv').allInnerTexts(), rleft = (await F()).shared;
  ok('App settings, Device: Videos and design PDFs says what the app and the folder hold', /Videos and design PDFs/.test(rhead) && /Plans are not deleted/.test(rhead) && rrows.length === 3 && /Shared files/.test(rrows[0]) && /1 video/.test(rrows[0]) && /2\.3 MB/.test(rrows[0]) && /Backup folder/.test(rrows[1]) && /Documents\/SuryaX · 1 video/.test(rrows[1]) && /Design documents/.test(rrows[2]) && /None/.test(rrows[2]), [rhead, rrows, rleft]);
  await p.locator('.sheet.in [data-act="purge"]').click(); await wait(500);
  const ask = await p.locator('.sheet.in').last().innerText();
  await p.locator('.sheet.in .bt', { hasText: /^Delete$/ }).last().click(); await wait(1200);
  f = await F();
  ok('Delete videos and design PDFs asks first, then deletes them in the app and in the folder; the plans stay', /Delete videos and design PDFs\?/.test(ask) && /2 files/.test(ask) && /Plans are not deleted/.test(ask) && f.folder.Videos.length === 0 && f.folder.PDF.length === 0 && !f.shared.some((n) => /\.(mp4|pdf)$/.test(n)) && (await p.evaluate(async () => (await RP.store.listPlans()).map((r) => r.id).join())) === 'keepme' && (await p.evaluate(() => RP.share.renderedState().then((x) => x.n))) === 0, [ask, f.folder, f.shared]);
  // a plan deleted takes only its own files: a file a plan that stays goes by too is left
  const own = await p.evaluate(async () => {
    const F2 = window.__phone, mk = async (id) => { const q = RP.plan.newPlan(RP.app.S); q.id = id; q.site.customer = 'Asha Jain'; await RP.store.savePlan(q); };
    await mk('x1'); await mk('x2');
    F2.shared['Asha-Jain-solar-design.mp4'] = 9; F2.shared['Asha-Jain-solar-design.pdf'] = 9;
    F2.folder.Videos['Asha-Jain.mp4'] = 'v'; F2.folder.PDF['Asha-Jain.pdf'] = 'p';
    await RP.store.set('video.x1', { name: 'Asha-Jain-solar-design.mp4', kept: 'Asha-Jain.mp4', key: 'k' }); await RP.store.set('video.file.Asha-Jain-solar-design.mp4', 'x1');
    await RP.store.set('pdf.x1', { name: 'Asha-Jain-solar-design.pdf', kept: 'Asha-Jain.pdf' });
    await RP.share.dropPlan('x1');
    const one = { shared: Object.keys(F2.shared).filter((n) => /Asha/.test(n)), videos: Object.keys(F2.folder.Videos), pdfs: Object.keys(F2.folder.PDF), plans: (await RP.store.listPlans()).map((r) => r.id).join() };
    await RP.share.dropPlan('x2');
    return { one, two: { shared: Object.keys(F2.shared).filter((n) => /Asha/.test(n)), videos: Object.keys(F2.folder.Videos), pdfs: Object.keys(F2.folder.PDF), plans: (await RP.store.listPlans()).map((r) => r.id).join() } };
  });
  ok('of two plans of one customer the first deleted leaves the files both go by; the app\'s video was its own and goes', own.one.plans === 'keepme,x2' || own.one.plans === 'x2,keepme' ? own.one.shared.join() === 'Asha-Jain-solar-design.pdf' && own.one.videos.join() === 'Asha-Jain.mp4' && own.one.pdfs.join() === 'Asha-Jain.pdf' : false, own);
}

/* 6.14.1 (his test of 6.14.0, 15 Dec): things stay on the roof. Each way a thing left it is tried with fingers and is
   stopped; a mumty typed inside its parapet; wall marks as numbers where they are needed; the chajja at a neighbour;
   the hat purlin; the civil block. */
async function build6141(T) {
  const { p, wait } = T;
  const calm = () => p.waitForFunction(() => RP.app.state.res && !RP.app.state.busy && !RP.app.state.shadeDue, null, { timeout: 40000 }).then(() => wait(300));
  const blk = (kind) => p.evaluate((kind) => { const W = RP.app.state.res.W, w = W.list.find((x) => x.kind === kind && x.own); if (!w) return null; const P = w.parent ? W.by.get(w.parent) : null; return { id: w.id, bb: w.bb.map(Math.round), on: P && P.label, own: w.own, bad: RP.plan.misfitText(RP.plan.misfit(W, w)) }; }, kind);
  const pick = async (kind) => { const b = await blk(kind); await p.evaluate((id) => { RP.app.setTab('build'); RP.app.select({ kind: 'block', id }); }, b.id); await wait(600); return b; };
  const type = async (keys) => { for (const k of keys) await p.locator('.kp-k', { hasText: new RegExp('^' + k + '$') }).first().click(); await wait(250); };
  const note = () => p.evaluate(() => { const n = document.querySelector('.sheet.in .kp-note'); return n ? { text: n.textContent, bad: n.classList.contains('bad') } : null; });
  const back = async () => { await p.evaluate(() => RP.ui.back()); await wait(450); };
  await T.open('demo=1&tab=build&view=top'); await calm();
  // the civil block of a new plan
  const civ = await p.evaluate(() => ({ s: RP.app.S.structure.civil, t: RP.app.state.res.tables.find((g) => g.ours).kg.civil }));
  ok('the civil block of a new plan is 250 × 250 × 140', civ.s.l === 250 && civ.s.w === 250 && civ.s.h === 140 && civ.t.l === 250 && civ.t.h === 140, civ);
  // App settings saved before: the old default block is moved, a block someone typed stays
  const civ2 = await p.evaluate(async () => {
    const load = async (c) => { const s = JSON.parse(JSON.stringify(RP.app.S)); s.version = 12; s.structure.civil = c; await RP.store.set('settings5', s); await RP.app.loadSettings(); return Object.assign({ v: RP.app.S.version }, RP.app.S.structure.civil); };
    const a = await load({ l: 240, w: 200, h: 130 }), b = await load({ l: 300, w: 300, h: 150 });
    await RP.store.set('settings5', null); await RP.app.loadSettings();
    return { a, b, now: Object.assign({}, RP.app.S.structure.civil) };
  });
  ok('App settings saved before 6.14.1: a block of 240 × 200 × 130 becomes 250 × 250 × 140, a block typed otherwise stays', civ2.a.v === 16 && civ2.a.l === 250 && civ2.a.w === 250 && civ2.a.h === 140 && civ2.b.l === 300 && civ2.b.w === 300 && civ2.b.h === 150 && civ2.now.h === 140, civ2);
  // A3: a typed size that would pass the wall is refused, with the most that fits
  await pick('ac');
  await T.cell('Length').click(); await wait(500);
  // (7.0.0: a size grows away from the wall the thing is measured from: 4,000 fits here now, 9,000 does not)
  await type(['9', '0', '0', '0']); await wait(500);
  let n = await note();
  ok('the AC typed 9,000 long: the pad says the most that fits and the wall it would pass', n && n.bad && /At most 7,\d{3}: wall 4/.test(n.text), n);
  await p.locator('.kp-k.go').click(); await wait(500);
  ok('Done does not keep it: the pad stays, the AC is as it was', await p.evaluate(() => !!document.querySelector('.sheet.in .kp')) && (await blk('ac')).bb.join() === '6875,935,7725,1265', await blk('ac'));
  await back();
  await T.cell('Length').click(); await wait(500);
  await T.press(['9', '0', '0']); await calm();
  ok('900 fits and is kept, its distance from wall 2 as it was', (await blk('ac')).bb.join() === '6825,935,7725,1265', await blk('ac'));
  // a round thing grows on both sides: the tank on the mumty typed 3,000 across is refused with the most that fits
  const tkId = await p.evaluate(() => { const W = RP.app.state.res.W; return W.list.find((x) => x.kind === 'tank' && x.own).id; });
  await p.evaluate((id) => { RP.app.setTab('build'); RP.app.select({ kind: 'block', id }); }, tkId); await wait(600);
  await T.cell('Diameter').click(); await wait(500);
  await type(['3', '0', '0', '0']);
  n = await note();
  ok('the tank on the headroom typed 3,000 across: refused, with the most that fits and the wall it would pass', n && n.bad && /^At most [12],\d{3}: wall \d/.test(n.text), n);
  await back();
  // its litres chosen larger where it stands at the edge: the larger tank is moved in to stay on the mumty
  await p.evaluate((id) => RP.app.change((pl) => { pl.blocks.find((x) => x.id === id).cx = 2600; }), tkId); await calm();
  await p.evaluate((id) => RP.app.select({ kind: 'block', id }), tkId); await wait(500);
  await T.cell('Litres').click(); await wait(500);
  await p.locator('.sheet.in button.c', { hasText: '2000 litres' }).first().click(); await calm(); await wait(300);
  const tk2 = await p.evaluate((id) => { const W = RP.app.state.res.W, w = W.by.get(id); return { d: w.b.d, bb: w.bb.map(Math.round), bad: RP.plan.misfitText(RP.plan.misfit(W, w)) }; }, tkId);
  ok('a tank at the edge of the mumty made 2000 litres: 1,400 across, moved in to stay on the mumty', tk2.d === 1400 && tk2.bb[2] <= 3155 && tk2.bb[0] >= 145 && !tk2.bad, tk2);
  await p.evaluate(() => { while (RP.app.state.undo.length) RP.app.undo(); }); await calm();
  // A2: a typed distance that would put it across the roof and past the far wall
  await pick('duct');
  const cellsD = await p.evaluate(() => [...document.querySelectorAll('.cards .cd small')].map((x) => x.textContent));
  const wallCell = cellsD.find((x) => /^From wall/.test(x));
  await T.cell(wallCell).click(); await wait(500);
  await type(['9', '0', '0', '0']);
  n = await note();
  ok('the duct typed 9,000 from a wall: refused, with the most that fits and the wall it would pass', n && n.bad && /^At most [\d,]+: wall \d/.test(n.text), n);
  await back();
  ok('the duct is where it was', (await blk('duct')).bb.join() === '6200,9000,7400,10200', await blk('duct'));
  // A1: a stretch dot pulled through wall 3 stops at its inside face
  const hs = await p.evaluate(() => [...document.querySelectorAll('#overlay .hd')].map((x) => { const r = x.getBoundingClientRect(); return { cls: x.className, x: r.left + r.width / 2, y: r.top + r.height / 2 }; }));
  const mid = await T.scr(6800, 10200, 6400), far = await T.scr(6800, 13400, 6400);
  const dots = hs.filter((q) => /^hd\s*$/.test(q.cls)).sort((a, b) => Math.hypot(a.x - mid[0], a.y - mid[1]) - Math.hypot(b.x - mid[0], b.y - mid[1]));
  await T.drag(dots[0].x, dots[0].y, dots[0].x + (far[0] - mid[0]), dots[0].y + (far[1] - mid[1]), 16); await calm();
  let d = await blk('duct');
  ok('the duct stretched toward Neighbour 3 stops at the inside face of wall 3 (11,850)', d.bb[3] === 11850 && d.bb[1] === 9000 && !d.bad, d);
  await p.evaluate(() => RP.app.undo()); await calm();
  // A5: a copy takes a free place on the same roof
  await pick('duct');
  await T.act('copy'); await calm(); await wait(400);
  const copies = await p.evaluate(() => { const W = RP.app.state.res.W; return W.list.filter((x) => x.kind === 'duct' && x.own).map((x) => ({ bb: x.bb.map(Math.round), on: W.by.get(x.parent).label, bad: RP.plan.misfitText(RP.plan.misfit(W, x)) })); });
  ok('a copy of the duct stands on the house, inside its walls', copies.length === 2 && copies.every((c) => c.on === 'House' && !c.bad && c.bb[2] <= 7850 && c.bb[3] <= 11850), copies);
  await p.evaluate(() => RP.app.undo()); await calm();
  // A4: a turn that would put a corner past the wall is refused
  await pick('mumty');
  await T.cell('Rotation').click(); await wait(500);   // (7.0.0: a turn by degrees is the cell Rotation of the card)
  await type(['4', '5']);
  n = await note();
  ok('the mumty turned 45°: the pad says it does not fit, and why', n && n.bad && /Does not fit when rotated 45°: wall \d/.test(n.text), n);
  await back();
  ok('the mumty is as it was', (await blk('mumty')).bb.join() === '150,8950,3150,11850', await blk('mumty'));
  // A6: a long slide does not put our AC on a neighbour's roof
  await p.evaluate(() => RP.app.select(null)); await wait(300);
  const a = await T.scr(7300, 1100, 7050), b2 = await T.scr(7300, 16000, 6400);
  await T.drag(a[0], a[1], b2[0], b2[1], 24, 350); await calm();
  const ac2 = await blk('ac');
  ok('the AC slid far north stays ours, on the house, inside its walls', ac2 && ac2.own && ac2.on === 'House' && !ac2.bad && ac2.bb[3] <= 11850, ac2);
  await p.evaluate(() => { while (RP.app.state.undo.length) RP.app.undo(); }); await calm();
  // a plan made before: a thing past a wall says so in red, and Move inside puts it right
  const acId = (await blk('ac')).id;
  await p.evaluate((id) => RP.app.change((pl) => { const b = pl.blocks.find((x) => x.id === id); b.pts = RP.plan.edgeLenPts(b.pts, 0, 1400); }), acId); await calm();
  await pick('ac');
  const head = await p.evaluate(() => { const sp = document.querySelector('#tray .selhead .m span'); return { text: sp.textContent, red: sp.classList.contains('red'), fix: !!document.querySelector('#tray [data-fix="inside"] button') }; });
  const iss = await p.evaluate(() => (RP.app.state.res.issues || []).filter((i) => i.ref && i.ref.past).map((i) => i.text));
  ok('a thing past a wall: red in its card with the wall and the mm, named in the checks', head.red && /425 mm beyond wall 2 of the house/.test(head.text) && head.fix && /The AC unit extends 425 mm beyond wall 2 of the house/.test(iss.join()), [head, iss]);
  await p.locator('#tray [data-fix="inside"] button').click(); await calm(); await wait(300);
  const ac3 = await blk('ac');
  ok('Move inside: it stands inside the walls again', ac3 && !ac3.bad && ac3.bb[2] <= 7850, ac3);
  await p.evaluate(() => { while (RP.app.state.undo.length) RP.app.undo(); }); await calm();
  // the wall marks: a number, only where it is needed
  const marks = () => p.evaluate(() => [...document.querySelectorAll('#overlay .wl.wn')].map((x) => x.textContent));
  await pick('house');
  const m0 = await marks();
  await p.locator('.cd[data-row="edge"]').click(); await wait(800);
  const m1 = await marks();
  await back(); await wait(300);
  const m1b = await marks();
  await pick('ac');
  const m2 = await marks();
  ok('wall marks: none on the house merely picked, 1 to 4 while Roof edge is open, the two walls of a thing\'s distances on its card', m0.length === 0 && m1.slice().sort().join() === '1,2,3,4' && m1b.length === 0 && m2.length === 2 && m2.every((x) => /^[1-4]$/.test(x)), [m0, m1, m1b, m2]);
  // a mumty typed inside its parapet, its walls shown and typed
  const mumId = (await blk('mumty')).id;
  await p.evaluate((id) => RP.app.change((pl) => { const b = pl.blocks.find((x) => x.id === id); b.par = { h: 300, t: 150 }; }), mumId); await calm();
  await pick('mumty');
  let cells = await p.evaluate(() => [...document.querySelectorAll('.cards > .cd, .cards > .tri > .cd')].map((c) => (c.parentElement.dataset.row === 'walls' ? 'Walls, ' + c.querySelector('small').textContent.toLowerCase() : (c.querySelector('small') || {}).textContent) + '=' + ((c.querySelector('b') || {}).textContent || '')));
  const mw = await p.evaluate((id) => { const w = RP.app.state.res.W.by.get(id); return { ins: !!w.ins, inner: RP.geo.bbox(w.inner).map(Math.round), poly: w.bb.map(Math.round) }; }, mumId);
  ok('a mumty with a parapet: typed inside it (3,000 × 2,900), its walls 150 outside (3,300 × 3,200) and shown on its card', mw.ins && mw.inner.join() === '150,8950,3150,11850' && mw.poly.join() === '0,8800,3300,12000' && cells.some((c) => /^Inside length=3,000/.test(c)) && cells.some((c) => /^Walls, length=3,300/.test(c)) && cells.some((c) => /^Walls, width=3,200/.test(c)), [cells, mw]);
  // 6.14.2: the walls are a row of their own, "Walls", with Length and Width
  await p.locator('.cards .tri[data-row="walls"] .cd').first().click(); await wait(500);
  await T.press(['3', '1', '0', '0']); await calm();
  cells = await p.evaluate(() => [...document.querySelectorAll('.cards > .cd, .cards > .tri > .cd')].map((c) => (c.parentElement.dataset.row === 'walls' ? 'Walls, ' + c.querySelector('small').textContent.toLowerCase() : (c.querySelector('small') || {}).textContent) + '=' + ((c.querySelector('b') || {}).textContent || '')));
  ok('its walls typed 3,100: the roof inside the parapet is 2,800', cells.some((c) => /^Inside length=2,800/.test(c)) && cells.some((c) => /^Walls, length=3,100/.test(c)), cells);
  // what was typed stays: the parapet made thicker in Roof edge, the typed walls stay and the roof inside is worked out
  const wb = (id) => p.evaluate((id) => { const w = RP.app.state.res.W.by.get(id), G = RP.geo; return { walls: G.bbox(RP.plan.wallsOf(w)).map(Math.round), inner: G.bbox(w.inner).map(Math.round) }; }, id);
  const w0 = await wb(mumId);
  await p.locator('.cd[data-row="edge"]').click(); await wait(800);
  await p.locator('.sheet.in .kv', { hasText: 'Thickness' }).first().click(); await wait(500);
  await T.press(['2', '3', '0']); await calm();
  const w1 = await wb(mumId);
  ok('the parapet made 230 thick: the typed walls stay (3,100), the roof inside is worked out again (2,640)', w1.walls.join() === w0.walls.join() && w1.walls[2] - w1.walls[0] === 3100 && w1.inner[2] - w1.inner[0] === 2640 && w1.inner[0] - w1.walls[0] === 230, [w0, w1]);
  await back(); await wait(300);
  // its parapet on the chajja edge: the walls stand in, and the door goes with them
  await p.evaluate((id) => RP.app.change((pl) => { const b = pl.blocks.find((x) => x.id === id); b.pts = [[1000, 5000], [4000, 5000], [4000, 7900], [1000, 7900]]; b.par = { h: 300, t: 150 }; b.ch = { out: 600, t: 100, down: 0, pe: [true, true, true, true] }; pl.blocks = pl.blocks.filter((x) => x.on !== id); }), mumId); await calm();
  const pe = await p.evaluate((id) => { const W = RP.app.state.res.W, w = W.by.get(id), D = RP.plan.doorOf(w, W); return { body: RP.geo.bbox(w.body).map(Math.round), inner: RP.geo.bbox(w.inner).map(Math.round), door: RP.plan.onWall(w.body, D.H).d < 1, bad: RP.plan.misfitText(RP.plan.misfit(W, w)) }; }, mumId);
  ok('its parapet on the chajja edge: the roof as typed, the walls 450 in on each side, the door on a wall', pe.inner.join() === '1000,5000,4000,7900' && pe.body.join() === '1450,5450,3550,7450' && pe.door && !pe.bad, pe);
  await p.evaluate(() => { while (RP.app.state.undo.length) RP.app.undo(); }); await calm();
  // a chajja stops at a neighbour
  const hid = await p.evaluate(() => RP.app.state.res.W.house.id);
  await p.evaluate((x) => RP.app.change((pl) => { pl.blocks.find((q) => q.id === x).ch = { out: 600, t: 100 }; }), hid); await calm();
  const ch = await p.evaluate((x) => RP.app.state.res.W.extra.filter((c) => c.kind === 'chajja' && c.of === x).map((c) => [c.wall, c.bb.map(Math.round).join()]), hid);
  ok('a chajja on every wall of the house: whole on the street side, the free 1,000 of wall 2, none where a neighbour stands', JSON.stringify(ch) === JSON.stringify([[0, '0,-600,8000,0'], [1, '8000,-600,8600,1000']]), ch);
  await p.evaluate(() => { while (RP.app.state.undo.length) RP.app.undo(); }); await calm();
  // the sheet over the duct stops at a wall
  const ductId = (await blk('duct')).id;
  await p.evaluate((id) => RP.app.change((pl) => { const b = pl.blocks.find((x) => x.id === id); b.pts = [[6650, 10650], [7850, 10650], [7850, 11850], [6650, 11850]]; b.shade = { sheet: 'tin' }; }), ductId); await calm();
  const sh = await p.evaluate((id) => { const s = RP.app.state.res.W.extra.find((x) => x.id === id + '~s'); return s && { bb: s.bb.map(Math.round).join(), cut: s.cut }; }, ductId);
  ok('the tin sheet over a duct in the corner stops at the inside face of walls 2 and 3', sh && sh.bb === '6500,10500,7850,11850' && sh.cut, sh);
  await p.evaluate(() => { while (RP.app.state.undo.length) RP.app.undo(); }); await calm();
  // the steel: true sections, the hat purlin with its inside darker
  const steel = await p.evaluate(() => { let hat = 0, tris = 0; RP.scene.three.scene.traverse((x) => { if (x.isMesh && x.userData && x.userData.part === 'steel') { tris += (x.geometry.attributes.position.count / 3) | 0; if (x.geometry.attributes.color && x.material.vertexColors) hat++; } }); return { hat, tris }; });
  ok('the kit\'s steel is drawn by its sections (the hat purlin with a darker inside)', steel.hat >= 1 && steel.tris > 2000, steel);
}

/* 6.14.2: cards, structures, settings (docs/build-notes.md, section 2) */
/* 6.14.3: a building stands over the walls below on a chajja edge (its checks of the samples and the guides of How to
   use left with How to use in 6.17.3) */
async function build6143(T) {
  const { p, wait } = T;
  const calm = () => p.waitForFunction(() => RP.app.state.res && !RP.app.state.busy && !RP.app.state.shadeDue, null, { timeout: 40000 }).then(() => wait(300));
  const top = () => p.evaluate(() => { const all = [...document.querySelectorAll('.sheet.in')]; return all.length ? all[all.length - 1].innerText : ''; });
  const shut = async () => { await p.evaluate(() => { while (RP.ui.back()) {} }); await wait(300); };
  await T.open('demo=1&tab=build'); await calm();
  // 6.17.3: the guides, the samples and the worked examples of How to use are gone with it; Training has its own flow
  // (build6173), and what the samples S1 to S8 showed is checked on the engine (test/samples143.test.js)
  // 6.14.3 (open point 313): on a chajja edge a mumty stands over the walls below; Stands on is refused while it would not
  await T.open('demo=1&tab=build'); await calm();
  await p.evaluate(() => { RP.app.change((pp) => { const H = pp.blocks.find((b) => b.kind === 'house'), m = pp.blocks.find((b) => b.kind === 'mumty' && b.on === H.id); pp.blocks = pp.blocks.filter((b) => b.on !== m.id); m.pts = [[1000, 200], [4000, 200], [4000, 3100], [1000, 3100]]; H.ch = { out: 600, t: 100 }; pp.tables = []; }); });
  await calm();
  const hid = await p.evaluate(() => RP.app.state.res.W.house.id);
  await p.evaluate((id) => { RP.app.select({ kind: 'block', id }); }, hid); await wait(600);
  await p.locator('#tray [data-row="edge"]').first().click(); await wait(700);
  await p.locator('.sheet.in [data-stands="0"] [data-edge="onedge"]').click(); await wait(600);
  const ref = await p.evaluate(() => ({ line: (document.querySelector('.sheet.in [data-standsrefuse="0"]') || {}).textContent || '', pe: (RP.app.state.plan.blocks.find((b) => b.kind === 'house').ch || {}).pe || null }));
  ok('Stands on, The chajja edge: refused while the mumty would stand on the chajja', /^The staircase headroom would project 400 mm onto the sunshade of wall 1, beyond the wall below\. A building must be within the walls\. Move it first\.$/.test(ref.line) && !ref.pe, ref);
  await shut();
  // the mumty moved back over the walls below: then the chajja edge is taken
  await p.evaluate(() => { RP.app.change((pp) => { const m = pp.blocks.find((b) => b.kind === 'mumty'); m.pts = m.pts.map((q) => [q[0], q[1] + 500]); }); }); await calm();
  await p.evaluate((id) => { RP.app.select({ kind: 'block', id }); }, hid); await wait(600);
  await p.locator('#tray [data-row="edge"]').first().click(); await wait(700);
  await p.locator('.sheet.in [data-stands="0"] [data-edge="onedge"]').click(); await wait(900);
  const pe = await p.evaluate(() => (RP.app.state.plan.blocks.find((b) => b.kind === 'house').ch || {}).pe || null);
  ok('with the mumty over the walls below, the parapet goes onto the chajja edge', Array.isArray(pe) && pe[0] === true, pe);
  await shut();
  // a mumty slid toward the front stops at the walls below; past them in a plan made before: red with Move inside
  await p.evaluate(() => { RP.app.change((pp) => { const m = pp.blocks.find((b) => b.kind === 'mumty'); m.pts = m.pts.map((q) => [q[0], q[1] - 500]); }); }); await calm();
  const mid = await p.evaluate(() => RP.app.state.plan.blocks.find((b) => b.kind === 'mumty').id);
  await p.evaluate((id) => RP.app.select({ kind: 'block', id }), mid); await wait(700);
  const red = await p.evaluate(() => ({ head: (document.querySelector('#tray .selhead .m span') || {}).textContent || '', inside: !!document.querySelector('#tray [data-fix="inside"]'), check: RP.report.issues(RP.app.state.plan, RP.app.S, RP.app.state.res).filter((x) => x.ref && x.ref.past).map((x) => x.text) }));
  ok('a mumty on the chajja: red in its card with Move inside, and in the checks', /^400 mm onto the sunshade of wall 1 of the house, beyond the wall below$/.test(red.head) && red.inside && red.check.some((x) => /^The staircase headroom extends 400 mm onto the sunshade of wall 1 of the house, beyond the wall below it\. Move it inside\.$/.test(x)), red);
  await p.locator('#tray [data-fix="inside"] button').click(); await calm();
  ok('Move inside: over the walls below', await p.evaluate(() => { const W = RP.app.state.res.W, m = W.list.find((w) => w.kind === 'mumty'); return !RP.plan.misfit(W, m); }));
}

async function build6142(T) {
  const { p, wait } = T;
  const calm = () => p.waitForFunction(() => RP.app.state.res && !RP.app.state.busy && !RP.app.state.shadeDue, null, { timeout: 40000 }).then(() => wait(300));
  const back = async () => { await p.evaluate(() => RP.ui.back()); await wait(450); };
  const type = async (keys) => { for (const k of keys) await p.locator('.kp-k', { hasText: new RegExp('^' + k + '$') }).first().click(); await wait(250); };
  const note = () => p.evaluate(() => { const n = document.querySelector('.sheet.in .kp-note'); return n ? { text: n.textContent, bad: n.classList.contains('bad') } : null; });
  const top = () => p.evaluate(() => { const all = [...document.querySelectorAll('.sheet.in')]; return all.length ? all[all.length - 1].innerText : ''; });
  await T.open('demo=1&tab=build&view=top'); await calm();
  // the words of the trade (fifth paper, 4)
  await p.evaluate(() => RP.app.setTab('sun')); await wait(900);
  const sun = await p.evaluate(() => ({ text: document.getElementById('tray').innerText, sub: (document.querySelector('#tray .slider') || {}).innerText || '' }));
  ok('the Sun tab: Solar access, Shading loss, Generation*, Specific yield*, Shade zone; no Sun score', /View layers/i.test(sun.text) && /Sun path/.test(sun.text) && /Irradiance map/.test(sun.text) && /Shadow area/.test(sun.text) && /Solar access\n?\s*\d+%/.test(sun.text) && /Shading loss/.test(sun.text) && /Generation\*/.test(sun.text) && /Specific yield\*/.test(sun.text) && !/sun score/i.test(sun.text), sun.text.slice(0, 600));
  ok('the sun on the slider: its elevation and azimuth, "30° elevation · azimuth 144° SE"', /\d+° elevation · azimuth \d+° [NSEW]{1,3}/.test(sun.sub), sun.sub);
  await p.evaluate(() => RP.app.setTab('solar')); await wait(700);
  const sol = await p.evaluate(() => document.getElementById('tray').innerText);
  ok('the Solar tab says solar access and units a year*', /solar access/i.test(sol) && /units a year\*/.test(sol) && !/sun score/i.test(sol), sol.slice(0, 300));
  await p.locator('#tray [data-gen]').click(); await wait(600);
  const gen = await top();
  ok('Generation: Generation* with Units a year, a day, Specific yield*', /Generation\*/.test(gen) && /Units a year/.test(gen) && /Generation a day\*/.test(gen) && /Specific yield\*/.test(gen), gen.slice(0, 400));
  await back();
  const msg = await p.evaluate(() => RP.report.message(RP.app.state.plan, RP.app.S, RP.app.state.res, null));
  ok('the message: Generation, about N units a year*', /\n\uD83D\uDCA1 Generation: about [\d,]+ units a year\*\n/.test(msg) && !/sun score/i.test(msg), msg);
  // the 4-panel table offered: the table's card (6.16.0: with the joined tables of 12 to 20)
  await p.evaluate(() => { const g = RP.app.state.res.tables.find((x) => x.ours); RP.app.select({ kind: 'table', id: g.id }); }); await wait(700);
  const sets = await p.evaluate(() => [...document.querySelectorAll('#tray .setpick button b')].map((x) => x.textContent));
  ok('the 4-panel table is offered with the 6, 8 and 10-panel tables, and the joined ones', sets.join() === '4-panel,6-panel,8-panel,10-panel,12-panel,14-panel,16-panel,18-panel,20-panel', sets);
  // the parts list of the plan, from the table's card
  await T.cell('Parts list').click(); await wait(700);
  const pl = await p.evaluate(() => ({ sum: (document.querySelector('.sheet.in [data-sum="plan"]') || {}).textContent, rows: [...document.querySelectorAll('.sheet.in [data-row]')].map((x) => x.dataset.row), conc: (document.querySelector('.sheet.in [data-row="concrete"] .vv') || {}).textContent }));
  ok('Parts list of the plan: its table, the steel, base plates, anchors, bolts, the civil blocks and their concrete', /^Table 1, 6-panel table \(2 × 3\)\. 13 steel parts, 96 kg, 4 base plates, 16 anchors, 54 bolts\.$/.test(pl.sum) && ['column', 'rafter', 'purlin', 'side', 'rear', 'plate', 'anchors', 'bolts', 'blocks'].every((k) => pl.rows.includes(k)) && pl.conc === '0.035 m³', pl);
  await back(); await p.evaluate(() => RP.app.select(null)); await wait(300);
  await p.evaluate(() => RP.app.setTab('build')); await wait(400);
  // every card in one order: the head, Size, Position, the kind's own, More (7.0.0: Rotate, Move, Duplicate and Delete stand on the model)
  const kinds = await p.evaluate(() => Object.keys(RP.plan.KINDS));
  const orders = [];
  for (const kind of kinds) {
    await p.evaluate((k) => RP.build.addHere(k), kind); await wait(450);
    const o = await p.evaluate(() => {
      const t = document.getElementById('tray'), secs = [...t.querySelectorAll('[data-sec]')].map((x) => x.dataset.sec);
      const acts = [...document.querySelectorAll('#view .ad-q [data-act]')].map((x) => x.dataset.act);
      const sel = RP.app.state.sel, w = sel && RP.app.block(sel.id);
      return { kind: w && w.kind, secs, acts };
    });
    orders.push(o);
    await p.evaluate(() => { const sel = RP.app.state.sel; if (sel) { RP.app.change((pl) => { pl.blocks = pl.blocks.filter((b) => b.id !== sel.id && b.on !== sel.id); }); RP.app.select(null); } }); await calm();
  }
  const okOrder = (o) => o.secs[0] === 'size' && (o.secs.indexOf('pos') < 0 || o.secs.indexOf('pos') === 1) && (o.secs.indexOf('more') < 0 || o.secs.indexOf('more') === o.secs.length - 1) && o.acts.slice(-2).join() === 'copy,delete';
  ok('every one of the ' + kinds.length + ' kinds: Size first, Position next, More last; Duplicate and Delete beside it on the model', orders.length === kinds.length && orders.every(okOrder), orders.filter((o) => !okOrder(o)));
  // the mumty: its sizes and door first, "the tank 1,000 L"
  const mumty = await p.evaluate(() => RP.app.state.res.W.list.find((x) => x.kind === 'mumty' && x.own).id);
  await p.evaluate((id) => RP.app.select({ kind: 'block', id }), mumty); await wait(600);
  const mc = await p.evaluate(() => ({ secs: [...document.querySelectorAll('#tray [data-sec]')].map((x) => x.dataset.sec), cells: [...document.querySelectorAll('#tray .tri .cd small:first-child')].map((x) => x.textContent), door: (document.querySelector('#tray [data-sec="door"] + .cd') || {}).innerText }));
  ok('the mumty\'s card: Size (Length, Width, Height), Position (two walls, Turned), Door, Top of the mumty, More', mc.secs.join() === 'size,pos,door,edge,more' && mc.cells.slice(0, 6).join() === 'Length,Width,Height,From wall 3,From wall 4,Rotation' && /Wall 1 · 900/.test(mc.door) && /hinges (left|right)/.test(mc.door), mc);
  const tank = await p.evaluate(() => RP.app.state.res.W.list.find((x) => x.kind === 'tank' && x.own).label);
  ok('the tank is "Water tank 1,000 L"', tank === 'Water tank 1,000 L', tank);
  // a copy with no room is said in the card, not in a message that flashes
  const tk = await p.evaluate(() => RP.app.state.res.W.list.find((x) => x.kind === 'tank' && x.own).id);
  await p.evaluate((id) => RP.app.change((pl) => { const b = pl.blocks.find((x) => x.id === id); b.litres = 2000; b.d = 1400; b.h = 1550; }), tk); await calm();
  let said = null;
  for (let i = 0; i < 4 && !said; i++) {
    await p.evaluate((id) => RP.app.select({ kind: 'block', id }), tk); await wait(500);
    await T.act('copy'); await calm();
    said = await p.evaluate(() => { const n = document.querySelector('#tray [data-note]'); return n ? n.textContent : null; });
  }
  // the copies made before it name the tanks with a number: "Water tank 2,000 L 1"
  ok('a copy with no free place: the card of the tank says so in red', /^No free space on Staircase headroom for a duplicate of (the water tank( 2,000 L)?|Water tank 2,000 L \d)\.$/.test(said || ''), said);
  // wall numbers kept clear of the handles (open point 291): the AC near wall 1
  await p.evaluate(() => { const w = RP.app.state.res.W.list.find((x) => x.kind === 'ac' && x.own); RP.app.select({ kind: 'block', id: w.id }); }); await wait(900);
  const clear = await p.evaluate(() => { const L = document.getElementById('overlay'), hd = [...L.querySelectorAll('.hd')].map((x) => [parseFloat(x.style.left), parseFloat(x.style.top)]), wn = [...L.querySelectorAll('.wn')].map((x) => [parseFloat(x.style.left), parseFloat(x.style.top), x.textContent]); return { wn, near: wn.filter((q) => hd.some((h) => Math.hypot(h[0] - q[0], h[1] - q[1]) < 30)) }; });
  ok('the numbers of the two walls the AC is measured from, none under a handle', clear.wn.length === 2 && !clear.near.length, clear);
  // Stands on (open point 276): a wall a neighbour stands against offers no chajja edge
  const hs = await p.evaluate(() => RP.app.state.res.W.house.id);
  await p.evaluate((id) => RP.app.change((pl) => { pl.blocks.find((x) => x.id === id).ch = { out: 600, t: 100 }; }), hs); await calm();
  const walls = await p.evaluate((id) => { const W = RP.app.state.res.W, w = W.by.get(id); return w.poly.map((_, i) => RP.plan.chajjaBlocked(w, W, i)); }, hs);
  await p.evaluate((id) => RP.app.select({ kind: 'block', id }), hs); await wait(500);
  await p.locator('#tray [data-row="edge"]').click(); await wait(700);
  const se = await p.evaluate(() => { const sh = [...document.querySelectorAll('.sheet.in')].pop(); return { edge: [...sh.querySelectorAll('[data-stands]')].map((x) => [+x.dataset.stands, !!x.querySelector('[data-edge="onedge"]')]), no: [...sh.querySelectorAll('[data-standsno]')].map((x) => [+x.dataset.standsno, x.textContent]) }; });
  const bi = walls.findIndex(Boolean);
  ok('Roof edge: a wall with ' + walls[bi] + ' against it offers no chajja edge, and says why; the others do', bi >= 0 && se.no.length === walls.filter(Boolean).length && se.no.every(([i, t]) => walls[i] && t.startsWith('Mounted on the wall: ' + walls[i] + ' adjoins this wall')) && se.edge.every(([i, e]) => e === !walls[i]), { walls, se });
  await back(); await p.evaluate(() => RP.app.select(null)); await wait(300);
  // App settings in five groups
  await p.evaluate(() => RP.share.settings()); await wait(700);
  const groups = await p.evaluate(() => ({ g: [...document.querySelectorAll('.sheet.in .lbl:not([data-group])')].map((x) => x.textContent), parts: [...document.querySelectorAll('.sheet.in [data-part] .t')].map((x) => x.textContent) }));
  ok('App settings in six groups: Equipment, Defaults, Company settings, Design rules, Documents, Device', groups.g.join() === 'Equipment,Defaults,Company settings,Design rules,Documents,Device' && groups.parts.join() === 'Structure types,Column spacing,Panel models,Inverters,Defaults for new plans,Company,Cities,Clearances,Sun and generation,Electrical layout,Design PDF and video,Design link,Device', groups);
  await p.locator('.sheet.in [data-part="defaults"]').click(); await wait(700);
  const defs = await p.evaluate(() => [...[...document.querySelectorAll('.sheet.in')].pop().querySelectorAll('[data-row]')].map((x) => x.dataset.row));
  ok('Defaults for new plans on one page: structure, civil block, column height, panel, inverter, floor, parapet, house, electrical layout', ['default', 'civil', 'extra', 'panel', 'inverter', 'house', 'elec'].every((k) => defs.includes(k)) && /Floor height/.test(await top()) && /Parapet height/.test(await top()), defs);
  await back(); await back();
  // a type's page: the parts list first, the column distances, the steel table, the source line
  await p.evaluate(() => RP.structui.type('ask-150-hdg')); await wait(900);
  const ty = await p.evaluate(() => { const sh = [...document.querySelectorAll('.sheet.in')].pop(); return { lbl: [...sh.querySelectorAll('.lbl > span:first-child')].map((x) => x.textContent), list: [...sh.querySelectorAll('[data-list]')].map((x) => x.innerText.replace(/\s+/g, ' ')), src: (sh.querySelector('[data-src]') || {}).textContent, art: !!sh.querySelector('[data-art="columns"] svg'), steel: sh.querySelectorAll('.sx-steel .sx-row').length, rows: [...sh.querySelectorAll('[data-f]')].map((x) => x.dataset.f) }; });
  ok('the type\'s page: Parts list, Column spacing, Frame, Steel, Tables, Other', ty.lbl.join() === 'Parts list,Column spacing,Frame,Steel,Tables,Other', ty.lbl);
  ok('a row a table: "8-panel table (2 × 4) 22 steel parts · 6 base plates · 24 anchors · 94 bolts 144 kg"', ty.list.some((x) => /^8-panel table \(2 × 4\) 22 steel parts · 6 base plates · 24 anchors · 94 bolts 144 kg$/.test(x)) && ty.list.length === 4, ty.list);
  ok('the line under the name: Complete, and what is still to measure', /^Complete\. To measure: purlin B \(read from a photo\), anchors a plate \(assumed\)/.test(ty.src || ''), ty.src);
  ok('the columns drawn from above, the steel as a table of six with their sections', ty.art && ty.steel === 6 && ['A', 'J0', 'd0', 'each'].every((k) => ty.rows.includes(k)), ty);
  // the frame span typed (front column to rear column): the tilt before it is kept
  await p.locator('.sheet.in [data-f="A"]').last().click(); await wait(600);
  await type(['2', '7', '0', '0']);
  let n = await note();
  ok('frame span typed 2,700: the pad says the tilt and the glass before it is kept', /^Tilt 12\.53°, the glass [\d,]+ to [\d,]+ mm above the roof$/.test(n && n.text), n);
  await back();
  // a diagonal measured on a built table
  await p.locator('.sheet.in [data-f="d0"]').last().click(); await wait(600);
  await T.press(['3', '5', '9', '9']); await wait(400);
  const dg = await p.evaluate(() => { const sh = [...document.querySelectorAll('.sheet.in')].pop(); const r = sh.querySelector('[data-f="d0"]'); return { text: r.innerText, warn: r.classList.contains('warn'), kept: RP.types.byId(RP.app.S, 'ask-150-hdg').sets['2x4'].diag }; });
  ok('a diagonal measured 3,599 on the 8-panel table: 15 longer, check the distances', dg.kept && dg.kept[0] === 3599 && dg.warn && /Measured 3,599: 15 longer/.test(dg.text), dg);
  // a part's form: its section drawn beside the sizes; a typed size redraws it, an impossible one turns red
  await p.locator('.sheet.in .sx-steel [data-part="purlin"]').last().click(); await wait(800);
  const art0 = await p.evaluate(() => (document.querySelector('.sheet.in [data-art="section"]') || {}).innerHTML || '');
  await p.locator('.sheet.in [data-letter="B"]').last().click(); await wait(600);
  await type(['3', '0']);
  const live = await p.evaluate(() => (document.querySelector('.sheet.in .kp-art') || {}).innerHTML || '');
  const link = await p.evaluate(() => (document.querySelector('.sheet.in .kp-link') || {}).innerText || '');
  ok('the purlin\'s form: the hat drawn with its letters; the pad redraws it as B is typed, and names the source', /B 56/.test(art0) && /B 30/.test(live) && /Source: Read from a photo/.test(link), { live: live.length, link });
  await p.locator('.kp-k.go').click(); await wait(700);
  const red = await p.evaluate(() => ({ red: !!document.querySelector('.sheet.in [data-art="section"] text[fill="#D93025"]'), line: [...document.querySelectorAll('.sheet.in [data-bad-l]')].map((x) => x.textContent), src: RP.types.srcOf(RP.types.byId(RP.app.S, 'ask-150-hdg'), 'parts.purlin.d.B') }));
  ok('B 30 is narrower than the top: its letter red, the line says why; typed, it is marked Measured', red.red && red.line.length === 1 && /^B:/.test(red.line[0]) && red.src === 'measured', red);
  await p.locator('.sheet.in [data-letter="B"]').last().click(); await wait(500);
  await T.press(['5', '6']); await wait(400);
  await back(); await back();
  // the parts list of a table, to share
  await p.evaluate(() => RP.structui.partsList('ask-150-hdg', '2x4')); await wait(700);
  const lt = await p.evaluate(() => RP.structui.listText(RP.types.byId(RP.app.S, 'ask-150-hdg'), '2x4', { L: 2278, W: 1134, T: 35 }, RP.types.partsList(RP.types.byId(RP.app.S, 'ask-150-hdg'), '2x4'), RP.app.S.structure.civil));
  ok('the parts list as a message: the eight pieces, the blocks and their concrete', /^ASK 6 × 8 ft · HDG, 8-panel table \(2 × 4\): parts list\n22 steel parts, 144 kg, 6 base plates, 24 anchors, 94 bolts\./.test(lt) && /• Columns, front, C 150×60×15×2, Hot dip: 3 × 1,800 mm/.test(lt) && /• Civil blocks 250 × 250 × 140: 6, about 0\.0525 m³ of concrete/.test(lt), lt);
  const pdf = await p.evaluate(async () => { const t = RP.types.byId(RP.app.S, 'ask-150-hdg'); const b = await RP.doc.listPdf({ title: 'Parts list', name: 'x', head: 'x', rows: [['a', 'b', 'c', '1', '2', '3']], totals: [['Steel', '1 kg']] }); return { n: b.length, head: String.fromCharCode(...b.slice(0, 8)) }; });
  ok('the parts list as a page: one A4 page, a PDF', pdf.head === '%PDF-1.4' && pdf.n > 10000, pdf);
  await back();
  // a blank type: To fill, not offered until filled
  await p.evaluate(() => RP.structui.list()); await wait(600);
  await p.locator('.sheet.in [data-act="new"]').click(); await wait(600);
  const choices = await p.evaluate(() => [...[...document.querySelectorAll('.sheet.in')].pop().querySelectorAll('button.c .t, button.c b')].map((x) => x.textContent));
  ok('New structure type: Blank type first, then a copy of each type, then From a file', choices[0] === 'Blank type' && choices.includes('Copy of ASK 6 × 8 ft · HDG') && choices[choices.length - 1] === 'From a file', choices);
  await p.locator('.sheet.in button.c', { hasText: 'Blank type' }).first().click(); await wait(900);
  const bl = await p.evaluate(() => { const sh = [...document.querySelectorAll('.sheet.in')].pop(); return { src: (sh.querySelector('[data-src]') || {}).textContent, pill: [...sh.querySelectorAll('.sx-pill')].map((x) => x.textContent), n: RP.app.S.types.length, offered: RP.app.S.types.filter((t) => RP.types.ready(t, RP.app.S)).map((t) => t.name) }; });
  ok('the blank type: "To fill: frame 11 of 11, column spacing, steel 6 of 6, a table offered", To put right, not offered', bl.src === 'To fill: frame 11 of 11, column spacing, steel 6 of 6, a table offered.' && bl.pill.includes('Issues to resolve') && bl.n === 3 && bl.offered.length === 2, bl);
  await back(); await back();
  // App settings of before 6.14.2 brought to version 14
  const up = await p.evaluate(async () => {
    const s = JSON.parse(JSON.stringify(RP.app.S)); s.version = 13;
    s.types = JSON.parse(JSON.stringify(RP.types.DEFAULTS)); Object.assign(s.types[0].sets['2x2'], { offered: false, trial: true }); delete s.types[1].sets['2x2']; delete s.types[0].src; delete s.types[1].src;
    await RP.store.set('settings5', s); await RP.app.loadSettings();
    const r = { v: RP.app.S.version, on: RP.app.S.types.map((t) => !!(t.sets['2x2'] && t.sets['2x2'].offered && !t.sets['2x2'].trial)), src: RP.app.S.types.map((t) => !!t.src) };
    await RP.store.set('settings5', null); await RP.app.loadSettings();
    return r;
  });
  ok('App settings saved before 6.14.2: the 4-panel table offered in both types, the sources marked, and the settings at today\'s version (16 since 6.18.0)', up.v === 16 && up.on.join() === 'true,true' && up.src.join() === 'true,true', up);
}

/* 6.15.0 (Bharat, 17 Dec, 21:07: "now build the next version"; the sixth paper, 6): the architect's look, the light of
   a picture gathered over many frames, plain steel on Fast; the worked examples that show what the app does (his word of
   21:07), the sample site of Home's menu; a new table never shading one already placed. */
async function build615(T) {
  const { p, wait } = T;
  const calm = () => p.waitForFunction(() => RP.app.state.res && !RP.app.state.busy && !RP.app.state.shadeDue, null, { timeout: 60000 }).then(() => wait(300));
  await T.open('demo=1'); await calm();
  let st = await p.evaluate(() => {
    const sc = RP.scene.three.scene, res = RP.app.state.res, W = res.W, hex = (m) => (m && m.color ? '#' + m.color.getHexString().toUpperCase() : null);
    const theirs = new Set(), ours = new Set(), panels = new Set(), key = (m) => (m && m.userData && m.userData.key) || '';
    let eT = 0, eO = 0, jbox = 0, ground = null, windows = 0;
    sc.traverse((x) => {
      const u = x.userData || {};
      if (x.isMesh && u.ground && x.visible) ground = hex(x.material);
      if (x.isMesh && key(x.material) === 'winRoom') { let q = x; while (q && !(q.userData && q.userData.id)) q = q.parent; const w = q && W.by.get(q.userData.id); if (!w || !w.own) windows++; }
      if (u.kind === 'block') {
        const w = W.by.get(u.id);
        if (!w || w.shape === 'tree') return;
        if (x.isLineSegments && u.edges) { if (w.own) eO++; else eT++; return; }
        if (x.isMesh && !u.look) for (const m of [].concat(x.material)) (w.own ? ours : theirs).add(key(m));
      }
      if (u.kind === 'table' && x.isMesh) {
        const g = res.tables.find((t) => t.id === u.id);
        if (g && !g.ours && u.part === 'panel') panels.add(key(x.material));
        if (g && g.ours && key(x.material) === 'jbox') jbox += x.geometry.attributes.position.count;
      }
    });
    return { theirs: [...theirs], ours: [...ours], eT, eO, windows, jbox, panels: [...panels], sky: '#' + sc.background.getHexString().toUpperCase(), ground, n: res.count };
  });
  // 6.21.0 (Bharat, 26 Dec, 12:42): quiet plaster next door, of one family with ours; no lines round anything, no windows there
  ok('the look: the houses round ours in quiet paints of their own, ours in its own', st.theirs.length && st.theirs.some((c) => /^nextWall\d$/.test(c)) && !st.theirs.some((c) => /^(wall|slab|coping|band)/.test(c)) && st.ours.some((c) => /^wall/.test(c)) && !st.ours.some((c) => /^next/.test(c)), st);
  ok('the look: no lines round the edges of a building; no windows on the neighbours', st.eT === 0 && st.eO === 0 && st.windows === 0, st);
  // 6.15.1: in black under each panel, three junction boxes (36 points each), two connectors (36 each) and two leads (a
  // tube of 12 by 5, 360 each): 900. 6.21.0: and the wiring on the structure, one conduit a table at the least
  ok('the look: the neighbour\'s panels quiet; under each of ours its three junction boxes, two leads and their connectors, and the wiring of the table', st.panels.length && st.panels.every((c) => /^(glass:dull|frame:dull|back:black)/.test(c)) && st.jbox > st.n * 900 && st.jbox < st.n * 900 + 20000, st);
  ok('the look: the deep green of the website behind the site, one plain base under it', st.sky === '#0F3514' && !!st.ground, st);
  // the light of a picture gathered over many frames: the frames asked, the same picture twice
  st = await p.evaluate(() => {
    const SC = RP.scene, A = RP.app, res = A.state.res;
    window.SURYAX_GATHER = 6;
    const shot = () => {
      const cv = SC.shot(480, 320, () => { SC.setSun(RP.shade.sunAt(A.S.location, res.W.faces, '12-21', 12)); const to = RP.views.best(res, { aspect: 1.5, margin: 0.05 }); if (to) RP.cam.go(to, { now: true, keepOut: false }); });
      const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data;
      let h = 7, sum = 0; for (let i = 0; i < d.length; i += 3) { h = (Math.imul(h, 31) + d[i]) >>> 0; sum += d[i]; }
      return { h, sum };
    };
    const a = shot(), n = SC.gatheredN, b = shot();
    window.SURYAX_GATHER = 1;
    const c = shot();
    A.sunNow(); A.rebuild();
    return { a, b, c, n, ms: SC.gathered };
  });
  ok('a picture of the document: its light gathered over the frames asked, the same picture twice', st.n === 6 && st.a.h === st.b.h && st.ms > 0, st);
  ok('one frame (a phone on Fast) gives another picture of the same view', st.c.h !== st.a.h && Math.abs(st.c.sum - st.a.sum) / st.a.sum < 0.2, st);
  // Fast: the steel as plain bars, back as made
  st = await p.evaluate(() => {
    const n = () => { let k = 0; RP.scene.three.scene.traverse((x) => { if (x.isMesh && x.userData.kind === 'table' && x.userData.part === 'steel') k += x.geometry.attributes.position.count; }); return k; };
    const a = n(); RP.scene.quality('fast'); RP.app.rebuild(); const b = n(); RP.scene.quality(RP.app.S.quality || 'auto'); RP.app.rebuild(); const c = n();
    return { a, b, c };
  });
  ok('on Fast the steel is drawn as plain bars; back on Normal as made', st.b < st.a * 0.8 && st.c === st.a, st);
  // the plans of 6.15.0 (until 6.17.2 the worked examples of How to use; since 6.17.3 no screen lists them): each by its link
  await T.open('demo=1&example=free'); await calm();
  st = await p.evaluate(() => { const r = RP.app.state.res; return { t: r.ours.map((g) => g.size + ':' + g.kg.colF + '/' + g.kg.colB), zone: r.W.list.some((w) => w.kind === 'free') }; });
  ok('Keep the roof usable opens: the table raised to 2,400 and 3,000 behind the free area', st.t.join() === '2x3:2400/3000' && st.zone, st);
  for (const [id, want] of [['house', '2x3:6'], ['sixkw', '2x3+2x3:11'], ['lshape', '2x5:9'], ['things', '2x4:7'], ['colony', '2x5:9'], ['most', '2x4+2x4:16,2x4:8,2x5+2x5:20']]) {
    await T.open('demo=1&example=' + id); await calm();
    st = await p.evaluate(() => { const r = RP.app.state.res; return { t: r.ours.map((g) => g.size + ':' + g.count).sort(), fit: r.ours.every((g) => g.fit.ok), dec: r.shade ? r.shade.decPanels : null }; });
    ok('the example ' + id + ' opens whole, no panel in shade on 21 December: ' + want, st.t.join() === want && st.fit && st.dec === 0, st);
  }
  // the plan that shows the range of the app (until 6.17.2 the sample site of Home's menu), by its link
  await T.open('demo=1&example=showcase'); await calm();
  st = await p.evaluate(() => { const r = RP.app.state.res; return { t: r.ours.map((g) => g.size + ':' + g.count), kinds: [...new Set(r.W.list.map((w) => w.kind))], customer: RP.app.state.plan.site.customer, rail: !!r.W.house.par.edges[0].rail }; });
  ok('the showcase plan: a G+2 house with its roof full and a crowded street round it, 6 kW laid out', st.t.join() === '2x3+2x3:11' && st.customer === 'Sanjay Mittal' && st.rail && ['shed', 'duct', 'heater', 'pots', 'tower', 'ohtank', 'pole', 'tree'].every((k) => st.kinds.includes(k)), st);
}

/* 6.15.1: the quiet guide (the sixth paper, G1 to G7; the seventh, P1 to P9): Quick start, To measure with its order,
   Before you share and the count on Share, the six steps, Guide mode, the numbers asked about when unusual, the usual
   sizes, a run of numbers after Add, a neighbour by its wall, the state on Home; the module's back as it is made; the
   Design page address in App settings */
async function build6151(T) {
  const { p, wait } = T;
  const calm = () => p.waitForFunction(() => RP.app.state.res && !RP.app.state.busy && !RP.app.state.shadeDue, null, { timeout: 60000 }).then(() => wait(300));
  await T.open('');
  // (7.0.0: the three steps in the place of the form and of Quick start. Its questions: flows/adding700.cjs; a number far from usual: flows/digits700.cjs)
  await T.begin({ name: 'Quick Test', roof: [9000, 12000, 900, null] });
  let s = await p.evaluate(() => { const H = RP.app.state.plan.blocks.find((b) => b.kind === 'house'); return { par: H.par && H.par.h, m: H.m && H.m.par, how: RP.app.state.plan.site.facesHow || null }; });
  ok('the parapet on the house as it was typed; a facing that was skipped stays to measure', s.par === 900 && s.m === 1 && s.how !== 'typed', s);
  await p.evaluate(() => { const A = RP.app, H = A.state.res.W.house; RP.build.addHere('mumty', { at: [1500, 10200], on: H.id }); while (RP.ui.back()) { /* its numbers stay as they are */ } A.select(null); RP.adding.go(2); }); await wait(600);
  await p.locator('#tray [data-pick="road"]').click(); await wait(400);
  await p.locator('#tray [data-pick="f2"]').click(); await wait(600);
  // against the outer face of wall 2: the parapet stands 150 outside the roof's 9,000
  s = await p.evaluate(() => { const b = RP.app.state.plan.blocks.find((x) => x.kind === 'neighbour'), w = b && RP.app.state.res.W.by.get(b.id), H = RP.app.state.res.W.house, hx = Math.max(...H.poly.map((q) => q[0])); return b ? { up: Math.round(w.z1 - H.top), fh: RP.app.floorH(), how: b.how, hx, minx: Math.min(...b.pts.map((q) => q[0])), clash: RP.app.state.res.clash } : null; });
  ok('a building two floors above ours at wall 2: adjoining the outer face, its floors counted, no overlap', s && s.up === 2 * s.fh && s.how === 'floors' && s.hx === 9150 && s.minx === 9150 && !s.clash.length, s);
  await p.locator('#tray [data-pick="open"]').click(); await wait(400);
  await p.locator('#tray [data-pick="open"]').click(); await wait(400);
  ok('with a building at one wall, the site is not marked No taller structures nearby', await p.evaluate(() => !RP.app.state.plan.site.open));
  await p.locator('#tray [data-next="panels"]').click(); await wait(400); await T.laid();
  s = await p.evaluate(() => ({ t: RP.app.state.plan.solar.target, kwp: RP.app.state.res.kwp, count: RP.app.state.res.count, tab: RP.app.state.tab }));
  ok('Next: Panels: the tables placed, the Solar tab with them', s.count > 0 && s.tab === 'solar', s);
  // Before you share, To measure, the count on Share
  await p.locator('[data-tab="share"]').click(); await wait(600);
  await p.waitForFunction(() => RP.app.state.res.pending, null, { timeout: 60000 }); await wait(400);
  s = await p.evaluate(() => { const c = RP.app.measureCount(), b = document.querySelector('[data-tab="share"] .bdg'), card = document.querySelector('.bshare'); return { n: c.n, badge: b && b.textContent, state: card && card.dataset.state, head: card && card.querySelector('b').textContent, two: [...document.querySelectorAll('#tray .bs2 .two .bt')].map((x) => x.textContent).join() }; });
  ok('the Share tab counts the measurements that are required and offers two ways on: Measure now, or Send anyway', s.n > 0 && s.badge === String(s.n) && s.state === 'todo' && /^\d+ measurements? required$/.test(s.head) && s.two === 'Measure now,Send anyway', s);
  await p.locator('.bshare').click(); await wait(600);
  s = await p.evaluate(() => ({ title: document.querySelector('.sheet.in h2').textContent, rows: [...document.querySelectorAll('.sheet.in [data-measure]')].map((r) => r.dataset.measure + '|' + r.querySelector('.t').textContent + '|' + r.querySelector('.s').textContent), need: RP.app.needs().required.map((x) => x.what) }));
  ok('Standard values used lists the others, with how each was found and its margin; the facing is required', s.title === 'Standard values used' && s.rows.length >= 2 && s.rows.every((r) => /±/.test(r)) && s.need.includes('facing'), s);
  const mrow = s.rows[0];
  await p.locator('.sheet.in [data-measure="' + mrow.split('|')[0] + '"]').click(); await wait(900);
  s = await p.evaluate(() => ({ tab: RP.app.state.tab, pad: !!document.querySelector('.sheet.in .kp') }));
  ok('a tap on a line opens its number', s.tab === 'build' && s.pad, s);
  await p.evaluate(() => { while (RP.ui.back()) { /* every sheet */ } }); await wait(400);
  // Send anyway: asked once for the plan as it is, a change of the plan asks again
  await p.locator('[data-tab="share"]').click(); await wait(500);
  await p.locator('#tray [data-act="sendanyway"]').click(); await wait(700); await p.evaluate(() => { if (RP.doc.back) RP.doc.back(); while (RP.ui.back()) { /* every sheet */ } RP.app.setTab('solar'); RP.app.setTab('share'); }); await wait(500);
  s = await p.evaluate(() => ({ two: document.querySelectorAll('#tray .bs2 .two').length, head: document.querySelector('.bshare b').textContent }));
  ok('Send anyway: the line stays, the two choices are gone', s.two === 0 && /required$/.test(s.head), s);
  // the six steps, and Guide mode
  await p.evaluate(() => RP.share.checks()); await wait(600);
  s = await p.evaluate(() => [...document.querySelectorAll('.sheet.in .c.step')].map((x) => x.dataset.step + ':' + x.dataset.state));
  ok('the Checklist is the six steps of the plan, each done, to do or with a fault', s.length === 6 && s.map((x) => x.split(':')[0]).join() === 'roof,on,around,panels,check,share', s);
  await p.evaluate(() => RoofApp.back()); await wait(300);
  ok('without Guide mode nothing about done and missing on the working screen', await p.evaluate(() => !document.querySelector('#ttSteps') || document.querySelector('#ttSteps').hidden || !document.querySelector('#ttSteps').children.length));
  await p.evaluate(() => RP.share.settings('phone')); await wait(600);
  await p.locator('.sheet.in [data-row="guide"]').click(); await wait(500);
  await p.locator('.sheet.in .c', { hasText: /^On/ }).first().click(); await wait(600);
  await p.evaluate(() => { while (document.querySelector('.sheet.in')) RoofApp.back(); }); await wait(500);
  s = await p.evaluate(() => ({ mode: RP.app.S.guideMode, sub: document.getElementById('ttSub').textContent, cls: document.getElementById('ttSub').className, steps: document.querySelectorAll('#ttSteps span').length }));
  ok('Guide mode: the Next line under the name and the six steps under the bar', s.mode === true && /^(Next|Fix): /.test(s.sub) && /gd-(todo|bad)/.test(s.cls) && s.steps === 6, s);
  await p.evaluate(() => { RP.app.S.guideMode = false; RP.app.saveSettings(); RP.app.redraw(); });
  // the PDF's summary says Draft; the message says nothing of it (24 Dec, 03:28; 6.19.0 for the message with the figures)
  s = await p.evaluate(() => { const st = RP.app.state; return { msg: RP.report.message(st.plan, RP.app.S, st.res), sum: RP.doc.summary(st.plan, st.res) }; });
  ok('the message with the figures says nothing of a draft or of measurements pending', /Your rooftop solar design in brief/.test(s.msg) && !/draft|pending|verified on site/i.test(s.msg), s.msg.slice(0, 300));
  ok('the summary for Home and Arka carries the state, the count to measure and the main line of the year', s.sum && s.sum.state === 'draft' && s.sum.to_measure > 0 && /panels partly shaded|Shadow-free|No shade/.test(s.sum.shade || ''), s.sum && { state: s.sum.state, n: s.sum.to_measure, shade: s.sum.shade });
  // a run of numbers after Add, the usual sizes
  await p.locator('[data-tab="build"]').click(); await wait(400);
  await T.add('ac');
  const acId = await p.evaluate(() => { const st = RP.app.state; return st.sel && st.sel.id; });
  await p.locator('[data-row="usual"] [data-pick="ac15"]').click(); await wait(600);
  s = await p.evaluate((id) => { const b = RP.app.state.plan.blocks.find((x) => x.id === id); const xs = b.pts.map((q) => q[0]), ys = b.pts.map((q) => q[1]); return { usual: b.usual, h: b.h, m: b.m, dims: [Math.round(Math.hypot(b.pts[1][0] - b.pts[0][0], b.pts[1][1] - b.pts[0][1])), Math.round(Math.hypot(b.pts[2][0] - b.pts[1][0], b.pts[2][1] - b.pts[1][1]))].sort((a, c) => a - c) }; }, acId);
  ok('Standard size, 1.5 ton: 780 x 290 x 545, counted as known', s.usual === 'ac15' && s.h === 545 && s.dims.join() === '290,780' && s.m && s.m.e0 === 'usual' && s.m.h === 'usual', s);
  // a neighbour by its wall
  await p.evaluate(() => { RP.app.select(null); RP.app.setTab('build'); }); await wait(300);
  await p.evaluate(() => RP.adding.go(2)); await wait(500);
  await p.locator('#tray [data-side="2"]').click(); await wait(500);
  s = await p.evaluate(() => document.querySelector('#tray .ad-t').textContent);
  ok('a side of the house by its number, its name and its direction', /^Side 3, rear, faces N/.test(s), s);
  await p.locator('#tray [data-pick="f1"]').click(); await wait(500);
  if (!(await p.locator('#view .wl.dd[data-gap]').count())) { await p.locator('#view .wl[data-side="2"]').click(); await wait(500); }
  await p.locator('#view .wl.dd[data-gap]').click(); await wait(500);
  await p.locator('.sheet.in .kp-pre .chip', { hasText: /^Lane 3 m$/ }).click(); await wait(800);
  s = await p.evaluate(() => { const st = RP.app.state, w = st.res.W.roots.find((x) => !x.own && x.b.side && x.b.side.i === 2), H = st.res.W.house, hy = Math.max(...H.poly.map((q) => q[1])); return w ? { kind: w.kind, up: Math.round(w.z1 - H.top), fh: RP.app.floorH(), hy, miny: Math.min(...w.b.pts.map((q) => q[1])) } : null; });
  ok('a neighbour one floor above ours at side 3, 3 m away by one chip on the gap', s && s.kind === 'neighbour' && s.up === s.fh && s.miny === s.hy + 3000, s);
  // the module's back as it is made: the cells, light through the gaps, the junction boxes and their leads
  await T.leave(); await wait(600);
  await T.open('demo=1'); await calm();
  // the back: the cells' texture with the gaps' light as an emissive map, lit by day (10 am); the leads are counted with
  // the junction boxes in build615
  s = await p.evaluate(() => { let lit = 0, glow = 0; RP.scene.three.scene.traverse((x) => { const m = x.material; if (x.isMesh && m && m.emissiveMap && m.map && x.parent && x.parent.userData && x.parent.userData.kind === 'table') { lit++; glow = Math.max(glow, m.emissiveIntensity); } }); return { lit, glow: Math.round(glow * 100) / 100 }; });
  ok('our panels from below: the backs of the cells with the light through the gaps, lit by day', s.lit > 0 && s.glow > 0.3, s);
  // Home: the state of each plan
  await T.leave(); await wait(600);
  s = await p.evaluate(() => [...document.querySelectorAll('.c.plan')].map((r) => (r.querySelector('.t') || {}).textContent + '|' + ((r.querySelector('.tg[data-state]') || {}).dataset || {}).state));
  ok('Home shows each plan with its status (Draft here)', s.some((r) => /^Quick Test\|draft$/.test(r)), s);
  // 6.17.5: without Arka's address in the build there is no group of visits on Home
  ok('without Arka, Home has no Site visits today', await p.evaluate(() => { const v = document.querySelector('#homeBody [data-home="visits"]'); return !!v && v.hidden; }));
  // App settings, Documents, Design page address
  await p.evaluate(() => RP.share.settings('designpage')); await wait(600);
  await p.locator('.sheet.in [data-field="designpage"]').fill('not a host'); await p.locator('.sheet.in [data-act="savepage"]').click(); await wait(300);
  s = await p.evaluate(() => ({ cls: document.querySelector('.sheet.in [data-note="designpage"]').className, v: RP.app.S.designPage }));
  ok('Design page address: not a web address is refused with a note', /red/.test(s.cls) && !s.v, s);
  await p.locator('.sheet.in [data-field="designpage"]').fill('https://Design.STGreenEnergy.in/abc'); await p.locator('.sheet.in [data-act="savepage"]').click(); await wait(600);
  s = await p.evaluate(() => ({ v: RP.app.S.designPage, open: !!document.querySelector('.sheet.in [data-act="openpage"]'), cap: (document.querySelector('.sheet.in .cap') || {}).textContent }));
  ok('Design page address: kept as its host, with Open the address and the link it makes', s.v === 'design.stgreenenergy.in' && s.open && /https:\/\/design\.stgreenenergy\.in\/d\//.test(s.cap || ''), s);
  await p.locator('.sheet.in [data-field="designpage"]').fill(''); await p.locator('.sheet.in [data-act="savepage"]').click(); await wait(400);
  ok('Design page address: cleared when emptied', await p.evaluate(() => !RP.app.S.designPage));
}

/* 6.16.0 (Bharat, 22 Dec): Best position for all the tables and for one; a new table in the best place; the Sun map and the
   sun's path only while their buttons are on; tables of 4 to 20 panels in hot dip and in ZAM; Column spacing typed on a
   drawing in App settings; the units by system size x units a kW, less this roof; the Sun tab; the facing from a shadow;
   every civil block in the PDF; the sun's path in the video */
async function build6160(T) {
  const { p, wait } = T;
  const calm = () => p.waitForFunction(() => RP.app.state.res && !RP.app.state.busy && !RP.app.state.shadeDue, null, { timeout: 60000 }).then(() => wait(300));
  const mapped = () => p.waitForFunction(() => RP.sunmap.ready(), null, { timeout: 60000 }).then(() => wait(300));
  const back = async () => { await p.evaluate(() => RP.ui.back()); await wait(450); };
  const shut = async () => { for (let i = 0; i < 8 && await p.evaluate(() => RP.ui.sheetOpen()); i++) { await p.evaluate(() => RP.ui.back()); await wait(260); } };
  const now = () => p.evaluate(() => { const r = RP.app.state.res; return { units: Math.round(r.units), dec: r.shade ? r.shade.decPanels : null, t: r.ours.map((g) => ({ id: g.id, size: g.size, count: g.count, cx: Math.round(g.t.cx), cy: Math.round(g.t.cy), on: g.surf && g.surf.label, ok: g.fit.ok, why: g.fit.why, locked: g.t.locked || '' })), lay: ((document.querySelector('#tray [data-lay]') || {}).dataset || {}).lay || '', note: ((document.querySelector('#tray [data-lay]') || {}).innerText || '').replace(/\s+/g, ' ').trim() }; });
  // 6.17.0: the gain of Optimise is worked out in the background
  const gained = () => p.waitForFunction(() => { const st = RP.app.state; return !st.busy && !st.gainBusy && (!st.res.ours.some((g) => g.t.locked || !g.fit.ok) || (st.gain && st.gain.ver === st.plan.updated)); }, null, { timeout: 90000 }).then(() => wait(350));

  // ---- 6.17.0: the layout is automatic (was the button Best position); Optimise shows only with a gain
  await T.open('demo=1&example=house&tab=solar'); await calm();
  let s = await p.evaluate(() => ({ btns: document.querySelectorAll('#tray .btns .bt').length, opt: document.querySelectorAll('#tray [data-act="optimise"], #tray [data-act="best"], #tray [data-act="auto"]').length }));
  const a0 = await now();
  ok('placed by the app: Layout reads Auto · optimised, with no command under the tables', s.btns === 0 && s.opt === 0 && a0.lay === 'auto' && a0.note === 'Layout Auto · optimised Options', [s, a0.note]);
  let a = a0;
  await p.evaluate(() => RP.app.change((pl) => { const t = pl.tables.find((x) => x.ours !== false); t.cx = 5600; t.cy = 6000; RP.solar.lock(pl, t, 'pos'); }, { keepPanels: true })); await calm(); await gained();
  const b0 = await now();
  ok('moved by hand towards the taller neighbour: fewer units, panels in shade on 21 December', b0.units < a0.units - 100 && b0.dec > 0 && b0.t[0].ok && b0.t[0].locked === 'pos', b0);
  ok('Layout says what the manual position costs, in units a year*', b0.lay === 'manual' && /^Layout Manual · −[\d,]+ units a year\* Optimise$/.test(b0.note), b0.note);
  await p.locator('#tray [data-act="optimise"]').click(); await wait(300); await calm(); await gained();
  a = await now();
  ok('Optimise: moved back into the sun, the lock released, Layout reads Auto again', a.units >= a0.units - 10 && a.dec === 0 && !a.t[0].locked && a.lay === 'auto', a);
  await p.evaluate(() => RP.app.undo()); await calm();
  ok('Undo puts it back where the hand had it', (await now()).t[0].cx === 5600);

  // ---- the Sun map: only while its button is on
  s = await p.evaluate(() => ({ map: RP.scene.hasSunMap(), legend: document.getElementById('sunLegend').hidden, on: document.getElementById('btnMap').classList.contains('on') }));
  ok('the Sun map is off until its button is tapped', !s.map && s.legend && !s.on, s);
  await T.opt('#btnMap'); await mapped();
  s = await p.evaluate(() => ({ map: RP.scene.hasSunMap(), legend: !document.getElementById('sunLegend').hidden, text: document.getElementById('sunLegend').innerText.replace(/\s+/g, ' '), on: document.getElementById('btnMap').classList.contains('on'), best: (document.querySelector('#overlay [data-best]') || {}).dataset, tag: (document.querySelector('#overlay [data-best]') || {}).textContent, roofs: RP.sunmap.data().roofs.map((r) => ({ id: r.id, n: r.nx * r.ny, max: r.max })) }));
  ok('Sun map on: the roof coloured, its key, the best position of the table marked', s.map && s.legend && s.on && /Solar access at panel height/.test(s.text) && /Tap the mark to move the table/.test(s.text) && s.best && s.best.best === 'move' && /^Optimised position \+\d/.test(s.tag) && s.roofs.length >= 1 && s.roofs[0].max > 0.97, s);
  await p.locator('#overlay [data-best="move"]').click(); await wait(400); await calm(); await mapped();
  a = await now();
  s = await p.evaluate(() => (document.querySelector('#overlay [data-best]') || { dataset: {} }).dataset.best);
  ok('a tap on the mark puts the table there; the mark then says it stands there', a.dec === 0 && a.units >= a0.units - 10 && s === 'here', [a, s]);
  await T.opt('#btnMap'); await wait(400);
  s = await p.evaluate(() => ({ map: RP.scene.hasSunMap(), legend: document.getElementById('sunLegend').hidden, tag: document.querySelectorAll('#overlay [data-best]').length }));
  ok('tapped again, the map, its key and the mark are gone', !s.map && s.legend && s.tag === 0, s);

  // ---- tables of 4 to 20 panels, and the best positions of two tables on two roofs
  await T.open('demo=1&example=big&tab=solar'); await calm();
  const g0 = await now();
  await gained();
  ok('two tables placed by hand on two roofs: both locked, Layout states the loss', g0.t.every((t) => t.locked === 'pos') && /^Layout Manual · −[\d,]+ units a year\* Optimise$/.test((await now()).note), (await now()).note);
  await p.locator('#tray [data-act="optimise"]').click(); await wait(300); await calm(); await gained();
  a = await now();
  ok('Optimise moves both: no panel shaded on 21 December, more units, the same tables, no lock left', g0.dec === 3 && a.dec === 0 && a.units - g0.units > 200 && a.t.every((t) => t.ok && !t.locked) && a.t.map((t) => t.size).join() === g0.t.map((t) => t.size).join() && a.t.some((t, i) => t.on !== g0.t[i].on), a);
  await T.open('demo=1&example=most&tab=solar'); await calm();
  a = await now();
  const cut = () => p.evaluate(() => [...document.querySelectorAll('#tray .sv-strip b, #tray .sv-strip span, #tray .sv-cell b, #tray .sv-cell i, #tray .sv-row b, #tray .sv-tr b, #tray .sv-tr span, #tray .sv-th span, #tray .sv-kv em, #tray .sv-cap span')].filter((x) => x.offsetParent && x.scrollWidth > x.clientWidth + 1 && getComputedStyle(x).display !== 'inline').map((x) => x.textContent));
  s = await cut();
  const rows3 = await p.evaluate(() => [...document.querySelectorAll('#tray .sv-tr')].map((x) => [...x.children].map((c) => c.textContent.trim()).filter(Boolean).slice(0, 2).join('|')));
  ok('no figure of the Solar tab is cut short, with three long tables: the rows read 20, 16 and 8 panels', !s.length && rows3.join() === 'Table 1|20,Table 2|16,Table 3|8', [s, rows3]);
  ok('25 kW on a big roof: a 20, a 16 and an 8-panel table, none in shade', a.t.map((t) => t.size + ':' + t.count).join() === '2x5+2x5:20,2x4+2x4:16,2x4:8' && a.dec === 0, a.t);
  await p.evaluate(() => RP.solarui.partsList()); await wait(600);
  s = await p.evaluate(() => ({ sum: document.querySelector('.sheet.in [data-sum="plan"]').textContent, spare: (document.querySelector('.sheet.in [data-spare]') || {}).textContent }));
  ok('the parts list counts the shared frame once and says one is left over', /106 steel parts, 700 kg, 28 base plates, 112 anchors, 504 bolts\./.test(s.sum) && /1 frame is left over\.$/.test(s.spare || ''), s);
  await shut();
  await p.evaluate(() => { const g = RP.app.state.res.ours.find((x) => x.size === '2x4'); RP.app.select({ kind: 'table', id: g.id }); }); await wait(600);
  s = await p.evaluate(() => [...document.querySelectorAll('#tray [data-size]')].map((b) => b.dataset.size + (b.classList.contains('on') ? '*' : '')));
  ok('Table size on the card: 4, 6, 8 and 10 panels, and sets joined to 12, 14, 16, 18 and 20', s.join() === '2x2,2x3,2x4*,2x5,2x3+2x3,2x4+2x3,2x4+2x4,2x5+2x4,2x5+2x5', s);
  await T.open('demo=1&tab=solar&sheet=panel'); await calm();
  s = await p.evaluate(() => [...document.querySelectorAll('.sheet.in .lbl')].map((x) => x.textContent));
  ok('Panel: how many panels the tables carry, by the width of the panel', s.includes('2,382 × 1,134 mm · 4, 6, 8, 10 panels a table') && s.includes('2,384 × 1,303 mm · 2, 4, 6, 8 panels a table'), s);
  await shut();

  // ---- the same tables in ZAM
  await T.open('demo=1&example=sixkw&tab=solar'); await calm();
  await p.evaluate(() => { const A = RP.app; const t = A.S.types.find((x) => x.id === 'ask-160-zam'); A.change((pl) => { pl.solar.kit = RP.types.toKit(t); pl.solar.structure.set = Object.keys(pl.solar.kit.sets)[0]; pl.solar.target = { kw: 4 }; delete pl.solar.sets; }, { placeAgain: true }); }); await wait(300); await calm();
  a = await now();
  s = await p.evaluate(() => { RP.app.select({ kind: 'table', id: RP.app.state.res.ours[0].id }); return [...document.querySelectorAll('#tray [data-size]')].length; });
  ok('ZAM: 4 kW on an 8-panel table (2 x 4), and the same nine sizes to choose', a.t.length === 1 && a.t[0].size === '2x4' && a.t[0].count === 7 && a.t[0].ok && s === 9, [a.t, s]);
  await p.locator('#tray [data-size="2x4+2x3"]').click(); await wait(400); await calm();
  a = await now();
  ok('ZAM: a 14-panel table, an 8 and a 6-panel set joined', a.t[0].size.split('+').sort().join() === '2x3,2x4' && a.t[0].ok, a.t);

  // ---- Sizes that fit (was Fit check): with the tables placed, or the empty roof
  await T.open('demo=1&example=tight&tab=solar'); await calm();
  await p.locator('#tray [data-act="fit"]').click(); await wait(900);
  const rows = () => p.evaluate(() => ({ title: document.querySelector('.sheet.in h2').textContent, on: [...document.querySelectorAll('.sheet.in .chip.on')].map((x) => x.textContent), rows: [...document.querySelectorAll('.sheet.in button.kv')].map((x) => x.querySelector('.k').firstChild.textContent + ': ' + x.querySelector('.vv').textContent) }));
  s = await rows();
  ok('Sizes that fit, with the tables placed: a 6-panel table more does not fit', s.title === 'Table sizes that fit' && s.on.some((x) => /^With the tables? placed$/.test(x)) && /^6-panel table: Does not fit/.test(s.rows[1]) && s.rows.length === 9, s);
  await p.locator('.sheet.in [data-roof="empty"]').click(); await wait(900);
  s = await rows();
  ok('on the empty roof: the 4 and the 6-panel tables fit, from 8 panels up the mm that are missing', s.on.includes('Empty roof') && /^4-panel table: Fits · margin/.test(s.rows[0]) && /^6-panel table: Fits · margin/.test(s.rows[1]) && /^8-panel table: Does not fit · civil blocks need 4,890 across, roof has 4,380$/.test(s.rows[2]) && s.rows.length === 9, s);
  await p.locator('.sheet.in button.kv', { hasText: /^4-panel table/ }).click(); await wait(400); await calm();
  a = await now();
  ok('a size selected there takes the place of the tables on the roof; the system size follows', a.t.length === 1 && a.t[0].size === '2x2' && a.t[0].ok && a.t[0].locked === 'pos' && (await p.evaluate(() => RP.app.state.res.count === RP.app.state.res.want)), a.t);

  // ---- Column spacing in App settings, typed on the drawing
  await T.open('demo=1&tab=solar'); await calm();
  await p.evaluate(() => RP.share.settings()); await wait(700);
  await p.locator('.sheet.in .kv, .sheet.in .c', { hasText: 'Column spacing' }).first().click(); await wait(800);
  const sp = () => p.evaluate(() => { const sh = [...document.querySelectorAll('.sheet.in')].pop(); return { title: sh.querySelector('h2').textContent, coats: [...sh.querySelectorAll('[data-coat]')].map((x) => x.textContent), cols: [...sh.querySelectorAll('[data-cols]')].map((x) => x.textContent + (x.classList.contains('on') ? '*' : '')), rows: [...sh.querySelectorAll('[data-f]')].map((x) => x.dataset.f + ' ' + (x.querySelector('.vv') || {}).textContent), edit: [...sh.querySelectorAll('[data-art="columns"] [data-edit]')].map((x) => x.dataset.edit), words: sh.querySelector('[data-art="columns"]').textContent, notes: [...sh.querySelectorAll('[data-note]')].map((x) => x.dataset.note), text: sh.innerText }; });
  s = await sp();
  ok('Column spacing: the HDG and the ZAM type (by their names of 6.18.0), each table size, a drawing with the trade\'s terms', s.title === 'Column spacing' && s.coats.length === 2 && /HDG$/.test(s.coats[0]) && /ZAM$/.test(s.coats[1]) && s.cols.join() === '4-panel,6-panel,8-panel*,10-panel' && /Frame span/.test(s.words) && /Bay spacing/.test(s.words) && /Diagonal/.test(s.words) && /FRONT/.test(s.words) && /REAR/.test(s.words) && !/back to back|front to front|front to back/i.test(s.text), s);
  ok('ASK\'s numbers to begin with: frame span 2,732, bay spacing 2,320, diagonal 3,584', s.rows.includes('A 2,732 mm') && s.rows.includes('J0 2,320 mm') && s.rows.some((x) => /^d0 3,584 mm/.test(x)) && ['fb', 'ff0', 'd0'].every((k) => s.edit.includes(k)), s.rows);
  await p.locator('.sheet.in [data-art="columns"] [data-edit="ff0"]').last().click(); await wait(500);
  ok('a tap on the number in the drawing opens its pad, the drawing small above it', await p.evaluate(() => { const a = document.querySelector('.sheet.in .kp-art'); return !!a && !!a.querySelector('svg') && /^Bay spacing/.test([...document.querySelectorAll('.sheet.in h2')].pop().textContent); }));
  await T.press(['2', '4', '0', '0']); await wait(500);
  s = await sp();
  const both = await p.evaluate(() => RP.app.S.types.slice(0, 2).map((t) => t.sets['2x4'].J.join()));
  ok('2,400 typed: both bays, in hot dip and in ZAM; the diagonal worked out again; what the purlins and the bracing need is said', both.join(' ') === '2400,2400 2400,2400' && s.rows.includes('J0 2,400 mm') && s.rows.some((x) => /^d0 3,636 mm/.test(x)) && s.notes.length > 0, [both, s.rows, s.notes]);
  await p.locator('.sheet.in [data-f="A"]').last().click(); await wait(500);
  await T.press(['2', '7', '0', '0']); await wait(500);
  s = await p.evaluate(() => RP.app.S.types.slice(0, 2).map((t) => t.frame.A));
  ok('the frame span typed in its row: 2,700 in both types', s.join() === '2700,2700', s);
  await p.locator('.sheet.in [data-act="supplier"]').click(); await wait(400);
  await p.locator('.sheet.in button', { hasText: /^Restore defaults$/ }).last().click(); await wait(500);
  s = await p.evaluate(() => RP.app.S.types.slice(0, 2).map((t) => t.frame.A + ' ' + t.sets['2x4'].J.join()));
  ok('back to ASK\'s numbers with one button', s.join(' | ') === '2732 2320,2320 | 2732 2320,2320', s);
  await shut();

  // ---- the units: system size x units a kW a year, then this roof
  await T.open('demo=1&example=house&tab=solar'); await calm();
  await p.locator('#tray [data-gen]').first().click(); await wait(600);
  s = await p.evaluate(() => ({ work: [...document.querySelectorAll('.sheet.in [data-gen="work"] [data-work]')].map((x) => x.dataset.work + ' ' + x.innerText.replace(/\s+/g, ' ')), g: RP.app.state.res.gen, year: document.querySelector('.sheet.in [data-gen="year"]').textContent }));
  ok('Generation shows its calculation: 3.48 kW x 1,310, the tilt and azimuth, the shading loss', /^base 3\.48 kW × 1,310 units .* 4,560$/.test(s.work[0]) && /^dir Tilt and azimuth Tilt 12\.4°, azimuth 180° S/.test(s.work[1]) && /^shade Shading loss/.test(s.work[2]) && Math.abs(s.g.base - 3.48 * 1310) < 0.01 && s.g.units < s.g.dir, s);
  await shut();

  // ---- the Sun tab
  await p.locator('[data-tab="sun"]').click(); await wait(500); await calm();
  s = await p.evaluate(() => ({ facts: [...document.querySelectorAll('#tray [data-fact]')].map((x) => x.dataset.fact + ' ' + x.querySelector('b').textContent), view: [...document.querySelectorAll('#tray [data-view]')].map((x) => x.textContent), rows: [...document.querySelectorAll('#tray [data-day="check"] [data-row]')].map((x) => x.dataset.row), y: [...document.querySelectorAll('#tray [data-y]')].map((x) => x.dataset.y), range: (document.querySelector('#tray [data-range]') || {}).textContent }));
  ok('the Sun tab: the day\'s facts, what to show on the view, this day, the year with its range', s.facts.map((x) => x.replace(/ [^ ]*( [ap]m)?.*$/, '')).length === 4 && /^Sunrise 7:0\d am$/.test(s.facts[0]) && s.view.join() === 'Sun path,Solar access,Irradiance map,Shadow area' && s.rows.join() === 'free,shaded,avg' && s.y.join() === 'access,loss,units,yield' && /^Range: \d+ heights? not measured\./.test(s.range || ''), s);
  await p.locator('#tray [data-view="path"]').click(); await wait(900);
  s = await p.evaluate(() => ({ on: RP.scene.hasSunPath(), tags: [...document.querySelectorAll('#overlay .wl')].map((x) => x.textContent) }));
  ok('Sun path on: the arc over the roof with its hours, the seasons and N, E, W', s.on && ['N', 'E', 'W', '21 Dec', '21 Jun', '12 pm'].every((k) => s.tags.includes(k)), s);
  await p.locator('#tray [data-view="path"]').click(); await wait(500);
  ok('and off again', await p.evaluate(() => !RP.scene.hasSunPath()));
  await p.locator('#tray [data-act="whatif"]').click(); await wait(1200);
  s = await p.evaluate(() => ({ rows: [...document.querySelectorAll('.sheet.in [data-what]')].map((x) => x.innerText.replace(/\s+/g, ' ')), floors: RP.app.state.plan.blocks.filter((b) => b.kind === 'neighbour').map((b) => b.floors).join() }));
  ok('Scenario, a neighbouring building one floor higher: each, then all; nothing in the plan changes', s.rows.length === 3 && /^Neighbour 1 One floor more, 3,200 mm · (\d+ of 6 panels shaded, .+|Shadow-free all year) 3,6\d0 \(1\d% less\)$/.test(s.rows[0]) && /^All of them/.test(s.rows[2]) && s.floors === '2,3', s);
  await shut();
  await p.locator('#tray .chip', { hasText: /^Date$/ }).click(); await wait(500);
  await p.locator('.sheet.in [data-month="2"]').click(); await wait(300); await p.locator('.sheet.in [data-act="date"]').click(); await wait(500); await calm();
  ok('any date of the year: February', await p.evaluate(() => /^0?2-\d+$/.test(RP.app.state.plan.view.day)), await p.evaluate(() => RP.app.state.plan.view.day));

  // ---- the facing of the house from a shadow
  await p.evaluate(() => { window.gotFacing = null; RP.tools.sunFacing({ poly: RP.app.state.res.W.house.poly, faces: null, location: RP.app.S.location, now: Date.UTC(2026, 11, 21, 5, 30), onDone: (v) => { window.gotFacing = v; } }); }); await wait(500);
  const box = await p.evaluate(() => { const r = document.querySelector('.sunface').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r.width]; });
  // the sun stands at 158 degrees: the shadow turned to point 338 from straight up, with wall 1 (south) towards the person
  const rad = (338 * Math.PI) / 180;
  await T.drag(box[0], box[1] - 60, box[0] + Math.sin(rad) * 90, box[1] - Math.cos(rad) * 90, 10);
  s = await p.evaluate(() => document.querySelector('.sunread b').textContent);
  ok('the shadow turned on the drawing reads the facing: about 180 S', /^(17[6-9]|18[0-4])(\.5)?° S$/.test(s), s);
  await p.locator('[data-act="sunuse"]').click(); await wait(400);
  s = await p.evaluate(() => window.gotFacing);
  ok('Use hands it over', s > 175 && s < 185, s);
  await p.evaluate(() => RP.build.direction()); await wait(500);
  ok('House facing offers it', await p.locator('.sheet.in [data-act="sunface"]').count() === 1);
  await shut();

  // ---- the design PDF of a big plan names every civil block; the video has the sun's path, or not
  await T.open('demo=1&example=most'); await calm();
  s = await p.evaluate(async () => {
    const names = RP.doc.pageNames(), got = {};
    await RP.doc.build((q) => { got[q.title] = q.marks.blocks; URL.revokeObjectURL(q.url); });
    const V = RP.video.shots({}), sun = () => (RP.video.shots({}).find((x) => x.name === 'sun') || {});
    const secs = sun().secs; RP.app.S.videoPath = false; const off = RP.scene.hasSunPath(); delete RP.app.S.videoPath; RP.app.S.videoPath = true;
    return { names, got, frames: RP.app.state.res.ours.reduce((n, g) => n + g.legs.length / 2, 0), secs, off, shots: V.map((x) => x.name) };
  });
  ok('14 frames: the civil blocks on a page of their own, every one listed', s.names.includes('Civil block positions') && s.got['Civil block positions'] === 14 && s.frames === 14, s);
  ok('the video plays the day', s.shots.includes('sun') && s.secs === 8 && !s.off, s);   // (6.19.2: 8 s, four bars of the music)

  // ---- the guide of it (6.17.3: Layout and fit, in Training)
  await p.evaluate(() => RP.trainui.guide('layout')); await p.waitForSelector('.sheet.in .gd-chart canvas', { timeout: 60000 }); await wait(300);
  s = await p.evaluate(() => ({ t: document.querySelector('.sheet.in h2').textContent, w: document.querySelector('.sheet.in .gd-chart canvas').width, cap: document.querySelector('.sheet.in .gd-chart .hint').textContent }));
  ok('the guide Layout and fit, its irradiance map calculated by the app', s.t === 'Layout and fit' && s.w === 760 && /^Sample plan Taller neighbour/.test(s.cap), s);
  await shut();
}

/* 6.17.0: the layout without commands and the Solar tab as one screen (the eighth paper, A and B; the ninth paper,
   sections 2 and 3): the result strip, the system size as one control, the Layout cell and its states (Auto, Manual with
   the loss and Optimise, a size that does not fit, a selected option), locked tables through a change of size and the
   one question, the size that follows the tables, Layout options, Size comparison, the Position cell of a table's card,
   the terms of the Sun tab. */
async function build6170(T) {
  const { p, wait } = T;
  const calm = () => p.waitForFunction(() => RP.app.state.res && !RP.app.state.busy && !RP.app.state.shadeDue, null, { timeout: 120000 }).then(() => wait(350));
  // the gain of Optimise is worked out in the background: wait for it
  const gained = () => p.waitForFunction(() => { const st = RP.app.state; return !st.busy && !st.gainBusy && (!st.res.ours.some((g) => g.t.locked || !g.fit.ok) || (st.gain && st.gain.ver === st.plan.updated)); }, null, { timeout: 90000 }).then(() => wait(350));
  const shut = async () => { for (let i = 0; i < 8 && await p.evaluate(() => RP.ui.sheetOpen()); i++) { await p.evaluate(() => RP.ui.back()); await wait(260); } };
  const now = () => p.evaluate(() => {
    const st = RP.app.state, r = st.res, q = (s) => document.querySelector(s), txt = (s) => { const e = q(s); return e ? e.innerText.replace(/\s+/g, ' ').trim() : null; };
    return { units: Math.round(r.units), dec: r.shade ? r.shade.decPanels : null, count: r.count, want: r.want, mode: st.plan.solar.mode, target: st.plan.solar.target === undefined ? 'none' : st.plan.solar.target, sets: st.plan.solar.sets || null,
      t: r.ours.map((g) => ({ id: g.id, size: g.size, count: g.count, cx: Math.round(g.t.cx), cy: Math.round(g.t.cy), locked: g.t.locked || '', ok: g.fit.ok })),
      lay: (q('#tray [data-lay]') || { dataset: {} }).dataset.lay, layText: txt('#tray [data-lay]'), cap: (q('#tray .sv-cap span') || {}).textContent,
      seg: [...document.querySelectorAll('#tray .sv-seg button')].map((b) => b.textContent + (b.className ? ':' + b.className : '')).join(' '),
      rows: [...document.querySelectorAll('#tray .sv-tr')].map((x) => [...x.children].map((c) => c.textContent.trim()).filter(Boolean).join('|') + (x.dataset.locked ? '|' + x.dataset.locked : '')) };
  });

  // ---- the Solar tab, 6 kW on the standard house
  await T.open('demo=1&example=house&tab=solar&kw=6'); await calm();
  let s = await p.evaluate(() => {
    const t = document.getElementById('tray'), all = t.innerText;
    return { h: t.scrollHeight, strip: [...t.querySelectorAll('.sv-strip > *')].map((x) => x.innerText.replace(/\s+/g, ' ').trim()), seg: t.querySelectorAll('.sv-seg button').length, th: [...t.querySelectorAll('.sv-th span')].map((x) => x.textContent).filter(Boolean),
      cells: [...t.querySelectorAll('.sv-cell')].map((x) => x.querySelector('small').textContent + ': ' + x.querySelector('b').textContent + ' / ' + x.querySelector('i').textContent), la: (t.querySelector('.sv-kv') || {}).innerText, est: (() => { const n = document.getElementById('trayNote'); return n && !n.hidden ? n.textContent : ''; })(),
      old: /Auto layout|Best position|Fit check|manual layout|This system|Wall gap|Facing/.test(all), para: t.querySelectorAll('p.hint').length, btns: t.querySelectorAll('.btns .bt').length };
  });
  ok('the result first: panels, kWp, units a year*, solar access', s.strip.length === 4 && s.strip[0] === '11 panels' && s.strip[1] === '6.38 kWp' && /^8,0\d0 units a year\*$/.test(s.strip[2]) && /^9\d% solar access$/.test(s.strip[3]) && s.est === '*Estimate', s);
  ok('the system size is one control of eight; the tables are a table', s.seg === 8 && s.th.join('|') === 'Table|Panels|Shaded|Generation*', s);
  ok('four design parameters, in the terms of the trade', s.cells.length === 4 && /^Panel: .+ 580 W \/ 2,278 × 1,134 mm$/.test(s.cells[0]) && /^Structure: .+ \/ Prefabricated kit$/.test(s.cells[1]) && s.cells[2] === 'Orientation: Parallel to walls / Azimuth 180°' && s.cells[3] === 'Parapet clearance: 300 mm / Default', s.cells);
  ok('the lightning arrester is one row', /^Lightning arrester\s+1 m · Table 1, /.test(s.la || ''), s.la);
  ok('no command for the app\'s own work, no paragraph, and it is shorter than before (707 px)', !s.old && s.para === 0 && s.btns === 0 && s.h < 660, s);
  let a = await now();
  ok('6 kW: an 8 and a 4-panel table, shadow-free; Layout reads Auto · optimised', a.t.map((x) => x.size).join() === '2x4,2x2' && a.dec === 0 && a.lay === 'auto' && a.layText === 'Layout Auto · optimised Options' && a.mode === 'auto', a);
  // (7.0.0: the panels shaded on the day with the most, as the main line; it was 21 December)
  ok('each table with its panels, its panels in shade on the day with the most and its generation', a.rows.length === 2 && /^Table 1\|8\|[0-8]\|5,\d{3}$/.test(a.rows[0]) && /^Table 2\|3 of 4\|[0-3]\|2,\d{3}$/.test(a.rows[1]) && a.rows.reduce((n, r) => n + Number(r.split('|')[2]), 0) === await p.evaluate(() => { RP.app.mainLine(true); return RP.app.mainLine().n; }), a.rows);
  const a0 = a;
  // a size: one tap, no question
  await p.locator('#tray .sv-seg [data-kw="8"]').click(); await calm();
  a = await now();
  ok('8 kW with one tap: 14 panels on a 10 and a 4-panel table', a.count === 14 && a.t.map((x) => x.size).join() === '2x5,2x2' && a.lay === 'auto' && /8:on/.test(a.seg), a);
  await p.locator('#tray .sv-seg [data-kw="6"]').click(); await calm();

  // ---- a table moved by hand is locked; Layout states the loss; Optimise restores it
  const g1 = (await now()).t[0], tb1 = (await T.tables()).find((t) => t.id === g1.id), zt = tb1.base + tb1.back;
  const from = await T.scr(g1.cx, g1.cy, zt), to = await T.scr(g1.cx, g1.cy + 1600, zt);
  await T.tap(...from);
  await T.drag(from[0], from[1], to[0], to[1], 14); await calm(); await gained();
  await p.evaluate(() => RP.app.select(null)); await wait(300);
  let b = await now();
  const moved = b.t.find((x) => x.id === g1.id);
  ok('held and moved by a finger, that table is locked; the other stays automatic', moved && moved.locked === 'pos' && Math.hypot(moved.cx - g1.cx, moved.cy - g1.cy) > 400 && b.t.filter((x) => x.locked).length === 1 && b.mode === 'hand', b.t);
  ok('Layout reads Manual with the units a year* it costs, and offers Optimise', b.lay === 'manual' && /^Layout Manual · −[\d,]+ units a year\* Optimise$/.test(b.layText) && b.units < a0.units - 9, [b.layText, b.units, a0.units]);
  ok('its row in the table carries the lock', b.rows.some((r) => /^Table 1\|.*\|pos$/.test(r)) && !/pos$/.test(b.rows[1]), b.rows);
  // its card opens with the same statement
  await p.locator('#tray .sv-tr[data-table="' + g1.id + '"]').click(); await wait(500);
  s = await p.evaluate(() => { const e = document.querySelector('#tray [data-lay]'); return { key: e.dataset.lay, text: e.innerText.replace(/\s+/g, ' ').trim(), best: !!document.querySelector('#tray [data-act="best"]'), hint: (document.querySelector('#tray p.hint') || {}).textContent }; });
  ok('the card of the table opens with Position: Manual, the loss, Optimise', s.key === 'manual' && /^Position Manual · −[\d,]+ units a year\* Optimise$/.test(s.text) && !s.best && s.hint === 'Press and hold to move. Drag the handle to rotate.', s);
  await p.evaluate(() => RP.app.select(null)); await wait(300);
  await p.locator('#tray [data-act="optimise"]').click(); await wait(300); await calm(); await gained();
  let c = await now();
  ok('Optimise: the table moved back, the lock released, Layout reads Auto again', c.t.every((x) => !x.locked) && c.mode === 'auto' && c.lay === 'auto' && c.layText === 'Layout Auto · optimised Options' && c.units >= a0.units - 10 && c.dec === 0, c);
  await p.evaluate(() => RP.app.undo()); await calm(); await gained();
  c = await now();
  ok('Undo restores the manual position with its lock', c.t.find((x) => x.id === g1.id).locked === 'pos' && c.lay === 'manual' && c.units === b.units, c);

  // ---- a locked table stays through a change of size; the one question when it cannot
  const lockedAt = c.t.find((x) => x.id === g1.id);
  await p.locator('#tray .sv-seg [data-kw="8"]').click(); await calm(); await gained();
  c = await now();
  const kept = c.t.find((x) => x.id === g1.id);
  ok('8 kW with Table 1 locked: it stays where it was put, the other 6 panels are laid out round it, without a question', kept && kept.locked === 'pos' && kept.cx === lockedAt.cx && kept.cy === lockedAt.cy && c.count === 14 && c.t.filter((x) => !x.locked).reduce((n, x) => n + x.count, 0) === 6 && c.t.every((x) => x.ok), c);
  await p.locator('#tray .sv-seg [data-kw="2"]').click(); await wait(600);
  s = await p.evaluate(() => { const e = document.querySelector('.sheet.in'); return e ? { title: e.querySelector('h2').textContent, sub: (e.querySelector('.small') || {}).textContent, btns: [...e.querySelectorAll('.bt')].map((x) => x.textContent) } : null; });
  ok('2 kW takes 4 panels and Table 1 is locked with 8: one question names it', s && s.title === 'Release Table 1?' && s.sub === 'Table 1 is locked with 8 panels. This size takes 4 panels.' && s.btns.join() === 'Release and lay out,Cancel', s);
  await p.locator('.sheet.in .bt', { hasText: 'Cancel' }).click(); await wait(500);
  c = await now();
  ok('Cancel changes nothing', c.count === 14 && c.t.find((x) => x.id === g1.id).locked === 'pos' && /8:on/.test(c.seg), c);
  await p.locator('#tray .sv-seg [data-kw="2"]').click(); await wait(600);
  await p.locator('.sheet.in .bt', { hasText: 'Release and lay out' }).click(); await calm();
  c = await now();
  ok('released: 4 panels on one table, no lock, Layout reads Auto', c.count === 4 && c.t.length === 1 && !c.t[0].locked && c.lay === 'auto' && /2:on/.test(c.seg), c);
  await p.locator('#tray .sv-seg [data-kw="6"]').click(); await calm();

  // ---- Layout options: each option with its plan, its shade on 21 December and its generation
  await p.locator('#tray [data-act="options"]').click(); await wait(500);
  await p.waitForFunction(() => !document.querySelector('.sheet.in .sv-wait') && !RP.app.state.busy, null, { timeout: 120000 }); await wait(600);
  s = await p.evaluate(() => { const e = document.querySelector('.sheet.in'); return { title: e.querySelector('h2').textContent, sub: e.querySelector('.small').textContent, lbl: [...e.querySelectorAll('.lbl')].map((x) => x.textContent), fit: !!e.querySelector('[data-act="fit"]'),
    opts: [...e.querySelectorAll('.sv-opt')].map((x) => ({ key: x.dataset.opt, name: x.querySelector('.m b').textContent, shade: x.querySelector('.m span').textContent, sub: x.querySelector('.m small').textContent.replace(/\u00a0/g, ' '), units: x.querySelector('.val b').textContent, diff: x.querySelector('.val i').textContent, panels: x.querySelectorAll('svg polygon[fill="#1F3F78"], svg polygon[fill="#E8A21C"]').length, amber: x.querySelectorAll('svg polygon[fill="#E8A21C"]').length })) }; });
  ok('Layout options: the size and the panel, the current layout first', s.title === 'Layout options' && /^11 panels · 6\.38 kW · .+ 580 W$/.test(s.sub) && s.lbl.join() === 'Current,Alternatives' && s.fit, s);
  const cur = s.opts[0], alts = s.opts.slice(1);
  ok('Current: 2 tables · 8 + 4 panels, shadow-free, its columns and steel, drawn with its 11 panels', cur.key === 'current' && cur.name === '2 tables · 8 + 4 panels' && cur.shade === 'Shadow-free, 21 Dec' && /^Auto · 1 empty slot · 10 columns · \d+ kg steel$/.test(cur.sub) && cur.diff === 'Current' && cur.panels === 11 && cur.amber === 0, cur);
  ok('the alternatives, each with its difference to the current one; one table of 12 has panels shaded, drawn in amber', alts.length >= 3 && alts.length <= 5 && alts.every((o) => o.panels === 11 && /^(−|\+)?[\d,]+$/.test(o.diff)) && alts.some((o) => /^1 table · 12 panels \(\d \+ \d\)$/.test(o.name) && /^\d panels? shaded, 21 Dec$/.test(o.shade) && o.amber > 0), alts);
  ok('no alternative generates more than what Auto took', alts.every((o) => !/^\+[1-9]/.test(o.diff) || Number(o.diff.replace(/[+,]/g, '')) < 45), alts.map((o) => o.diff));
  const one12 = alts.find((o) => /^1 table · 12 panels/.test(o.name));
  await p.locator('.sheet.in .sv-opt[data-opt="' + one12.key + '"]').click(); await wait(400); await calm();
  c = await now();
  ok('an alternative selected: laid out as it, Layout reads Selected with its tables', c.t.length === 1 && c.count === 11 && c.sets && c.sets.length === 1 && c.lay === 'selected' && /^Layout Selected · 12 panels \(\d \+ \d\) Options$/.test(c.layText) && c.mode === 'auto', c);
  await p.locator('#tray [data-act="options"]').click(); await wait(500);
  await p.waitForFunction(() => !document.querySelector('.sheet.in .sv-wait') && !RP.app.state.busy, null, { timeout: 120000 }); await wait(500);
  s = await p.evaluate(() => { const e = document.querySelector('.sheet.in'); return { auto: (e.querySelector('[data-opt="auto"]') || {}).innerText, cur: e.querySelector('.sv-opt[data-opt="current"] .m small').textContent.replace(/\u00a0/g, ' ') }; });
  ok('opened again at once: the selected option is Current, and Auto is offered', /^Selected option · /.test(s.cur) && /^Auto\s+The option with the most units a year\*\.$/.test(s.auto || ''), s);
  await p.locator('.sheet.in [data-opt="auto"]').click(); await wait(400); await calm();
  c = await now();
  ok('Auto: the app\'s own choice again', c.t.map((x) => x.size).join() === '2x4,2x2' && c.sets === null && c.lay === 'auto' && c.units >= a0.units - 10, c);

  // ---- the size follows the tables: Add table, a panel removed, Delete
  await p.locator('#tray [data-add="table"]').click(); await wait(400); await calm();
  c = await now();
  ok('Add table: one more at its optimised position, not locked; the system size is the panels on the roof', c.t.length === 3 && c.t.every((x) => !x.locked && x.ok) && c.count === c.want && c.count > 11 && c.target.panels === c.count && c.sets.length === 3, c);
  s = await p.evaluate(() => ({ pos: !!document.querySelector('#tray [data-lay]'), head: document.querySelector('#tray .selhead .m span').textContent, sel: RP.app.state.sel, seen: (() => { const c = document.querySelector('#tray [data-panels]'), t = document.getElementById('tray').getBoundingClientRect(); if (!c) return false; const r = c.getBoundingClientRect(); return r.top >= t.top && r.bottom <= t.bottom + 1; })() }));
  ok('its card is open; placed by the app it says Fits, and Add or remove panels is in sight', s.sel && s.sel.kind === 'table' && !s.pos && / · Fits/.test(s.head) && s.seen, s);
  const added = s.sel.id;
  // its own column height: kept as built, with the reason, and Unlock
  await p.evaluate((id) => RP.solarui.setTable(id, (x) => { x.extra = 300; }), added); await calm(); await gained();
  const pos = () => p.evaluate(() => { const e = document.querySelector('#tray [data-lay]'); return { key: e.dataset.lay, text: e.innerText.replace(/\s+/g, ' ').trim() }; });
  s = await pos();
  // taller columns may have a better position: then Optimise is offered first; it moves the table and keeps the lock
  if (/Optimise$/.test(s.text)) { await p.locator('#tray [data-act="optimise"]').click(); await wait(300); await calm(); await gained(); await p.evaluate((id) => RP.app.select({ kind: 'table', id }), added); await wait(400); s = await pos(); }
  ok('a table with its own column height is locked as built: Position Locked · own settings, Unlock', s.key === 'set' && s.text === 'Position Locked · own settings Unlock', s);
  await p.locator('#tray [data-act="unlock"]').click(); await calm();
  c = await now();
  ok('Unlock releases it', c.t.every((x) => !x.locked) && c.mode === 'auto', c.t);
  const before = c.count;
  await T.act('delete'); await wait(400); await calm();
  c = await now();
  ok('Delete: the system size follows', c.t.length === 2 && c.count === 11 && c.count === c.want && c.count < before && c.lay === 'selected', c);

  // ---- the sizes that fit, from the tables
  await p.locator('#tray [data-act="fit"]').click(); await wait(700);
  s = await p.evaluate(() => { const e = document.querySelector('.sheet.in'); return { title: e.querySelector('h2').textContent, chips: [...e.querySelectorAll('.chip')].map((x) => x.textContent + (x.classList.contains('on') ? ':on' : '')), rows: e.querySelectorAll('.kv').length, cap: e.querySelector('p.cap').textContent }; });
  ok('Sizes that fit: every table size beside the tables placed, by azimuth', s.title === 'Table sizes that fit' && s.chips.some((x) => /^Azimuth 180° S:on$/.test(x)) && s.chips.includes('With the tables placed:on') && s.chips.includes('Empty roof') && s.rows >= 9 && s.cap === 'A selected size is added at its optimised position.', s);
  await shut();

  // ---- a size that does not fit whole: laid out as Maximum, said in the Layout cell, one tap sets the size that fits
  await T.open('demo=1&example=tight&tab=solar&kw=6'); await calm();
  c = await now();
  s = await p.evaluate(() => ({ strip: document.querySelector('#tray .sv-strip > *').innerText.replace(/\s+/g, ' ').trim(), toast: (document.querySelector('.toast.in') || {}).textContent || '' }));
  ok('6 kW on the narrow roof: 10 of 11 panels placed, in the Layout cell and in the result, with Set 5.8 kW', c.lay === 'short' && c.layText === 'Layout 10 of 11 panels placed Set 5.8 kW' && s.strip === '10 of 11 panels' && c.count === 10, [c.layText, s]);
  s = await p.evaluate(() => { const st = document.querySelector('#tray .sv-strip'), R = st.getBoundingClientRect(); return [...st.children].map((x) => { const r = x.getBoundingClientRect(), at = [...x.querySelectorAll('b, span')].map((y) => { const g = document.createRange(); g.selectNodeContents(y); return g.getBoundingClientRect().right; }); return [x.innerText.replace(/\s+/g, ' ').trim(), Math.round(Math.min(r.right, R.right) - Math.max(...at))]; }); });
  ok('each figure of the results ends inside its own cell, also "10 of 11" (6.19.2)', s.length === 4 && s.every((x) => x[1] >= 2), s);
  ok('the sizes this roof does not take are struck out', /8:no/.test(c.seg) && /10:no/.test(c.seg) && /6:on/.test(c.seg) && !/5:no/.test(c.seg), c.seg);
  await p.locator('#tray [data-act="setsize"]').click(); await calm();
  c = await now();
  ok('Set 5.8 kW: the system size is 10 panels, Layout reads Auto', c.target.panels === 10 && c.count === 10 && c.lay === 'auto' && c.cap === 'System size · 5.8 kW · 10 panels', c);

  // ---- Size comparison: every size as Auto lays it out on this roof
  await p.locator('#tray [data-act="compare"]').click(); await wait(500);
  await p.waitForFunction(() => !document.querySelector('.sheet.in .sv-sz.wait') && !RP.app.state.busy, null, { timeout: 240000 }); await wait(500);
  s = await p.evaluate(() => { const e = document.querySelector('.sheet.in'); return { title: e.querySelector('h2').textContent, head: [...e.querySelectorAll('.sv-sz.head span')].map((x) => x.textContent.replace(/\u00a0/g, ' ')), rows: [...e.querySelectorAll('.sv-sz:not(.head)')].map((x) => [...x.children].map((y) => y.textContent).join('|') + (x.classList.contains('no') ? '|no' : '')), custom: [...e.querySelectorAll('[data-custom]')].map((x) => x.textContent), lbl: [...e.querySelectorAll('.lbl')].map((x) => x.textContent) }; });
  ok('Size comparison: panels, panels shaded on 21 December, solar access and generation of each size', s.title === 'Size comparison' && s.head.join('|') === 'Size|Panels|Shaded, 21 Dec|Solar access|Generation*' && s.rows.length === 8 && /^2 kW\|4\|\d\|\d+%\|[\d,]+$/.test(s.rows[0]) && /^Maximum\|10\|\d\|\d+%\|[\d,]+$/.test(s.rows[7]), s);
  ok('a size that does not fit says the space there is', s.rows[4] === '6 kW|Does not fit · space for 10 of 11 panels|no' && s.rows[5] === '8 kW|Does not fit · space for 10 of 14 panels|no' && s.rows[6] === '10 kW|Does not fit · space for 10 of 18 panels|no', s.rows);
  ok('Custom size, in kW or as a number of panels; the size now is a custom one', s.custom.join() === 'kW,Number of panels' && s.lbl.join() === 'Custom size · 10 panels', s);
  await p.locator('.sheet.in .sv-sz[data-size="3"]').click(); await wait(400); await calm();
  c = await now();
  ok('a row selected: 3 kW laid out', c.target.kw === 3 && c.count === 6 && /3:on/.test(c.seg) && c.cap === 'System size, kW', c);
  const t0 = Date.now();
  await p.locator('#tray [data-act="compare"]').click(); await wait(700);
  s = await p.evaluate(() => ({ wait: document.querySelectorAll('.sheet.in .sv-sz.wait').length, cur: (document.querySelector('.sheet.in .sv-sz.cur b') || {}).textContent }));
  ok('opened again: the rows are kept, the current size marked', s.wait === 0 && s.cur === '3 kW' && Date.now() - t0 < 5000, s);
  await shut();

  // ---- a panel removed: the table kept as built, the size follows
  await p.evaluate(() => { const g = RP.app.state.res.ours[0]; RP.app.select({ kind: 'table', id: g.id }); RP.app.setMode('panels'); }); await wait(500);
  const pt = await p.evaluate(() => { const g = RP.app.state.res.ours[0], q = g.panels.find((x) => !x.skip); return [q.mid[0], q.mid[1], q.mid[2]]; });
  await T.tap(...(await T.scr(pt[0], pt[1], pt[2]))); await calm();
  c = await now();
  ok('a panel removed by a tap: one panel fewer, the system size follows, that table is kept as built', c.count === c.want && c.target.panels === c.count && c.t.some((x) => x.locked === 'set'), c);
  await p.evaluate(() => RP.app.setMode(null)); await wait(300);

  // ---- the terms of the Sun tab
  await T.open('demo=1&example=house&tab=sun&kw=6'); await calm();
  await p.waitForFunction(() => !document.querySelector('#tray [data-objects="wait"]'), null, { timeout: 120000 }); await wait(400);
  s = await p.evaluate(() => { const t = document.getElementById('tray').innerText; return { has: ['View layers', 'Irradiance map', 'Shadow area', 'Shadow-free period', 'Panels shaded', 'ANNUAL', 'SHADING BY OBSTRUCTION', 'MONTHLY GENERATION*', 'Scenario: neighbouring building one floor higher'].filter((k) => !t.toUpperCase().includes(k.toUpperCase())), old: ['On the view', 'Sun map', 'Shade zone', 'Shade free', 'Panels that get shade', 'This day', 'Shade by object', 'Month by month', 'What if a neighbour'].filter((k) => t.toUpperCase().includes(k.toUpperCase())), sub: (document.querySelector('#tray .sunline, #tray .when, #tray [data-sun]') || {}).textContent }; });
  ok('the Sun tab in the terms of the trade', s.has.length === 0 && s.old.length === 0, s);
}

/* 6.17.1: the words and the icons (the eighth paper, sections 2 and 6; the ninth, 4). The view's tools as one bar with
   names, the selected tab filled, every icon from the family or drawn on its grid, each kind of object by a picture of
   its own model (the Add sheet, the tiles of Build, a card's head), the names of the redesign on the screens, the
   list of licences, and no label cut on a phone of 360 px. */
async function build6171(T) {
  const { p, wait } = T;
  const calm = () => p.waitForFunction(() => RP.app.state.res && !RP.app.state.busy && !RP.app.state.shadeDue, null, { timeout: 60000 }).then(() => wait(300));
  const shut = async () => { for (let i = 0; i < 8 && await p.evaluate(() => RP.ui.sheetOpen()); i++) { await p.evaluate(() => RP.ui.back()); await wait(260); } };
  await p.setViewportSize({ width: 360, height: 740 });
  await T.open('demo=1'); await calm();

  // ---- the view's tools: one bar, each with its name; 3D and Plan are the two views (7.0.0: opened from its tab)
  await p.locator('#barTab').click(); await wait(400);
  let s = await p.evaluate(() => { const b = document.getElementById('viewBar'); return { names: [...b.querySelectorAll('button')].filter((x) => !x.hidden).map((x) => x.textContent.trim()), on: [...b.querySelectorAll('button.on')].map((x) => x.id), w: Math.round(b.getBoundingClientRect().width), svg: b.querySelectorAll('button svg.ic').length, round: document.querySelectorAll('.view-tr .cb').length }; });
  ok('the view\'s tools are one bar with names: 3D, Plan, Structure, Irradiance; 3D is the view shown', s.names.join() === '3D,Plan,Structure,Irradiance' && s.on.join() === 'btnFit' && s.w === 58 && s.svg === 4 && s.round === 0, s);
  await T.opt('#btnTop'); await wait(1200);
  s = await p.evaluate(() => ({ on: [...document.querySelectorAll('#viewBar button.on')].map((x) => x.id), flat: RP.scene.isFlat() }));
  ok('Plan: the camera looks straight down and the bar shows Plan', s.flat && s.on.join() === 'btnTop', s);
  await T.opt('#btnFit'); await wait(1400);
  s = await p.evaluate(() => ({ on: [...document.querySelectorAll('#viewBar button.on')].map((x) => x.id), flat: RP.scene.isFlat() }));
  ok('3D: back to the view from the side, and the bar shows 3D', !s.flat && s.on.join() === 'btnFit', s);
  await T.opt('#btnSteel'); await wait(500);
  s = await p.evaluate(() => ({ on: [...document.querySelectorAll('#viewBar button.on')].map((x) => x.id).sort(), steel: RP.app.state.steel }));
  ok('Structure is a layer of the view: on with 3D', s.steel === true && s.on.join() === 'btnFit,btnSteel', s);
  await T.opt('#btnSteel'); await wait(400);

  // ---- the tabs: the selected one filled
  // 6.18.0: the icons of the tabs two-tone, one drawing each: green on the selected tab, grey on the others
  const tabLook = () => p.evaluate(() => [...document.querySelectorAll('#tabs button')].filter((b) => !b.hidden).map((b) => { const sv = b.querySelectorAll('svg'), c = getComputedStyle(b).color; return b.dataset.tab + ':' + (sv.length === 1 && sv[0].classList.contains('tt') && sv[0].querySelector('[fill-opacity]') ? (c === 'rgb(46, 125, 50)' ? 'on' : 'off') : 'bad'); }));
  s = await tabLook();
  ok('the icons of the tabs are two-tone: the selected tab green, the others grey', s.join() === 'build:on,solar:off,sun:off,share:off', s);
  await p.locator('#tabs [data-tab="solar"]').click(); await wait(500);
  s = await tabLook();
  ok('and it follows the tab', s.join() === 'build:off,solar:on,sun:off,share:off', s);
  await p.locator('#tabs [data-tab="build"]').click(); await wait(400);

  // ---- the pictures of the kinds: made by the app from its own models, in the background
  await p.waitForFunction(() => RP.thumbs.pending() === 0 && RP.thumbs.has('hoarding') && RP.thumbs.has('house'), null, { timeout: 180000 }); await wait(500);
  const inked = () => p.evaluate(async () => { const out = {}; for (const im of document.querySelectorAll('.th.pic img')) { await im.decode().catch(() => {}); const c = document.createElement('canvas'); c.width = c.height = 42; const x = c.getContext('2d'); x.drawImage(im, 0, 0, 42, 42); const d = x.getImageData(0, 0, 42, 42).data; let n = 0, col = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 40) { n++; if (Math.max(d[i], d[i + 1], d[i + 2]) > 30 || d[i + 3] > 200) col++; } out[im.parentElement.dataset.kind] = [im.naturalWidth, Math.round((n / (42 * 42)) * 100), col > 0]; } return out; });
  s = await p.evaluate(() => ({ tiles: [...document.querySelectorAll('#tray .tile')].map((t) => [(t.querySelector('.th') || { dataset: {} }).dataset.kind, !!t.querySelector('.th.pic img')]), old: document.querySelectorAll('#tray .tile > .i').length }));
  // (7.0.0: the seven most used, then All objects by its sign)
  ok('Build: each object on its tile by the picture of its kind', s.tiles.length === 8 && s.tiles.slice(0, 7).every((t) => t[0] && t[1]) && s.tiles[7][0] === undefined, s);
  const frames0 = await p.evaluate(() => RP.scene.frames());
  await p.locator('#tray .tile[data-kind="all"]').click(); await wait(700);
  s = await p.evaluate(() => { const sh = document.querySelector('.sheet.in'); return { groups: [...sh.querySelectorAll('.lbl')].map((x) => x.textContent), n: sh.querySelectorAll('.adt').length, pics: sh.querySelectorAll('.adt .th.pic img').length, icons: [...sh.querySelectorAll('.adt .th:not(.pic)')].map((x) => x.dataset.kind), chips: sh.querySelectorAll('.chip').length, cols: getComputedStyle(sh.querySelector('.adds')).gridTemplateColumns.split(' ').length }; });
  // (7.0.0: every kind once, in groups; the counts from the list itself, js/adding.js)
  const want = await p.evaluate(() => { const g = RP.adding.GROUPS.slice(0, -1); return { groups: g.map((x) => x[0]).join(), n: g.reduce((a, x) => a + x[1].length, 0), all: new Set([].concat(...g.map((x) => x[1].map((y) => y[0])))).size }; });
  ok('All objects: every kind once, as tiles four in a row, each by its picture; proposed and existing panels by an icon', s.groups.join() === want.groups && s.n === want.n && want.all === want.n && s.n >= 38 && s.pics === s.n - 2 && s.icons.slice().sort().join() === 'table,theirs' && s.chips === 0 && s.cols === 4, [s, want]);
  const ink = await inked();
  const thin = Object.keys(ink).filter((k) => ink[k][0] !== 168 || ink[k][1] < 2 || !ink[k][2]);
  ok('every picture is drawn: 168 px, the object in it', Object.keys(ink).length >= 36 && thin.length === 0, [thin, ink]);
  await shut(); await T.add('heater'); await shut(); await calm();
  s = await p.evaluate(() => { const st = RP.app.state, w = st.sel && RP.app.block(st.sel.id); const h = document.querySelector('#tray .selhead'); return { kind: w && w.kind, pic: !!h.querySelector('.th.pic img'), k: (h.querySelector('.th') || { dataset: {} }).dataset.kind, it: h.querySelectorAll('.it').length }; });
  ok('the head of a card shows the picture of its kind', s.kind === 'heater' && s.pic && s.k === 'heater' && s.it === 0, s);
  s = await p.evaluate((f0) => ({ frames: RP.scene.frames() - f0, ok: RP.scene.ok && !RP.scene.lost, size: RP.scene.size().map(Math.round), view: [document.getElementById('view').clientWidth, document.getElementById('view').clientHeight] }), frames0);
  ok('the 3D view goes on as it was: drawn again, at the size of the screen', s.ok && s.frames > 0 && s.size.join() === s.view.join(), s);
  await p.evaluate(() => RP.app.undo()); await calm();
  s = await p.evaluate(() => { const k = localStorage.getItem('suryax.thumbs'); let q = null; try { q = JSON.parse(k); } catch (e) { /* none */ } return { kept: q ? Object.keys(q.pics).length : 0, kb: k ? Math.round(k.length / 1024) : 0 }; });
  // (6.18.2: ten more kinds; 39 pictures are about 640 KB. 7.0.0: 44 pictures, 811 KB; the store of a page takes 5,000)
  ok('the pictures are kept on the phone for the next start (under 900 KB)', s.kept >= 36 && s.kb > 20 && s.kb < 900, s);
  // 6.18.2 (build 154): a picture is not begun while a finger is on the screen, nor within 1.2 s of a touch: drawing one
  // holds the app, and begun between a finger's touch and its lift it turned a tap into a hold
  s = await p.evaluate(async () => {
    const tc = () => new Touch({ identifier: 7, target: document.body, clientX: 4, clientY: 4 });
    const send = (type, down) => window.dispatchEvent(new TouchEvent(type, { touches: down ? [tc()] : [], changedTouches: [tc()], bubbles: true }));
    const out = { before: RP.thumbs.quiet() };
    send('touchstart', true); out.down = RP.thumbs.quiet();
    await new Promise((r) => setTimeout(r, 1500)); out.held = RP.thumbs.quiet();
    send('touchend', false); out.lifted = RP.thumbs.quiet();
    await new Promise((r) => setTimeout(r, 1400)); out.after = RP.thumbs.quiet();
    return out;
  });
  ok('the pictures wait while a finger is on the screen and for 1.2 s after a touch', s.down && s.held && s.lifted && !s.after, s);

  // ---- every icon is of the family or a trade icon: no name is asked for that is not in the set
  for (const tab of ['solar', 'sun', 'share', 'build']) { await p.locator('#tabs [data-tab="' + tab + '"]').click(); await wait(600); }
  await p.evaluate(() => RP.app.select({ kind: 'table', id: RP.app.state.res.ours[0].id })); await wait(500);
  await p.evaluate(() => RP.app.select(null)); await wait(200);
  for (const open of ['RP.share.planMenu()', 'RP.share.settings()', 'RP.share.settings("defaults")', 'RP.structui.list()', 'RP.solarui.layoutOptions()', 'RP.share.checks()', 'RP.share.toMeasure()', 'RP.trainui.open("plans")', 'RP.trainui.open("guides")']) { await p.evaluate(open); await wait(700); await shut(); }
  s = await p.evaluate(() => ({ miss: [...RP.ui.iconMiss], ms: document.querySelectorAll('svg.ic.ms').length, tr: document.querySelectorAll('svg.ic.tr').length, tt: document.querySelectorAll('#tabs svg.ic.tt').length, old: [...document.querySelectorAll('svg.ic')].filter((x) => !x.classList.contains('ms') && !x.classList.contains('tr') && !x.classList.contains('tt')).length, empty: [...document.querySelectorAll('svg.ic')].filter((x) => !x.querySelector('path, circle')).length }));
  ok('every icon on these screens is a symbol of the family, a trade icon or (6.18.0) a two-tone icon of a tab; no name without an icon', s.miss.length === 0 && s.ms > 8 && s.tr >= 3 && s.tt === 5 && s.old === 0 && s.empty === 0, s);
  s = await p.evaluate(() => { const I = RP.icons; return { ms: Object.keys(I.ms).length, fill: Object.keys(I.ms).filter((k) => I.ms[k].length === 2).length, tr: Object.keys(I.tr).sort().join(), as: Object.keys(I.as).every((k) => I.ms[I.as[k]] || I.tr[I.as[k]]), wand: I.as.wand, paths: Object.values(I.ms).every((v) => v.every((d) => /^[Mm][\d.-]/.test(d) && !/[^\d\sMmLlHhVvCcSsQqTtAaZz.,-]/.test(d))) }; });
  ok('the set: the family\'s symbols, eight trade icons, no wand', s.ms >= 60 && s.fill >= 8 && s.tr === 'arrester,irradiance,keepout,plan,structure,sunpath,table,wall' && s.as && s.wand === 'route' && s.paths, s);

  // ---- the names of the redesign on the screens
  await p.evaluate(() => { const w = RP.app.state.res.W.house; RP.app.state.tab = 'build'; RP.app.select({ kind: 'block', id: w.id }); }); await wait(500);
  s = await p.evaluate(() => ({ chips: [...document.querySelectorAll('#tray .row.acts2 .chip')].map((x) => x.textContent.trim()), h: [...document.querySelectorAll('#tray .cd > small')].map((x) => x.textContent).find((x) => /^Height/.test(x)) }));
  ok('the house\'s card: Duplicate and Delete; its floors beside the Height label', s.chips.slice(-2).join() === 'Duplicate,Delete' && /^Height · G\+\d$/.test(s.h || ''), s);
  await p.evaluate(() => { const w = RP.app.state.res.W.list.find((x) => x.kind === 'ac' && x.own); RP.app.select({ kind: 'block', id: w.id }); }); await wait(500);
  s = await p.evaluate(() => [...document.querySelectorAll('#view .ad-q [data-act]')].map((x) => x.dataset.act));   // (7.0.0: beside it on the model)
  ok('an object\'s actions: Rotate, Move, Duplicate, Delete', s.join() === 'turn90,move,copy,delete', s);
  await p.evaluate(() => RP.app.select(null)); await wait(200);
  await p.locator('#tabs [data-tab="share"]').click(); await wait(600);
  s = await p.evaluate(() => { const t = document.getElementById('tray').innerText; return { pre: /PRE-SHARE CHECK/i.test(t), head: document.querySelector('#tray .bshare b').textContent, old: /Before you share|numbers not measured|what the app did/i.test(t), log: /Sends the plan and the activity log to the office/.test(t) }; });
  ok('Share: how many measurements are required (7.0.0); Report a problem sends the activity log', !s.pre && /^\d+ measurements? required$/.test(s.head) && !s.old && s.log, s);
  await p.evaluate(() => RP.share.toMeasure()); await wait(600);
  s = await p.evaluate(() => { const sh = document.querySelector('.sheet.in'); return { title: sh.querySelector('h2').textContent, sub: sh.querySelector('.small').textContent }; });
  ok('Standard values used, in the place of To measure: what is not measured and does not matter', s.title === 'Standard values used' && /^Not measured\. Their usual error changes neither the shading nor the fit of this plan\.$/.test(s.sub), s);
  await shut();
  await p.evaluate(() => RP.share.planMenu()); await wait(600);
  s = await p.evaluate(() => [...document.querySelectorAll('.sheet.in .c .t')].map((x) => x.textContent));
  ok('the plan\'s menu: Duplicate', s.includes('Duplicate') && !s.includes('Make a copy'), s);
  await shut();
  await p.evaluate(() => RP.share.settings()); await wait(600);
  s = await p.evaluate(() => { const sh = document.querySelector('.sheet.in'); return { text: sh.innerText, lic: !!sh.querySelector('[data-act="licences"]') }; });
  ok('App settings: parapet clearance and slots in its rows, the list of licences at its foot', /parapet clearance \d/.test(s.text) && !/wall gap|Your name|Empty places/i.test(s.text) && s.lic, s.text.slice(0, 400));
  await p.locator('.sheet.in [data-act="licences"]').click(); await wait(600);
  s = await p.evaluate(() => [...document.querySelectorAll('.sheet.in .kv')].map((x) => x.textContent.replace(/\s+/g, ' ').trim()));
  ok('Open-source licences: the icons, the 3D library and the two typefaces, each with its licence', s.length === 4 && /^Marcellus.*SIL Open Font License 1\.1$/.test(s[3]) && /^Material Symbols.*Apache License 2\.0$/.test(s[0]) && /^three\.js.*MIT License$/.test(s[1]) && /^Inter.*SIL Open Font License 1\.1$/.test(s[2]), s);
  await p.locator('.sheet.in .kv[data-lic="Material Symbols"]').click(); await wait(900);
  s = await p.evaluate(() => { const sh = [...document.querySelectorAll('.sheet.in')].pop(), t = sh.querySelector('pre').textContent; return { title: sh.querySelector('h2').textContent, n: t.length, head: t.slice(0, 14), end: /limitations under the License\.$/.test(t.trim()) }; });
  ok('the licence of the icons is in the app, whole: the Apache License, Version 2.0', s.title === 'Material Symbols' && s.n > 9000 && s.head === 'Apache License' && s.end, s);
  await shut();

  // ---- no label cut on a phone of 360 px (the standard, words, rule 8)
  const cut = (root) => p.evaluate((root) => {
    const out = [], sel = 'small, .k, .lbl, .tlbl, .sv-cap, .chip, .bt, .adt > span:last-child, .vbar span, .tabs button, .tile > span, .tile > small, .cd > small, .cd b, .sv-th span, .sv-tr > *, .sv-cell b, .sv-cell small, .sv-strip b, .sv-strip small, h2';
    for (const n of document.querySelectorAll(root)) for (const x of n.querySelectorAll(sel)) {
      if (!x.textContent.trim() || !x.getClientRects().length) continue;
      const r = x.getBoundingClientRect(), cs = getComputedStyle(x);
      if (r.width < 2 || cs.visibility === 'hidden') continue;   // (7.0.0: the options of the view stand folded beside it)
      if (((cs.overflowX !== 'visible' || cs.textOverflow === 'ellipsis') && x.scrollWidth > x.clientWidth + 1) || r.right > innerWidth + 1 || r.left < -1) out.push(x.textContent.trim().slice(0, 40));
    }
    return out;
  }, root);
  const WORK = '#tray, .tabs, .vbar, .view-bl, .view-tl, .topbar';
  const bad = [];
  const look = async (name, root) => { const c = await cut(root || WORK); if (c.length) bad.push(name + ': ' + c.join(' | ')); };
  await p.locator('#tabs [data-tab="build"]').click(); await wait(500); await p.evaluate(() => RP.app.viewBar(true)); await wait(400); await look('Build');
  for (const kind of ['house', 'mumty', 'tank', 'ac', 'duct', 'neighbour', 'tree']) {
    await p.evaluate((kind) => { const w = RP.app.state.res.W.list.find((x) => x.kind === kind); RP.app.state.tab = 'build'; RP.app.select({ kind: 'block', id: w.id }); }, kind); await wait(450); await look('card ' + kind);
  }
  await p.evaluate(() => RP.app.select(null)); await wait(200);
  await p.evaluate(() => { RP.app.setTab('build'); RP.adding.all(); }); await wait(700); await look('All objects', '.sheet.in'); await shut();
  await p.locator('#tabs [data-tab="solar"]').click(); await wait(600); await look('Solar');
  await p.evaluate(() => RP.app.select({ kind: 'table', id: RP.app.state.res.ours[0].id })); await wait(500); await look('card of a table');
  await p.evaluate(() => RP.app.select({ kind: 'table', id: RP.app.state.res.tables.find((g) => !g.ours).id })); await wait(500); await look('card of existing panels');
  await p.evaluate(() => RP.app.select(null)); await wait(200);
  await p.locator('#tabs [data-tab="sun"]').click(); await wait(1200); await look('Sun');
  await p.locator('#tabs [data-tab="share"]').click(); await wait(700); await look('Share');
  for (const [name, open] of [['the plan\'s menu', 'RP.share.planMenu()'], ['App settings', 'RP.share.settings()'], ['Defaults for new plans', 'RP.share.settings("defaults")'], ['Clearances', 'RP.share.settings("place")'], ['Structure types', 'RP.structui.list()'], ['Project details', 'RP.doc.details()']]) { await p.evaluate(open); await wait(800); await look(name, '.sheet.in'); await shut(); }
  ok('no label is cut on a phone of 360 px: the four tabs, seven cards, Add, the menus and settings', bad.length === 0, bad);
  /* build 159 (his picture of 24 Dec, a phone of 360 px: the chips of View layers touched their edges; the heads of
     the Solar tab's table touched each other): words have room. Measured as the eye sees it: from the words of a
     chip to its edge, and from the words of one head to the words of the next. */
  const words = (sel) => p.evaluate((sel) => [...document.querySelectorAll(sel)].filter((x) => x.textContent.trim() && x.getClientRects().length).map((x) => { const g = document.createRange(); g.selectNodeContents(x); const t = g.getBoundingClientRect(), r = x.getBoundingClientRect(); return { text: x.textContent.trim().slice(0, 24), left: Math.round((t.left - r.left) * 10) / 10, right: Math.round((r.right - t.right) * 10) / 10, x0: t.left, x1: t.right }; }), sel);
  await shut();
  await p.locator('#tabs [data-tab="solar"]').click(); await wait(700);
  const th = await words('.sv-tb .sv-th span'), gaps = th.slice(1).filter((x) => x.text).map((x, i) => Math.round((x.x0 - th[i].x1) * 10) / 10);
  ok('at 360 px the heads of the Solar tab\'s table stand apart: 5 px and more between the words of one and the next', th.filter((x) => x.text).length === 4 && gaps.slice(0, 3).every((g) => g >= 5), [th.map((x) => x.text), gaps]);
  // (from the words to the edge of their cell, its padding with them: what the eye sees to the line between two
  // figures. Build 159 failed on the build machine with 8 px asked of the room inside the padding alone: text is
  // drawn wider there, FINGERS_HINT=full shows it here)
  const st = await p.evaluate(() => [...document.querySelectorAll('.sv-strip > * > span')].filter((x) => x.textContent.trim()).map((x) => { const g = document.createRange(); g.selectNodeContents(x); return [x.textContent.trim(), Math.round((x.parentElement.getBoundingClientRect().right - g.getBoundingClientRect().right) * 10) / 10]; }));
  ok('and the words of the four figures over it each keep 12 px and more from the right edge of their cell', st.length === 4 && st.every((x) => x[1] >= 12), st);
  await p.locator('#tabs [data-tab="sun"]').click(); await wait(1200);
  const vl = await words('.tray .row.onview .chip');
  ok('at 360 px each chip of View layers has 8 px and more of room at each side of its words', vl.length === 4 && vl.every((x) => Math.min(x.left, x.right) >= 8), vl.map((x) => [x.text, x.left, x.right]));
}

/* 6.17.2: Models 1 (the tenth paper, docs/models-proposal.md). Trees in leaves in Normal and with the plain crown in
   Fast, the palm's fronds, the water heater's tubes by its length, the dish, the guard of the AC's fan, the light on a
   pole; the road where a side of the house has one, kept in the plan; the wall colour of our house. The shade and
   the units are the engine's: they do not change with any of it. */
async function build6172(T) {
  const { p, wait } = T;
  const calm = () => p.waitForFunction(() => RP.app.state.res && !RP.app.state.busy && !RP.app.state.shadeDue, null, { timeout: 60000 }).then(() => wait(300));
  const shut = async () => { for (let i = 0; i < 8 && await p.evaluate(() => RP.ui.sheetOpen()); i++) { await p.evaluate(() => RP.ui.back()); await wait(260); } };
  await T.open('demo=1&example=showcase'); await calm();
  // the meshes of the first block of a kind (or a tree of a form), as the 3D view holds them
  const parts = (kind, form) => p.evaluate(([kind, form]) => {
    const W = RP.app.state.res.W, w = W.list.find((x) => x.kind === kind && (!form || RP.plan.treeOf(x.b, x.h).form === form));
    if (!w) return null;
    const out = { id: w.id, h: w.h, L: w.poly && w.poly.length === 4 ? Math.max(RP.geo.edge(w.poly, 0).len, RP.geo.edge(w.poly, 1).len) : 0, n: 0, tri: 0, lines: 0, m: [] };
    RP.scene.three.scene.traverse((x) => {
      if (!x.userData || x.userData.kind !== 'block' || x.userData.id !== w.id) return;
      if (x.isLineSegments) { out.lines += x.geometry.attributes.position.count / 2; return; }
      if (!x.isMesh || !x.visible) return;
      const g = x.geometry, tri = (g.index ? g.index.count : g.attributes.position.count) / 3, mt = Array.isArray(x.material) ? x.material[0] : x.material;
      out.n++; out.tri += tri;
      out.m.push({ tri: Math.round(tri), map: !!mt.map, alpha: mt.alphaTest || 0, cast: x.castShadow, recv: x.receiveShadow, depth: !!x.customDepthMaterial, leaves: x.userData.leaves || 0, fronds: x.userData.fronds || 0, tubes: x.userData.tubes || 0, dish: !!x.userData.dish, guard: !!x.userData.guard, lamp: !!x.userData.lamp, tank: !!x.userData.tank, col: mt.color ? '#' + mt.color.getHexString() : '' });
    });
    out.tri = Math.round(out.tri);
    return out;
  }, [kind, form || '']);
  const before = await p.evaluate(() => { const r = RP.app.state.res; return { units: Math.round(r.units), dec: r.shade.decPanels, count: r.count }; });

  // ---- a tree in leaves: cards with a cut-out picture, throwing shade and taking none
  let t = await parts('tree');
  let lv = t.m.find((x) => x.leaves);
  ok('a tree in leaves: cut-out cards on its outline, a dark core, branches', !!lv && lv.leaves >= 260 && lv.leaves <= 1900 && lv.tri === lv.leaves * 2 && lv.map && lv.alpha > 0.3 && t.n === 4 && t.tri > 900 && t.tri < 5200, t);
  ok('its leaves throw shade through their gaps and take none', lv && lv.cast && !lv.recv && lv.depth, lv);
  // ---- Fast: the plain crown, as before
  await p.evaluate(() => { RP.app.S.quality = 'fast'; RP.scene.quality('fast'); RP.app.rebuild(); }); await wait(700);
  let f = await parts('tree');
  ok('3D quality Fast: the plain crown, no cut-out leaves', f.m.every((x) => !x.leaves && !x.map) && f.n === 3 && f.tri < t.tri, f);
  await p.evaluate(() => { RP.app.S.quality = 'auto'; RP.scene.quality('auto'); RP.app.rebuild(); }); await wait(700);
  // ---- a palm: eighteen fronds
  await p.evaluate((id) => RP.app.change((q) => { q.blocks.find((b) => b.id === id).form = 'palm'; }, { keepPanels: true }), t.id); await calm();
  let pm = await parts('tree', 'palm');
  ok('a palm: eighteen fronds with their leaflets', !!pm && pm.m.some((x) => x.fronds === 18 && x.map && x.alpha > 0.3 && !x.recv), pm);
  await p.evaluate(() => RP.app.undo()); await calm();

  // ---- the water heater: its tank, and tubes that follow its length
  let hw = await parts('heater');
  let tb = hw.m.find((x) => x.tubes);
  const want = (L) => Math.max(2, Math.min(Math.max(6, Math.round((L - 260) / 115)), Math.floor((L - 120) / 115) + 1));
  ok('the water heater: an insulated tank, tubes at 115 mm for its length, a stand', !!tb && tb.tubes === want(hw.L) && hw.m.some((x) => x.tank) && hw.n === 4 && hw.tri > 400 && hw.tri < 1600, [hw, want(hw.L)]);
  await p.evaluate((id) => RP.app.change((q) => { const b = q.blocks.find((x) => x.id === id), c = RP.geo.centroid(b.pts), e = RP.geo.edge(b.pts, 0), long = e.len >= RP.geo.edge(b.pts, 1).len; b.pts = b.pts.map((v) => { const d = long ? e.d : [-e.d[1], e.d[0]], k = (v[0] - c[0]) * d[0] + (v[1] - c[1]) * d[1]; return [v[0] + d[0] * k * 0.3, v[1] + d[1] * k * 0.3]; }); }, { keepPanels: true }), hw.id); await calm();
  let hw2 = await parts('heater');
  tb = hw2.m.find((x) => x.tubes);
  ok('a longer heater has more tubes', hw2.L > hw.L + 300 && !!tb && tb.tubes === want(hw2.L) && tb.tubes > want(hw.L), [hw2.L, tb, want(hw2.L)]);
  await p.evaluate(() => RP.app.undo()); await calm();
  // ---- the dish, the AC's guard, the pole's light
  const dish = await parts('dish');
  ok('the dish: an offset dish on its mast with its arm', !!dish && dish.m.some((x) => x.dish) && dish.n === 3 && dish.tri > 400 && dish.tri < 1500, dish);
  const ac = await parts('ac');
  ok('the AC: a wire guard over its fan', !!ac && ac.m.some((x) => x.guard && !x.cast), ac);
  const pole = await parts('pole');
  ok('the pole: a street light on its arm', !!pole && pole.h > 4000 && pole.m.some((x) => x.lamp), pole);

  // ---- the road: none until a wall is said to have one; then drawn along it and kept in the plan
  const road = () => p.evaluate(() => { let g = null; RP.scene.three.scene.traverse((x) => { if (x.isGroup && x.userData && x.userData.road) g = x; }); return { n: g ? g.userData.road : 0, meshes: g ? g.children.length : 0, sides: JSON.stringify(RP.app.state.plan.site.sides || null) }; });
  let rd = await road();
  ok('a plan without the answer has no road', rd.n === 0 && rd.sides === 'null', rd);
  await p.evaluate(() => { const w = RP.app.state.res.W.house; RP.app.state.tab = 'build'; RP.app.select({ kind: 'block', id: w.id }); }); await wait(600);
  const cellOf = (name) => p.evaluate((name) => { const c = [...document.querySelectorAll('#tray .cd')].find((x) => x.querySelector('small') && x.querySelector('small').textContent === name); return c ? c.querySelector('b').textContent : null; }, name);
  ok('the house card: Appearance and Adjoining road', (await cellOf('Appearance')) === 'Cream' && (await cellOf('Adjoining road')) === 'None');
  await p.evaluate(() => [...document.querySelectorAll('#tray .cd')].find((x) => x.querySelector('small') && x.querySelector('small').textContent === 'Adjoining road').click()); await wait(600);
  let s = await p.evaluate(() => { const sh = document.querySelector('.sheet.in'); return { title: sh.querySelector('h2').textContent, chips: [...sh.querySelectorAll('[data-wall]')].map((x) => x.textContent) }; });
  ok('Adjoining road: a chip for each wall with its direction', s.title === 'Adjoining road' && s.chips.length === 4 && /^Wall 1 · [NSEW]+ \(front\)$/.test(s.chips[0]), s);
  await p.locator('.sheet.in [data-wall="0"]').click(); await calm();
  rd = await road();
  ok('a tap on Wall 1: the road is drawn along it and kept in the plan', rd.n === 1 && rd.meshes === 2 && rd.sides === '[{"wall":0,"kind":"road"}]' && await p.evaluate(() => document.querySelector('.sheet.in [data-wall="0"]').classList.contains('on')), rd);
  await p.locator('.sheet.in [data-wall="1"]').click(); await calm();
  rd = await road();
  ok('a second road at the next wall', rd.n === 2 && rd.sides === '[{"wall":0,"kind":"road"},{"wall":1,"kind":"road"}]', rd);
  await p.locator('.sheet.in [data-wall="1"]').click(); await calm(); await shut();
  rd = await road();
  ok('a tap again takes it away; the card says Wall 1', rd.n === 1 && (await cellOf('Adjoining road')) === 'Wall 1', rd);
  // ---- Around keeps what adjoins each wall (7.0.0: it was Quick start)
  await p.evaluate(() => { RP.app.select(null); RP.app.setTab('build'); RP.adding.go(2); }); await wait(500);
  await p.locator('#tray [data-side="0"]').click(); await wait(300); await p.locator('#tray [data-pick="open"]').click(); await calm();
  await p.locator('#tray [data-side="1"]').click(); await wait(300); await p.locator('#tray [data-pick="road"]').click(); await calm();
  rd = await road();
  ok('Around: Open plot at side 1 and Road at side 2 are kept; the road moves to wall 2', rd.n === 1 && rd.sides === '[{"wall":0,"kind":"open"},{"wall":1,"kind":"road"}]', rd);
  await shut();

  // ---- the wall colour of our house
  await p.evaluate(() => { const w = RP.app.state.res.W.house; RP.app.select({ kind: 'block', id: w.id }); }); await wait(500);
  const wallCol = () => p.evaluate(() => { const H = RP.app.state.res.W.house; let c = null; RP.scene.three.scene.traverse((x) => { if (!c && x.isMesh && x.userData && x.userData.kind === 'block' && x.userData.id === H.id && Array.isArray(x.material) && x.material[1] && /^wall(-|$)/.test((x.material[1].userData || {}).key || '')) c = '#' + x.material[1].color.getHexString().toUpperCase(); }); return { c, plan: (RP.app.state.plan.blocks.find((b) => b.id === H.id).look || {}).wall || null }; });
  const hexOf = (k) => p.evaluate((k) => '#' + new THREE.Color().setRGB(...RP.look.palette.C[k]).getHexString().toUpperCase(), k);   // 6.21.0: look/palette.js
  const cream = await wallCol();
  // 7.0.0: House appearance, in the tray (js/appear.js; more of it in the flow looks700)
  await p.evaluate(() => document.querySelector('#tray [data-row="appear"]').click()); await wait(600);
  s = await p.evaluate(() => { const l = [...document.querySelectorAll('#tray [data-wall]')]; return { rows: l.map((x) => x.title), sw: l.filter((x) => x.querySelector('i').style.background).length, on: l.filter((x) => x.classList.contains('on')).map((x) => x.title).join() }; });
  ok('Wall colour: the five of before among them, each shown as itself; Cream is the one of every plan made before', ['Cream', 'White', 'Light yellow', 'Peach', 'Grey'].every((x) => s.rows.includes(x)) && s.sw === s.rows.length && s.on === 'Cream' && cream.c === await hexOf('wall') && cream.plan === null, [s, cream]);
  await p.locator('#tray [data-wall="peach"]').click(); await calm();
  const peach = await wallCol();
  await p.evaluate(() => RoofApp.back()); await wait(400);
  ok('Peach: kept on the house, the walls of the 3D view follow', peach.plan === 'peach' && peach.c === await hexOf('wall-peach') && (await cellOf('Appearance')) === 'Peach', peach);
  await p.evaluate(() => RP.app.undo()); await calm();

  // ---- none of it changes a unit or a shadow
  const after = await p.evaluate(() => { const r = RP.app.state.res; return { units: Math.round(r.units), dec: r.shade.decPanels, count: r.count }; });
  ok('the units a year and the panels shaded are as before: the models are drawing only', after.units === before.units && after.dec === before.dec && after.count === before.count, [before, after]);
  // ---- what the sample site costs to draw
  const cost = await p.evaluate(() => { let n = 0, tri = 0; RP.scene.three.scene.traverse((x) => { if (x.isMesh && x.visible && x.geometry && x.geometry.attributes.position) { n++; tri += (x.geometry.index ? x.geometry.index.count : x.geometry.attributes.position.count) / 3; } }); return { meshes: n, triangles: Math.round(tri) }; });
  out.push('  the sample site: ' + cost.meshes + ' meshes, ' + cost.triangles + ' triangles');
  ok('the sample site stays light to draw (under 60,000 triangles)', cost.triangles > 15000 && cost.triangles < 60000, cost);
}

/* 6.17.3: Training (the ninth paper, docs/solar-training-proposal.md, section 5; boards 12 and 13), in place of How to
   use, Sample designs, Worked examples and Sample site. Nine sample plans in three levels; a card with the picture of
   the plan's own 3D model and the numbers the engine gives; a plan opened unsaved with its brief (Site, Design,
   Exercises); six guides, each one screen. */
async function build6173(T) {
  const { p, wait } = T;
  const calm = () => p.waitForFunction(() => RP.app.state.res && !RP.app.state.busy && !RP.app.state.shadeDue && RP.app.state.res.shade, null, { timeout: 60000 }).then(() => wait(300));
  const shut = async () => { await p.evaluate(() => { while (RP.ui.back()) { /* every sheet */ } RP.doc.close(); }); await wait(300); };
  const sheets = () => p.evaluate(() => [...document.querySelectorAll('.sheet.in h2')].map((x) => x.textContent));
  const plans = () => p.evaluate(async () => (await RP.store.listPlans()).map((r) => r.id).sort());
  const seen = [];   // every text of the Training screens, read at the end for the names that are gone
  const read = async () => { seen.push(await p.evaluate(() => [...document.querySelectorAll('.sheet.in')].map((x) => x.innerText).join('\n'))); };
  let s;
  await T.open('demo=1'); await calm();

  // ---- the menus: Training in place of How to use and Sample site
  await T.leave();
  await p.locator('#homeMenu').click(); await wait(500);
  s = await p.evaluate(() => [...document.querySelectorAll('.sheet.in .c')].map((x) => x.dataset.m));
  ok('Home\'s menu: Training, and neither How to use nor Sample site', s.includes('Training') && !s.includes('How to use') && !s.includes('Sample site'), s);
  await read(); await shut();
  await T.open('demo=1'); await calm();
  await p.evaluate(() => RP.share.planMenu()); await wait(500);
  s = await p.evaluate(() => [...document.querySelectorAll('.sheet.in .c')].map((x) => x.dataset.m));
  ok('the plan\'s menu: Training, and no How to use', s.includes('Training') && !s.includes('How to use'), s);
  await read();
  await p.locator('.sheet.in .c[data-m="Training"]').click(); await wait(700);

  // ---- Training: one screen, two lists
  await p.waitForFunction(() => !RP.trainui.picsPending(), null, { timeout: 90000 }); await wait(400);
  s = await p.evaluate(() => ({ title: document.querySelector('.sheet.in h2').textContent, tabs: [...document.querySelectorAll('.sheet.in .tr-seg button')].map((x) => x.textContent + (x.classList.contains('on') ? '*' : '')), levels: [...document.querySelectorAll('.sheet.in [data-level]')].map((x) => x.textContent + (x.classList.contains('on') ? '*' : '')), plans: [...document.querySelectorAll('.sheet.in .tr-card')].map((x) => x.dataset.plan).join() }));
  ok('Training: Sample plans and Guides; Basic, Intermediate and Advanced, three plans a level, one level at a time', s.title === 'Training' && s.tabs.join() === 'Sample plans*,Guides' && s.levels.join() === 'Basic3*,Intermediate3,Advanced3' && s.plans === 'b1,b2,b3', s);
  s = await p.evaluate(() => { const c = document.querySelector('.sheet.in .tr-card[data-plan="b1"]'), d = RP.trainingData.plans.b1, img = c.querySelector('.tr-pic img'); return { text: c.innerText, res: c.querySelector('.tr-res').textContent, shows: [...c.querySelectorAll('.tr-shows i')].map((x) => x.textContent), img: img ? [img.naturalWidth, img.naturalHeight, img.src.slice(0, 15)] : null, d: [d.panels, d.units], note: document.querySelector('.sheet.in .hint').textContent }; });
  ok('a card: name and size, plot, site, the numbers of the engine with the asterisk and its note, what the plan shows', /Independent house/.test(s.text) && /3 kW/.test(s.text) && /100 sq yd · G\+1/.test(s.text) && /staircase headroom with tank/.test(s.text) && s.res === '6 panels · 4,470 units a year*' && s.d.join() === '6,4470' && s.shows.join() === 'Complete workflow,Auto layout,Design PDF' && /^\*Estimate: 1,310 units per kW a year/.test(s.note) && /opens unsaved/.test(s.note), s);
  ok('its picture is the plan\'s own 3D model, drawn by the app (no picture file)', s.img && s.img[0] === 320 && s.img[1] === 320 && /^data:image\/(webp|jpeg)/.test(s.img[2]), s.img);
  await read();
  s = await p.evaluate(async () => {
    const out = [];
    for (const lv of ['intermediate', 'advanced', 'basic']) {
      document.querySelector('.sheet.in [data-level="' + lv + '"]').click(); await new Promise((r) => setTimeout(r, 200));
      for (const c of document.querySelectorAll('.sheet.in .tr-card')) { const d = RP.trainingData.plans[c.dataset.plan]; out.push(c.dataset.plan + ':' + (c.querySelector('.tr-res').textContent === d.panels + ' panels · ' + RP.units.num(d.units) + ' units a year*')); }
    }
    return out;
  });
  ok('every card carries the numbers of the data file the engine test keeps current', s.length === 9 && s.map((x) => x.split(':')[0]).join() === 'i1,i2,i3,a1,a2,a3,b1,b2,b3' && s.every((x) => /:true$/.test(x)), s);
  await p.waitForFunction(() => !RP.trainui.picsPending(), null, { timeout: 120000 }); await wait(1900);
  s = await p.evaluate(() => { const k = localStorage.getItem('suryax.trainpics'); let q = null; try { q = JSON.parse(k); } catch (e) { /* none */ } return { kept: q ? Object.keys(q.pics).length : 0, kb: k ? Math.round(k.length / 1024) : 0, shown: document.querySelectorAll('.sheet.in .tr-pic.pic img').length }; });
  ok('the nine pictures are kept on the phone for the next start (under 400 KB)', s.kept === 9 && s.kb > 20 && s.kb < 400 && s.shown === 3, s);

  // ---- Guides: six, each one screen
  await p.locator('.sheet.in [data-tab="guides"]').click(); await wait(400);
  s = await p.evaluate(() => ({ ids: [...document.querySelectorAll('.sheet.in .kv[data-guide]')].map((x) => x.dataset.guide).join(), names: [...document.querySelectorAll('.sheet.in .kv[data-guide] .k')].map((x) => x.firstChild.textContent), cards: document.querySelectorAll('.sheet.in .tr-card').length }));
  ok('Guides: First design, Site measurement, Building orientation, Layout and fit, Shadow analysis, 3D view', s.ids === 'first,measure,facing,layout,shade,view' && s.names.join('|') === 'First design, step by step|Site measurement|Building orientation|Layout and fit|Shadow analysis|3D view' && s.cards === 0, s);
  await read();
  for (const [g, figs, chart] of [['first', 1, 0], ['measure', 4, 0], ['facing', 1, 0], ['layout', 1, 1], ['shade', 0, 1], ['view', 0, 0]]) {
    await shut(); await p.evaluate(() => RP.trainui.open('guides')); await wait(500);
    await p.locator('.sheet.in .kv[data-guide="' + g + '"]').click(); await wait(700);
    if (chart) await p.waitForFunction(() => document.querySelector('.sheet.in .gd-chart canvas'), null, { timeout: 90000 });
    await wait(300);
    const r = await p.evaluate(() => ({ title: document.querySelector('.sheet.in h2').textContent, figs: [...document.querySelectorAll('.sheet.in img.gd-fig')].map((i) => i.naturalWidth), chart: [...document.querySelectorAll('.sheet.in .gd-chart canvas')].map((c) => c.width), heads: document.querySelectorAll('.sheet.in .lbl').length, steps: document.querySelectorAll('.sheet.in .gd-steps li').length, back: !!document.querySelector('.sheet.in [data-act="training"]') }));
    ok('guide ' + g + ' (' + r.title + '): its drawings, its parts and its steps on one screen', r.figs.length === figs && r.figs.every((w) => w >= 700) && r.chart.length === chart && r.chart.every((w) => w >= 700) && r.heads >= 3 && r.steps >= 8 && r.back, r);
    await read();
  }
  // All guides goes back to the list; the first guide opens the sample plan it draws
  await p.locator('.sheet.in [data-act="training"]').click(); await wait(500);
  ok('All guides goes back to Training at its guides', (await sheets()).join() === 'Training' && (await p.locator('.sheet.in .kv[data-guide]').count()) === 6, await sheets());
  await p.locator('.sheet.in .kv[data-guide="first"]').click(); await wait(700);
  await p.locator('.sheet.in [data-act="guideact"]').click();
  await p.waitForFunction(() => RP.app.state.temp && RP.app.state.temp.id === 'b1' && RP.app.state.res && !RP.app.state.busy, null, { timeout: 60000 });
  await p.waitForFunction(() => { const q = [...document.querySelectorAll('.sheet.in h2')]; return q.length === 1 && /^Independent house/.test(q[0].textContent); }, null, { timeout: 8000 }).catch(() => 0);
  ok('the guide First design opens the sample plan Independent house', (await sheets()).join() === 'Independent house, 3 kW', await sheets());
  await shut();

  // ---- a sample plan opened: unsaved, as a plan of its own, its brief over the tray
  await p.evaluate(() => RP.trainui.plan('i3')); await calm(); await wait(600);
  const brief = () => p.evaluate(() => { const sh = document.querySelector('.sheet.in'); if (!sh) return null; const rows = {}; for (const r of sh.querySelectorAll('.kv[data-row]')) rows[r.dataset.row] = r.querySelector('.vv').textContent; return { title: sh.querySelector('h2').textContent, sub: (sh.querySelector('.small') || {}).textContent, heads: [...sh.querySelectorAll('.lbl')].map((x) => x.firstChild.textContent), rows, tasks: [...sh.querySelectorAll('[data-task]')].map((x) => x.dataset.task + ':' + x.querySelector('.k').textContent), ticked: [...sh.querySelectorAll('[data-ticked]')].map((x) => x.dataset.ticked).join(), done: (sh.querySelector('.tr-done') || {}).textContent, acts: [...sh.querySelectorAll('.tr-acts .bt')].map((x) => x.textContent), hints: [...sh.querySelectorAll('.hint')].map((x) => x.textContent) }; });
  s = await brief();
  const bar = await p.evaluate(() => ({ name: document.getElementById('ttName').textContent, sub: document.getElementById('ttSub').textContent, temp: RP.app.state.temp && RP.app.state.temp.kind, id: RP.app.state.plan.id, tables: RP.app.state.plan.tables.filter((t) => t.ours !== false).map((t) => t.id + ':' + t.size).join() }));
  ok('Taller neighbour opens unsaved, under its own name, with the tables of the data file', bar.name === 'Taller neighbour, 3 kW' && bar.sub === 'Sample plan · Not saved' && bar.temp === 'training' && bar.id === 'training-i3' && bar.tables === 'st1:2x3', bar);
  ok('its brief: Site, as noted on a survey, read from the plan', s && s.title === 'Taller neighbour, 3 kW' && s.sub === 'Sample plan · Intermediate · 100 sq yd · G+1' && s.heads.join() === 'Site,Design,Exercises' && s.rows.roof === '6,100 × 12,200 mm · G+1' && s.rows.edge === 'Parapet 900 mm' && s.rows.facing === '180° S · road at wall 1' && s.rows.on === 'Staircase headroom, Water tank' && s.rows.around === 'Neighbour G+3, Neighbour G+1 × 2', s);
  const live = await p.evaluate(() => { const r = RP.app.state.res, d = RP.trainingData.plans.i3; return { now: [r.count, Math.round(r.units / 10) * 10, Math.round(r.shade.score * 100), r.shade.decPanels].join(), card: [d.panels, d.units, d.access, d.dec].join() }; });
  ok('Design: the result of the plan as it is now, the same as its card, with the estimate note', s.rows.system === '6 panels · 3.48 kW' && s.rows.units === '3,830 units a year' && s.rows.access === '85%' && s.rows.dec === '6 of 6, all year' && live.now === live.card && live.now === '6,3830,85,3' && /^\*Estimate: 1,310 units per kW a year/.test(s.hints[0]), [s.rows, live, s.hints]);
  ok('Exercises: two, none done; Duplicate as a new plan and View the plan', s.tasks.join('|') === 'map:Irradiance map|scenario:Scenario: neighbouring building one floor higher' && s.done === '0 of 2 done' && s.ticked === '' && s.acts.join() === 'Duplicate as a new plan,View the plan', s);
  await read();
  // an exercise opens the screen it needs
  await p.locator('.sheet.in [data-task="map"]').click(); await wait(1500);
  s = await p.evaluate(() => ({ tab: RP.app.state.tab, map: !!RP.app.state.map, sheets: document.querySelectorAll('.sheet.in').length }));
  ok('the exercise Irradiance map: the map on the Solar tab, the brief closed', s.tab === 'solar' && s.map && s.sheets === 0, s);
  // the plan's name at the top reopens the brief; the exercise is ticked
  await p.locator('#btnTitle').click(); await wait(600);
  s = await brief();
  ok('the name at the top reopens the brief: the exercise is ticked, 1 of 2 done', s && s.title === 'Taller neighbour, 3 kW' && s.ticked === 'map' && s.done === '1 of 2 done', s);
  await p.locator('.sheet.in [data-task="scenario"]').click(); await wait(1800);
  s = await p.evaluate(() => ({ tab: RP.app.state.tab, sheets: [...document.querySelectorAll('.sheet.in h2')].map((x) => x.textContent) }));
  ok('the exercise Scenario: the Sun tab with its sheet', s.tab === 'sun' && s.sheets.join() === 'Scenario: neighbouring building one floor higher', s);
  await shut(); await p.evaluate(() => RP.sunmap.toggle(false)); await wait(300);
  // the menu of the plan: Brief
  await p.locator('#btnMore').click(); await wait(500);
  await read();
  await p.locator('.sheet.in [data-m="brief"]').click(); await wait(600);
  s = await brief();
  ok('Brief in the menu of the plan: both exercises ticked, 2 of 2 done', s && s.ticked === 'map,scenario' && s.done === '2 of 2 done', s);
  await p.locator('.sheet.in [data-act="view"]').click(); await wait(400);
  ok('View the plan closes the brief', (await sheets()).length === 0);
  // Back twice: the plan that was open, with Training over it at the level of the sample plan
  await T.leave(1500);
  s = await p.evaluate(() => ({ screen: RP.app.state.screen, temp: !!RP.app.state.temp, plan: RP.app.state.plan && RP.app.state.plan.site.customer, sheet: (document.querySelector('.sheet.in h2') || {}).textContent, level: (document.querySelector('.sheet.in [data-level].on') || { dataset: {} }).dataset.level }));
  ok('Back twice: the plan that was open, with Training over it at Intermediate', s.screen === 'edit' && !s.temp && s.plan === 'Divesh Gupta' && s.sheet === 'Training' && s.level === 'intermediate', s);
  await shut();

  // ---- every sample plan opens with the numbers of its card; every exercise opens a screen
  const all = await p.evaluate(() => RP.training.PLANS.map((x) => [x.id, x.tasks.map((t) => t[0])]));
  const bad = [], opened = [];
  for (const [id, tasks] of all) {
    await p.evaluate((id) => RP.trainui.plan(id), id); await calm(); await wait(300);
    const r = await p.evaluate((id) => { const r = RP.app.state.res, d = RP.trainingData.plans[id]; return { now: [r.count, Math.round(r.kwp * 100) / 100, Math.round(r.units / 10) * 10, Math.round(r.shade.score * 100), r.shade.decPanels].join(), card: [d.panels, d.kwp, d.units, d.access, d.dec].join(), fit: r.ours.every((g) => g.fit.ok), draft: /Draft/.test(document.getElementById('ttSub').textContent), pending: RP.report.toMeasure(RP.app.state.plan, RP.app.S, r).length }; }, id);
    if (r.now !== r.card || !r.fit || (id === 'i1') !== (r.pending > 0)) bad.push(id + ' ' + JSON.stringify(r));
    for (const t of tasks) {
      if (!(await p.locator('.sheet.in [data-task="' + t + '"]').count())) { await p.evaluate(() => RP.trainui.brief()); await wait(500); }
      await p.locator('.sheet.in [data-task="' + t + '"]').click(); await wait(1300);
      const st = await p.evaluate(() => ({ tab: RP.app.state.tab, sel: RP.app.state.sel ? RP.app.state.sel.kind : '', sheets: [...document.querySelectorAll('.sheet.in h2')].map((x) => x.textContent).join('+'), map: !!RP.app.state.map, doc: !!document.querySelector('.docv') }));
      opened.push(id + '.' + t + '=' + (st.doc ? 'Design document' : st.sheets || (st.map ? 'map' : st.sel ? st.sel + ' card' : st.tab + ' tab')));
      await shut(); if (st.map) { await p.evaluate(() => RP.sunmap.toggle(false)); await wait(200); }
    }
    await shut();
  }
  ok('every sample plan opens with the numbers of its card, every table fitting; only Obstructed roof has pending measurements', bad.length === 0, bad);
  ok('every exercise opens the screen it names', opened.join() === 'b1.compare=Size comparison,b1.pdf=Design document,b2.fits=Table sizes that fit,b2.compare=Size comparison,b3.orientation=Orientation,b3.options=Layout options,i1.heater=block card,i1.tomeasure=Standard values used,i2.structure=Structure,i2.parts=Parts list,i3.map=map,i3.scenario=Scenario: neighbouring building one floor higher,a1.sun=sun tab,a1.structure=Structure,a2.sun=sun tab,a2.table=table card,a3.compare=Size comparison,a3.parts=Parts list', opened);

  // ---- Duplicate as a new plan keeps a copy; the sample plan itself is never saved
  const before = await plans();
  await p.evaluate(() => RP.trainui.plan('b2')); await calm(); await wait(400);
  await read();
  await p.locator('.sheet.in [data-act="duplicate"]').click(); await wait(1600);
  s = await p.evaluate(() => ({ temp: !!RP.app.state.temp, id: RP.app.state.plan.id, name: document.getElementById('ttName').textContent, sub: document.getElementById('ttSub').textContent }));
  ok('Duplicate as a new plan: a plan of its own in the list, no longer a sample plan', !s.temp && !/^training-/.test(s.id) && s.name === 'Sample plan: Row house, 2 kW' && !/Not saved/.test(s.sub) && (await plans()).length === before.length + 1 && !(await plans()).some((x) => /^training-/.test(x)), s);

  // ---- the names that are gone are on none of these screens
  const gone = seen.join('\n').match(/How to use|Sample site|Sample designs?|Worked examples?|Best position|Fit check|Sun map/g);
  ok('no screen of Training names How to use, Sample site, Sample designs or Worked examples', seen.length >= 12 && !gone, gone);

  // ---- no label cut on a phone of 360 px: the cards, the levels, the guides, the brief
  await p.setViewportSize({ width: 360, height: 740 }); await wait(400);
  const cut = () => p.evaluate(() => {
    const out = [];
    for (const n of document.querySelectorAll('.sheet.in')) for (const x of n.querySelectorAll('small, .k, .vv, .lbl, .chip, .bt, .tr-h b, .tr-res, .tr-shows i, .tr-seg button, h2')) {
      if (!x.textContent.trim() || !x.getClientRects().length) continue;
      const r = x.getBoundingClientRect(), cs = getComputedStyle(x);
      if (r.width < 2) continue;
      if (((cs.overflowX !== 'visible' || cs.textOverflow === 'ellipsis') && x.scrollWidth > x.clientWidth + 1) || r.right > innerWidth + 1 || r.left < -1) out.push(x.textContent.trim().slice(0, 40));
    }
    return out;
  });
  const narrow = [];
  for (const lv of ['basic', 'intermediate', 'advanced', 'guides']) { await shut(); await p.evaluate((lv) => RP.trainui.open(lv), lv); await wait(600); const c = await cut(); if (c.length) narrow.push(lv + ': ' + c.join(' | ')); }
  for (const id of ['i1', 'a2', 'a3']) { await shut(); await p.evaluate((id) => RP.trainui.plan(id), id); await calm(); await wait(500); const c = await cut(); if (c.length) narrow.push(id + ': ' + c.join(' | ')); }
  ok('no label is cut on a phone of 360 px: the three levels, the guides, three briefs', narrow.length === 0, narrow);
}

/* 6.17.4, the larger 3D view and the measurement run (the eighth paper, 5 C and D; boards 5 and 6). The tray has a
   handle and two positions: raised it is the tray as before and the view keeps its height; lowered it is one line,
   the results, the same in every tab, and the view has the rest. The camera keeps its direction and eases to the new
   window. A tab, a card asked for from a list and the number pad raise it; a tap on the model does not. The number
   pad is as high as the tray and the tabs, so the view keeps its whole window, and the dimension being entered is
   drawn on the model. To measure has Start: every pending number on its pad, with its place, Skip, Next and Done. */
async function build6174(T) {
  const { p, wait } = T;
  const calm = () => p.waitForFunction(() => RP.app.state.res && !RP.app.state.busy && !RP.app.state.shadeDue && RP.app.state.res.shade, null, { timeout: 60000 }).then(() => wait(300));
  const shut = async () => { await p.evaluate(() => { while (RP.ui.back()) { /* every sheet */ } }); await wait(300); };
  // the camera's ease to a new window takes 420 ms. A check that read the camera 750 ms after the tap passed on the
  // build machine only while the pictures of the kinds, drawn in the background, held the check up too: without them
  // it read the camera near the start of its ease (builds 155 and 156; not reproduced here, even with the page held
  // for 900 ms after the view changed its size). So the view is waited for until it has settled, not for a time:
  // not gliding, no finger on it, and the camera, the view and the tray the same three times running, 150 ms apart.
  const rest = () => p.waitForFunction(() => !RP.cam.gliding() && !RP.cam.busy(), null, { timeout: 15000 }).catch(() => {});
  const still = async () => {
    let last = '', same = 0;
    for (let i = 0; i < 80 && same < 3; i++) {
      await wait(150);
      const cur = await p.evaluate(() => { const c = RP.cam.state(), g = (id) => document.getElementById(id); return JSON.stringify([RP.cam.gliding() || RP.cam.busy(), c.pos.map((x) => Math.round(x * 1000)), Math.round(c.yaw * 1000), Math.round(c.pitch * 1000), g('view').offsetHeight, g('tray').offsetHeight]); });
      if (cur === last && !/^\[true/.test(cur)) same++; else { same = 0; last = cur; }
    }
  };
  const lay = () => p.evaluate(() => { const g = (id) => document.getElementById(id), r = (e) => e.getBoundingClientRect(); const c = RP.cam.state(); return { view: Math.round(r(g('view')).height), viewBottom: Math.round(r(g('view')).bottom), tray: g('tray').offsetHeight, handle: g('trayHandle').offsetHeight, strip: g('trayStrip').offsetHeight, tabsTop: Math.round(r(g('tabs')).top), low: RP.app.trayLow(), fit: RP.cam.atFit(), half: (c.pos[1] - RP.app.state.res.W.house.top / 1000) * Math.tan((RP.scene.camera.fov * Math.PI) / 360), note: !g('trayNote').hidden, yaw: c.yaw, pitch: c.pitch, pos: c.pos, win: innerHeight }; });
  const near = (a, b, d) => Math.abs(a - b) <= (d == null ? 0.02 : d);
  const samePos = (a, b) => Math.hypot(a.pos[0] - b.pos[0], a.pos[1] - b.pos[1], a.pos[2] - b.pos[2]) < 0.05 && near(a.yaw, b.yaw) && near(a.pitch, b.pitch);
  const strip = () => p.evaluate(() => [...document.querySelectorAll('#trayStrip .sv-strip > *')].map((x) => x.innerText.replace(/\s+/g, ' ').trim()));
  const padNow = () => p.evaluate(() => {
    const sh = document.querySelector('.sheet.in.kpad'); if (!sh) return null;
    const r = sh.getBoundingClientRect(), v = document.getElementById('view').getBoundingClientRect(), t = (q) => { const e = sh.querySelector(q); return e ? e.textContent.trim().replace(/\s+/g, ' ') : ''; };
    const dim = document.querySelector('.overlay svg.dimv'), tag = document.querySelector('.overlay .dimt'), tr = tag ? tag.getBoundingClientRect() : null;
    return { title: t('h2'), sub: t('.sheet-head .small'), num: t('.kp-num'), over: Math.round(v.bottom - r.top), h: Math.round(r.height), keys: [...sh.querySelectorAll('.kp-k')].map((k) => k.dataset.key || '-').join(' '), go: t('.kp-k.go b') || t('.kp-k.go'), next: t('.kp-k.go small'), tall: (() => { const g = sh.querySelector('.kp-k.go.tall'), k = sh.querySelector('.kp-k[data-key="7"]'); return g && k ? Math.round(g.getBoundingClientRect().height / k.getBoundingClientRect().height * 10) / 10 : 0; })(), nextFits: (() => { const sm = sh.querySelector('.kp-k.go small'); return !sm || sm.scrollHeight <= sm.clientHeight + 1; })(), dim: !!dim, tag: tag ? tag.textContent : '', tagIn: tr ? tr.left >= v.left && tr.right <= v.right && tr.top >= v.top && tr.bottom <= v.bottom : false, wall: !!(dim && dim.querySelector('.w')), wn: dim && dim.querySelector('.wn text') ? dim.querySelector('.wn text').textContent : '', handles: document.querySelectorAll('.overlay .hd').length, low: RP.app.trayLow() };
  });
  const keyTap = (k) => p.evaluate((k) => { const b = document.querySelector('.sheet.in.kpad .kp-k[data-key="' + k + '"]'); if (!b) return false; b.click(); return true; }, k);
  const padOpen = () => p.waitForFunction(() => !!document.querySelector('.sheet.in.kpad .kp-k'), null, { timeout: 15000 }).then(() => wait(700));
  // (7.0.0: Measure now goes through what is required only, two or three numbers on a usual house: the run itself is tried here on every number of the plan that is not measured)
  const pending = () => p.evaluate(() => { const st = RP.app.state, l = RP.report.toMeasure(st.plan, RP.app.S, st.res); return { n: l.reduce((a, x) => a + (x.n || 0), 0), keys: l.map((x) => x.key) }; });
  // (7.0.0: the app itself runs through the required ones only; here all that are not measured, those named in "first" before the others)
  const runAll = async (first) => { await p.evaluate((first) => { const st = RP.app.state, at = (x) => { const i = first.indexOf(x.key); return i < 0 ? 99 : i; }, l = RP.report.toMeasure(st.plan, RP.app.S, st.res).map((x, i) => [x, i]).sort((a, b) => at(a[0]) - at(b[0]) || a[1] - b[1]).map((x) => x[0]); RP.build.runMeasure(l); }, first || []); await padOpen(); };
  let s, a, b, c;

  // ---- the tray: a handle and two positions
  await T.open('demo=1&example=house&kw=6&tab=solar'); await calm();
  await p.evaluate(() => RP.views.go({ now: true })); await wait(500);
  a = await lay();
  ok('raised: the tray with its handle is as high as the tray was, and the 3D view keeps its height', !a.low && a.handle === 16 && Math.abs(a.tray + a.handle - Math.max(270, Math.min(360, a.win * 0.39))) <= 1 && Math.abs(a.viewBottom + a.handle + a.tray - a.tabsTop) <= 1 && a.strip === 0, a);
  ok('on the Solar tab "*Estimate" stands on the handle\'s line, over the results', a.note && await p.evaluate(() => document.getElementById('trayNote').textContent === '*Estimate' && !document.querySelector('#tray .sv-top')), a.note);
  const solarStrip = await p.evaluate(() => [...document.querySelectorAll('#tray .sv-strip > *')].map((x) => x.innerText.replace(/\s+/g, ' ').trim()));
  await p.locator('#trayHandle').click(); await still();
  b = await lay();
  ok('a tap on the handle lowers the tray to one line: the 3D view gets the room', b.low && b.tray === 0 && b.strip > 40 && b.strip < 80 && Math.abs(b.view - (a.view + a.tray - b.strip)) <= 2 && b.view > a.view + 180, { raised: a.view, lowered: b.view, strip: b.strip });
  s = await strip();
  ok('the line is the results: panels, kWp, units a year*, solar access, as on the Solar tab', s.length === 4 && s.join('|') === solarStrip.join('|') && /panels$/.test(s[0]) && /kWp$/.test(s[1]) && /units a year\*$/.test(s[2]) && /solar access$/.test(s[3]) && b.note, { s, solarStrip });
  ok('the camera keeps its direction and stays fitted to the roof in the new window', near(b.yaw, a.yaw) && near(b.pitch, a.pitch) && b.fit && !samePos(a, b), { a: [a.yaw, a.pitch, a.pos], b: [b.yaw, b.pitch, b.pos] });
  s = await p.evaluate(() => { const H = RP.app.state.res.W.house, v = document.getElementById('view'); return H.poly.map((q) => RP.scene.toScreen(q[0], q[1], H.top)).every((q) => q && q[0] > 0 && q[0] < v.clientWidth && q[1] > 0 && q[1] < v.clientHeight); });
  ok('every corner of the roof is in the larger view', s === true, s);
  await p.locator('#trayHandle').click(); await still();
  c = await lay();
  ok('a tap raises it again: the view and the camera are where they were', !c.low && c.view === a.view && c.tray === a.tray && samePos(a, c), { a: a.pos, c: c.pos, view: [a.view, c.view], tray: [a.tray, c.tray], fit: c.fit, moving: await p.evaluate(() => [RP.cam.gliding(), RP.cam.busy()]) });
  ok('the handle says what a tap does', (await p.evaluate(() => document.getElementById('trayHandle').getAttribute('aria-label'))) === 'Collapse');

  // the instant the window changes the picture stays where it was (the ease is held back to see it)
  s = await p.evaluate(() => {
    const H = RP.app.state.res.W.house, at = () => RP.scene.toScreen(H.c[0], H.c[1], H.top);
    const before = at(), raf = window.requestAnimationFrame;
    window.requestAnimationFrame = () => 0;
    RP.app.trayLow(true);
    const then = at();
    window.requestAnimationFrame = raf;
    RP.app.trayLow(false); RP.app.trayLow(true);
    return { before, then };
  });
  ok('in the instant the tray moves the roof stays where it was on the screen, then the view eases', s.before && s.then && Math.hypot(s.before[0] - s.then[0], s.before[1] - s.then[1]) < 12, s);
  await still();

  // ---- lowered: the same line in every tab; what raises the tray and what does not
  for (const tab of ['build', 'sun', 'share']) {
    await p.locator('#tabs [data-tab="' + tab + '"]').click(); await still();
    a = await lay();
    await p.locator('#trayHandle').click(); await still();
    b = await lay(); s = await strip();
    ok(tab + ': a tab raises a lowered tray; lowered again it shows the same line of results', !a.low && b.low && s.join('|') === solarStrip.join('|') && b.note, { raised: a.low, lowered: b.low, s });
  }
  await p.locator('#tabs [data-tab="share"]').click(); await still();
  ok('a tap on the tab that is open raises it too', !(await lay()).low);
  await p.locator('#tabs [data-tab="solar"]').click(); await still();
  await p.locator('#trayHandle').click(); await still();
  a = await lay();
  const tb = await p.evaluate(() => { const g = RP.app.state.res.ours[0], n = g.foot.length; return { id: g.id, at: [g.foot.reduce((x, v) => x + v[0], 0) / n, g.foot.reduce((x, v) => x + v[1], 0) / n, g.base + 1200] }; });
  const tp = await T.scr(tb.at[0], tb.at[1], tb.at[2]);
  await T.tap(tp[0], tp[1]); await wait(500);
  b = await lay(); s = await T.st();
  ok('a table tapped on the model is selected and the tray stays lowered: it is moved with the whole roof in view', b.low && s.sel && s.sel.kind === 'table' && b.view === a.view && (await strip()).length === 4, { low: b.low, sel: s.sel });
  // a drag of the handle up raises it: the card of the table
  const hb = await p.locator('#trayHandle').boundingBox();
  await T.drag(hb.x + hb.width / 2, hb.y + 8, hb.x + hb.width / 2, hb.y - 140, 8); await still();
  b = await lay();
  ok('a drag of the handle up raises the tray: the card of the table selected', !b.low && /^Table 1/.test(await p.evaluate(() => document.querySelector('#tray').innerText.trim())), b.low);
  const hb2 = await p.locator('#trayHandle').boundingBox();
  await T.drag(hb2.x + hb2.width / 2, hb2.y + 8, hb2.x + hb2.width / 2, hb2.y + 150, 8); await still();
  ok('and a drag down lowers it', (await lay()).low);
  await p.evaluate(() => RP.app.select(null)); await wait(300);
  await p.evaluate((id) => RP.app.select({ kind: 'table', id }), tb.id); await still();
  ok('a card asked for from a list raises the tray', !(await lay()).low && (await T.st()).sel.kind === 'table');
  await p.evaluate(() => RP.app.select(null)); await wait(300);

  // the view the person set: lowered and raised it comes back to the same place, and never turns
  const vb = await p.locator('#view').boundingBox();
  await T.drag(vb.x + 150, vb.y + 200, vb.x + 235, vb.y + 228, 8); await wait(400); await rest();
  a = await lay();
  await p.locator('#trayHandle').click(); await still();
  b = await lay();
  await p.locator('#trayHandle').click(); await still();
  c = await lay();
  ok('a view the person set: no longer a fit, it keeps its direction when the tray is lowered and comes back to the same place', !a.fit && near(b.yaw, a.yaw) && near(b.pitch, a.pitch) && !samePos(a, b) && samePos(a, c), { a: a.pos, b: b.pos, c: c.pos, fit: [a.fit, b.fit, c.fit], moving: await p.evaluate(() => [RP.cam.gliding(), RP.cam.busy()]) });
  // Plan: fitted from above in both windows
  await p.evaluate(() => { const bt = [...document.querySelectorAll('#viewBar button')].find((x) => /Plan/.test(x.textContent)); if (bt) bt.click(); }); await wait(900); await rest(); await wait(200);
  a = await lay();
  await p.locator('#trayHandle').click(); await still();
  b = await lay();
  ok('Plan: looking straight down in both windows, nearer in the short one', a.fit && b.fit && near(a.yaw, 0) && near(b.yaw, 0) && near(a.pitch, b.pitch) && b.half > a.half + 0.5, { a: a.half, b: b.half, bar: await p.evaluate(() => !!document.querySelector('#viewBar')) });
  await p.locator('#trayHandle').click(); await still();

  // ---- the number pad: as high as the tray and the tabs, the dimension on the model
  await T.open('demo=1&sel=b:mumty'); await calm();
  a = await lay();
  s = await p.evaluate(() => document.querySelectorAll('.overlay .hd').length);
  await T.cell('Height').click(); await padOpen();
  b = await padNow();
  ok('the pad of a number alone: over the tray and the tabs only, the 3D view keeps its whole window', b && b.title === 'Height of the staircase headroom' && b.over <= 2 && b.over >= 0 && b.h >= a.tray + a.handle + 40, b);
  ok('its keys: the digits, 00 for a number in mm, Done two keys wide', b.keys === '7 8 9 del 4 5 6 00 1 2 3 - - 0 done' && b.go === 'Done' && (await p.evaluate(() => { const g = document.querySelector('.sheet.in .kp-k.go'), k = document.querySelector('.sheet.in .kp-k[data-key="0"]'); return g.getBoundingClientRect().width > k.getBoundingClientRect().width * 1.8; })), b.keys);
  ok('the dimension being entered is drawn on the model with its number, inside the view', b.dim && b.tag === '2,400' && b.tagIn, b);
  ok('while it is drawn the handles of the thing are off the model', s > 0 && b.handles === 0, { before: s, now: b.handles });
  for (const k of ['2', '7', '00']) await keyTap(k);
  await wait(300);
  b = await padNow();
  ok('00 enters two noughts; the dimension on the model carries the number as it stands on the pad', b.num === '2,700 mm' && b.tag === '2,700', b);
  await keyTap('done'); await calm();
  s = await T.blocks();
  ok('Done keeps it, and the handles come back', s.find((w) => w.kind === 'mumty').h === 2700 && !(await padNow()) && (await p.evaluate(() => document.querySelectorAll('.overlay .hd').length)) > 0 && !(await p.evaluate(() => !!document.querySelector('.overlay svg.dimv'))));
  // a distance from a wall: the wall's line and its number
  await T.cell('From wall 3').click(); await padOpen();
  b = await padNow();
  ok('a distance from a wall: the wall it is taken from is drawn with its number', b.dim && b.wall && b.wn === '3' && b.over <= 2, b);
  // a touch on the model closes a pad that stands alone
  await p.mouse.click(vb.x + 120, vb.y + 150); await wait(500);
  ok('a touch on the model closes a pad that stands alone', !(await padNow()));
  // with the tray lowered the pad raises it first
  await p.evaluate(() => RP.app.select(null)); await wait(200);
  await p.locator('#trayHandle').click(); await still();
  a = await lay();
  await p.evaluate(() => RP.ui.pad({ title: 'Height', value: 500, min: 0, max: 9000, onDone: () => {} })); await padOpen(); await still();
  b = await padNow();
  ok('the pad never stands over a lowered tray: the tray is raised first, the view is the window the pad leaves', a.low && b && !b.low && b.over <= 2 && b.over >= 0, { was: a.low, b });
  await shut();

  // ---- To measure: Start, the run
  await T.open('demo=1'); await calm();
  const p0 = await pending();
  const nb2 = await p.evaluate(() => RP.app.state.res.W.list.find((x) => x.label === 'Neighbour 2').id);
  await p.waitForFunction(() => RP.app.needs(), null, { timeout: 60000 });
  await p.evaluate(() => RP.share.toMeasure()); await wait(700);
  s = await p.evaluate(() => { const bt = document.querySelector('.sheet.in [data-act="run"]'); return { text: bt ? bt.textContent.trim() : '', rows: document.querySelectorAll('.sheet.in [data-measure]').length, n: RP.app.needs().n, std: RP.app.needs().standard.length }; });
  ok('Standard values used: a row for each, and Measure now with the count of what is required', s.text === 'Measure now · ' + s.n + ' required' && s.n > 0 && s.rows === s.std && s.rows > 5, s);
  await p.locator('.sheet.in [data-act="run"]').click(); await padOpen();
  a = await padNow();
  ok('Measure now opens the first required number on its pad, with its place in the run and how it stands now', new RegExp('^1 of ' + s.n + ' · .*±').test(a.sub) && a.over <= 2 && a.dim, a);
  await shut(); await wait(400);
  const order = await p.evaluate((nb2) => { const st = RP.app.state, H = st.res.W.house.id, l = RP.report.toMeasure(st.plan, RP.app.S, st.res); return [l.find((x) => x.id === nb2 && x.what === 'height'), l.find((x) => x.id === nb2 && x.what === 'pos'), l.find((x) => x.id === H && x.what === 'parapet')].map((x) => x && x.key); }, nb2);
  await runAll(order);
  a = await padNow();
  // (7.0.0: the chips of the floors stand in the second line of the head; the place in the run beside the name then)
  ok('the first number of all that are not measured', a.title === 'Height of Neighbour 2 1 of ' + p0.n && a.over <= 2, a);
  ok('the run\'s keys: Skip, Next two rows high with the name of the number that follows, 0, 00 and Done', a.keys === '7 8 9 del 4 5 6 skip 1 2 3 done 0 00 stop' && a.go === 'Next' && a.next.length > 8 && a.tall >= 1.9 && a.nextFits, a);
  ok('the dimension of the first number is on the model', a.dim && a.tag === a.num.replace(/ mm$/, '') && a.tagIn && a.handles === 0, a);
  // a touch on the model does not end a run
  const vb2 = await p.locator('#view').boundingBox();
  await p.mouse.click(vb2.x + 60, vb2.y + 120); await wait(500);
  ok('in a run a touch on the model does not close the pad', !!(await padNow()));
  const nextName = a.next;
  await keyTap('skip'); await wait(400); await padOpen();
  b = await padNow();
  s = await pending();
  ok('Skip leaves the number as it is and opens the next: the one the Next key named', b.title === nextName && /^2 of /.test(b.sub) && s.n === p0.n && s.keys.join() === p0.keys.join(), { b, n: s.n });
  ok('a gap from the house: drawn from the wall it is taken from, with that wall\'s number', b.dim && b.wall && /^[1-9]$/.test(b.wn), b);
  for (const k of ['2', '5', '00']) await keyTap(k);
  await wait(250);
  const third = (await padNow()).next;
  await keyTap('done'); await wait(400); await padOpen();
  c = await padNow();
  s = await pending();
  const gap = await p.evaluate(() => { const W = RP.app.state.res.W, w = W.list.find((x) => x.label === 'Neighbour 2'); return w ? RP.plan.wallDists(W, w).map((d) => Math.round(d.d)) : null; });
  ok('Next keeps the number: it is in the plan, its row has left the list, and the next number is open', gap.includes(2500) && s.n === p0.n - 1 && p0.keys.includes('pos:' + nb2) && !s.keys.includes('pos:' + nb2) && c.title === third && /^3 of /.test(c.sub), { gap, n: s.n, c });
  // feet and inches in a run: one key, the feet mark and then the half inch
  await p.evaluate(() => [...document.querySelectorAll('.sheet.in .kp-seg button')].find((x) => /ft/.test(x.textContent)).click()); await wait(300);
  a = await p.evaluate(() => document.querySelector('.sheet.in .kp-k[data-key="ft"]').textContent);
  for (const k of ['3', 'ft', '6', 'ft']) await keyTap(k);
  await wait(250);
  b = await padNow();
  ok('feet and inches in a run: one key, the feet mark first and the half inch after it', a === "ft '" && b.num === '3\' 6½"' && (await p.evaluate(() => document.querySelector('.sheet.in .kp-k[data-key="ft"]').textContent)) === '½', { a, num: b.num });
  await keyTap('del'); await wait(200);
  // Done: this number is kept and the run ends
  await keyTap('stop'); await wait(1300);
  await p.evaluate(() => { RP.ui.lastUnit = 'mm'; });
  s = await p.evaluate(() => ({ pad: !!document.querySelector('.sheet.in.kpad'), toast: (document.querySelector('.toast') || {}).textContent, sel: RP.app.state.sel, par: RP.app.state.res.W.house.b.par ? RP.app.state.res.W.house.b.par.h : null, m: !!(RP.app.state.res.W.house.b.m && RP.app.state.res.W.house.b.m.par) }));
  ok('Done keeps the number on the pad (3 ft 6 in, 1,067 mm) and ends the run, with what was entered and skipped', !s.pad && s.toast === '2 measurements entered, 1 skipped.' && s.par === 1067 && s.m && s.sel && s.sel.kind === 'block', s);

  // closing a pad ends the run and keeps nothing; a chip of the pad goes on to the next number
  await wait(2600);
  const p1 = await pending();
  await runAll(order);
  // on to the first height counted in floors (the order of the list follows what was entered)
  let skips = 0;
  for (; skips < 12; skips++) { a = await padNow(); if (await p.evaluate(() => [...document.querySelectorAll('.sheet.in .kp-pre .chip')].some((x) => x.textContent.trim() === 'G+3'))) break; await keyTap('skip'); await wait(400); await padOpen(); }
  s = await p.evaluate(() => { const k = document.querySelector('.sheet.in .kp-pre.grid .kp-lk'), l = document.querySelector('.sheet.in .kp-link'); return { short: k ? k.textContent : '', line: !!l }; });
  ok('the floor height stands beside the chips of the floors, one line less', /^Height of /.test(a.title) && s.short === 'Floor 3,200' && !s.line, { s, title: a.title });
  const tall = a.title.replace(/^Height of /, '').replace(/ \d+ of \d+$/, '');
  await p.evaluate(() => [...document.querySelectorAll('.sheet.in .kp-pre .chip')].find((x) => x.textContent.trim() === 'G+3').click()); await wait(500); await padOpen();
  b = await padNow();
  const place = (x) => Number((/(\d+) of \d+/.exec(x.title + ' ' + x.sub) || [])[1]);
  ok('a chip of the pad (G+3) is kept and the run goes on', place(b) === place(a) + 1 && (await p.evaluate((label) => (RP.app.state.res.W.list.find((x) => x.label === label) || { b: {} }).b.floors, tall)) === 4, { a: a.sub, b: b.sub, tall });
  for (const k of ['9', '9']) await keyTap(k);
  await p.locator('.sheet.in.kpad .cb').click(); await wait(1200);
  s = await p.evaluate(() => ({ pad: !!document.querySelector('.sheet.in.kpad'), toast: (document.querySelector('.toast') || {}).textContent }));
  ok('the cross ends the run and keeps nothing of the number on the pad', !s.pad && /^1 measurement entered(, \d+ skipped)?\.$/.test(s.toast || '') && (await pending()).n === p1.n, { s, n: (await pending()).n, was: p1.n });
  await wait(700);

  // ---- the whole run, on a plan with few numbers: to its end nothing stays selected, the view back on the roof
  await T.open('demo=1&example=house'); await calm();
  const q0 = await pending();
  s = q0.n ? 'run' : '';
  let steps = 0, last = null, overMax = 0, ends = [];
  const noDim = [];
  if (s) {
    await runAll();
    for (; steps < 40; steps++) {
      await wait(350);
      const open = await p.waitForFunction(() => !!document.querySelector('.sheet.in'), null, { timeout: 6000 }).then(() => true, () => false);
      if (!open) break;
      await wait(500);
      const x = await padNow();
      if (x) { last = x; overMax = Math.max(overMax, x.over); if (!x.dim) noDim.push(x.title); const m = /(\d+) of (\d+)/.exec(x.title + ' ' + x.sub); if (m && m[1] === m[2]) ends.push(x.go + ' ' + x.keys.split(' ').pop()); await keyTap('done'); }
      else await p.evaluate(() => { const k = document.querySelector('.sheet.in [data-act="skip"]'); if (k) k.click(); });
    }
  }
  await wait(1200);
  a = await p.evaluate(() => ({ toast: (document.querySelector('.toast') || {}).textContent, sel: RP.app.state.sel, fit: RP.cam.atFit(), sheet: !!document.querySelector('.sheet.in') }));
  ok('a run gone through to its end: on the last number the tall key is Done and there is no second one; no pad stood over the view, every number had its dimension', steps >= 2 && last && ends.length === 1 && ends[0] === 'Done -' && overMax <= 6 && noDim.length === 0, { start: s, steps, ends, overMax, noDim });
  ok('at its end nothing stays selected and the view is back on the whole roof', !a.sheet && !a.sel && a.fit && /^\d+ measurements? entered/.test(a.toast || ''), a);

  // (the numbers of a thing just placed run the same way: flows/adding700.cjs, digits700.cjs)

  // ---- a narrow phone: the pad of a run with its chips is not cut
  await p.setViewportSize({ width: 360, height: 740 }); await wait(400);
  await T.open('demo=1&sheet=run'); await calm(); await padOpen();
  a = await padNow();
  s = await p.evaluate(() => { const out = []; // (7.0.0: what is written on it, not the wider area for the finger that a key has)
    const cut = (x) => { const g = document.createRange(); g.selectNodeContents(x); const q = g.getBoundingClientRect(), r = x.getBoundingClientRect(); return q.width > 0 && (q.left < r.left - 1 || q.right > r.right + 1); };
    for (const x of document.querySelectorAll('.sheet.in.kpad h2, .sheet.in.kpad .kp-k, .sheet.in.kpad .chip, .sheet.in.kpad .kp-lk, .sheet.in.kpad .kp-seg button, .sheet.in.kpad .kp-num, .sheet.in.kpad .kp-conv')) { const r = x.getBoundingClientRect(); if (r.right > innerWidth + 1 || r.left < -1 || cut(x)) out.push(x.textContent.trim().slice(0, 30)); } return out; });
  ok('on a phone of 360 px the pad of a run is whole: no key, chip or number cut, the pad within a few px of the tray', s.length === 0 && a.over <= 8 && a.nextFits, { cut: s, over: a.over, nextFits: a.nextFits, next: a.next });
  await shut();
}

/* 6.17.5, Home by today's visits (the eighth paper, 5 E; board 7), on the fake Arka. Home lists today's site visits
   first: a visit of a lead today and a technical survey asked of this person today, by time, each with Start plan
   (no plan of the lead on the phone) or Open plan. Every plan carries its status: Draft with the measurements
   pending, Ready, Shared. The list of visits is kept on the phone and shown without a network. App settings opens
   with Pending setup while something is not set. */
async function build6175(T) {
  const { p, wait } = T;
  const S = fakeArka();
  // a survey asked for tomorrow: not a visit of today
  const lead4 = { id: '0b8c6a52-4444-4c3e-9d1a-000000000004', code: 'AG1061', name: 'Anil Verma', phone: '9811199904', area: 'Shastripuram', address: 'Shastripuram, Agra', stage: 'visit', status: 'open' };
  S.leads.push(Object.assign({}, lead4, { visit_today: null, survey_at: new Date(Date.now() + 26 * 3600 * 1000).toISOString() }));
  S.facts[lead4.id] = Object.assign({}, lead4, { phones: ['9811199904'], floors: 2, works: true, requirement: null });
  await p.addInitScript(() => { window.SURYAX_ARKA = { url: 'https://arka.test/', key: 'sb_publishable_test' }; });
  await p.route('https://arka.test/**', (route) => arkaRoute(route, S));
  const visits = () => p.evaluate(() => { const v = document.querySelector('#homeBody [data-home="visits"]'); if (!v || v.hidden) return null; return { head: [...v.querySelectorAll('.lbl span')].map((x) => x.textContent), rows: [...v.querySelectorAll('.hv-c')].map((r) => ({ code: r.dataset.visit, time: r.querySelector('.hv-t').innerText.replace(/\s+/g, ' ').trim(), name: r.querySelector('.t').textContent, sub: r.querySelector('.s').textContent, act: r.querySelector('.hv-b').textContent, how: r.querySelector('.hv-b').dataset.act })), cap: (v.querySelector('.cap') || {}).textContent || '', first: (() => { const pl = document.querySelector('#homeBody [data-home="plans"]'), su = document.querySelector('#homeBody [data-home="sun"]'); return (!pl || !!(v.compareDocumentPosition(pl) & 4)) && !!su && !!(su.compareDocumentPosition(v) & 4); })(), day: (document.getElementById('homeDay') || {}).textContent || '', hi: [...document.querySelectorAll('#homeBody .hero h1 b')].map((x) => x.textContent).join(' '), date: (document.getElementById('homeDate') || {}).textContent || '', me: document.getElementById('homeMenu').textContent, sync: document.getElementById('homeSync').hidden ? '' : document.getElementById('homeSync').dataset.sync }; });
  const plansNow = () => p.evaluate(() => ({ heads: [...document.querySelectorAll('#homeBody > .lbl')].map((x) => (x.querySelector('span') ? [...x.querySelectorAll('span')].map((y) => y.textContent).join(' | ') : x.textContent)), rows: [...document.querySelectorAll('#homeBody .c.plan')].map((r) => ({ id: r.dataset.plan, t: r.querySelector('.t').textContent, s: r.querySelector('.s').textContent, status: (r.querySelector('.tg[data-status]') || { dataset: {} }).dataset.status || '', text: (r.querySelector('.tg[data-status]') || {}).textContent || '', under: (r.querySelector('[data-under]') || {}).textContent || '' })) }));
  let s, a;
  // FINGERS_SHOTS=<folder>: a picture of Home and of App settings at each stage (the emulator's build opens on the
  // login screen, so Home with visits is looked at from here)
  const snap = async (name) => { if (process.env.FINGERS_SHOTS) await p.screenshot({ path: path.join(process.env.FINGERS_SHOTS, 'home-' + name + '.png') }); };
  await p.goto(BASE);
  await p.waitForFunction(() => window.RP && RP.app && RP.app.state.screen === 'login');
  await wait(300);
  await p.locator('#login input[type=tel]').fill('9811100001');
  await p.locator('#login .lg-pw input').fill('arka123456');
  await p.locator('#login [data-go=login]').click();
  await p.waitForFunction(() => RP.app.state.screen === 'home', null, { timeout: 15000 });
  await p.waitForFunction(() => { const v = document.querySelector('#homeBody [data-home="visits"]'); return v && !v.hidden && v.querySelectorAll('.hv-c').length > 0; }, null, { timeout: 15000 }).catch(() => null);
  // (the login has gone over into Home: the card of the greeting is back in its place)
  await p.waitForFunction(() => !RP.motion.opening.running(), null, { timeout: 15000 }).catch(() => null);
  await wait(400);

  // ---- Site visits today, first on Home
  s = await visits();
  ok('Home: Today with the count of the site visits, after the sun and before the plans (6.18.1; to 6.17.5 the head was Site visits today)', s && s.head[0] === 'Today' && s.head[1] === '2 site visits' && s.first, s);
  // 6.19.1: the greeting by the first name, the date, and the next site visit by the phone's clock (a full hour without
  // its minutes); the person's initials and the sync state in the head
  const short = (t) => t.replace(':00 ', ' '), nowMin = await p.evaluate(() => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); });
  const minOf = (t) => { const m = /^(\d+):(\d+) (am|pm)$/.exec(t); return ((Number(m[1]) % 12) + (m[3] === 'pm' ? 12 : 0)) * 60 + Number(m[2]); };
  const left = s ? s.rows.filter((r) => minOf(r.time) > nowMin) : [], line = left.length === 2 ? 'First site visit at ' + short(left[0].time) : left.length === 1 ? 'Next site visit at ' + short(left[0].time) : 'No more site visits today';
  ok('the greeting by the first name, the date with the place, and the next site visit of the day', s && /^(Good (morning|afternoon|evening)|Happy [A-Z].+|Merry Christmas), [A-Z][a-z]+$/.test(s.hi) && / \u00b7 Agra$/.test(s.date) && s.day === line, s && { hi: s.hi, date: s.date, day: s.day, line });
  ok('the head carries the person\'s initials and the sync state, Synced', s && /^[A-Z]{1,2}$/.test(s.me) && s.sync === 'ok', s && { me: s.me, sync: s.sync });
  await p.locator('#homeMenu').click(); await wait(600);
  const menu = await p.evaluate(() => { const sh = [...document.querySelectorAll('.sheet.in')].pop(); return sh ? { title: sh.querySelector('.sheet-head h2').textContent, rows: [...sh.querySelectorAll('button.c .t')].map((x) => x.textContent) } : null; });
  ok('a tap on the initials: the menu under the person\'s name, with Training, App settings and Log out', menu && /^[A-Z][a-z]+ [A-Z][a-z]+$/.test(menu.title) && ['Plans in Arka', 'Training', 'App settings', 'Log out'].every((x) => menu.rows.includes(x)) && menu.rows[menu.rows.length - 1] === 'Log out', menu);
  await p.evaluate(() => RP.ui.back()); await wait(400);
  ok('today\'s visit and the technical survey asked for today, by time; a survey of tomorrow is not listed', s && s.rows.length === 2 && s.rows[0].code === 'AG1042' && /^11[:.]30 am$/i.test(s.rows[0].time) && s.rows[0].name === 'Surya Prakash' && s.rows[0].sub === 'AG1042 · Kamla Nagar' && s.rows[1].code === 'AG1050' && /^2[:.]30 pm$/i.test(s.rows[1].time) && s.rows[1].sub === 'AG1050 · Sikandra · Survey', s && s.rows);
  ok('a lead with no plan on the phone: Start plan; nothing said about being offline', s && s.rows.every((r) => r.act === 'Start plan' && r.how === 'startplan') && !s.cap, s && s.rows);
  await snap('1-visits');
  // Start plan: the New plan form of that lead, one tap from Home
  await p.locator('#homeBody .hv-c[data-visit="AG1042"] .hv-b').click(); await wait(900);
  if (await p.evaluate(() => !!document.querySelector('.sheet.in [data-act="start"]'))) { await p.locator('.sheet.in [data-act="start"]').click(); await wait(900); }
  await p.waitForFunction(() => RP.app.state.screen === 'edit' && document.querySelector('#tray [data-pick="concrete"]'), null, { timeout: 30000 }); await wait(400);
  a = await p.evaluate(() => { const s = RP.app.state.plan; return { name: s.site.customer, lead: s.lead && s.lead.code }; });
  ok('Start plan begins the plan of that lead, filled from Arka', a.name === 'Surya Prakash' && a.lead === 'AG1042', a);
  await p.locator('#tray [data-pick="concrete"]').click(); for (let i = 0; i < 4; i++) await T.num(null);
  await T.laid();
  const made = await p.evaluate(() => ({ id: RP.app.state.plan.id, lead: RP.app.state.plan.lead && RP.app.state.plan.lead.code, low: RP.app.trayLow() }));
  ok('the plan is on the lead and opens with its tray raised', made.lead === 'AG1042' && made.low === false, made);
  // Quick start may be over the plan: closed, then Home
  await p.evaluate(() => { while (RP.ui.back()) { /* every sheet */ } }); await wait(300);
  await p.evaluate(() => RP.app.save(true)); await wait(300);
  await p.evaluate(() => RP.app.showHome());
  await p.waitForFunction(() => RP.app.state.screen === 'home' && document.querySelectorAll('#homeBody .hv-c').length > 0, null, { timeout: 15000 }); await wait(700);
  s = await visits();
  ok('the visit of a lead with a plan on the phone: Open plan, and the plan\'s status', s && s.rows[0].act === 'Open plan' && s.rows[0].how === 'openplan' && s.rows[0].sub === 'AG1042 · Kamla Nagar · Draft' && s.rows[1].act === 'Start plan', s && s.rows);
  a = await plansNow();
  ok('the plans: a head with their count, each plan with its status; a Draft with its measurements pending', a.heads.join(';') === 'Plans | 1 of 1' && a.rows.length === 1 && a.rows[0].status === 'draft' && a.rows[0].text === 'Draft' && /^\d+ pending$/.test(a.rows[0].under), a);
  await p.locator('#homeBody .hv-c[data-visit="AG1042"] .hv-b').click();
  await p.waitForFunction(() => RP.app.state.screen === 'edit' && RP.app.state.res && !RP.app.state.busy, null, { timeout: 30000 }); await wait(600);
  ok('Open plan opens that plan', (await p.evaluate(() => RP.app.state.plan.id)) === made.id);

  // ---- Ready and Shared: plans as their last save left them
  await p.evaluate(async (id) => {
    const base = await RP.store.loadPlan(id), now = new Date().toISOString();
    const mk = (pid, name, sum, shared) => Object.assign(JSON.parse(JSON.stringify(base)), { id: pid, lead: null, updated: now, summary: Object.assign({ kwp: 3.48, panels: 6 }, sum), shared: shared || undefined, site: Object.assign({}, base.site, { customer: name, title: '' }) });
    await RP.store.savePlan(mk('p-ready', 'Anita Ready', { state: 'measured', to_measure: 0 }));
    await RP.store.savePlan(mk('p-shared', 'Mohit Shared', { state: 'measured', to_measure: 0 }, { at: '2026-12-21T10:00:00.000Z', of: now }));
    // shared, then changed: its stamp is no longer the one the PDF went out with
    await RP.store.savePlan(mk('p-changed', 'Rita Changed', { state: 'measured', to_measure: 0 }, { at: '2026-12-21T10:00:00.000Z', of: '2026-12-20T08:00:00.000Z' }));
  }, made.id);
  await p.evaluate(() => RP.app.showHome());
  await p.waitForFunction(() => RP.app.state.screen === 'home' && document.querySelectorAll('#homeBody .c.plan').length >= 4, null, { timeout: 15000 }); await wait(500);
  a = await plansNow();
  const by = (id) => a.rows.find((r) => r.id === id) || {};
  ok('a plan measured whole is Ready, with its day', by('p-ready').status === 'ready' && by('p-ready').text === 'Ready' && /^\d+ \w+$/.test(by('p-ready').under), by('p-ready'));
  ok('a plan whose design PDF went out as it stands is Shared, with the day it was shared', by('p-shared').status === 'shared' && by('p-shared').text === 'Shared' && by('p-shared').under === '21 Dec', by('p-shared'));
  ok('changed since it was shared, it is Ready again', by('p-changed').status === 'ready', by('p-changed'));
  ok('the count of the plans stands at the head, and each filter says its own', a.heads.join(';') === 'Plans | 4 of 4' && (await p.evaluate(() => [...document.querySelectorAll('#homeBody .hm-f .chip')].map((x) => x.dataset.filter + ':' + x.dataset.n).join())) === 'all:4,draft:' + a.rows.filter((r) => r.status === 'draft').length + ',ready:' + a.rows.filter((r) => r.status === 'ready').length + ',shared:' + a.rows.filter((r) => r.status === 'shared').length + ',loose:3', a.heads);
  // 6.18.1: Not linked is a filter with its count (to 6.17.5 a group of its own under a head)
  const tagsOf = () => p.evaluate(() => [...document.querySelectorAll('#homeBody .c.plan')].map((r) => [...r.querySelectorAll('.tg')].map((t) => t.textContent).join('+')));
  const allTags = await tagsOf();
  await p.locator('#homeBody .hm-f .chip[data-filter="loose"]').click(); await wait(400);
  const looseTags = await tagsOf();
  ok('in the list a plan without a lead says Not linked; under the filter Not linked the three rows do not say it again', allTags.filter((x) => /Not linked/.test(x)).length === 3 && looseTags.length === 3 && !looseTags.some((x) => /Not linked/.test(x)) && (await p.evaluate(() => document.querySelector('#homeBody [data-home="plans"] .hv-d').textContent)) === '3 of 4', { allTags, looseTags });
  await p.locator('#homeBody .hm-f .chip[data-filter="all"]').click(); await wait(300);
  await snap('2-plans');
  // the mark is set when the design PDF is shared, and is the phone's own: no new version for Arka
  await p.evaluate(() => RP.arka.flush()); await wait(500);
  const saves0 = S.saves.length;
  await p.evaluate((id) => RP.app.openPlan(id), made.id);
  await p.waitForFunction(() => RP.app.state.screen === 'edit' && RP.app.state.res && !RP.app.state.busy, null, { timeout: 30000 }); await wait(400);
  s = await p.evaluate(async () => { const pl = RP.app.state.plan; pl.shared = { at: new Date().toISOString(), of: pl.updated }; await RP.app.save(true); await RP.arka.flush(); const r = (await RP.store.listPlans()).find((x) => x.id === pl.id); return { shared: !!r.shared }; });
  await wait(600);
  ok('the mark that a PDF was shared is kept on the phone and is no change of the plan for Arka', s.shared && S.saves.length === saves0, { s, saves: S.saves.length, saves0 });
  await p.evaluate(() => RP.app.change((pl) => { pl.site.title = 'Option 2'; })); await wait(300);
  await p.evaluate(() => RP.app.save(true)); await wait(300);
  ok('a change of the plan after it: no longer shared', (await p.evaluate(async () => { const pl = RP.app.state.plan; return !!(await RP.store.listPlans()).find((x) => x.id === pl.id).shared; })) === false);

  // ---- with no network: the visits kept on the phone, said to be so
  await p.context().setOffline(true);
  await p.evaluate(() => RP.app.showHome());
  await p.waitForFunction(() => RP.app.state.screen === 'home' && document.querySelectorAll('#homeBody .hv-c').length > 0, null, { timeout: 15000 }).catch(() => null); await wait(600);
  s = await visits();
  ok('with no network Home still lists today\'s visits, from the list kept on the phone, and says as of when', s && s.rows.length === 2 && /^Offline\. Site visits as of \d+ \w+, \d+[:.]\d+ [ap]m\.$/i.test(s.cap), s);
  await snap('3-offline');
  await p.context().setOffline(false);

  // ---- App settings: Pending setup first, while something is not set
  await p.evaluate(() => RP.share.settings()); await wait(600);
  const pend = () => p.evaluate(() => { const sh = document.querySelector('.sheet.in'), l = sh.querySelector('.lbl[data-group="pending"]'); return { first: !!l && sh.querySelector('.sheet-body').firstElementChild === l, head: l ? [...l.querySelectorAll('span')].map((x) => x.textContent) : [], rows: [...sh.querySelectorAll('[data-pending]')].map((r) => r.dataset.pending + ': ' + r.querySelector('.t').textContent + ' / ' + r.querySelector('.s').textContent), groups: [...sh.querySelectorAll('.lbl:not([data-group])')].map((x) => x.textContent) }; });
  s = await pend();
  await snap('4-pending');
  ok('App settings opens with Pending setup: Column spacing on the supplier\'s values, the address of the design link not set', s.first && s.head.join('|') === 'Pending setup|2 items' && s.rows.join(';') === 'spacing: Column spacing / Supplier values in use. Company values not confirmed.;designpage: Design link / Address not set. Required for the design link.' && s.groups.join() === 'Equipment,Defaults,Company settings,Design rules,Documents,Device', s);
  await p.locator('.sheet.in [data-pending="spacing"]').click(); await wait(700);
  a = await p.evaluate(() => { const b = document.querySelector('.sheet.in [data-act="confirm"]'); if (b) b.scrollIntoView({ block: 'center' }); return b ? b.textContent : ''; });
  await wait(200); await snap('4b-confirm');
  await p.locator('.sheet.in [data-act="confirm"]').click(); await wait(500);
  ok('Column spacing: the supplier\'s values are confirmed for the company with one button, which then goes', /^Confirm .+'s values$/.test(a) && (await p.evaluate(() => !document.querySelector('.sheet.in [data-act="confirm"]') && RP.app.S.spacingOk === true)), a);
  await p.evaluate(() => { RP.ui.back(); }); await wait(500);
  await p.evaluate(() => { while (RP.ui.back()) { /* every sheet */ } }); await wait(300);
  await p.evaluate(() => RP.share.settings()); await wait(600);
  s = await pend();
  ok('one item left', s.head.join('|') === 'Pending setup|1 item' && s.rows.length === 1 && /^designpage/.test(s.rows[0]), s);
  await p.evaluate(() => { RP.app.S.designPage = 'design.example.in'; RP.app.saveSettings(); while (RP.ui.back()) { /* every sheet */ } }); await wait(300);
  await p.evaluate(() => RP.share.settings()); await wait(600);
  s = await pend();
  ok('with everything set there is no Pending setup', !s.first && s.rows.length === 0 && s.groups.join() === 'Equipment,Defaults,Company settings,Design rules,Documents,Device', s);
  await p.evaluate(() => { while (RP.ui.back()) { /* every sheet */ } }); await wait(300);

  // ---- a narrow phone: no name, place or button of a visit is cut off the screen
  await p.setViewportSize({ width: 360, height: 740 }); await wait(300);
  await p.evaluate(() => RP.app.showHome());
  await p.waitForFunction(() => RP.app.state.screen === 'home' && document.querySelectorAll('#homeBody .hv-c').length > 0, null, { timeout: 15000 }).catch(() => null); await wait(600);
  s = await p.evaluate(() => { const out = []; for (const x of document.querySelectorAll('#homeBody .hv-b, #homeBody .hv-t, #homeBody .tg, #homeBody [data-under], #homeBody .hv-d')) { const r = x.getBoundingClientRect(); if (r.right > innerWidth + 1 || r.left < -1 || r.width < 8) out.push(x.textContent.trim().slice(0, 30)); } return out; });
  await snap('5-narrow');
  ok('on a phone of 360 px the time, the button, the status and the count of each row are whole', s.length === 0, s);
}

/* 6.18.0 (the eleventh paper, sections 2, 5 and 7): structures named by their height with their availability, the
   existing panels of the customer's own house drawn as panels, the icons of the tabs two-tone (the last in build6171) */
async function build6180(T) {
  const { p, wait } = T;
  const calm = () => p.waitForFunction(() => RP.app.state.res && !RP.app.state.busy && !RP.app.state.shadeDue, null, { timeout: 60000 }).then(() => wait(300));
  const shut = async () => { for (let i = 0; i < 8 && await p.evaluate(() => RP.ui.sheetOpen()); i++) { await p.evaluate(() => RP.ui.back()); await wait(260); } };
  await T.open('demo=1&tab=solar'); await calm();
  const cell = () => p.evaluate(() => { const c = document.querySelector('#tray .sv-cell[data-cell="structure"]'); return c ? c.querySelector('b').textContent + ' | ' + c.querySelector('i').textContent : null; });
  const openStructure = async () => { await shut(); await p.evaluate(() => document.querySelector('#tray .sv-cell[data-cell="structure"]').click()); await wait(900); };
  const read = () => p.evaluate(() => {
    const s = [...document.querySelectorAll('.sheet.in')].pop(), ex = s.querySelector('[data-extra]');
    return { groups: [...s.querySelectorAll('.lbl[data-group]')].map((x) => x.dataset.group).join(),
      prods: [...s.querySelectorAll('.st-prod')].map((x) => x.querySelector('.t').textContent + (x.classList.contains('on') ? ' *' : '') + ': ' + [...x.querySelectorAll('.st-coat')].map((b) => b.textContent + (x.classList.contains('on') && b.classList.contains('on') ? '*' : '')).join('|') + ' (' + x.querySelector('.sx-pill').textContent + ')'),
      lines: [...s.querySelectorAll('.st-prod .s')].map((x) => x.textContent), cuts: [...s.querySelectorAll('[data-cut]')].map((x) => x.textContent + (x.classList.contains('on') ? ' *' : '')),
      ext: ex ? ex.querySelector('small').textContent + ' | ' + ex.querySelector('.vv').textContent : null, text: s.textContent };
  });
  let c = await cell();
  ok('Solar: the structure by its height and its coating, ASK 6 × 8 ft · HDG', c === 'ASK 6 × 8 ft · HDG | Prefabricated kit', c);
  await openStructure();
  let st = await read();
  ok('Structure: one group, Elevated; the product ASK 6 × 8 ft is one row with HDG and ZAM as a choice on it, In stock; no site-cut size is listed', st.groups === 'elevated' && st.prods.join(' / ') === 'ASK 6 × 8 ft *: HDG*|ZAM (In stock)' && !st.cuts.length, st);
  ok('the row says the columns in mm, the column section and the tables', st.lines.join(' / ') === 'Columns 1,800 / 2,400 mm / Column section C 150×60×15×2 / Tables of 4, 6, 8, 10 panels', st.lines);
  ok('the column extension stands with its availability, To order; no "raised", no "standard", no "Prefab kit"', st.ext === 'To order | None' && !/[Rr]aised|[Ss]tandard|Prefab kit|Column height adjustment/.test(st.text), { ext: st.ext, bad: (st.text.match(/[Rr]aised|[Ss]tandard|Prefab kit|Column height adjustment/) || [])[0] });
  // the other coating: a tap on it
  await p.locator('.sheet.in .st-coat[data-type="ask-160-zam"]').click(); await calm(); await wait(400);
  st = await read(); c = await cell();
  ok('ZAM tapped: the plan takes ASK 6 × 8 ft · ZAM, its row says the plain C section of 160', c === 'ASK 6 × 8 ft · ZAM | Prefabricated kit' && st.prods[0] === 'ASK 6 × 8 ft *: HDG|ZAM* (In stock)' && st.lines[1] === 'Column section C 160×60×2' && (await p.evaluate(() => RP.app.state.plan.solar.kit.type.id)) === 'ask-160-zam', { c, st: st.prods, line: st.lines[1] });
  await p.locator('.sheet.in .st-coat[data-type="ask-150-hdg"]').click(); await calm(); await wait(400);

  // ---- App settings, Structure types: by height, with the availability of each type, each site-cut size and the extension
  await shut();
  await p.evaluate(() => RP.structui.list()); await wait(800);
  const list = () => p.evaluate(() => { const s = [...document.querySelectorAll('.sheet.in')].pop(); return { title: s.querySelector('.sheet-head h2').textContent, groups: [...s.querySelectorAll('.lbl[data-group]')].map((x) => x.dataset.group + ':' + x.textContent).join(' / '), types: [...s.querySelectorAll('.sx-type')].map((x) => x.querySelector('b').textContent + ' | ' + [...x.querySelectorAll('small')].map((q) => q.textContent).join(' ; ') + ' | ' + [...x.querySelectorAll('.sx-pill')].map((q) => q.textContent).join()), cuts: [...s.querySelectorAll('[data-cut]')].map((x) => x.querySelector('.k').childNodes[0].textContent + ' | ' + x.querySelector('small').textContent + ' | ' + x.querySelector('.vv').textContent), ext: (s.querySelector('[data-row="colext"] .vv') || {}).textContent, old: (s.textContent.match(/[Rr]aised|Prefabricated kits/) || [])[0] || '' }; });
  let L = await list();
  ok('Structure types: the groups Elevated and Site-cut; his two types by their height, each with its columns, its section, its tables and In stock', L.title === 'Structure types' && L.groups === 'elevated:Elevated2 types / sitecut:Site-cutCut on site' && L.types.join(' / ') === 'ASK 6 × 8 ft · HDG | Columns 1,800 / 2,400 mm ; Column section C 150×60×15×2 ; Tables of 4, 6, 8, 10 panels | In stock,Default / ASK 6 × 8 ft · ZAM | Columns 1,800 / 2,400 mm ; Column section C 160×60×2 ; Tables of 4, 6, 8, 10 panels | In stock' && !L.old, L);
  ok('the five site-cut sizes by their height, each Not offered; the column extension To order', L.cuts.join(' / ') === 'Site-cut 4 × 6 ft | Columns 1,219 / 1,829 mm | Not offered / Site-cut 6 × 8 ft | Columns 1,829 / 2,438 mm | Not offered / Site-cut 6 × 10 ft | Columns 1,829 / 3,048 mm | Not offered / Site-cut 8 × 10 ft | Columns 2,438 / 3,048 mm | Not offered / Site-cut 1 × 3 ft | Columns 305 / 914 mm | Not offered' && L.ext === 'To order', L);
  // a site-cut size made available: In stock, To order, Not offered
  await p.locator('.sheet.in [data-cut="6x8"]').click(); await wait(700);
  const opts = await p.evaluate(() => [...[...document.querySelectorAll('.sheet.in')].pop().querySelectorAll('button.c')].map((x) => x.querySelector('.t').textContent + ': ' + x.querySelector('.s').textContent + (x.querySelector('.ck.on') ? ' *' : '')));
  ok('Availability: In stock, To order, Not offered, each said in a line', opts.join(' / ') === 'In stock: Offered in every plan / To order: Offered in a plan, marked To order / Not offered: Not listed in a plan *', opts);
  await p.locator('.sheet.in button.c', { hasText: 'To order' }).last().click(); await wait(900);
  L = await list();
  ok('Site-cut 6 × 8 ft set To order: the list says so and App settings keep it', /^Site-cut 6 × 8 ft \| Columns 1,829 \/ 2,438 mm \| To order$/.test(L.cuts[1]) && (await p.evaluate(() => RP.app.S.siteCut['6x8'])) === 'order', L.cuts);
  await openStructure();
  st = await read();
  ok('the plan now offers it, under Site-cut, marked to order', st.groups === 'elevated,sitecut' && st.cuts.join() === 'Site-cut 6 × 8 ft · to order', st);
  await p.locator('.sheet.in [data-cut="6x8"]').click(); await calm(); await wait(500);
  st = await read(); c = await cell();
  ok('taken: the plan is site-cut, named by its height; the kit\'s row is no longer marked', /^Site-cut 6 × 8 ft \| Site-cut/.test(c) && st.cuts.join() === 'Site-cut 6 × 8 ft · to order *' && st.prods.join() === 'ASK 6 × 8 ft: HDG|ZAM (In stock)' && (await p.evaluate(() => RP.app.state.plan.solar.structure.kind)) === 'raised', { c, st });
  // back to the kit by a tap on its row
  await p.locator('.sheet.in .st-prod').first().click(); await calm(); await wait(500);
  st = await read(); c = await cell();
  ok('a tap on the row of ASK 6 × 8 ft: the kit again, in the coating it had', c === 'ASK 6 × 8 ft · HDG | Prefabricated kit' && st.prods[0] === 'ASK 6 × 8 ft *: HDG*|ZAM (In stock)', { c, st: st.prods });

  // ---- the availability of a type: To order shows its mark, Not offered is not listed; the plan's own always is
  await shut();
  await p.evaluate(() => { const S = RP.app.S; RP.types.byId(S, 'ask-160-zam').stock = 'order'; S.siteCut['6x8'] = 'none'; RP.app.saveSettings(); });
  await openStructure();
  await p.locator('.sheet.in .st-coat[data-type="ask-160-zam"]').click(); await calm(); await wait(400);
  st = await read();
  ok('ZAM set To order: still a choice on the row, and taken the row says To order', st.prods[0] === 'ASK 6 × 8 ft *: HDG|ZAM* (To order)' && st.groups === 'elevated', st.prods);
  await p.evaluate(() => { RP.types.byId(RP.app.S, 'ask-150-hdg').stock = 'none'; RP.app.saveSettings(); });
  await openStructure();
  st = await read();
  const def = await p.evaluate(() => RP.types.defaultType(RP.app.S).id);
  ok('HDG set Not offered: it is no longer a choice, and new plans take the ZAM type', st.prods.join() === 'ASK 6 × 8 ft *: ZAM* (To order)' && def === 'ask-160-zam', { st: st.prods, def });
  await p.evaluate(() => { RP.types.byId(RP.app.S, 'ask-160-zam').stock = 'none'; RP.app.saveSettings(); });
  await openStructure();
  st = await read();
  ok('a type that is Not offered stays on the plan that has it', st.prods.join() === 'ASK 6 × 8 ft *: ZAM* (Not offered)', st.prods);
  await p.evaluate(() => { const S = RP.app.S; RP.types.byId(S, 'ask-150-hdg').stock = 'stock'; RP.types.byId(S, 'ask-160-zam').stock = 'stock'; RP.app.saveSettings(); });
  await openStructure();
  await p.locator('.sheet.in .st-coat[data-type="ask-150-hdg"]').click(); await calm(); await wait(400);

  // ---- the column extension: To order by default; Not offered hides it where a plan has none
  await p.evaluate(() => { RP.app.S.colExt = 'none'; RP.app.saveSettings(); });
  await openStructure();
  st = await read();
  ok('Column extension set Not offered: the row is gone from a plan without one', st.ext === null && !/own column extension/.test(st.text), st.ext);
  await shut();
  await p.evaluate(() => RP.app.change((x) => { x.solar.structure.extra = 600; })); await calm();
  await openStructure();
  st = await read();
  ok('a plan that has one keeps its row', st.ext === 'Not offered | +600 mm', st.ext);
  await shut();
  await p.evaluate(() => { RP.app.S.colExt = 'order'; RP.app.saveSettings(); RP.app.change((x) => { x.solar.structure.extra = 0; }); }); await calm();

  // ---- a plan whose copy of its type was made before 6.18.0 carries the name of that day
  await p.evaluate(() => RP.app.change((x) => { const k = x.solar.kit; k.label = 'ASK 150 Hot dip'; k.type = { id: 'ask-150-hdg', name: 'ASK 150 Hot dip', supplier: 'ASK Solar Structures', coat: 'hdg', cat: 'prefab' }; for (const z of Object.values(k.sets)) z.label = 'ASK 150 Hot dip'; })); await calm();
  c = await cell();
  await openStructure();
  st = await read();
  ok('a copy made before: named again by its own columns, and not told that its type has changed', c === 'ASK 6 × 8 ft · HDG | Prefabricated kit' && st.prods[0] === 'ASK 6 × 8 ft *: HDG*|ZAM (In stock)' && !(await p.evaluate(() => !!document.querySelector('.sheet.in [data-changed]'))) && !/ASK 150/.test(st.text), { c, st: st.prods });
  // Training says the same words
  await shut();
  const tr = await p.evaluate(() => JSON.stringify(RP.training.PLANS));
  // (6.20.0, his message of 25 Dec: the height a structure has is said wherever its columns are extended)
  ok('Training: a column extension with the height it gives, no "raised" and no "standard" column', /structure 9 × 11 ft: column extension \+900 mm/.test(tr) && /Column extension: none \(6 × 8 ft\) and \+900 mm \(9 × 11 ft\)/.test(tr) && !/raised|standard (column|height|structure)/i.test(tr), tr.length);   // (7.0.0: "standard values used" is a term of its own)

  // ---- existing panels on the customer's own house: drawn as panels, with an outline, and in the Plan view a tag
  await T.open('demo=1&sheet=train-a2'); await wait(1200);
  await p.locator('.sheet.in button', { hasText: 'View the plan' }).click(); await calm(); await wait(600);
  // a neighbour's existing panels beside them, for the difference
  await p.evaluate(() => { const W = RP.app.state.res.W, nb = W.list.find((w) => w.kind === 'neighbour'), cc = RP.geo.centroid(nb.poly); RP.app.change((x) => { x.tables.push({ id: 'tnb', ours: false, on: nb.id, cx: Math.round(cc[0]), cy: Math.round(cc[1]), az: 0, rows: 2, cols: 3, portrait: true, skip: [], front: 600, back: 1400, kind: 'raised' }); }); });
  await calm(); await wait(600);
  const marks = () => p.evaluate(() => {
    const res = RP.app.state.res, out = {};
    for (const g of res.tables.filter((x) => !x.ours)) {
      const o = { own: !!(g.surf && g.surf.own), panels: 0, map: 0, loop: 0, tag: null, shown: null };
      RP.scene.three.scene.traverse((x) => {
        if (!x.userData || x.userData.id !== g.id) { if (x.isSprite && x.parent && x.parent.userData && x.parent.userData.id === g.id) { o.tag = x.userData.text; o.shown = x.visible; } return; }
        if (x.isMesh && x.userData.part === 'panel') { o.panels++; if (x.material && x.material.map) o.map++; }
        if (x.isLineLoop && x.userData.part === 'mark') o.loop++;
      });
      out[g.id === 'tnb' ? 'neighbour' : 'own'] = o;
    }
    return out;
  });
  let m = await marks();
  // 6.21.0: a neighbour's are real modules too (Bharat, 26 Dec: "No grey placeholder objects anywhere"), dark lines in a dull frame, without an outline or a name
  ok('the existing panels of the customer\'s own house are drawn as panels (cells on their glass), with an outline; a neighbour\'s too, without outline and name', m.own && m.own.own && m.own.map >= 6 && m.own.loop === 1 && m.neighbour && !m.neighbour.own && m.neighbour.map >= 6 && m.neighbour.loop === 0 && m.neighbour.tag === null, m);
  ok('in 3D the tag is not shown', m.own.tag === 'Existing · 6 panels' && m.own.shown === false, m.own);
  // (the view is flat when its glide to the Plan view has ended: waited for, not timed; with FINGERS_FRAME=800 1.6 s
  // was not enough)
  await T.opt('#btnTop'); await p.waitForFunction(() => RP.scene.isFlat() && !RP.cam.gliding(), null, { timeout: 20000 }).catch(() => {}); await wait(400);
  m = await marks();
  ok('in the Plan view the table carries its tag, Existing · 6 panels', m.own.shown === true && (await p.evaluate(() => RP.scene.isFlat())), m.own);
  if (process.env.FINGERS_SHOTS) await p.screenshot({ path: path.join(process.env.FINGERS_SHOTS, '6180-existing-plan.png') });
  await T.opt('#btnFit'); await wait(1600);
  m = await marks();
  ok('and back in 3D it is gone again', m.own.shown === false && !(await p.evaluate(() => RP.scene.isFlat())), m.own);
  if (process.env.FINGERS_SHOTS) await p.screenshot({ path: path.join(process.env.FINGERS_SHOTS, '6180-existing-3d.png') });
}

/* 6.18.1 (the eleventh paper, sections 3 and 8): Home (the greeting, Sun today, the plans as one list with a search,
   filters and a picture of each plan), the opening on a cold start, the mark of work in progress. Without Arka; the
   head with the person and Today are in build6175, on the fake Arka */
async function build6181(T) {
  const { p, wait } = T;
  await T.open('opening=0');
  ok('opening=0: the app opens without the opening, the cover gone', await p.evaluate(() => !document.getElementById('splash') && !RP.motion.opening.running() && RP.app.state.screen === 'home'));
  // seven plans: three leads (one with two plans), two plans without a lead
  await p.evaluate(async () => {
    const S = RP.app.S, now = Date.now(), iso = (hh) => new Date(now - hh * 3600e3).toISOString();
    const mk = async (id, ex, cust, o) => { const pl = RP.examples.build(ex, S); pl.id = id; pl.site.customer = cust; pl.site.address = o.addr || ''; pl.site.mobile = o.mobile || ''; if (o.title) pl.site.title = o.title; if (o.lead) pl.lead = o.lead; pl.summary = o.summary; pl.updated = iso(o.h); if (o.shared) pl.shared = { at: iso(o.h), of: pl.updated }; await RP.store.savePlan(pl); };
    const L = (code, name) => ({ id: 'lead-' + code, code, name });
    await mk('p1', 'house', 'Surya Prakash', { addr: 'Kamla Nagar', lead: L('AG1042', 'Surya Prakash'), summary: { state: 'draft', to_measure: 5, panels: 9, kwp: 5.22 }, h: 1, mobile: '98111 00001' });
    await mk('p2', 'tight', 'Ritu Agrawal', { addr: 'Sikandra', lead: L('AG1050', 'Ritu Agrawal'), summary: { state: 'measured', panels: 6, kwp: 3.48 }, h: 5 });
    await mk('p3', 'house', 'Mahesh Gupta', { addr: 'Dayal Bagh', lead: L('AG1031', 'Mahesh Gupta'), summary: { state: 'draft', to_measure: 2, panels: 12, kwp: 6.96 }, h: 26, title: 'Option 2' });
    await mk('p4', 'tight', 'Mahesh Gupta', { addr: 'Dayal Bagh', lead: L('AG1031', 'Mahesh Gupta'), summary: { state: 'measured', panels: 10, kwp: 5.8 }, h: 30, shared: true, title: 'Option 1' });
    await mk('p5', 'tight', 'Anita Sharma', { addr: 'Shastripuram', summary: { state: 'measured', panels: 5, kwp: 2.9 }, h: 50 });
    await mk('p6', 'house', 'Vikram Singh', { addr: 'Trans Yamuna', lead: L('AG1017', 'Vikram Singh'), summary: { state: 'measured', panels: 14, kwp: 8.12 }, h: 75, shared: true });
    await mk('p7', 'tight', 'Deepak Jain', { addr: 'Belanganj', summary: { state: 'draft', to_measure: 11, panels: 8, kwp: 4.64 }, h: 100 });
    RP.home.picsReset();
    await RP.app.showHome();
  });
  await wait(500);
  const home = () => p.evaluate(() => {
    const b = document.getElementById('homeBody'), q = (s0) => b.querySelector(s0), t = (s0) => (q(s0) || {}).textContent || '';
    return { order: [...b.children].map((x) => x.dataset.home || (x.classList.contains('lbl') ? 'lbl' : x.className.split(' ')[0])).join(), hi: [...b.querySelectorAll('.hero h1 b')].map((x) => x.textContent).join(' '), date: t('#homeDate'), day: t('#homeDay'),
      sun: { alt: t('[data-sun="alt"]'), rise: t('[data-sun="rise"]'), noon: t('[data-sun="noon"]'), set: t('[data-sun="set"]'), up: q('.hero').dataset.up, dark: q('.hero').dataset.dark, sun: b.querySelectorAll('.hero-arm:not([hidden]) .hero-sun').length, past: [...b.querySelectorAll('.hero-past')].filter((x) => x.style.visibility !== 'hidden').length },
      count: t('[data-home="plans"] .hv-d'), chips: [...b.querySelectorAll('.hm-f .chip')].map((x) => x.textContent + (x.classList.contains('on') ? '*' : '')).join(),
      rows: [...b.querySelectorAll('.hm-list .c')].map((r) => (r.classList.contains('leadh') ? 'L:' : r.classList.contains('in') ? '  ' : '') + (r.querySelector('.t') || r).textContent + ' | ' + ((r.querySelector('.s') || {}).textContent || '').replace(/\u00a0/g, ' ') + ' | ' + [...r.querySelectorAll('.tg, [data-under]')].map((x) => x.textContent).join(' ')),
      none: t('[data-home="none"]'), q: document.getElementById('homeSearch').value, x: !document.querySelector('.hm-x').hidden, focus: document.activeElement && document.activeElement.id === 'homeSearch', old: (b.innerText.match(/Plans by lead|not linked to a lead|on this phone|Welcome|My plans|Your plans/) || [])[0] || '' };
  });
  let H = await home();
  ok('Home, top to bottom: the greeting in the sky of the hour with the sun\'s path, Plans with the search, the filters and the list', H.order === 'hero,visits,plans,search,filters,list' && !H.old, { order: H.order, old: H.old });
  ok('the greeting: the part of the day by the phone\'s clock (or the day\'s own), the date and the place; no name without Arka; under it the designs ready to share', H.hi === (await p.evaluate(() => RP.greet.hello(new Date()))) && H.date === (await p.evaluate(() => { const d = new Date(); return d.toLocaleDateString('en-GB', { weekday: 'long' }) + ', ' + d.getDate() + ' ' + d.toLocaleDateString('en-GB', { month: 'long' }) + ' \u00b7 Agra'; })) && H.day === '2 designs ready to share', { hi: H.hi, date: H.date, day: H.day });
  // Sun today: the numbers of the engine for the place of App settings, today
  const sn = await p.evaluate(() => { const s0 = RP.home.sunNow(), loc = RP.app.S.location, d = new Date(Date.now() + 5.5 * 3600e3), D = RP.sun.day(loc, d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate()); return { s: s0, same: Math.abs(D.rise - s0.rise) < 1e-9 && Math.abs(D.set - s0.set) < 1e-9, rise: RP.home.clock(s0.rise), noon: RP.home.clock(s0.noon), set: RP.home.clock(s0.set), c: [RP.home.clock(7.07), RP.home.clock(12.283), RP.home.clock(17.5), RP.home.clock(0.5)] }; });
  ok('under the horizon sunrise, solar noon and sunset from the sun engine for the place of App settings, as clock times', sn.same && H.sun.rise === sn.rise && H.sun.noon === sn.noon && H.sun.set === sn.set && sn.s.rise > 5 && sn.s.rise < 7.5 && sn.s.noon > 12 && sn.s.noon < 12.6 && sn.s.set > 17 && sn.s.set < 19.5 && sn.c.join() === '7:04 am,12:17 pm,5:30 pm,12:30 am', { sun: H.sun, sn });
  ok('where the sun stands now: on its path with its altitude by day; no sun by night (at sunrise and sunset it is half seen)', sn.s.up ? (H.sun.up === '1' && H.sun.alt === Math.round(sn.s.el) + '°' && H.sun.sun === 1 && H.sun.past === 1 && sn.s.el > 0) : (H.sun.up === '0' && H.sun.alt === '' && H.sun.past === 0 && H.sun.sun === (sn.s.f > -0.05 && sn.s.f < 1.05 ? 1 : 0)), { sun: H.sun, up: sn.s.up, el: sn.s.el });
  ok('Plans: the count, the filters with their counts (no Not linked without Arka), All on', H.count === '7 of 7' && H.chips === 'All7*,Draft3,Ready2,Shared2', { count: H.count, chips: H.chips });
  ok('one list, the newest change first; a lead with two plans is one row; each plan by its customer, its lead, its place and its size, with its status', H.rows.join(' / ') === 'Surya Prakash | AG1042 · Kamla Nagar · 5.22 kWp | Draft 5 pending / Ritu Agrawal | AG1050 · Sikandra · 3.48 kWp | Ready ' + (await p.evaluate(() => new Date(Date.now() - 5 * 3600e3).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }))) + ' / L:Mahesh Gupta | AG1031 · Dayal Bagh · 2 plans |  / Anita Sharma | Shastripuram · 2.9 kWp | Ready ' + (await p.evaluate(() => new Date(Date.now() - 50 * 3600e3).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }))) + ' / Vikram Singh | AG1017 · Trans Yamuna · 8.12 kWp | Shared ' + (await p.evaluate(() => new Date(Date.now() - 75 * 3600e3).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }))) + ' / Deepak Jain | Belanganj · 4.64 kWp | Draft 11 pending', H.rows);
  // a lead's row opens to its plans, the first made first, and closes again
  await p.locator('#homeBody .c.leadh').click(); await wait(350);
  H = await home();
  ok('the lead\'s row opens: its plans by their own names, the first made first', H.rows.slice(2, 5).join(' / ') === 'L:Mahesh Gupta | AG1031 · Dayal Bagh · 2 plans |  /   Option 1 | 5.8 kWp | Shared ' + (await p.evaluate(() => new Date(Date.now() - 30 * 3600e3).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }))) + ' /   Option 2 | 6.96 kWp | Draft 2 pending' && H.rows.length === 8, H.rows.slice(2, 5));
  await p.locator('#homeBody .c.leadh').click(); await wait(350);
  H = await home();
  ok('and closes again', H.rows.length === 6, H.rows.length);
  // a filter narrows the one list: every plan a row of its own
  await p.locator('#homeBody .hm-f .chip[data-filter="draft"]').click(); await wait(400);
  H = await home();
  ok('Draft: the three drafts, each a row (a lead\'s plan by its own name first in its line), the count 3 of 7', H.count === '3 of 7' && H.chips === 'All7,Draft3*,Ready2,Shared2' && H.rows.map((r) => r.split(' | ').slice(0, 2).join(' | ')).join(' / ') === 'Surya Prakash | AG1042 · Kamla Nagar · 5.22 kWp / Mahesh Gupta | Option 2 · AG1031 · Dayal Bagh · 6.96 kWp / Deepak Jain | Belanganj · 4.64 kWp', H);
  await p.locator('#homeBody .hm-f .chip[data-filter="shared"]').click(); await wait(400);
  H = await home();
  ok('Shared: the two whose design PDF went out', H.count === '2 of 7' && H.rows.map((r) => r.split(' | ')[0]).join() === 'Mahesh Gupta,Vikram Singh', H.rows);
  // the search: the name, the lead's code, the place, the phone; with the filter
  await p.locator('#homeSearch').fill('dayal'); await wait(300);
  H = await home();
  ok('a search in a filter: Dayal Bagh among the shared, one plan; the cross to clear stands in the field', H.count === '1 of 7' && H.rows.length === 1 && /^Mahesh Gupta \| Option 1 · AG1031/.test(H.rows[0]) && H.x && H.q === 'dayal', H);
  await p.locator('#homeBody .hm-f .chip[data-filter="all"]').click(); await wait(400);
  H = await home();
  ok('All with the search: both plans of Dayal Bagh', H.count === '2 of 7' && H.rows.length === 2, H.rows);
  // Home is drawn again with every sync: the words typed, the focus and the list stay
  await p.locator('#homeSearch').focus(); await p.evaluate(() => RP.app.drawHome()); await wait(400);
  H = await home();
  ok('Home drawn again: the search keeps its words and its focus', H.q === 'dayal' && H.focus && H.count === '2 of 7', { q: H.q, focus: H.focus, count: H.count });
  for (const [words, who] of [['98111', 'Surya Prakash'], ['ag1050', 'Ritu Agrawal'], ['vikram trans', 'Vikram Singh'], ['option 2', 'Mahesh Gupta']]) {
    await p.locator('#homeSearch').fill(words); await wait(250);
    H = await home();
    ok('search "' + words + '": ' + who, H.rows.length === 1 && H.rows[0].startsWith(who + ' | '), H.rows);
  }
  await p.locator('#homeSearch').fill('zzz'); await wait(250);
  H = await home();
  ok('nothing found is said, with the words typed', H.count === '0 of 7' && H.rows.length === 0 && /^No matching plansNo plan matches "zzz"\.$/.test(H.none), H.none);
  await p.locator('.hm-x').click(); await wait(300);
  H = await home();
  ok('the cross clears the search: the seven plans again', H.q === '' && !H.x && H.count === '7 of 7' && H.rows.length === 6, H);

  // ---- the picture of each plan: its own 3D model, made one at a time and kept
  await p.waitForFunction(() => RP.home.picsPending() === 0, null, { timeout: 90000 }).catch(() => null);
  let pics = await p.evaluate(() => { let kept = {}; try { kept = JSON.parse(localStorage.getItem('suryax.home.pics') || '{}').pics || {}; } catch (e) { kept = {}; } return { pending: RP.home.picsPending(), shown: [...document.querySelectorAll('#homeBody .th.pic img')].filter((x) => /^data:image\/(webp|jpeg)/.test(x.src) && x.src.length > 800).length, ths: document.querySelectorAll('#homeBody .th').length, kept: Object.keys(kept).sort().join(), ok: RP.scene.ok }; });
  ok('every row carries the picture of its plan (the 3D drawing started on Home for them)', pics.pending === 0 && pics.ok && pics.ths === 6 && pics.shown === 6, pics);
  await wait(1800);
  pics = await p.evaluate(() => { let kept = {}; try { kept = JSON.parse(localStorage.getItem('suryax.home.pics') || '{}').pics || {}; } catch (e) { kept = {}; } return Object.keys(kept).sort().join(); });
  ok('the pictures are kept on the phone, by plan', /p1,p2,p3/.test(pics) && /p5,p6,p7/.test(pics), pics);
  await p.evaluate(() => RP.app.drawHome()); await wait(300);
  ok('drawn again, the pictures are there at once and none is made again', await p.evaluate(() => document.querySelectorAll('#homeBody .th.pic img').length === 6 && RP.home.picsPending() === 0));
  if (process.env.FINGERS_SHOTS) await p.screenshot({ path: path.join(process.env.FINGERS_SHOTS, '6181-home.png') });
  // a row's menu, and a row opens its plan; back on Home the list is as it was left
  await p.locator('#homeBody .c.plan .ib').first().click(); await wait(500);
  ok('a row\'s menu opens as before', (await p.evaluate(() => ([...document.querySelectorAll('.sheet.in .sheet-head h2')].pop() || {}).textContent)) === 'Surya Prakash');
  await p.evaluate(() => RP.ui.back()); await wait(350);
  await p.locator('#homeBody .hm-f .chip[data-filter="ready"]').click(); await wait(300);
  await p.locator('#homeBody .c.plan').first().click();
  await p.waitForFunction(() => RP.app.state.screen === 'edit' && RP.app.state.res && !RP.app.state.busy, null, { timeout: 60000 }); await wait(500);
  ok('a tap on a row opens its plan', (await p.evaluate(() => RP.app.state.plan.id)) === 'p2');
  await p.evaluate(() => RP.app.showHome()); await wait(900);
  H = await home();
  // (the plan opened was saved with its own state of today: the counts may differ, the filter stays)
  ok('back on Home the filter is as it was left', /^All7,Draft\d,Ready\d\*,Shared\d$/.test(H.chips) && / of 7$/.test(H.count), H.chips);

  // ---- work in progress (6.19.1): the miniature with a scene for each kind of work, the small ones, a button, a cover
  const mk = await p.evaluate(async () => {
    const M = RP.motion, w = M.work({ size: 84, stage: 'sun', text: 'Calculating annual shade' });
    document.body.appendChild(w.el);
    const mn = w.el.querySelector('.mn'), loops = () => mn.getAnimations({ subtree: true }).filter((a) => a.effect.getComputedTiming().iterations === Infinity).length, bar = () => w.el.querySelector('.wk-b i').style.transform, wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const out = { scene0: mn.dataset.scene, loops0: loops(), bar0: w.el.querySelector('.wk-b').hidden, stage0: w.stage() };
    w.set('page', 'Composing pages · 3 of 12', 0.25);
    out.same = w.el.querySelector('.mn') === mn; out.scene = mn.dataset.scene; out.loops = loops();
    out.stage = w.stage(); out.text = w.el.querySelector('.wk-t').textContent; out.bar = bar(); out.barShown = !w.el.querySelector('.wk-b').hidden;
    // (waited for, not timed: build 179 was held back because the tick was not all there after a second on the build machine, twice)
    const ticked = () => w.el.classList.contains('done') && mn.classList.contains('done') && mn.dataset.scene === 'still' && getComputedStyle(mn.querySelector('.mi-ok')).opacity === '1';
    w.done('Design document ready'); await wait(1000); for (let i = 0; i < 80 && !(ticked() && loops() === 0); i++) await wait(100);
    out.done = ticked(); out.after = loops(); out.full = bar();
    // each kind of work with a small one of its own, each scene with movements of its own
    const kinds = ['roof', 'sun', 'seek', 'net', 'chat', 'down', 'film'].map((k) => { const x = document.createElement('div'); x.innerHTML = M.glyph(k, 18); return x.firstChild.className.replace('gly ', ''); });
    out.kinds = new Set(kinds).size; out.scenes = ['open', 'sun', 'layout', 'lead', 'page'].map((k) => Object.keys(RP.mini.SCENE[k].part).length); out.parts = mn.querySelectorAll('*').length;
    const sm = M.mark('roof', 'Calculating layout');
    out.small = sm.classList.contains('sm') && sm.textContent === 'Calculating layout' && !!sm.querySelector('.gly-tiles');
    // a button whose work runs, and as it was after it
    const bt = RP.ui.h('button', { class: 'bt f' }, 'Restore'); document.body.appendChild(bt);
    const k = M.btn(bt, 'Restoring'); out.btn = bt.disabled && bt.textContent === 'Restoring' && !!bt.querySelector('.gly.inv'); k.set('Still on it'); out.btn2 = bt.textContent; k.end(); out.btn3 = !bt.disabled && bt.textContent === 'Restore' && !bt.querySelector('.gly'); bt.remove();
    // work that ends at once shows nothing; longer work brings its scene over the app, and it goes
    let shown = 0; const see = () => { shown = Math.max(shown, document.querySelectorAll('body > .ld.all').length); };
    out.quick = await M.during(Promise.resolve(7), 'Loading lead', 'lead'); see(); out.quickShown = shown;
    const long = M.during(new Promise((r) => setTimeout(r, 700, 9)), 'Loading lead', 'lead'); await wait(450); see(); out.words = (document.querySelector('.ld.all .ld-t') || {}).textContent + '|' + (document.querySelector('.ld.all .mn') || { dataset: {} }).dataset.scene; out.long = await long; out.longShown = shown;
    await wait(500); out.left = document.querySelectorAll('.ld.all').length;
    try { await M.during(Promise.reject(new Error('no')), 'x'); out.thrown = false; } catch (e) { out.thrown = e.message === 'no'; }
    w.el.remove();
    return out;
  });
  ok('work in progress: the small house plays the scene of its kind of work and goes over into the next one, itself the same house; the words, the share done as a bar', mk.scene0 === 'sun' && mk.loops0 > 4 && mk.bar0 && mk.stage0 === 'sun' && mk.same && mk.scene === 'page' && mk.loops > 4 && mk.stage === 'page' && mk.text === 'Composing pages · 3 of 12' && mk.barShown && mk.bar === 'translateX(-75%)', mk);
  ok('done: the house stands with a tick, nothing runs on, the bar full', mk.done && mk.after === 0 && mk.full === 'none', mk);
  ok('no loader for everything: seven small ones, five scenes', mk.kinds === 7 && mk.scenes.every((n) => n >= 4) && mk.small && mk.parts < 110, mk);
  ok('in a button: the small loader and the words, the button off; then as it was', mk.btn && mk.btn2 === 'Still on it' && mk.btn3, mk);
  ok('a quick answer shows no loader; a longer one shows its scene over the app with its words, and it goes; an error comes through', mk.quick === 7 && mk.quickShown === 0 && mk.long === 9 && mk.longShown === 1 && mk.words === 'Loading lead|lead' && mk.left === 0 && mk.thrown, mk);
  // in the design document's viewer: the stages as the pages are made
  await T.open('demo=1');
  await p.waitForFunction(() => RP.app.state.res && !RP.app.state.busy && !RP.app.state.shadeDue, null, { timeout: 60000 }); await wait(400);
  await p.evaluate(() => { window.__wk = []; RP.doc.open(); const t = setInterval(() => { const w = document.querySelector('.docv-work .wk'); if (!w) { clearInterval(t); return; } const k = w.dataset.work + '|' + w.querySelector('.wk-t').textContent.replace(/\d+/g, 'N') + '|' + (w.classList.contains('done') ? 'done' : 'run'); if (window.__wk[window.__wk.length - 1] !== k) window.__wk.push(k); }, 30); });
  await p.waitForFunction(() => /Review, then share/.test((document.querySelector('.docv-note') || {}).textContent || ''), null, { timeout: 180000 });
  await wait(300);
  const seen = await p.evaluate(() => ({ list: window.__wk, gone: document.querySelector('.docv-work').classList.contains('gone') }));
  ok('the viewer says what is being made: the model or the year\'s shade first, then the pages by their number, then ready', seen.list.length >= 3 && /^(roof\|Rendering the model|sun\|Calculating annual shade)\|run$/.test(seen.list[0]) && seen.list.includes('page|Composing pages · N of N|run') && seen.list[seen.list.length - 1] === 'page|Design document ready|done' && !seen.gone, seen);
  await wait(1900);
  ok('and then gives its place to the pages', await p.evaluate(() => document.querySelector('.docv-work').classList.contains('gone') && document.querySelector('.docv-work').getBoundingClientRect().height < 2));
  await p.evaluate(() => RP.doc.close());

  // ---- the opening: on a cold start, ended by a tap, never with Reduce motion on
  await p.goto(BASE);
  await p.waitForFunction(() => window.RP && RP.motion && RP.motion.opening.running(), null, { timeout: 20000 }).catch(() => null);
  let o = await p.evaluate(() => { const sp = document.getElementById('splash'); return { running: RP.motion.opening.running(), logo: !!(sp && sp.querySelector('.op-sun.sunb') && sp.querySelector('.op-st svg path') && sp.querySelector('.op-gr svg path')), sky: !!(sp && sp.querySelector('.op-sky .op-dawn')), go: !!sp && sp.classList.contains('go'), cover: sp ? getComputedStyle(sp).pointerEvents : '', body: document.body.classList.contains('opening') }; });
  ok('a cold start: the sun and the two words of the logo over a morning sky, the opening running; it takes no tap from the screen under it', o.running && o.logo && o.sky && o.go && o.cover === 'none' && o.body, o);
  await p.waitForFunction(() => !RP.motion.opening.running(), null, { timeout: 12000 }).catch(() => null);
  await wait(200);
  o = await p.evaluate(() => { const hm = document.getElementById('home'), lg = document.getElementById('homeLogo'); return { running: RP.motion.opening.running(), splash: !!document.getElementById('splash'), screen: RP.app.state.screen, op: getComputedStyle(hm).opacity, tr: getComputedStyle(hm).transform, logo: lg.style.visibility, body: document.body.classList.contains('opening'), took: Math.round(RP.motion.opening.took()) }; });
  // (about 1 s, then up to 1.8 s while the sun runs over the card; a busy build machine stretches the wait for the first screen)
  ok('it ends by itself: the cover gone, Home whole, its logo in the head', !o.running && !o.splash && o.screen === 'home' && o.op === '1' && (o.tr === 'none' || o.tr === 'matrix(1, 0, 0, 1, 0, 0)') && o.logo === '' && !o.body && o.took > 800 && o.took < 9000, o);
  await p.goto(BASE);
  await p.waitForFunction(() => window.RP && RP.motion && RP.motion.opening.running(), null, { timeout: 20000 }).catch(() => null);
  const t0 = Date.now();
  await p.mouse.click(200, 500);
  await p.waitForFunction(() => !RP.motion.opening.running() && !document.getElementById('splash'), null, { timeout: 3000 }).catch(() => null);
  o = await p.evaluate(() => ({ running: RP.motion.opening.running(), splash: !!document.getElementById('splash'), op: getComputedStyle(document.getElementById('home')).opacity }));
  ok('a tap ends the opening at once', !o.running && !o.splash && o.op === '1' && Date.now() - t0 < 2500, Object.assign(o, { ms: Date.now() - t0 }));
  await p.emulateMedia({ reducedMotion: 'reduce' });
  await p.goto(BASE);
  await p.waitForFunction(() => window.RP && RP.app && RP.app.state.screen === 'home', null, { timeout: 30000 });
  o = await p.evaluate(() => { const w = RP.motion.work({ stage: 'sun' }), m = RP.motion.mark('roof', 'x'); document.body.append(w.el, m); const run = w.el.getAnimations({ subtree: true }).length + m.getAnimations({ subtree: true }).length, house = w.el.querySelector('.mi-hz').style.transform; w.el.remove(); m.remove(); return { calm: RP.motion.calm(), splash: !!document.getElementById('splash'), running: RP.motion.opening.running(), run, house }; });
  ok('with Reduce motion on: no opening; the small house stands still, whole', o.calm && !o.splash && !o.running && o.run === 0 && /scale3d\(1, 1, 1\)/.test(o.house), o);
  await p.emulateMedia({ reducedMotion: null });
}

/* 6.18.2: the objects of the eleventh paper (section 6) and Mounting: the Add sheet in its groups, each new kind added,
   an AC unit, a cooler and a dish on the roof, on the parapet and on a wall face, a rainwater outlet's surround, an
   overhead power line with its clearance. */
async function build6182(T) {
  const { p, wait } = T;
  const calm = () => p.waitForFunction(() => RP.app.state.res && !RP.app.state.busy && !RP.app.state.shadeDue, null, { timeout: 40000 }).then(() => wait(300));
  const shut = async () => { for (let i = 0; i < 8 && await p.evaluate(() => RP.ui.sheetOpen()); i++) { await p.evaluate(() => RP.ui.back()); await wait(260); } };
  await T.open('demo=1'); await calm();
  // ---- All objects: every kind once, in groups (7.0.0; to 6.21.0 the Add sheet, House to Solar)
  await p.evaluate(() => { RP.app.setTab('build'); RP.adding.all(); }); await wait(700);
  let s = await p.evaluate(() => { const sh = document.querySelector('.sheet.in'), out = {}; let g = null; for (const el of sh.querySelectorAll('.lbl, .adt')) { if (el.classList.contains('lbl')) { g = el.textContent; out[g] = []; } else out[g].push(el.dataset.kind + ':' + [...el.querySelectorAll('span')].pop().textContent); } return out; });
  ok('All objects: Rooms and roofs, Water, Electrical and air, Use of the roof, Outside of the walls, Around the house, Solar', Object.keys(s).join() === 'Rooms and roofs,Water,Electrical and air,Use of the roof,Outside of the walls,Around the house,Solar', Object.keys(s));
  ok('Rooms and roofs: the headroom, room, lift room, sloping roof, metal sheet roof, column stub, duct', ['mumty:Staircase headroom', 'room:Room', 'liftroom:Lift room', 'shed:Metal sheet roof', 'stub:Column stub', 'duct:Duct opening'].every((x) => s['Rooms and roofs'].includes(x)) && s['Rooms and roofs'].some((x) => /^slope:/.test(x)), s['Rooms and roofs']);
  ok('Water, and Electrical and air: the tanks, the water heater, pipe run, rainwater outlet; AC, desert cooler, dish, antenna mast, vent pipe', s.Water.map((x) => x.split(':')[0]).join() === 'tank,stand,mtank,heater,piperun,outlet' && s['Electrical and air'].map((x) => x.split(':')[0]).join() === 'ac,cooler,dish,mast,vent' && s.Water.includes('mtank:Masonry tank') && s.Water.includes('outlet:Rainwater outlet'), [s.Water, s['Electrical and air']]);
  ok('Use of the roof: drying, sitting and prayer area, planters, walkway, keep-out area, other object', s['Use of the roof'].map((x) => x.split(':')[0]).join() === 'dry,sit,pray,pots,walk,free,box', s['Use of the roof']);
  ok('Around the house: an overhead power line among them', s['Around the house'].includes('powerline:Overhead power line'), s['Around the house']);
  await shut();
  // ---- a desert cooler, its card with Mounting
  await T.add('cooler'); await shut(); await calm();
  const card = () => p.evaluate(() => {
    const st = RP.app.state, w = st.sel && st.res.W.by.get(st.sel.id), t = document.getElementById('tray'), mr = t.querySelector('[data-row="mount"]');
    return { kind: w && w.kind, label: w && w.label, head: (t.querySelector('.selhead .m span') || {}).textContent, mount: mr && mr.dataset.mount, right: mr && (mr.querySelector('.cdh span') || {}).textContent,
      picks: mr ? [...mr.querySelectorAll('[data-pick]')].map((b) => b.dataset.pick + (b.classList.contains('on') ? '*' : '')) : null, cells: [...t.querySelectorAll('.cd small')].map((x) => x.textContent),
      par: w && w.onPar, att: w && w.b.att, mnt: w && w.b.mount, z0: w && Math.round(w.z0), lift: w && (w.b.lift || 0), bad: w && !!RP.plan.misfit(st.res.W, w), c: w && w.c.map(Math.round) };
  });
  s = await card();
  // in the middle of the sample's roof the nearest wall is one the neighbouring building stands against
  ok('the cooler\'s card: Mounting, On the roof; no wall face where another building adjoins the wall', s.label === 'Desert cooler' && s.mount === 'roof' && s.right === 'On the roof' && s.picks.join() === 'roof*,par' && /^on House/.test(s.head), s);
  await p.evaluate(() => { const A = RP.app, id = A.state.sel.id, G = RP.geo; A.change((pl) => { const b = pl.blocks.find((x) => x.id === id), c = G.centroid(b.pts), dx = 4000 - c[0], dy = 1500 - c[1]; b.pts = b.pts.map((v) => [Math.round(v[0] + dx), Math.round(v[1] + dy)]); }); }); await calm();
  s = await card();
  ok('near the front wall: the roof, the parapet of wall 1 or its outside face', s.picks.join() === 'roof*,par,wall' && s.cells.includes('Wall 1 · 900 mm') && s.cells.includes('Wall 1 · outside face'), s);
  const roofTop = await p.evaluate(() => RP.app.state.res.W.house.top), parH = await p.evaluate(() => { const H = RP.app.state.res.W.house; return H.par.edges.map((e) => e.h); });
  // ---- On the parapet
  await p.locator('#tray [data-row="mount"] [data-pick="par"]').click(); await calm();
  s = await card();
  ok('On the parapet: it stands on the top of the parapet of the wall nearest to it', s.mount === 'par' && s.picks.join() === 'roof,par*,wall' && s.par != null && s.mnt === 'par' && !s.att && s.z0 === Math.round(roofTop + parH[s.par]) && !s.bad, [s, roofTop, parH]);
  ok('its card says the wall, and where it is by one number, From the corner', new RegExp('^Parapet of wall ' + (s.par + 1) + ' of the house').test(s.head) && s.cells.includes('From the corner') && !s.cells.some((x) => /^Distance from|^From wall/.test(x)), [s.head, s.cells]);
  await T.cell('From the corner').click(); await wait(500);
  await T.press(['1', '2', '0', '0']); await calm();
  let q = await p.evaluate(() => { const st = RP.app.state, w = st.res.W.by.get(st.sel.id), P = st.res.W.by.get(w.parent), G = RP.geo, e = G.edge(P.poly, w.onPar); let a = Infinity, b = -Infinity; for (const v of w.poly) { const sv = (v[0] - e.a[0]) * e.d[0] + (v[1] - e.a[1]) * e.d[1]; a = Math.min(a, sv); b = Math.max(b, sv); } return { gap: Math.round(Math.min(a, e.len - b)), off: Math.round(G.distSeg(w.c, e.a, e.b)), t: P.par.edges[w.onPar].t, measured: !!(w.b.m && w.b.m.pos) }; });
  ok('From the corner typed: 1,200 mm from the nearer corner, on the centre line of the parapet', Math.abs(q.gap - 1200) <= 2 && Math.abs(q.off - q.t / 2) <= 2 && q.measured, q);
  // ---- On a wall face
  await p.locator('#tray [data-row="mount"] [data-pick="wall"]').click(); await calm();
  s = await card();
  q = await p.evaluate(() => { const st = RP.app.state, w = st.res.W.by.get(st.sel.id), P = st.res.W.by.get(w.parent); return { out: !RP.geo.inPoly(P.poly, w.c[0], w.c[1]), base: P.base, top: P.top, z1: Math.round(w.z1) }; });
  ok('On a wall face: outside the wall on brackets, its underside by its height above ground', s.mount === 'wall' && s.att === 1 && !s.mnt && q.out && s.z0 === Math.round(q.base + s.lift) && q.z1 <= q.top && /^Wall \d of the house/.test(s.head), [s, q]);
  ok('its card: Length, Depth and Height; From the corner and Height above ground', ['Length', 'Depth', 'Height', 'From the corner', 'Height above ground', 'Mounting'].every((x) => s.cells.includes(x)), s.cells);
  await T.cell('Height above ground').click(); await wait(500);
  await T.press(['2', '4', '0', '0']); await calm();
  s = await card();
  ok('Height above ground typed: 2,400', s.lift === 2400 && s.z0 === Math.round(q.base + 2400), s);
  // ---- back On the roof
  await p.locator('#tray [data-row="mount"] [data-pick="roof"]').click(); await calm();
  s = await card();
  ok('On the roof again: on the slab, inside the parapet, clear of the other objects', s.mount === 'roof' && !s.att && !s.mnt && s.lift === 0 && s.z0 === Math.round(roofTop) && !s.bad && s.par == null, s);
  // ---- a dish: the roof or the parapet; a thing with nothing to mount on has no Mounting
  await p.evaluate(() => { const H = RP.app.state.res.W.house; RP.build.addHere('dish', { at: [H.c[0] - 2600, H.c[1] - 3000], on: H.id }); }); await calm();
  s = await card();
  ok('a dish: On the roof or On the parapet', s.kind === 'dish' && s.picks.join() === 'roof*,par', s);
  await p.locator('#tray [data-row="mount"] [data-pick="par"]').click(); await calm();
  s = await card();
  ok('the dish on the parapet stands at the parapet\'s height', s.mount === 'par' && s.z0 === Math.round(roofTop + parH[s.par]), s);
  await p.evaluate(() => { const st = RP.app.state, tank = st.res.W.list.find((w) => w.kind === 'tank'); RP.app.select({ kind: 'block', id: tank.id }); }); await wait(400);
  ok('a tank has no Mounting', await p.evaluate(() => !document.querySelector('#tray [data-row="mount"]')));
  // ---- a rainwater outlet: its surround kept clear of civil blocks
  await p.evaluate(() => { const st = RP.app.state, g = st.res.tables.find((x) => x.ours && x.fit.ok), leg = g.fit.legs.list[0], H = st.res.W.house; RP.build.addHere('outlet', { at: [leg.x - leg.blockL / 2 - 180, leg.y], on: H.id }); }); await calm();
  s = await p.evaluate(() => { const st = RP.app.state, w = st.res.W.by.get(st.sel.id), t = document.getElementById('tray'), row = t.querySelector('[data-row="keep"]'); return { kind: w.kind, row: row && row.textContent, mount: !!t.querySelector('[data-row="mount"]'), fits: st.res.tables.filter((g) => g.ours).map((g) => (g.fit.ok ? 'ok' : g.fit.why)) }; });
  ok('a rainwater outlet: its card says the clearance of civil blocks, 300 mm', s.kind === 'outlet' && /Civil block clearance\s*300 mm/.test(s.row) && !s.mount, s);
  // where Add put it (the free place nearest to the point asked): set it 100 mm from the first block, the tables locked
  // where they are (a table that is not locked is laid out again, clear of it)
  await p.evaluate(() => { const A = RP.app, st = A.state, g = st.res.tables.find((x) => x.ours), leg = g.fit.legs.list[0], id = st.sel.id; A.change((pl) => { for (const t of pl.tables) if (t.ours !== false) t.locked = true; const b = pl.blocks.find((x) => x.id === id); b.cx = Math.round(leg.x - leg.blockL / 2 - 100 - 75); b.cy = Math.round(leg.y); }); }); await calm();
  s = await p.evaluate(() => RP.app.state.res.tables.filter((g) => g.ours).map((g) => (g.fit.ok ? 'ok' : g.fit.why)));
  ok('a civil block 100 mm from the outlet: the table does not fit, 300 mm needed', s.some((x) => /block 1 is 100 mm from the rainwater outlet: 300 mm needed$/.test(x)), s);
  await p.evaluate(() => { const A = RP.app, id = A.state.sel.id; A.change((pl) => { pl.blocks = pl.blocks.filter((x) => x.id !== id); }); A.select(null); }); await calm();
  ok('without the outlet the tables fit again', await p.evaluate(() => RP.app.state.res.tables.filter((g) => g.ours).every((g) => g.fit.ok)));
  // ---- an overhead power line
  await p.evaluate(() => { RP.app.select(null); RP.build.addHere('powerline'); }); await calm();
  s = await p.evaluate(() => {
    const st = RP.app.state, w = st.res.W.by.get(st.sel.id), H = st.res.W.house, G = RP.geo, t = document.getElementById('tray'), row = t.querySelector('[data-row="clearance"]');
    return { kind: w.kind, d: Math.round(G.polyDist(H.poly, w.poly)), z0: Math.round(w.z0), head: t.querySelector('.selhead .m span').textContent, cells: [...t.querySelectorAll('.cd small')].map((x) => x.textContent), volt: t.querySelector('.cards .cd b') && [...t.querySelectorAll('.cards .cd')].find((c) => c.querySelector('small') && c.querySelector('small').textContent === 'Voltage').querySelector('b').textContent,
      clear: row.querySelector('.cdh span').textContent, text: row.querySelector('.hint').textContent, soft: RP.plan.soft(w), fits: st.res.tables.filter((g) => g.ours).every((g) => g.fit.ok), marks: RP.scene.workMarks() };
  });
  ok('a power line is put 3 m from the house, its lowest conductor 6 m above the ground, taking no room', s.kind === 'powerline' && s.d === 3000 && s.z0 === 6000 && s.soft && s.fits && /^on the ground · 1[0-9],[05]00 × 1,000$/.test(s.head), s);
  ok('its card: the voltage, the conductor height, and the statutory clearance with its regulation', s.volt === 'Up to 650 V' && s.cells.includes('Conductor height') && s.clear === '1,200 mm horizontal' && /Regulations, 2023, regulation 62: no structure under an overhead line; 1,200 mm horizontal clearance/.test(s.text) && !s.cells.includes('Height above base') && !s.cells.includes('Height'), s);
  ok('the clearance is drawn in the working view', s.marks >= 1, s.marks);
  await T.cell('Voltage').click(); await wait(500);
  s = await p.evaluate(() => [...document.querySelectorAll('.sheet.in .opt, .sheet.in [data-value], .sheet.in button')].map((b) => b.textContent).filter((x) => /kV|650 V/.test(x)));
  ok('the voltages to choose, each with its horizontal clearance', s.length === 5 && /^Up to 650 V.*1,200 mm/.test(s[0]) && /^11 kV.*Horizontal clearance 1,200 mm/.test(s[1]) && /^33 kV.*2,000 mm/.test(s[2]) && /^66 kV.*2,300 mm/.test(s[3]) && /^132 kV.*2,900 mm/.test(s[4]), s);
  await p.locator('.sheet.in button', { hasText: /^11 kV/ }).first().click(); await calm();
  s = await p.evaluate(() => { const st = RP.app.state, w = st.res.W.by.get(st.sel.id), row = document.querySelector('#tray [data-row="clearance"]'); return { kv: w.b.kv, clear: row.querySelector('.cdh span').textContent, text: row.querySelector('.hint').textContent, marks: RP.scene.workMarks() }; });
  ok('11 kV: 1,200 mm horizontal, regulation 63, nothing under the line', s.kv === 11 && s.clear === '1,200 mm horizontal' && /regulation 63: no structure under an overhead line/.test(s.text) && s.marks >= 1, s);
  // the line over a table: it does not fit, and the view says so
  await p.evaluate(() => { const A = RP.app, st = A.state, id = st.sel.id, g = st.res.tables.find((x) => x.ours), G = RP.geo; A.change((pl) => { const b = pl.blocks.find((x) => x.id === id), c = G.centroid(b.pts), dx = g.t.cx - c[0], dy = g.t.cy - c[1]; b.pts = b.pts.map((v) => [Math.round(v[0] + dx), Math.round(v[1] + dy)]); }); A.select(null); }); await calm();
  s = await p.evaluate(() => ({ fits: RP.app.state.res.tables.filter((g) => g.ours).map((g) => (g.fit.ok ? 'ok' : g.fit.why)), note: (document.querySelector('#view .warn, #view .alert, .vnote, #note') || {}).textContent || document.getElementById('view').textContent }));
  ok('a table under the 11 kV line does not fit: no structure under an overhead line', s.fits.some((x) => x === 'Under the 11 kV line: no structure under an overhead line') && /does not fit: Under the 11 kV line/.test(s.note), s);
  // the tables free again: the layout puts them clear of the line by itself
  await p.evaluate(() => { const A = RP.app; A.change((pl) => { for (const t of pl.tables) delete t.locked; }); }); await calm();
  s = await p.evaluate(() => { const st = RP.app.state, G = RP.geo, ln = st.res.W.list.find((w) => w.kind === 'powerline'); return st.res.tables.filter((g) => g.ours).map((g) => [g.fit.ok, Math.round(G.polyDist(g.steelFoot || g.foot, ln.poly))]); });
  ok('a table that is not locked is laid out clear of the line: 1,200 mm or more beside it', s.length >= 1 && s.every((x) => x[0] && x[1] >= 1200), s);
  // To measure: where the line runs (what decides a fit); the height of its conductors is for the drawing
  s = await p.evaluate(() => RP.app.measureNow().map((x) => x.label));
  ok('To measure: the distance of the power line from the house', s.includes('Distance of the overhead power line from the house') && !s.some((x) => /eight of the overhead power line/.test(x)), s);
  await p.evaluate(() => { const A = RP.app; A.change((pl) => { pl.blocks = pl.blocks.filter((x) => x.kind !== 'powerline'); }); }); await calm();
  // ---- the presets and the rest of the new kinds
  s = await p.evaluate(() => {
    const A = RP.app, B = RP.build, G = RP.geo, out = {};
    const H = A.state.res.W.house, at = { liftroom: [1800, 10200], mtank: [6500, 10800], vent: [600, 8000], mast: [7400, 8200], piperun: [4000, 7600], stub: [600, 6000], walk: [4000, 6500] };
    for (const k of ['liftroom', 'mtank', 'vent', 'mast', 'piperun', 'stub', 'walk']) {
      B.add(k, { at: at[k], on: H.id }); RP.ui.back();
      const w = A.state.res.W.by.get(A.state.sel.id);
      out[k] = [w.kind, w.label, w.b.pts ? Math.round(G.edge(w.b.pts, 0).len) + 'x' + Math.round(G.edge(w.b.pts, 1).len) : 'd' + w.b.d, w.shape === 'zone' ? 0 : w.b.h, w.where].join('|');
    }
    A.select(null);
    return out;
  });
  await calm();
  ok('Lift room and Masonry tank: a room and an object with their names and usual sizes', s.liftroom === 'room|Lift room|2400x2400|2700|House' && s.mtank === 'box|Masonry tank|1800x1200|1200|House', s);
  ok('vent pipe, antenna mast, pipe run, column stub and walkway, each on the roof at its usual size', s.vent === 'vent|Vent pipe|d110|1500|House' && s.mast === 'mast|Antenna mast|d50|3000|House' && /^piperun\|Pipe run\|3000x150\|150\|House$/.test(s.piperun) && s.stub === 'stub|Column stub|300x300|900|House' && /^walk\|Walkway\|4000x600\|0\|House$/.test(s.walk), s);
  // (7.0.0: All objects, in the place of the Build tray's long row)
  ok('each is on its tile of All objects by the picture of its kind', await p.evaluate(async () => { RP.adding.all(); await new Promise((r) => setTimeout(r, 700)); const kinds = [...document.querySelectorAll('.sheet.in .th')].map((x) => x.dataset.kind); while (RP.ui.back()) { /* closed again */ } return ['vent', 'mast', 'piperun', 'stub', 'walk', 'cooler', 'dish'].every((k) => kinds.includes(k)) || kinds; }) === true);
  // ---- build 158: a picture of an object starts from an emptied picture
  // (on the build machine's emulator a clear left the picture before in it: the picture is now emptied by a quad that
  // writes nothing into every point; RP.thumbs.probe draws two pictures one after the other and counts what is left of
  // the first when the second begins: by a clear, by a clear with a plain state, by the quad)
  const pr = await p.evaluate(() => RP.thumbs.probe());
  ok('a picture of an object starts empty: the quad leaves nothing of the picture drawn before it', !!pr && pr.before > 1000 && pr.quad === 0, pr);
  // (what a clear alone leaves in this browser is said, not checked: the app does not rest on it any more)
  out.push('     (two pictures one after the other, the points left of the first: ' + JSON.stringify(pr) + ')');
}

/* 6.19.0 (Bharat, 24 Dec, 22:08). One finger moves the view at every tilt ("it zooms in and out instead of behaving
   like before from the default angle"), two fingers together tilt and turn round the house; a thing moved from a low view
   stays near; a finger that comes down on a button of the view; the view's bar folded to a tab, by itself in the full view;
   the shading line a round mark while the tray is raised; where a design goes: the chat of the plan's number. */
async function build6190(T) {
  const { p, wait, touch } = T;
  await p.addInitScript(fakePhone);
  const calm = () => p.waitForFunction(() => RP.app.state.res && RP.app.state.res.shade && !RP.app.state.busy && !RP.app.state.shadeDue, null, { timeout: 60000 }).then(() => wait(300));
  const shut = async () => { for (let i = 0; i < 8 && await p.evaluate(() => RP.ui.sheetOpen()); i++) { await p.evaluate(() => RP.ui.back()); await wait(260); } };
  await T.open('demo=1'); await calm();
  const vr = await p.locator('#view').boundingBox(), mid = [vr.x + vr.width / 2, vr.y + vr.height / 2];
  const start = await p.evaluate(() => RP.cam.state()), plan0 = JSON.stringify(await p.evaluate(() => RP.app.state.plan.blocks));
  // the camera round our house at a tilt (degrees), as far off as in the standard view
  const at = async (deg) => { await p.evaluate(([deg, s0]) => { const H = RP.app.state.res.W.house, C = RP.scene.V(H.c[0], H.c[1], H.top), R = RP.scene.V(0, 0, 0).fromArray(s0.pos).distanceTo(C), t = (deg * Math.PI) / 180, y = s0.yaw; RP.cam.setState({ yaw: y, pitch: t, pos: [C.x + Math.sin(y) * Math.cos(t) * R, C.y + Math.sin(t) * R, C.z + Math.cos(y) * Math.cos(t) * R] }); }, [deg, start]); await wait(120); };
  // the middle of the roof of our house: where it is on the screen, how far off
  const see = () => p.evaluate(() => { const H = RP.app.state.res.W.house, c = RP.cam.state(), v = RP.scene.V(H.c[0], H.c[1], H.top).applyMatrix4(RP.scene.camera.matrixWorldInverse); return { s: RP.scene.toScreen(H.c[0], H.c[1], H.top), depth: -v.z, pitch: c.pitch, yaw: c.yaw, pos: c.pos }; });
  // a finger that stops before it lifts, so that nothing glides on
  const slide = async (dx, dy) => { const y0 = mid[1] - dy / 2, x0 = mid[0] - dx / 2; await touch('touchStart', [[x0, y0]]); await wait(30); for (let i = 1; i <= 12; i++) { await touch('touchMove', [[x0 + (dx * i) / 12, y0 + (dy * i) / 12]]); await wait(14); } await wait(150); await touch('touchEnd', []); await wait(200); };
  const pair = (dx, dy, x = 60) => T.two([mid[0] - x - dx / 2, mid[1] - dy / 2], [mid[0] + x - dx / 2, mid[1] - dy / 2], [mid[0] - x + dx / 2, mid[1] + dy / 2], [mid[0] + x + dx / 2, mid[1] + dy / 2], 14);
  await p.evaluate(() => RP.app.select(null));

  // ---- one finger: the picture moves with it, at every tilt; the house does not grow or shrink
  const grown = [];
  for (const deg of [15, 8, 3]) for (const dy of [110, -110]) { await at(deg); const a = await see(); await slide(0, dy); const z = await see(); grown.push([deg, dy, Math.round((a.depth / z.depth) * 100) / 100, Math.round(z.s ? z.s[1] - a.s[1] : 999), z.pitch === a.pitch && z.yaw === a.yaw]); }
  ok('one finger up or down from a low view moves the view with it: the house stays as big (6.18.2 made it 1.8 times or a sixth of its size)', grown.every((g) => g[2] > 0.93 && g[2] < 1.08 && Math.sign(g[3]) === Math.sign(g[1]) && Math.abs(g[3] - g[1]) < 30 && g[4]), grown);
  const side = [];
  for (const deg of [46, 15, 3]) { await at(deg); const a = await see(); await slide(100, 0); const z = await see(); side.push([deg, Math.round((a.depth / z.depth) * 100) / 100, Math.round(z.s[0] - a.s[0]), Math.round(z.s[1] - a.s[1])]); }
  ok('one finger across moves it across, at the standard tilt and from the side', side.every((g) => Math.abs(g[1] - 1) < 0.06 && g[2] > 60 && g[2] < 125 && Math.abs(g[3]) < 8), side);   // (from the side the finger holds the front wall: the middle of the house, farther off, goes a little less)
  await at(46); let a0 = await see(); await slide(0, 90); let z0 = await see();
  ok('at the standard tilt it slides along the ground as before', z0.depth < a0.depth && a0.depth / z0.depth < 1.3 && z0.pitch === a0.pitch, [a0.depth, z0.depth]);

  // ---- two fingers together: tilt, and turn, round the house: it keeps its place in the picture
  await at(20); a0 = await see(); await pair(-150, 0); z0 = await see();
  ok('two fingers across turn the view round the house, which stays where it is in the picture, as far off', Math.abs(z0.yaw - a0.yaw) > 0.6 && Math.hypot(z0.s[0] - a0.s[0], z0.s[1] - a0.s[1]) < 4 && Math.abs(z0.depth / a0.depth - 1) < 0.03, [a0, z0]);
  await at(46); a0 = await see(); await pair(0, -150); z0 = await see();
  ok('two fingers up tilt it down to the side, the house in its place, the heading kept', a0.pitch - z0.pitch > 0.5 && Math.abs(z0.yaw - a0.yaw) < 0.02 && Math.hypot(z0.s[0] - a0.s[0], z0.s[1] - a0.s[1]) < 4, [a0, z0]);
  await pair(0, -150); await pair(0, -150); z0 = await see();
  ok('with the whole house in view the tilt ends at a level side view', z0.pitch > 0.02 && z0.pitch < 0.05 && Math.hypot(z0.s[0] - a0.s[0], z0.s[1] - a0.s[1]) < 4, z0);
  await pair(0, 170); await pair(0, 170); z0 = await see();
  ok('two fingers down bring it up again, the house still in its place', z0.pitch > 1 && Math.hypot(z0.s[0] - a0.s[0], z0.s[1] - a0.s[1]) < 4, z0);
  // a pinch over the sky keeps the house in the picture
  await at(15); a0 = await see();
  await T.two([mid[0] - 40, vr.y + 90], [mid[0] + 40, vr.y + 90], [mid[0] - 80, vr.y + 90], [mid[0] + 80, vr.y + 90]); z0 = await see();
  ok('a pinch over the sky comes nearer to the house', a0.depth / z0.depth > 1.3 && a0.depth / z0.depth < 2.3 && !!z0.s && z0.s[0] > 0 && z0.s[0] < vr.width && z0.s[1] > 0 && z0.s[1] < vr.height, [a0, z0]);
  // two fingers never lift together: the one that stays moves nothing
  await at(46);
  await touch('touchStart', [[mid[0] - 50, mid[1]], [mid[0] + 50, mid[1]]]); await wait(40);
  for (let i = 1; i <= 8; i++) { await touch('touchMove', [[mid[0] - 50 - i * 4, mid[1]], [mid[0] + 50 + i * 4, mid[1]]]); await wait(16); }
  await touch('touchEnd', [[mid[0] - 82, mid[1]]]); await wait(60);
  a0 = await see();
  for (let i = 1; i <= 3; i++) { await touch('touchMove', [[mid[0] - 82 + i * 2, mid[1] + i * 2]]); await wait(16); }
  z0 = await see(); await touch('touchEnd', []); await wait(300);
  ok('after a pinch the finger that lifts last does not shift the view', JSON.stringify(a0.pos) === JSON.stringify(z0.pos), [a0.pos, z0.pos]);

  // ---- a finger that comes down on a button of the view and moves is a finger on the view; a tap is still a tap
  // (7.0.0: while building the time does not stand on the view: on the Solar tab it does)
  await p.evaluate(() => RP.app.setTab('solar')); await wait(300);
  await at(30);
  const chip = await p.locator('#sunChip').boundingBox(), tab0 = (await T.st()).tab;
  a0 = await see();
  await touch('touchStart', [[chip.x + 30, chip.y + 12]]); await wait(30);
  for (let i = 1; i <= 10; i++) { await touch('touchMove', [[chip.x + 30 + i * 9, chip.y + 12 + i * 6]]); await wait(16); }
  await wait(150); await touch('touchEnd', []); await wait(500);
  z0 = await see();
  ok('a slide that begins on the time of the view moves the view and opens nothing', Math.hypot(z0.pos[0] - a0.pos[0], z0.pos[2] - a0.pos[2]) > 0.5 && (await T.st()).tab === tab0 && !(await p.evaluate(() => RP.ui.sheetOpen())), [a0.pos, z0.pos, (await T.st()).tab]);
  await at(46); a0 = await see();
  const mark0 = await p.locator('#statePill').boundingBox();
  await T.two([mark0.x + 20, mark0.y + 20], [mark0.x + 170, mark0.y + 20], [mark0.x + 20, mark0.y - 110], [mark0.x + 170, mark0.y - 110], 14); z0 = await see();
  ok('two fingers up tilt the view with one of them on the shading mark', a0.pitch - z0.pitch > 0.4 && (await T.st()).tab === tab0 && !(await p.evaluate(() => RP.ui.sheetOpen())), [a0.pitch, z0.pitch]);
  await T.tap(chip.x + 30, chip.y + 12); await wait(300);
  ok('a tap on the time still opens it', (await T.st()).tab !== tab0 || (await p.evaluate(() => RP.ui.sheetOpen())), await T.st());
  await shut(); await p.evaluate(() => { RP.app.setTab('build'); RP.app.select(null); }); await wait(300);

  // ---- a thing moved from a low view goes as far as the finger, not to the horizon
  await at(12);
  const mum = await p.evaluate(() => { const w = RP.app.state.res.W.list.find((x) => x.kind === 'mumty' && x.own); RP.app.select({ kind: 'block', id: w.id }); return { id: w.id, c: w.c, z: w.z1 - 300 }; });
  await wait(400);
  const grip = await p.evaluate((o) => { const v = document.getElementById('view').getBoundingClientRect(); for (let dy = 0; dy <= 60; dy += 3) for (const sy of [1, -1]) for (let dx = 0; dx <= 60; dx += 4) for (const sx of [1, -1]) { const q = RP.scene.toScreen(o.c[0], o.c[1], o.z); if (!q) continue; const x = q[0] + dx * sx, y = q[1] + dy * sy, hit = RP.scene.pick(x, y); if (hit && hit.kind === 'block' && hit.id === o.id && !document.elementsFromPoint(v.left + x, v.top + y).some((e) => e.closest('.hd, .wl, button'))) return [v.left + x, v.top + y]; } return null; }, mum);
  const went = [];
  for (const [dx, dy] of [[-40, 0], [0, -15], [0, 15]]) {
    if (!grip) break;
    await touch('touchStart', [grip]); await wait(40);
    for (let i = 1; i <= 10; i++) { await touch('touchMove', [[grip[0] + (dx * i) / 10, grip[1] + (dy * i) / 10]]); await wait(12); }
    const d = await p.evaluate(() => { const x = RP.edit._drag(); return x ? Math.round(Math.hypot(x.dx, x.dy)) : -1; });
    for (let i = 9; i >= 0; i--) { await touch('touchMove', [[grip[0] + (dx * i) / 10, grip[1] + (dy * i) / 10]]); await wait(8); }
    await touch('touchEnd', []); await wait(400);
    await p.evaluate(() => { while (RP.app.state.undo.length) RP.app.undo(); }); await wait(300);
    await at(12); await p.evaluate((id) => RP.app.select({ kind: 'block', id }), mum.id); await wait(300);
    went.push(d);
  }
  ok('from a low view a mumty moved by 15 or 40 px of a finger goes less than 3 m (6.18.2: 65 m and more)', went.length === 3 && went.every((d) => d >= 0 && d < 3000) && went[0] > 100, [grip, went]);
  await p.evaluate(() => RP.app.select(null)); await calm();
  ok('none of it moved a block', JSON.stringify(await p.evaluate(() => RP.app.state.plan.blocks)) === plan0);

  // ---- the bar of the view: a tab at the edge, by itself in the full view
  const barAt = () => p.evaluate(() => { const v = document.getElementById('view').getBoundingClientRect(), b = document.getElementById('viewBar').getBoundingClientRect(), t = document.getElementById('barTab'), r = t.getBoundingClientRect(); return { open: RP.app.viewBar(), bar: b.right <= v.right + 1 && getComputedStyle(document.getElementById('viewBar')).visibility === 'visible', tab: !t.hidden && r.right <= v.right + 1 && r.width >= 40, on: t.classList.contains('on'), low: RP.app.trayLow() }; });
  let s = await barAt();
  // (7.0.0: with the tray raised too, "While building, controls fold away when not needed"; to 6.21.0 it stood open there until it was folded)
  ok('the bar of the view is a tab at the edge of the screen', !s.open && !s.bar && s.tab && !s.low, s);
  await p.locator('#barTab').click(); await wait(400); s = await barAt();
  ok('the tab opens it', s.open && s.bar && !s.tab, s);
  await p.evaluate(() => RP.app.trayLow(true)); await wait(900); s = await barAt();
  ok('the full view begins with the bar folded', s.low && !s.open && !s.bar && s.tab, s);
  await p.locator('#barTab').click(); await wait(400); s = await barAt();
  const opened = s.open && s.bar;
  await T.opt('#btnSteel'); await wait(500);
  const v2 = await p.locator('#view').boundingBox();
  await T.drag(v2.x + 90, v2.y + v2.height * 0.6, v2.x + 170, v2.y + v2.height * 0.6 + 20, 8); s = await barAt();
  ok('opened there, it folds again when a finger moves the view, and the tab tells that a layer is on', opened && !s.open && s.tab && s.on, [opened, s]);
  await p.evaluate(() => { document.getElementById('btnSteel').click(); RP.app.trayLow(false); }); await wait(900); s = await barAt();
  ok('back in the half view it is folded, and no layer is on', !s.open && !s.bar && s.tab && !s.on, s);
  await p.locator('#barTab').click(); await wait(400); await p.locator('#btnFit').click(); await wait(1700); s = await barAt();
  ok('a choice folds it a moment later', !s.open && s.tab, s);

  // ---- the shading line: a round mark while the tray is raised
  const pill = () => p.evaluate(() => { const e = document.getElementById('statePill'), r = e.getBoundingClientRect(); return { mini: e.classList.contains('mini'), cls: e.className, text: e.innerText.trim(), said: e.getAttribute('aria-label') || '', w: Math.round(r.width), h: Math.round(r.height), hidden: e.hidden }; });
  const folded = () => p.waitForFunction(() => document.getElementById('statePill').classList.contains('mini'), null, { timeout: 9000 }).then(() => wait(120));
  await p.evaluate(() => { RP.app.setTab('solar'); }); await calm(); await folded(); s = await pill();
  // (7.0.0: the main line of the year: the most panels in shade on any one day)
  await p.waitForFunction(() => { const L = RP.app.mainLine(); return L && L.state !== 'wait'; }, null, { timeout: 60000 }); await folded(); s = await pill();
  const n0 = await p.evaluate(() => RP.app.mainLine().n);
  ok('with the tray raised the shading line is a mark with the number of panels shaded', s.mini && s.text === String(n0) && n0 > 0 && s.w <= 74 && s.h >= 44 && s.said === await p.evaluate(() => RP.app.mainLine().text) && /^\d+ panels shaded, /.test(s.said), s);
  await p.locator('#statePill').click(); await wait(250); s = await pill();
  const line = !s.mini && /panels shaded, (all year|\d+ [A-Z][a-z]{2} to|on \d+ days)/.test(s.text) && s.w > 120;
  await folded(); z0 = await pill();
  ok('a tap opens the line; it folds by itself', line && z0.mini, [s, z0]);
  await p.locator('#statePill').click(); await wait(200); await p.locator('#statePill').click(); await wait(500);
  ok('a tap on the open line goes to the Sun tab', (await T.st()).tab === 'sun', (await T.st()).tab);
  await p.evaluate(() => RP.app.setTab('build')); await folded();
  await p.locator('#statePill').click(); await wait(200);
  await T.drag(vr.x + 90, vr.y + vr.height * 0.5, vr.x + 170, vr.y + vr.height * 0.5 + 20, 8); s = await pill();
  ok('a finger that moves the view folds it', s.mini, s);
  // a change that turns the result opens it for a moment: the buildings around one floor high, no shade
  await p.evaluate(() => RP.app.change((q) => { for (const b of q.blocks) if (!b.on && b.kind !== 'house') { if (b.floors) b.floors = 1; b.h = Math.min(b.h || 3000, 3000); } }, { keepPanels: true }));
  await p.waitForFunction(() => RP.app.state.res && RP.app.state.res.shade && !RP.app.state.shadeDue && !RP.app.state.busy && /\bok\b/.test(document.getElementById('statePill').className), null, { timeout: 60000 });
  s = await pill(); await folded(); z0 = await pill();
  ok('a change that turns the result opens the line by itself, then it is a green mark', !s.mini && /^Shadow-free all year, 9 am to 3 pm$/.test(s.text) && z0.mini && z0.text === '' && /\bok\b/.test(z0.cls) && /^Shadow-free/.test(z0.said), [s, z0]);
  await p.evaluate(() => RP.app.trayLow(true)); await wait(900); s = await pill();
  ok('in the full view the line stands', !s.mini && /Shadow-free/.test(s.text), s);
  await p.evaluate(() => { RP.app.trayLow(false); RP.app.undo(); }); await calm();

  // ---- the Share tab: whose chat it goes to
  await p.evaluate(() => RP.app.setTab('share')); await wait(500);
  const row = () => p.evaluate(() => { const b = document.querySelector('#tray [data-act="sendto"]'); return b ? [b.querySelector('.t').textContent, b.querySelector('.s').textContent, b.dataset.to].join('|') : null; });
  const chats = () => p.evaluate(() => window.__phone.chats);
  ok('Share: Send to Divesh Gupta, on WhatsApp, over the four outputs', (await row()) === 'Send to Divesh Gupta|WhatsApp \u00b7 98765 43210|919876543210' && (await p.locator('#tray .row.send .tile').count()) === 4, await row());
  await p.locator('#tray .tile', { hasText: 'Message' }).click(); await wait(500);
  let c = await chats();
  ok('Message: the figures typed in the chat of the customer\'s number', c.length === 1 && c[0].phone === '919876543210' && c[0].pkg === 'com.whatsapp' && /^Hi Divesh Gupta ji,\n\nYour rooftop solar design in brief: \uD83D\uDCD0\n\n\u26A1 System: 3\.48 kW, 6 panels of 580 W\n/.test(c[0].text) && !/arrester|draft/i.test(c[0].text) && (await p.evaluate(() => RP.share.running())) === null, c);
  // the chat is there now: the image goes with its message on it, one step
  await p.locator('#tray .tile', { hasText: 'Image' }).click(); await wait(700);
  c = await chats();
  ok('Image: to the same chat, with the message on it', c.length === 2 && c[1].mime === 'image/png' && c[1].phone === '919876543210' && /design in brief/.test(c[1].text) && (await p.evaluate(() => RP.share.running())) === null, c.slice(1));
  // another number: that chat is not there yet: the message first, then the image
  await p.locator('#tray [data-act="sendto"]').click(); await wait(500);
  await p.locator('.sheet.in .c', { hasText: 'Change mobile number' }).click(); await wait(700);
  await p.locator('.sheet.in input[data-field="mobile"]').fill('12345'); await p.locator('.sheet.in [data-act="savemobile"]').click(); await wait(200);
  const bad = await p.evaluate(() => [document.querySelector('.sheet.in [data-note="mobile"]').textContent, document.querySelector('.sheet.in [data-note="mobile"]').className, RP.app.state.plan.site.mobile]);
  await p.locator('.sheet.in input[data-field="mobile"]').fill('+91 98111-00001'); await p.locator('.sheet.in [data-act="savemobile"]').click(); await wait(600);
  ok('a number that is no mobile number is refused; the new one is kept in the plan', /^Not a mobile number/.test(bad[0]) && /red/.test(bad[1]) && bad[2] === '98765 43210' && (await p.evaluate(() => RP.app.state.plan.site.mobile)) === '+91 98111-00001' && (await row()) === 'Send to Divesh Gupta|WhatsApp \u00b7 98111 00001|919811100001', [bad, await row()]);
  await p.locator('#tray .tile', { hasText: 'Image' }).click(); await wait(700);
  c = await chats();
  ok('Image to a new number: the message first, then the image by itself when the person is back', c.length === 3 && c[2].phone === '919811100001' && !c[2].name && /design in brief/.test(c[2].text) && (await p.evaluate(() => (RP.share.running() || {}).kind)) === 'image', c.slice(2));
  await wait(2600); await p.evaluate(() => window.RoofApp.shareDone('com.whatsapp')); await wait(1500);
  c = await chats();
  ok('and the image follows', c.length === 4 && c[3].mime === 'image/png' && c[3].phone === '919811100001' && c[3].text === '' && (await p.evaluate(() => RP.share.running())) === null, c.slice(3));
  // no number: the row asks for it; another contact: the share sheet
  await p.evaluate(() => RP.app.change((q) => { q.site.mobile = ''; }, { keepPanels: true })); await wait(500);
  const none = await row();
  await p.locator('#tray [data-act="sendto"]').click(); await wait(500);
  ok('without a number the row asks for it', none === 'Mobile number not entered|Required for the WhatsApp chat|' && (await p.locator('.sheet.in input[data-field="mobile"]').count()) === 1, none);
  await shut();
  await p.evaluate(() => RP.app.change((q) => { q.site.mobile = '98765 43210'; }, { keepPanels: true })); await wait(500);
  await p.locator('#tray [data-act="sendto"]').click(); await wait(500);
  await p.locator('.sheet.in .c', { hasText: 'Another contact' }).click(); await wait(500);
  const other = await row(), t0 = await p.evaluate(() => window.__phone.texts.length);
  await p.locator('#tray .tile', { hasText: 'Message' }).click(); await wait(500);
  ok('Another contact: the share sheet of the phone, for this plan', other === 'Send to another contact|Share sheet of this phone|' && (await p.evaluate(() => window.__phone.texts.length)) === t0 + 1 && (await chats()).length === 4, [other, (await chats()).length]);
  // a sample plan has no customer: no chat of a number made up for it
  await T.leave(900);
  await p.evaluate(() => RP.trainui.plan('b1')); await p.waitForFunction(() => RP.app.state.screen === 'edit' && RP.app.state.temp && RP.app.state.res && !RP.app.state.busy, null, { timeout: 60000 }); await wait(600);
  await shut(); await p.evaluate(() => RP.app.setTab('share')); await wait(500);
  ok('a sample plan is sent to nobody\'s chat', (await row()) === null && (await p.evaluate(() => RP.share.to())) === null, await row());
}

/* 6.19.1 (Bharat, 25 Dec 2026, 01:26: "more work on the opening animation and greeting text preimum font and should feel
   like better greeting and smooth buttery animation and all the loading screen should have loader matching the
   aesthetics of the app"): the opening lands on Home to the pixel, the greeting's words are read on every sky, no
   waiting state is left without the loader or the shape of what comes. On the fake Arka, in the time of India */
async function build6191(T) {
  const { wait } = T, SHOT = process.env.FINGERS_SHOTS;
  const ctx = await T.p.context().browser().newContext({ ...devices['Pixel 7'], viewport: { width: 360, height: 780 }, deviceScaleFactor: 2, timezoneId: 'Asia/Kolkata', locale: 'en-IN' }); await quick(ctx);
  const p = await ctx.newPage(), errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  const S = fakeArka();
  // hold: each answer of Arka comes that many ms later; shut(): none comes until open()
  let hold = 0, gate = null, answer = null;
  const shut = () => { gate = new Promise((r) => { answer = r; }); }, open = () => { gate = null; answer(); };
  try {
    await p.addInitScript(() => { window.SURYAX_ARKA = { url: 'https://arka.test/', key: 'sb_publishable_test' }; });
    await p.route('https://arka.test/**', async (route) => { if (gate) await gate; if (hold) await wait(hold); return arkaRoute(route, S); });

    // ---- the login: the greeting's card, and the button while it works
    await p.goto(BASE + '?opening=0');
    await p.waitForFunction(() => window.RP && RP.app && RP.app.state.screen === 'login'); await wait(500);
    let s = await p.evaluate(() => { const e = document.querySelector('#login .hero'), c = getComputedStyle(e.querySelector('h1')); return { hi: e.querySelector('h1').textContent, want: RP.greet.hello(new Date()), face: c.fontFamily.split(',')[0].replace(/['"]/g, ''), there: document.fonts.check('33px Marcellus'), sub: e.querySelector('.hero-l').textContent, times: e.querySelectorAll('.hero-f').length, roofs: e.querySelectorAll('.hero-land svg').length }; });
    ok('the login greets in the typeface of the greeting, Marcellus, with what to do under it', s.hi === s.want && s.face === 'Marcellus' && s.there && s.sub === 'Log in with the Arka phone number and password.' && s.times === 0 && s.roofs === 3, s);
    if (SHOT) await p.screenshot({ path: path.join(SHOT, '6191-login.png') });
    const btn = () => p.evaluate(() => { const b = document.querySelector('#login [data-go=login]'), m = document.querySelector('#login .li-t'), r = b.getBoundingClientRect(), c = /inset\(0px ([\d.]+)px/.exec(getComputedStyle(b).clipPath); return { wide: Math.round(r.width - (c ? 2 * Number(c[1]) : 0)), high: Math.round(r.height), drops: !!b.querySelector('.gly-dots.inv'), off: b.disabled, bg: getComputedStyle(b).backgroundColor, say: m ? m.textContent : '', words: b.textContent, msg: document.querySelector('#login .lg-msg').textContent }; });
    await p.locator('#login input[type=tel]').fill('9811100001'); await p.locator('#login .lg-pw input').fill('not the password');
    shut();
    await p.locator('#login [data-go=login]').click();
    for (let k = 0; k < 40; k++) { await wait(150); s = await btn(); if (s.wide === s.high) break; }
    await wait(200); s = await btn();
    ok('Log in pressed: the button has drawn together into a round one with the drops in it, still green, the words under it', s.wide === s.high && s.drops && s.off && s.bg === 'rgb(46, 125, 50)' && s.say === 'Logging in', s);
    open();
    await p.waitForFunction(() => /Incorrect/.test(document.querySelector('#login .lg-msg').textContent), null, { timeout: 20000 }); await wait(700);
    s = await btn();
    ok('refused: it opens again with its own word, and the reason is said', s.wide > 300 && !s.drops && !s.off && s.words === 'Log in' && s.say === '' && /Incorrect phone number or password/.test(s.msg), s);
    await p.locator('#login .lg-pw input').fill('arka123456'); hold = 700;
    await p.evaluate(() => { window.__li = []; const t = setInterval(() => { const b = document.querySelector('.li-sun .sunb'), o = document.querySelector('.hero.over'); if (b) { const r = b.getBoundingClientRect(); window.__li.push([Math.round(r.top + r.height / 2), Math.round(r.width), o ? 1 : 0, document.querySelector('.li-was') ? 1 : 0]); } else if (window.__li.length) clearInterval(t); }, 30); });
    await p.locator('#login [data-go=login]').click();
    await p.waitForFunction(() => RP.app.state.screen === 'home', null, { timeout: 20000 });
    await p.waitForFunction(() => !RP.motion.opening.running() && !document.querySelector('.li-sun, .li-was'), null, { timeout: 12000 }).catch(() => null); await wait(120);
    s = await p.evaluate(() => { const L = window.__li, h = document.querySelector('#homeBody .hero'); return { n: L.length, from: L[0], to: L[L.length - 1], over: L.some((x) => x[2]), rose: L.length > 2 && L[0][0] - L[L.length - 1][0], small: L.length > 2 && L[L.length - 1][1] < L[L.length - 1 >> 1][1] + 1, left: document.querySelectorAll('.li-sun, .li-was, .hero.over, .hero-tx.was').length, first: h === document.getElementById('homeBody').firstElementChild, at: h.style.left, login: document.getElementById('login').hidden, op: getComputedStyle(document.getElementById('home')).opacity }; });
    ok('let in: the round button has become the sun, which goes up to its place over Home while the login\'s card grows into the greeting; nothing of it is left', s.n > 6 && s.over && s.rose > 150 && s.left === 0 && s.first && !s.at && s.login && s.op === '1', s);
    hold = 0;
    await p.evaluate(async () => {
      const A = RP.app, now = Date.now(), mk = async (id, ex, cust, o) => { const pl = RP.examples.build(ex, A.S); pl.id = id; pl.site.customer = cust; pl.site.address = o.addr; if (o.lead) pl.lead = o.lead; pl.summary = o.summary; pl.updated = new Date(now - o.h * 3600e3).toISOString(); await RP.store.savePlan(pl); };
      await mk('q1', 'house', 'Surya Prakash Gupta', { addr: 'Kamla Nagar', lead: { id: 'x1', code: 'AG2001', name: 'Surya Prakash Gupta' }, summary: { state: 'draft', to_measure: 5, panels: 9, kwp: 5.22 }, h: 1 });
      await mk('q2', 'tight', 'Mahendra Agrawal', { addr: 'Sikandra', summary: { state: 'measured', panels: 6, kwp: 3.48 }, h: 3 });
      await A.showHome();
    });
    await wait(900);

    // ---- a phone of 360 px: the name of a plan is whole, with its tag under it
    s = await p.evaluate(() => [...document.querySelectorAll('#homeBody .c.plan')].map((r) => { const t = r.querySelector('.t'); return { t: t.textContent, whole: t.scrollWidth <= t.clientWidth + 1, tags: [...r.querySelectorAll('.tl .tg, .tl [data-under]')].map((x) => x.textContent), in: [...r.querySelectorAll('.tl > *')].every((x) => x.getBoundingClientRect().right <= r.querySelector('.ib').getBoundingClientRect().left + 2) }; }));
    ok('on 360 px a plan\'s name has the whole line; its status, the day and where it stands with Arka are on a line under it', s.length === 2 && s.every((x) => x.whole && x.in && x.tags.length === 3 && /^(Draft|Ready)$/.test(x.tags[0]) && /^(Sync pending|Sync failed|Not linked)$/.test(x.tags[2])), s);

    // ---- the greeting through a day: the sky of the hour, the words read on it, the sun on its path
    const words = await p.evaluate(async () => {
      const A = RP.app, G = RP.greet, H = RP.home, out = [], sun0 = H.sunNow;
      const lum = (c) => { const v = c.match(/[\d.]+/g).slice(0, 3).map((x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
      for (const el of [-40, -9, -4, -0.8, 0.5, 4, 12, 30, 45]) for (const pm of [false, true]) {
        const s0 = sun0(), f = el > 0 ? (pm ? 0.5 + 0.45 * (1 - el / 45) : 0.05 + 0.45 * (el / 45)) : pm ? 1.02 : -0.02;
        H.sunNow = () => Object.assign({}, s0, { el, pm, up: el > 0, f });
        await A.drawHome();
        const sky = document.querySelector('#homeBody .hero-sky'), r = sky.getBoundingClientRect(), q = G.sky(el, pm);
        for (const [k, sel] of [['date', '#homeDate'], ['hello', '.hero h1 b'], ['day', '#homeDay']]) {
          const e = document.querySelector('#homeBody ' + sel), b = e.getBoundingClientRect(), col = getComputedStyle(e).color;
          let low = 99;
          for (const y of [b.top, b.bottom]) { const bg = G.skyAt(q, (y - r.top) / 230), rgb = bg[0] === '#' ? 'rgb(' + [1, 3, 5].map((i) => parseInt(bg.slice(i, i + 2), 16)).join(',') + ')' : bg, a = lum(col), c = lum(rgb); low = Math.min(low, (Math.max(a, c) + 0.05) / (Math.min(a, c) + 0.05)); }
          if (low < 4.5) out.push([el, pm, k, Math.round(low * 100) / 100, col]);
        }
        if (document.querySelector('#homeBody .hero-arm').hidden === (f > -0.05 && f < 1.05)) out.push([el, pm, 'sun']);
        const ground = getComputedStyle(sky).getPropertyValue('--near').trim(), a1 = lum('rgb(255,255,255)'), a2 = lum('rgb(' + [1, 3, 5].map((i) => parseInt(ground.slice(i, i + 2), 16)).join(',') + ')'); if ((a1 + 0.05) / (a2 + 0.05) < 4.5) out.push([el, pm, 'ground', ground]);
      }
      H.sunNow = sun0; await A.drawHome();
      return out;
    });
    ok('at every height of the sun, morning and evening, the date, the greeting and the line under it stand out from the sky behind them, the times of the day from the ground (4.5 to 1)', words.length === 0, words);
    // 6.19.2: the altitude beside the sun never lies on the mark of a visit, all day long, for a visit at each half hour
    const lies = await p.evaluate(async () => {
      const A = RP.app, H = RP.home, sun0 = H.sunNow, was = [], d = new Date(); let seen = 0, gone = 0;
      const at = (hr) => { const x = new Date(d); x.setHours(Math.floor(hr), Math.round((hr % 1) * 60), 0, 0); return x.toISOString(); };
      for (let v = 8; v <= 17; v += 0.5) {
        for (let f = 0.02; f < 0.99; f += 0.04) {
          const s0 = sun0(); H.sunNow = () => Object.assign({}, s0, { f, el: 38 * Math.sin(Math.PI * f), up: true, pm: f > 0.5 });
          H.visits([at(v)]); await A.drawHome(); H.visits([at(v)]);
          const box = document.querySelector('#homeBody .hero-sky').getBoundingClientRect(), al = document.querySelector('#homeBody .hero-al');
          if (al.style.visibility === 'hidden') { gone++; continue; }
          const g = document.createRange(); g.selectNodeContents(al); const r = g.getBoundingClientRect(); seen++;
          for (const c of document.querySelectorAll('#homeBody .hero-v circle:last-child')) { const q = c.getBoundingClientRect(), x = q.left + q.width / 2, y = q.top + q.height / 2, dx = x - Math.max(r.left, Math.min(r.right, x)), dy = y - Math.max(r.top + 3, Math.min(r.bottom - 3, y)); if (Math.hypot(dx, dy) < q.width / 2) was.push([v, Math.round(f * 100) / 100, Math.round(dx), Math.round(dy)]); }
          if (r.left < box.left + 4 || r.right > box.right - 4) was.push(['edge', f]);
        }
      }
      H.sunNow = sun0; H.visits([]); await A.drawHome();
      return { was: was.slice(0, 8), n: was.length, seen, gone };
    });
    ok('the altitude stands beside the sun, never on the mark of a visit, at any hour', lies.n === 0 && lies.seen > 400 && lies.gone < 30, lies);
    s = await p.evaluate(async () => {
      const A = RP.app, G = RP.greet, h0 = G.hello, m0 = RP.arka.me, out = [];
      for (const [hi, name] of [['Happy Independence Day', 'Shivendrapratap Singh'], ['Good afternoon', 'Venkatasubramanian Iyer'], ['Good morning', 'Raj']]) {
        G.hello = () => hi; RP.arka.me = () => ({ staff_id: 's1', name });
        await A.drawHome(); await new Promise((r) => setTimeout(r, 60));
        const b = [...document.querySelectorAll('#homeBody .hero h1 b')];
        out.push({ t: b.map((x) => x.textContent).join(' '), whole: b.every((x) => x.scrollWidth <= x.parentNode.clientWidth + 0.5), px: parseFloat(getComputedStyle(b[0]).fontSize) });
      }
      G.hello = h0; RP.arka.me = m0; await A.drawHome();
      return out;
    });
    ok('a long greeting and a long name are set smaller, never cut; a short one keeps its size', s.every((x) => x.whole && x.px >= 21) && s[0].t === 'Happy Independence Day, Shivendrapratap' && s[2].px === 33, s);

    // ---- the scene of the greeting: the roofs, today's site visits on the path, and a finger that moves the sun
    s = await p.evaluate(async () => {
      const A = RP.app, H = RP.home, day = new Date(), at = (hh) => { const d = new Date(day); d.setHours(hh, 0, 0, 0); return d.getTime(); }, h0 = H.sunNow, s0 = h0();
      // noon of this day, whatever the hour of the machine: the sun near the middle of its path
      H.sunNow = () => Object.assign({}, s0, { el: 39, pm: false, up: true, f: 0.5 });
      await A.drawHome(); await new Promise((r) => setTimeout(r, 500));
      H.visits([at(9), at(11), at(15)]);
      const box = document.querySelector('#homeBody .hero'), P = document.querySelector('#homeBody .hero-arc').getBoundingClientRect(), v = [...box.querySelectorAll('.hero-v')].map((x) => { const r = x.querySelector('.dt').getBoundingClientRect(); return Math.round((r.left + r.width / 2 - P.left) * 10) / 10; }), W = P.width;
      const r = box.querySelector('.hero-sun').getBoundingClientRect();
      window.__sun0 = h0;
      return { roofs: [...box.querySelectorAll('.hero-land svg')].map((x) => x.getAttribute('class').split(' ')[0]).join(), v, W, next: box.querySelectorAll('.hero-v.next').length, left: new Date().getHours() < 15 ? 1 : 0, x: r.left + r.width / 2, y: r.top + r.height / 2, l: P.left };
    });
    ok('the greeting stands over the rooftops of Agra in three layers, today\'s site visits on the sun\'s path from the morning to the afternoon, the next one with a ring', s.roofs === 'ag-far,ag-mid,ag-near' && s.v.length === 3 && s.v[0] < s.v[1] && s.v[1] < s.v[2] && s.v[0] > 26 && s.v[2] < s.W - 26 && s.next === s.left, s);
    const see = () => p.evaluate(() => { const h = document.querySelector('#homeBody .hero'), a = h.querySelector('.hero-al'), u = h.querySelector('.hero-sun').getBoundingClientRect(); return { x: Math.round(u.left + u.width / 2), said: a.textContent, on: a.classList.contains('on'), held: !!RP.home.held, line: getComputedStyle(h.querySelector('.hero-l')).opacity, far: getComputedStyle(h.querySelector('.hero-sky')).getPropertyValue('--far').trim() }; });
    const s1 = await see();
    await p.mouse.move(s.x, s.y); await p.mouse.down(); for (let i = 1; i <= 8; i++) await p.mouse.move(s.x + ((s.l + s.W - 34 - s.x) * i) / 8, s.y + 2); await wait(320);
    const s2 = await see(), kept = await p.evaluate(async () => { const h = document.querySelector('#homeBody .hero'); await RP.home.draw(); return document.querySelector('#homeBody .hero') === h && RP.home.held; });
    await p.mouse.up(); await wait(1300);
    const s3 = await see();
    ok('a finger moves the sun through the day: the hour and its altitude over it, the sky and the roofs of that hour; let go, it is now again', !s1.on && s2.on && s2.held && s2.x > s1.x + 90 && /^\d+:\d\d pm \u00b7 -?\d+\u00b0$/.test(s2.said) && s2.far !== s1.far && s2.line === '0' && !s3.on && !s3.held && Math.abs(s3.x - s1.x) < 1 && s3.far === s1.far && s3.line === '1', { s1, s2, s3 });
    ok('Home is not drawn anew under that finger', kept);
    s = await p.evaluate(async () => { const h = document.querySelector('#homeBody .hero'), cl = () => { const a = h.querySelector('.hero-cl').getAnimations()[0]; return a ? a.currentTime : -1; }, a = cl(); await RP.home.draw(); await new Promise((r) => setTimeout(r, 60)); const out = { same: document.querySelector('#homeBody .hero') === h, a, b: cl() }; RP.home.sunNow = window.__sun0; await RP.app.drawHome(); return out; });
    ok('drawn again with a sync, the greeting\'s card stays and its clouds move on', s.same && s.b >= s.a, s);

    // ---- the opening
    await p.goto(BASE, { waitUntil: 'commit' });
    await p.waitForFunction(() => window.RP && RP.motion && RP.motion.opening.moving(), null, { timeout: 30000 });
    s = await p.evaluate(async () => {
      const M = RP.motion.opening, hero = document.querySelector('.hero'), an = document.getAnimations(), props = new Set();
      for (const a of an) for (const k of a.effect.getKeyframes()) for (const x of Object.keys(k)) if (!['offset', 'computedOffset', 'easing', 'composite'].includes(x)) props.add(x);
      // drawn anew under its feet? not now
      await RP.home.draw();
      const same = document.querySelector('.hero') === hero && hero.classList.contains('fly');
      // each of its movements at its end: where the sky and the logo have landed
      for (const a of an) if (a.effect.getComputedTiming().iterations === 1) { a.onfinish = null; try { a.finish(); } catch (e) { /* a loop */ } }
      const r = (x) => { const q = x.getBoundingClientRect(); return [q.left, q.top, q.width, q.height].map((v) => Math.round(v * 100) / 100); };
      const off = (a, b) => Math.max(...a.map((v, i) => Math.abs(v - b[i])));
      const sky = r(document.querySelector('.op-sky')), card = r(hero), logo = r(document.querySelector('.op-logo')), head = r(document.querySelector('.home-top img'));
      M.end();
      await new Promise((ok) => setTimeout(ok, 80));
      const now = document.querySelector('#homeBody > .hero');
      return { props: [...props].sort().join(), same, sky: off(sky, card), logo: off(logo, head), back: !!now && now === document.getElementById('homeBody').firstElementChild && !now.classList.contains('fly') && !now.style.left, card: now && off(r(now), card), head: document.querySelector('.home-top img').style.visibility, left: !!document.getElementById('splash') || document.body.classList.contains('opening') };
    });
    ok('the opening moves by transform and opacity alone (and the stroke of the sun\'s path): the phone\'s graphics run it', s.props.split(',').every((x) => ['opacity', 'strokeDashoffset', 'transform', 'translate'].includes(x)) && /opacity/.test(s.props) && /transform/.test(s.props), s.props);
    ok('its sky lands on the greeting\'s card and its logo on the logo of the head, within half a pixel', s.sky < 0.5 && s.logo < 0.5, s);
    ok('Home is not drawn anew while it comes in; at the end the card is back in its place, not a pixel off', s.same && s.back && s.card < 0.5 && s.head === '' && !s.left, s);
    s = await p.evaluate(() => { const first = (performance.getEntriesByType('paint')[0] || {}).startTime, app = performance.getEntriesByType('resource').filter((r) => /\/js\//.test(r.name) && !/\/(logo|skyline|open)\.js/.test(r.name)).map((r) => r.startTime); return { first: Math.round(first), app: Math.round(Math.min(...app)), n: app.length, tpl: !!document.getElementById('later') }; });
    ok('the scripts of the app are read after the first frame is on the screen', s.n > 45 && s.first > 0 && s.app >= s.first && !s.tpl, s);

    // ---- a plan opens: the loader over the view, the cards of the tray in their places, the customer's name at once
    await wait(500);
    s = await p.evaluate(async () => {
      const P0 = RP.motion.painted, seen = [];
      RP.motion.painted = () => P0().then(() => { const l = document.querySelector('#view .ld'); seen.push({ t: l && l.querySelector('.ld-t').textContent, ob: !!l && (l.querySelector('.mn') || { dataset: {} }).dataset.scene === 'open', cards: document.querySelectorAll('#tray .sk-c').length, name: document.getElementById('ttName').textContent, drawn: !!RP.app.state.res }); });
      await RP.app.openPlan('q1');
      RP.motion.painted = P0;
      return seen;
    });
    ok('a plan opens: the house rising from its plan, with the words, is on the screen before the work begins, the customer\'s name in the head, the tray\'s cards in their places', s.length === 1 && s[0].t === 'Opening plan' && s[0].ob && s[0].cards === 6 && s[0].name === 'Surya Prakash Gupta' && !s[0].drawn, s);
    await p.waitForFunction(() => !document.querySelector('#view .ld') && RP.app.state.res && !RP.app.state.busy && !RP.app.state.shadeDue, null, { timeout: 60000 }).catch(() => null);
    ok('and goes when the model is drawn', await p.evaluate(() => !document.querySelector('#view .ld') && RP.scene.frames() > 1 && !document.querySelector('#tray .sk-c')));

    // ---- a value that is not there yet has its place, no dots
    s = await p.evaluate(() => {
      const st = RP.app.state, res = st.res, keep = { shade: res.shade, units: res.units, g: res.tables.map((g) => g.units), due: st.shadeDue };
      RP.app.setTab('solar');
      res.shade = null; res.units = null; for (const g of res.tables) g.units = null; st.shadeDue = true; RP.app.redraw();
      const a = { n: document.querySelectorAll('#tray [data-wait="value"]').length, dots: /\u2026/.test(document.getElementById('tray').innerText) };
      RP.app.setTab('sun');
      const b = { rows: [...document.querySelectorAll('#tray .wk-row')].map((x) => x.textContent), ob: document.querySelectorAll('#tray .wk-row .gly').length };
      res.shade = keep.shade; res.units = keep.units; res.tables.forEach((g, i) => { g.units = keep.g[i]; }); st.shadeDue = keep.due; RP.app.setTab('solar');
      return { a, b, after: document.querySelectorAll('#tray [data-wait="value"]').length };
    });
    ok('while the shade is worked out: the figures of Solar have their places, the lines of Sun their small loader; afterwards the figures', s.a.n >= 2 && !s.a.dots && s.b.rows.includes('Calculating shade') && s.b.ob === s.b.rows.length && s.after === 0, s);

    // ---- the lists of Arka: the rows to come, then the rows
    shut();
    await p.evaluate(() => RP.arka.pickLead({ onPick: () => {} })); await p.waitForSelector('.sheet.in .sk-r', { timeout: 15000 }).catch(() => null);
    s = await p.evaluate(() => { const q = document.querySelector('.sheet.in'); return { sk: q ? q.querySelectorAll('.sk-r').length : -1, said: !!q && /Loading/.test(q.textContent) }; });
    open();
    await p.waitForFunction(() => document.querySelectorAll('.sheet.in .c.lead').length > 0, null, { timeout: 15000 }).catch(() => null);
    const after = await p.evaluate(() => ({ sk: document.querySelectorAll('.sheet.in .sk-r').length, rows: document.querySelectorAll('.sheet.in .c.lead').length }));
    ok('the leads while they load: five rows in the shape of the list, then the list', s.sk === 5 && !s.said && after.sk === 0 && after.rows >= 2, { s, after });
    await p.evaluate(() => RP.ui.back()); await wait(400);

    // ---- the design document while it is made: the loader on its sky, the pages to come in their shape
    await p.evaluate(() => { window.__d = { blank: 0, sky: false }; RP.doc.open({ again: true }); const t = setInterval(() => { const v = document.querySelector('.docv'); if (!v) { clearInterval(t); return; } window.__d.blank = Math.max(window.__d.blank, v.querySelectorAll('.docv-blank').length); window.__d.sky = window.__d.sky || !!v.querySelector('.docv-work:not(.gone) .docv-sky .mn'); }, 20); });
    await p.waitForFunction(() => document.querySelectorAll('.docv-page img').length >= 1, null, { timeout: 180000 }).catch(() => null);
    if (SHOT) await p.screenshot({ path: path.join(SHOT, '6191-doc.png') });
    await p.waitForFunction(() => /Review, then share/.test((document.querySelector('.docv-note') || {}).textContent || ''), null, { timeout: 240000 }).catch(() => null);
    s = await p.evaluate(() => ({ d: window.__d, left: document.querySelectorAll('.docv-blank').length, order: [...document.querySelectorAll('.docv-pages > *')].map((x) => x.className.split(' ')[0]).filter((x, i, a) => !i || x !== a[i - 1]).join(), n: [...document.querySelectorAll('.docv-page small')].map((x) => parseInt(x.textContent, 10)).join() }));
    ok('the design document: two pages to come in their shape under the small house at work, none left at the end, the pages in their order', s.d.blank === 2 && s.d.sky && s.left === 0 && s.order === 'docv-work,docv-page' && s.n === s.n.split(',').map((x, i) => i + 1).join(), s);
    await p.evaluate(() => RP.doc.close());

    // ---- the video's share done as the sun's way over the day
    s = await p.evaluate(async () => { const d = RP.motion.day(292, 150), at = () => { const b = d.el.getBoundingClientRect(), r = d.el.querySelector('.hero-sun').getBoundingClientRect(); return [Math.round(r.left + r.width / 2 - b.left), Math.round(r.top + r.height / 2 - b.top)]; }; document.body.appendChild(d.el); d.el.querySelectorAll('*').forEach((x) => { x.style.transition = 'none'; }); const out = {}; for (const f of [0, 0.5, 1]) { d.set(f); await new Promise((r) => requestAnimationFrame(r)); out[f] = at(); } d.el.remove(); return out; });
    ok('the video: the sun from the left end of its path over the top to the right end', s[0][0] === 16 && s[0][1] === 124 && s[0.5][0] === 146 && s[0.5][1] === 16 && s[1][0] === 276 && s[1][1] === 124, s);
    // a small house whose place on the screen is gone does not run on unseen
    s = await p.evaluate(async () => { const a = RP.motion.screen(document.body, 'x', 'sun', 'fig'), b = RP.motion.screen(document.body, 'y', 'layout', 'fig'), n0 = RP.mini.live(); a.el.remove(); await new Promise((r) => setTimeout(r, 4600)); const n1 = RP.mini.live(), left = a.el.getAnimations({ subtree: true }).length; b.gone(true); await new Promise((r) => setTimeout(r, 4600)); return { n0, n1, left, n2: RP.mini.live() }; });
    ok('a small house taken off the screen stops', s.n0 >= 2 && s.n1 === 1 && s.left === 0 && s.n2 === 0, s);
    // ---- the phone's own part of a start: told of the first frame; its bars take the sky's colour at the top edge of the page
    // and the colour of the ground of the near roofs at the foot, then the app's own when the view draws back
    const q = await ctx.newPage(); q.on('pageerror', (e) => errs.push(e.message));
    await q.addInitScript(fakePhone); await q.goto(BASE);
    await q.waitForFunction(() => window.RP && RP.motion && RP.app && RP.app.state.screen && !RP.motion.opening.running() && !document.getElementById('splash'), null, { timeout: 40000 }).catch(() => null);
    s = await q.evaluate(() => {
      const x = document.createElement('div'); x.innerHTML = '<div class="op-sky"><i class="op-dawn"></i></div>'; document.body.appendChild(x);
      const hex = (c) => '#' + c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase(), g = getComputedStyle(x.querySelector('.op-dawn')).backgroundImage.match(/rgb\([^)]*\) *[\d.]+(%|px)/g).map((t) => t.match(/[\d.]+/g).map(Number)), f = (8 / 116) * 100 / g[1][3];
      const out = { painted: window.__phone.painted, bars: window.__phone.bars, top: hex([0, 1, 2].map((k) => g[0][k] + (g[1][k] - g[0][k]) * f)), foot: getComputedStyle(x.querySelector('.op-sky')).getPropertyValue('--near').trim().toUpperCase() };
      x.remove(); return out;
    });
    ok('a start on the phone: its start screen is told of the first frame once; its bars go with the scene, then with the app', s.painted === 1 && s.bars.length === 3 && s.bars[0][0] === s.top && s.bars[0][1] === s.foot && s.bars[1].join() === ',,240' && s.bars[2].join() === ',,0', s);
    ok('no error on any of these screens', errs.length === 0, errs);
  } finally { await ctx.close(); }
}

/* 6.21.0 (Bharat, 25 Dec, 19:23; 26 Dec, 11:13 and 12:42): the look of the 3D view: a view at rest is the mean of many frames
   with the sun at another point of its true disc in each (look/still.js); doors that open; sunrise and sunset to the minute */
async function build6210(T) {
  const { p, wait, drag } = T;
  const calm = () => p.waitForFunction(() => RP.app.state.res && RP.app.state.res.shade && !RP.app.state.busy && !RP.app.state.shadeDue, null, { timeout: 60000 }).then(() => wait(300));
  const rest = (n) => p.waitForFunction((n) => RP.look.still.stats.runs > n && !RP.look.still.running(), n, { timeout: 120000 }), runs = () => p.evaluate(() => RP.look.still.stats.runs);
  await T.open('demo=1'); await calm();
  await wait(700);
  ok('the tests draw one frame: no view is drawn at rest unless a test asks for it', (await runs()) === 0);
  await p.evaluate(() => { window.SURYAX_STILL = 1; RP.scene.request(); });
  await rest(0);
  let v = await p.evaluate(() => {
    const LT = RP.look.light, A = RP.app, s = RP.shade.sunAt(A.S.location, A.state.res.W.faces, A.state.plan.view.day, A.state.plan.view.time).s, d = LT.dir(), c = RP.scene.view();
    let sun = null; RP.scene.three.scene.traverse((x) => { if (x.isDirectionalLight && x.castShadow) sun = x; });
    return { frames: RP.look.still.stats.frames, off: Math.hypot(d.x - s[0], d.y - s[2], d.z + s[1]), view: !!(c.view && c.view.enabled), wide: sun.shadow.radius, aside: LT.aside || null };
  });
  ok('a view at rest is the mean of eight frames or more; the sun and the camera stand after it where they stood', v.frames >= 8 && v.off < 1e-5 && !v.view && v.wide > 0.004 && v.wide < 0.005 && v.aside === null, v);
  // a finger ends it, and the view moves
  await p.evaluate(() => RP.scene.request());
  await p.waitForFunction(() => RP.look.still.running(), null, { timeout: 20000 });
  const at = await p.evaluate(() => ({ pos: RP.cam.state().pos, runs: RP.look.still.stats.runs, n: RP.scene.frames() })), box = await p.evaluate(() => { const r = document.getElementById('view').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height * 0.62]; });
  await drag(box[0], box[1], box[0] + 110, box[1]);
  v = await p.evaluate(() => ({ pos: RP.cam.state().pos, runs: RP.look.still.stats.runs, n: RP.scene.frames() }));
  ok('a finger on the view ends it at once: the view moves as before', Math.hypot(v.pos[0] - at.pos[0], v.pos[2] - at.pos[2]) > 0.5 && v.n > at.n + 2 && v.runs === at.runs, [at, v]);
  // the same picture, only finer: as light as one frame, and the same in flat places
  v = await p.evaluate(() => {
    const SC = RP.scene, res = RP.app.state.res, A = RP.app, pic = (n) => { window.SURYAX_GATHER = n; const cv = SC.shot(420, 300, () => { SC.setSun(RP.shade.sunAt(A.S.location, res.W.faces, '12-21', 12)); const to = RP.views.best(res, { aspect: 1.4, margin: 0.05 }); if (to) RP.cam.go(to, { now: true, keepOut: false }); }); return cv.getContext('2d').getImageData(0, 0, 420, 300).data; };
    const a = pic(1), b = pic(12); window.SURYAX_GATHER = 1; let same = 0, sa = 0, sb = 0, n = 0;
    for (let i = 0; i < a.length; i += 4) { n++; sa += a[i + 1]; sb += b[i + 1]; if (Math.abs(a[i] - b[i]) < 3 && Math.abs(a[i + 1] - b[i + 1]) < 3 && Math.abs(a[i + 2] - b[i + 2]) < 3) same++; }
    A.sunNow(); A.rebuild(); return { same: same / n, light: sb / sa };
  });
  ok('the picture at rest is the one that moves, only finer: as light, and the same in flat places', v.same > 0.72 && Math.abs(v.light - 1) < 0.015, v);
  // 3D quality Fast: never
  await calm(); await p.evaluate(() => { RP.scene.quality('fast'); RP.scene.request(); }); const r0 = await runs(); await wait(1500);
  ok('3D quality Fast: no view at rest is drawn', (await runs()) === r0 && !(await p.evaluate(() => RP.look.still.running())));
  await p.evaluate(() => { RP.scene.quality(RP.app.S.quality || 'auto'); window.SURYAX_STILL = 0; });
  // the door of the stair room opens when the room is selected, and shuts after it
  v = await p.evaluate(async () => {
    const D = RP.look.doors, m = RP.app.state.res.W.list.find((w) => w.kind === 'mumty' && w.own), d = m && D.list().find((x) => x.id === m.id); if (!d) return null;
    const a = D.isOpen(d.key); RP.app.select({ kind: 'block', id: m.id }); const b = D.isOpen(d.key); RP.app.select(null); return { a, b, c: D.isOpen(d.key) };
  });
  ok('the stair room selected: its door opens; selected no more: it shuts', !!v && v.a === false && v.b === true && v.c === false, v);
  // sunrise and sunset, to the minute
  await p.evaluate(() => { RP.app.setTab('sun'); RP.app.setDay('12-21'); }); await calm();
  v = await p.evaluate(() => { const q = RP.sun.day(RP.app.S.location, RP.shade.YEAR, 12, 21), t = (h) => RP.report.hourText(Math.round(h * 60) / 60), x = document.querySelector('#tray .facts').textContent; return { x, rise: t(q.rise), set: t(q.set) }; });
  ok('the Sun tab: sunrise and sunset to the minute', v.x.includes(v.rise) && v.x.includes(v.set) && v.rise === '7:03 am' && v.set === '5:29 pm', v);
  // the note a phone keeps while it counts the light of the sky for the first time (look/bake.js, NOTE). It goes when the graphics chip is through. Still there at a
  // start, the app ended in the middle of it: this phone goes without that light, and nothing of the view is missing
  const NOTE = 'suryax.skylight.1';
  await p.waitForFunction(() => RP.look.bake.state() !== 'open' && !RP.look.bake.unsure(), null, { timeout: 60000 }).catch(() => {});   // (another hour of the Sun tab counts it once more)
  v = await p.evaluate((k) => ({ ok: RP.look.bake.ok, done: RP.look.bake.done, unsure: RP.look.bake.unsure(), note: localStorage.getItem(k) }), NOTE);
  ok('the light of the sky is counted, and the note of its first count is gone', v.ok && v.done >= 24 && !v.unsure && v.note === null, v);
  // the three hours of the design document are small pictures, each with another sun: a part of the directions is enough for them, a large picture takes all
  v = await p.evaluate(() => { const b = RP.look.bake; b.again(); b.finish(false, 32); const few = b.done; b.finish(); return { few, all: b.done, of: b.total, state: b.state() }; });
  ok('a small picture is drawn with a part of the light, the next large one with all of it', v.few >= 32 && v.few < v.of && v.all === v.of && v.state === 'done', v);
  // a new size empties the drawing: it is drawn again before the frame is shown, or the house is gone for a moment at every lowering of the tray
  v = await p.evaluate(`(${bare})(() => RP.app.trayLow(true))`); await wait(700); const up = await p.evaluate(`(${bare})(() => RP.app.trayLow(false))`); await wait(700);
  ok('the view is never shown empty while its window changes', v.seen === 0 && up.seen === 0 && v.sets > 0 && up.sets > 0, [v, up]);
  await p.evaluate((k) => localStorage.setItem(k, 'counting'), NOTE);
  await T.open('demo=1&objects=1&road=1'); await calm(); await wait(400);
  v = await p.evaluate((k) => { const R = RP.scene.three.renderer, g = R.getContext(), L = R.info.programs; return { ok: RP.look.bake.ok, note: localStorage.getItem(k), programs: L.length, broken: L.filter((x) => !g.getProgramParameter(x.program, g.LINK_STATUS)).length }; }, NOTE);
  ok('a phone that went down in its first count goes without that light from then on, and every program of the view is whole', v.ok === false && v.note === 'without' && v.programs > 12 && v.broken === 0, v);
  await p.evaluate((k) => localStorage.removeItem(k), NOTE);
}

/* 6.20.0 (Bharat, 25 Dec 2026, 12:37: "build the next verison on page thing now and on the approval of design from these
   things and what should be sent and whats best to send to customer and their camera moving and the view the ui of the
   page and whole process"): the design link, from the Share tab to the customer's page and back: one press sends it; the
   page draws the roof of the plan and says its numbers; a change asked for with its spot; Design 2 on a link of its own;
   the approval with a signature, on the document too; at the visit on the phone of the team, with no network needed to
   look. On the fake Arka, whose functions answer as the migration's */
async function build6200(T) {
  const { p, wait } = T, SHOT = process.env.FINGERS_SHOTS, S = fakeArka();
  S.host = ''; S.staff.s1.settings = true;
  const snap = async (q, n) => { if (SHOT) await q.screenshot({ path: path.join(SHOT, '6200-' + n + '.png') }); };
  await p.addInitScript(fakePhone);
  await p.addInitScript(() => { window.SURYAX_ARKA = { url: 'https://arka.test/', key: 'sb_publishable_test' }; });
  await p.route('https://arka.test/**', (route) => arkaRoute(route, S));
  const calm = () => p.waitForFunction(() => RP.app.state.plan && RP.app.state.res && RP.app.state.res.shade && !RP.app.state.busy && !RP.app.state.shadeDue, null, { timeout: 60000 }).then(() => wait(300));
  const shut = async () => { for (let i = 0; i < 8 && await p.evaluate(() => RP.ui.sheetOpen()); i++) { await p.evaluate(() => RP.ui.back()); await wait(260); } };
  const row = () => p.evaluate(() => { const e = document.querySelector('#tray [data-act="designlink"]'), b = e && e.querySelector('[data-act="sendlink"]'); return e && { key: e.dataset.link, sub: e.querySelector('.s').textContent, send: b ? b.textContent : '' }; });
  const chats = () => p.evaluate(() => window.__phone.chats);
  await p.goto(BASE + '?opening=0');
  await p.waitForFunction(() => window.RP && RP.app && RP.app.state.screen === 'login');
  await p.locator('#login input[type=tel]').fill('9811100001'); await p.locator('#login .lg-pw input').fill('arka123456'); await p.locator('#login [data-go=login]').click();
  await p.waitForFunction(() => RP.app.state.screen === 'home', null, { timeout: 20000 }); await wait(900);
  // the plan of today's visit: the standard house, on its lead
  const LEAD = Object.values(S.facts)[0];
  await p.evaluate(async (l) => { const A = RP.app, pl = RP.training.build('b1', A.S); pl.id = 'plan-link-1'; pl.lead = { id: l.id, code: l.code, name: l.name }; pl.doc = { id: l.code }; Object.assign(pl.site, { customer: l.name, mobile: l.phones[0], address: l.address, executive: 'Gaurav Sharma' }); await RP.store.savePlan(pl); await A.openPlan(pl.id); }, LEAD);
  await calm(); await p.evaluate(() => RP.app.setTab('share')); await wait(700);

  // ---- before it can go: the address of the page
  let s = await row();
  ok('Share: the design link stands under the customer; without the address of the page it asks for it', s && s.key === 'setup' && s.send === 'Set up' && /address not set/.test(s.sub), s);
  await p.locator('#tray [data-act="sendlink"]').click(); await wait(600);
  ok('Set up opens App settings, Design link', (await p.locator('.sheet.in h2').last().innerText()) === 'Design link' && (await p.locator('.sheet.in [data-row="steps"]').count()) === 1);
  await p.locator('.sheet.in [data-field="designpage"]').fill('https://design.example.in/'); await p.locator('.sheet.in [data-act="savepage"]').click(); await wait(700);
  ok('typed by whoever may change Settings, the address goes to Arka for the whole team', S.host === 'design.example.in' && (await p.locator('.sheet.in [data-act="savepage"]').innerText()) === 'Save for the team' && (await p.evaluate(() => RP.app.S.designPageFrom)) === 'team', S.host);
  // another person's phone: the address comes with the login check, and is not his to change
  S.host = 'design.stgreenenergy.in'; S.staff.s1.settings = false;
  await p.evaluate(() => RP.arka.check()); await p.evaluate(() => RP.ui.back()); await wait(400); await p.evaluate(() => RP.share.settings('designpage')); await wait(600);
  ok('every phone has it with its login check; without the right it is shown, not typed', (await p.evaluate(() => RP.app.S.designPage)) === 'design.stgreenenergy.in' && (await p.locator('.sheet.in [data-row="teampage"]').innerText()).includes('design.stgreenenergy.in') && (await p.locator('.sheet.in [data-field="designpage"]').count()) === 0);
  S.staff.s1.settings = true; await p.evaluate(() => RP.arka.check());
  // the steps the page lists
  await p.locator('.sheet.in [data-row="steps"]').last().click(); await wait(600);
  const steps = () => p.evaluate(() => [...document.querySelectorAll('.sheet.in [data-list="steps"] .c')].map((x) => [...x.querySelectorAll('input')].map((i) => i.value).join('|')));
  s = await steps();
  ok('Next steps: the four steps of the page, each with its time or none', s.length === 4 && s[0] === 'Booking and documents|' && s[3] === 'Switch-on|', s);
  await p.locator('.sheet.in [data-step="1"] input').nth(1).fill('Day 1'); await p.locator('.sheet.in [data-act="savesteps"]').click(); await wait(700);
  ok('kept in App settings', (await p.evaluate(() => RP.app.S.linkSteps[0].d)) === 'Day 1' && (await p.evaluate(() => RP.linkui.stepsText())) === '4 steps');
  await shut(); await p.evaluate(() => RP.app.redraw()); await wait(400);
  s = await row();
  ok('then: 3D design page with approval, and one button, Send', s.key === 'none' && s.send === 'Send' && s.sub === '3D design page with approval', s);
  await snap(p, 'share');

  // ---- one press: the plan synced, the link made, the customer's chat open with the message
  await p.locator('#tray [data-act="sendlink"]').click();
  await p.waitForFunction(() => window.__phone.chats.length === 1, null, { timeout: 90000 }).catch(() => null); await wait(600);
  let c = (await chats())[0], L1 = Object.values(S.links)[0];
  ok('Send: the plan is synced, the link made, the chat of the customer open with the message', !!c && !!L1 && c.phone === '919811199901' && c.text.includes('https://design.stgreenenergy.in/d/' + L1.code) && /^Hi Surya Prakash ji,/.test(c.text) && /ready!/.test(c.text) && /approve it or ask for a change/.test(c.text), c);
  ok('one message, no file with it', (await chats()).length === 1 && !c.name && (await p.evaluate(() => window.__phone.sent.length + window.__phone.sentOne.length)) === 0);
  const D = L1.design, T1 = JSON.stringify(D);
  ok('what Arka keeps for the page: no phone number of the customer, no address, no lead', D.v === 1 && D.plan.site.customer === LEAD.name && D.plan.site.mobile === '' && D.plan.site.address === '' && !D.plan.lead && !D.plan.doc && !T1.includes('9811199901') && !T1.includes('AG1042'), D.plan.site);
  ok('with its picture, the year, the sunlight of the roof, the steps; small', /^data:image\/(webp|jpeg)/.test(D.poster) && D.year && D.map.length === 1 && D.steps[0].d === 'Day 1' && D.mark && T1.length < 260000, [D.poster.length, T1.length]);
  s = await row();
  ok('the row says it went, and when', s.key === 'sent' && /^Design 1 sent .+, not opened$/.test(s.sub) && !s.send && !!L1.sent_at, s);

  // ---- the customer opens it: the page draws the same roof and says the same numbers
  const ctx = await p.context().browser().newContext({ ...devices['Pixel 7'], viewport: { width: 390, height: 760 }, deviceScaleFactor: SHOT ? 2 : 1, reducedMotion: 'reduce' }); await quick(ctx);
  // FINGERS_FRAME=800: every frame of the customer's page takes that much longer, as the build machine's software drawing does
  if (process.env.FINGERS_FRAME) await ctx.addInitScript((ms) => {
    const raf = window.requestAnimationFrame.bind(window);
    let held = -1;
    window.requestAnimationFrame = (cb) => raf((t) => { cb(t); if (held !== t) { held = t; const t0 = performance.now(); while (performance.now() - t0 < ms) { /* the drawing of this frame */ } } });
  }, Number(process.env.FINGERS_FRAME) || 0);
  // a state of the page is waited for, not timed
  const till = (q, fn, arg) => q.waitForFunction(fn, arg, { timeout: 40000 }).catch(() => null);
  const errs = [];
  const page = async (code, more) => {
    const q = await ctx.newPage(); q.setDefaultTimeout(40000);
    q.on('pageerror', (e) => errs.push(e.message));
    await q.addInitScript(() => { window.SURYAX_ARKA = { url: 'https://arka.test/', key: 'sb_publishable_test' }; });
    await q.route('https://arka.test/**', (route) => arkaRoute(route, S));
    await q.goto(BASE.replace(/[^/]*$/, '') + 'design.html?c=' + code + (more || ''));
    await q.waitForFunction(() => document.body.classList.contains('ready') || document.body.classList.contains('gone'), null, { timeout: 90000 });
    await wait(500);
    return q;
  };
  let q = await page(L1.code);
  s = await q.evaluate(() => ({ name: document.querySelector('.cover h1').textContent, facts: [...document.querySelectorAll('.facts div')].map((x) => x.textContent.replace(/\u00a0/g, ' ')), parts: RP.stage.parts, meta: document.querySelector('.meta').textContent, bar: document.querySelector('#bar .bt').textContent, title: document.title, rows: RP.page.u.res.ours.map((g) => [Math.round(g.t.cx), Math.round(g.t.cy)]) }));
  const mine = await p.evaluate(() => { const r = RP.app.state.res; return { kwp: r.kwp, n: r.count, units: Math.round(r.units / 10) * 10, rows: r.ours.map((g) => [Math.round(g.t.cx), Math.round(g.t.cy)]) }; });
  ok('the page: the customer\'s name, the size, the panels, the units of the plan, Design 1', s.name === LEAD.name && s.facts[0].startsWith(String(mine.kwp) + ' kWp') && s.facts[1].startsWith(String(mine.n)) && s.facts[2].startsWith(mine.units.toLocaleString('en-IN') + '*') && /Design 1/.test(s.meta), s);
  ok('its roof is the plan\'s: the tables stand where they stand', JSON.stringify(s.rows) === JSON.stringify(mine.rows));
  ok('seven parts, Approve design at the foot of the screen', s.parts.join() === 'cover,position,structure,sun,access,generation,equipment' && s.bar === 'Approve design', s);
  await snap(q, 'page');
  // the camera goes with the page: at every part the picture is that of the part, the roof in the window
  const cams = [];
  for (let i = 0; i < 7; i++) {
    await q.evaluate((i) => { scrollTo(0, RP.page.anchors()[i]); }, i); await till(q, (i) => RP.stage.part() === RP.stage.parts[i], i); await wait(150);
    cams.push(await q.evaluate(() => { RP.stage.rest(); const o = RP.stage.pose(), H = RP.stage.house(), s = RP.scene.toScreen(H.c[0], H.c[1], H.top), b = document.getElementById('view').getBoundingClientRect(); return { part: RP.stage.part(), yaw: o.yaw, pitch: o.pitch, hour: o.hour, map: o.map, path: o.path, in: !!s && s[0] > 0 && s[0] < b.width && s[1] > 0 && s[1] < b.height, marks: [...document.querySelectorAll('.chip3')].filter((e) => e.style.visibility === 'visible').map((e) => e.textContent) }; }));
  }
  ok('scrolled, the camera goes from part to part', cams.map((x) => x.part).join() === s.parts.join() && new Set(cams.map((x) => [x.yaw, x.pitch].map((v) => v.toFixed(1)).join())).size >= 5, cams.map((x) => [x.part, +x.yaw.toFixed(2), +x.pitch.toFixed(2)]));
  ok('the roof is in the window at the cover, the position, the sun and the generation', [0, 1, 3, 4, 5].every((i) => cams[i].in), cams.map((x) => x.in));
  ok('the position carries its distances, the structure its two heights, the equipment its parts, the sun the four directions', cams[1].marks.length >= 2 && cams[1].marks.every((t) => / mm$/.test(t)) && cams[2].marks.length === 2 && cams[6].marks.join().includes('Column') && ['N', 'E', 'S', 'W'].every((d) => cams[3].marks.includes(d)), cams.map((x) => x.marks));
  ok('the sunlight on the roof only in its part, the sun\'s path only in the sun\'s', cams.every((x, i) => (i === 4 ? x.map === 1 : x.map === 0) && (i === 3 ? x.path === 1 : x.path === 0)), cams.map((x) => [x.map, x.path]));
  // the sun by the finger
  await q.evaluate(() => scrollTo(0, RP.page.anchors()[3])); await till(q, () => RP.stage.part() === 'sun'); await wait(200);
  const tr = await q.locator('.day').first().boundingBox();
  await q.mouse.move(tr.x + tr.width * 0.5, tr.y + 9); await q.mouse.down(); await q.mouse.move(tr.x + tr.width * 0.86, tr.y + 9, { steps: 6 }); await q.mouse.up(); await till(q, () => RP.stage.hour() > 14.5); await wait(300);
  s = await q.evaluate(() => ({ h: RP.stage.hour(), t: document.querySelector('.now b').textContent, clock: document.getElementById('clock').textContent }));
  ok('the sun moved along the day with a finger: the hour goes with it, on the strip and over the view', s.h > 14.5 && s.h < 17 && /\spm$/.test(s.t) && s.clock.startsWith(s.t), s);
  // Arka hears which part was on the screen
  await q.evaluate(() => RP.page.tell(false)); await wait(300);
  ok('the page says which parts were on the screen, and the app counts the opening once', L1.opened === 1 && S.linkCalls.some((x) => x[0] === 'design_page_seen'), [L1.opened, L1.parts]);
  let q2 = await page(L1.code); await q2.close();
  ok('opened again in the same sitting: still one opening', L1.opened === 1, L1.opened);

  // ---- back on the phone of the team: opened, viewing now
  await p.evaluate(() => RP.linkui.refresh('plan-link-1')); await p.evaluate(() => RP.app.redraw()); await wait(300);
  s = await row();
  ok('the row says that the page is on the customer\'s screen now', s.key === 'viewing' && /customer's screen now/.test(s.sub), s);

  // ---- a change asked for, with the spot shown on the roof
  await q.evaluate(() => RP.story.goTo('approval')); await wait(500);
  await q.locator('#approval [data-act="change"]').tap(); await wait(400);
  await q.locator('.sheet .chip', { hasText: 'Position of the panels' }).tap();
  await q.fill('#chtext', 'Please keep the front corner free.');
  await q.locator('[data-act="spot"]').tap(); await till(q, () => RP.page.isFree() && document.querySelector('[data-act="spotdone"]')); await wait(900); await q.evaluate(() => RP.stage.rest()); await wait(200);
  const at = await q.evaluate(() => { const r = document.getElementById('view').getBoundingClientRect(), H = RP.stage.house(), v = RP.scene.toScreen(H.bb[0] + 900, H.bb[1] + 900, H.top); return [v[0] + r.left, v[1] + r.top, RP.stage.pose().pitch]; });
  await q.touchscreen.tap(at[0], at[1]); await till(q, () => { const c = document.querySelector('.chip3.pin'), b = document.querySelector('[data-act="spotdone"]'); return c && c.innerText && b && !b.disabled; }); await wait(200);
  await snap(q, 'spot');
  ok('the spot is shown on the roof from above, with a pin', at[2] > 1.3 && (await q.locator('.chip3.pin').innerText()) === 'Roof of the house' && !(await q.locator('[data-act="spotdone"]').isDisabled()), at);
  await q.locator('[data-act="spotdone"]').tap(); await till(q, () => document.querySelector('#chtext')); await wait(500);
  ok('back in the sheet his words are still there', (await q.locator('#chtext').inputValue()) === 'Please keep the front corner free.' && /Spot marked/.test(await q.locator('[data-act="spot"]').innerText()));
  await q.locator('[data-act="changego"]').tap(); await till(q, () => document.querySelector('.asked')); await wait(300);
  ok('the request goes with the words, the topic and the spot', L1.requests.length === 1 && L1.requests[0].text === 'Position of the panels: Please keep the front corner free.' && L1.requests[0].pin.p.length === 3 && (await q.locator('.asked').innerText()).includes('Change requested'), L1.requests);
  await p.evaluate(() => RP.linkui.refresh('plan-link-1')); await p.evaluate(() => RP.app.redraw()); await wait(400);
  s = await row();
  ok('on the phone of the team: Change requested, in his words', s.key === 'asked' && s.sub.includes('Please keep the front corner free'), s);
  await p.locator('#tray [data-act="designlink"] .m').click(); await wait(900);
  await snap(p, 'sheet-asked');
  s = await p.evaluate(() => { const el = document.querySelector('.sheet.in'); return { state: el.querySelector('.lk-st').dataset.state, ask: el.querySelector('.lk-q').textContent, spot: !!el.querySelector('[data-act="spot"]'), opened: el.querySelector('[data-row="opened"] .vv').textContent, record: !!el.querySelector('[data-row="record"]'), tiles: [...el.querySelectorAll('.lk-qa button')].map((x) => x.dataset.q) }; });
  ok('the sheet: where it stands, his request with Show the spot, the openings, Record approval', s.state === 'asked' && /front corner/.test(s.ask) && s.spot && s.opened === 'Once' && s.record && s.tiles.join() === 'preview,again,copy,qr', s);
  await p.locator('.sheet.in [data-act="spot"]').click(); await wait(1100);
  s = await p.evaluate(() => { const e = document.querySelector('.askt'), a = RP.edit.asked(), v = a && RP.scene.toScreen(a.p[0], a.p[1], a.p[2]), r = document.getElementById('view').getBoundingClientRect(); return { text: e && e.querySelector('span').textContent, in: !!v && v[0] > 0 && v[0] < r.width && v[1] > 0 && v[1] < r.height, sheet: RP.ui.sheetOpen() }; });
  await snap(p, 'spot-model');
  ok('Show the spot: a pin on the model with his words', /front corner/.test(s.text || '') && s.in && !s.sheet, s);
  await p.locator('.askt button').click(); await wait(200);
  ok('closed again', (await p.locator('.askt').count()) === 0);

  // ---- the plan changes: Design 2 on a link of its own; the first link names it
  await p.evaluate(() => { RP.app.trayLow(false); RP.app.change((x) => { const t = x.tables.find((y) => y.ours); t.cy += 1200; RP.solar.lock(x, t, 'pos'); }, { keepPanels: true }); }); await calm();
  await p.evaluate(() => RP.app.setTab('share')); await wait(500);
  s = await row();
  ok('the plan changed: the row says so and offers Design 2', s.key === 'stale' && s.send === 'Send Design 2' && /Plan changed since Design 1/.test(s.sub), s);
  await p.locator('#tray [data-act="sendlink"]').click(); await wait(600);
  await p.locator('.sheet.in [data-field="linknote"]').fill('Panels moved 1.2 m to the rear, the front corner is free'); await snap(p, 'revised');
  await p.locator('.sheet.in [data-act="sendrevised"]').click();
  await p.waitForFunction(() => window.__phone.chats.length === 2, null, { timeout: 90000 }).catch(() => null); await wait(600);
  c = (await chats())[1]; const L2 = Object.values(S.links).find((l) => l.rev === 2);
  ok('Design 2 has its own link; the message says revised and what changed', !!L2 && L2.code !== L1.code && /revised/.test(c.text) && c.text.includes('/d/' + L2.code) && /What changed: Panels moved 1.2 m to the rear/.test(c.text), c);
  ok('the request on Design 1 is answered by it', !!L1.requests[0].done_at);
  await q.close(); q = await page(L1.code);
  s = await q.evaluate(() => ({ news: document.getElementById('news').textContent, bar: document.querySelector('#bar .bt').textContent, box: document.querySelector('#approval h2').textContent, cy: RP.page.u.res.ours[0].t.cy }));
  ok('the first link keeps its design, says it was revised and cannot be approved', /revised/.test(s.news) && s.bar === 'Open Design 2' && s.box === 'This design was revised' && Math.round(s.cy) === mine.rows[0][1], s);
  await q.close(); q = await page(L2.code);
  s = await q.evaluate(() => ({ note: document.querySelector('.changed').textContent, cy: RP.page.u.res.ours[0].t.cy }));
  ok('the new one says what changed, its table where it stands now', /1.2 m to the rear/.test(s.note) && Math.round(s.cy) === mine.rows[0][1] + 1200, s);

  // ---- the approval: a name, a signature
  await q.locator('#bar [data-act="approve"]').tap(); await till(q, () => document.querySelector('[data-act="approvego"]')); await wait(500);
  await q.locator('[data-act="approvego"]').tap(); await till(q, () => document.querySelector('#aperr') && document.querySelector('#aperr').textContent); await wait(100);
  ok('without a name it is not sent', (await q.locator('#aperr').innerText()) === 'Enter your full name.' && !L2.approved);
  await q.fill('#apname', 'Surya  Prakash');
  await q.evaluate(() => document.querySelector('.pad canvas').scrollIntoView({ block: 'center' })); await wait(200);
  const cb = await q.locator('.pad canvas').boundingBox();
  await q.mouse.move(cb.x + 60, cb.y + 60); await q.mouse.down(); for (let i = 0; i < 30; i++) await q.mouse.move(cb.x + 60 + i * 6, cb.y + 60 + 26 * Math.sin(i / 3)); await q.mouse.up();
  await snap(q, 'approve');
  await q.locator('[data-act="approvego"]').tap(); await till(q, () => document.querySelector('#approval h2').textContent === 'Design approved'); await wait(700);
  s = await q.evaluate(() => ({ h: document.querySelector('#approval h2').textContent, who: document.querySelector('.who b').textContent, sign: !!document.querySelector('.signed path'), news: document.getElementById('news').textContent, bar: document.querySelector('#bar .bt').textContent }));
  await snap(q, 'approved');
  ok('approved: his name, the time, the signature; the page says so', !!L2.approved && L2.approved.name === 'Surya Prakash' && L2.approved.how === 'link' && L2.approved.sign.s.length === 1 && s.h === 'Design approved' && s.who === 'Surya Prakash' && s.sign && /Approved by Surya Prakash/.test(s.news) && s.bar === 'Approved', s);
  await q.evaluate(() => RP.answer.saveRecord()); await till(q, () => RP.answer.lastRecord); await wait(200);
  ok('the approval as a picture to keep', (await q.evaluate(() => (RP.answer.lastRecord ? RP.answer.lastRecord.size : 0))) > 60000);

  // ---- on the phone of the team: Home says it, the row, the sheet with the signature, the design PDF
  await p.evaluate(() => RP.app.showHome()); await wait(300); await p.evaluate(() => RP.linkui.refreshMine(true)); await wait(900);
  s = await p.evaluate(() => { const n = document.querySelector('#homeBody [data-home="answers"]'), r = document.querySelector('#homeBody .c.plan[data-plan="plan-link-1"]'); return { news: n && n.innerText.replace(/\s+/g, ' '), tag: r && r.querySelector('[data-status]').dataset.status, chips: [...document.querySelectorAll('#homeBody .hm-f .chip')].map((x) => x.dataset.filter + x.dataset.n).join() }; });
  await snap(p, 'home');
  ok('Home: Customer responses, Design 2 approved; the plan carries Approved, with a filter', /Customer responses 1 Surya Prakash Design 2 approved/i.test(s.news || '') && s.tag === 'approved' && /approved1/.test(s.chips) && /shared1/.test(s.chips), s);
  await p.locator('#homeBody [data-news="approved"]').click(); await calm(); await p.waitForSelector('.sheet.in .lk-sign path', { timeout: 12000 }).catch(() => 0); await wait(300);
  s = await p.evaluate(() => { const el = document.querySelector('.sheet.in'); return { t: el && el.querySelector('h2').textContent, state: el && el.querySelector('.lk-st').dataset.state, sign: el && !!el.querySelector('.lk-sign path'), by: el && el.querySelector('[data-row="approved"]').innerText.replace(/\s+/g, ' ') }; });
  await snap(p, 'sheet-approved');
  ok('its row opens the plan at its Design link: approved, with the signature', s.t === 'Design link' && s.state === 'approved' && s.sign && /Surya Prakash/.test(s.by), s);
  await shut();
  const marks = await p.evaluate(async (shot) => { const out = { pics: [] }; for (const q of await RP.doc.build()) { Object.assign(out, { link: q.marks.link || out.link, approved: q.marks.approved || out.approved }); if (shot && (q.n === 1 || q.n === q.N)) out.pics.push(await new Promise((ok) => { const r = new FileReader(); r.onload = () => ok(r.result.split(',')[1]); r.readAsDataURL(q.blob); })); } return out; }, !!SHOT);
  if (SHOT) marks.pics.forEach((b, i) => require('fs').writeFileSync(path.join(SHOT, '6200-pdf' + i + '.jpg'), Buffer.from(b, 'base64')));
  delete marks.pics;
  const pdf = await p.evaluate(async () => { const pg = await RP.doc.build(), b = await RP.doc.pdf(pg, 'x'); return new TextDecoder('latin1').decode(b.slice(0, 1400)); });
  ok('a tap on it in the PDF opens the page', pdf.includes('/URI (https://design.stgreenenergy.in/d/' + L2.code + ')') && /\/Subtype \/Link/.test(pdf), pdf.slice(0, 700));
  ok('the design PDF: the code and the address on page 1, the approval with the signature on the last', marks.link && marks.link.url.endsWith('/d/' + L2.code) && marks.link.n >= 29 && marks.approved && marks.approved.by === 'Surya Prakash' && marks.approved.signed, marks);
  // (his page is still open: it goes on saying that it is seen, which is no news of its own)
  await q.evaluate(() => RP.page.tell(false)); await p.evaluate(() => RP.linkui.refreshMine(true));
  await p.evaluate(() => RP.app.showHome()); await wait(900);
  ok('looked at, it is no longer news', (await p.locator('#homeBody [data-home="answers"]').count()) === 0);
  // changed after the approval
  await p.evaluate(() => RP.app.openPlan('plan-link-1')); await calm();
  await p.evaluate(() => RP.app.change((x) => { x.tables.find((y) => y.ours).cy -= 400; }, { keepPanels: true })); await calm(); await p.evaluate(() => RP.app.setTab('share')); await wait(400);
  s = await row();
  ok('a plan changed after its approval says so', s.key === 'changed' && /after the approval of Design 2/.test(s.sub) && s.send === 'Send Design 3', s);
  await p.evaluate(() => RP.app.save(true)); await p.evaluate(() => RP.app.showHome()); await wait(700);
  ok('and Home: Changed after approval', (await p.locator('#homeBody .c.plan[data-plan="plan-link-1"] [data-status]').getAttribute('data-status')) === 'changed');
  await q.close();

  // ---- at the visit, on this phone: the page over the app, from the plan as it is; the family signs here
  await p.evaluate(() => RP.app.openPlan('plan-link-1')); await calm(); await p.evaluate(() => RP.app.setTab('share')); await wait(400);
  await p.locator('#tray [data-act="designlink"] .m').click(); await wait(600); const calls0 = S.linkCalls.length; await p.locator('.sheet.in [data-q="preview"]').click();
  await p.waitForFunction(() => { const v = document.querySelector('.lk-view'); return v && v.dataset.ready === '1'; }, null, { timeout: 90000 }); await wait(600);
  ok('the preview asks Arka for nothing: it opens on a roof with no network', S.linkCalls.length === calls0, S.linkCalls.slice(calls0).map((x) => x[0]));
  // the page has a 3D view of its own: the app's under it draws nothing until the page is closed
  const drawn = () => p.evaluate(() => RP.scene.frames()), under = await drawn(); await p.evaluate(() => RP.scene.request()); await wait(500);
  ok('the app\'s own 3D view rests while the customer\'s page covers it', (await drawn()) === under, [under, await drawn()]);
  const f = p.frames().find((x) => /design\.html\?app=1/.test(x.url()));
  s = await f.evaluate(() => ({ name: document.querySelector('.cover h1').textContent, app: document.body.classList.contains('app'), rev: document.querySelector('.meta').textContent, cy: RP.page.u.res.ours[0].t.cy }));
  const v2 = await f.evaluate(`(${bare})(() => { for (let i = 0; i < 40; i++) RP.stage.pace(60); }, () => RP.stage.slow(), true)`);
  ok('a slow phone gets fewer points, and the roof is never gone for it', v2.seen === 0 && (v2.sets > 0 || v2.was === 2) && v2.is > 0, v2);
  await snap(p, 'preview');
  ok('Preview: the customer\'s page over the app, from the plan on the phone', s.name === LEAD.name && s.app && /Design 3/.test(s.rev) && Math.round(s.cy) === mine.rows[0][1] + 800, s);
  await f.evaluate(() => { RP.page.enterFree(); }); await wait(500);
  ok('Back closes the full view first', (await p.evaluate(() => RoofApp.back())) === true && (await p.locator('.lk-view').count()) === 1 && !(await f.evaluate(() => RP.page.isFree())));
  await f.locator('#bar [data-act="approve"]').click(); await wait(500);
  await f.fill('#apname', 'Meena Prakash');
  await f.locator('[data-act="approvego"]').click();
  await p.waitForFunction(() => { const w = document.querySelector('.lk-page').contentWindow; return w.document.querySelector('#approval h2').textContent === 'Design approved'; }, null, { timeout: 90000 }).catch(() => null); await wait(500);
  const L3 = Object.values(S.links).find((l) => l.rev === 3);
  ok('approved at the visit: the link of Design 3 is made and carries it, recorded by the person', !!L3 && L3.approved && L3.approved.name === 'Meena Prakash' && L3.approved.how === 'visit' && L3.approved.by === 'Gaurav Sharma', L3 && L3.approved);
  // the record goes to the customer's chat from this phone
  const before = (await chats()).length;
  await f.locator('#approval [data-act="save"]').scrollIntoViewIfNeeded(); await f.locator('#approval [data-act="save"]').click(); await wait(1500);
  c = (await chats())[before];
  ok('Send to the customer: the signed record as a picture in his chat, with the address of his design', !!c && c.phone === '919811199901' && /^Design approval .+\.jpg$/.test(c.name) && c.mime === 'image/jpeg' && /Thank you for approving your rooftop solar design/.test(c.text) && /Design 3, code .{4}-.{4}-.{2}, approved on \d+ \w+ \d{4}/.test(c.text) && c.text.includes('https://design.stgreenenergy.in/d/' + L3.code) && (await p.evaluate((n) => window.__phone.shared[n] || 0, c.name)) > 60000, c);
  await p.evaluate(() => RoofApp.back()); await wait(500);
  await p.waitForFunction((n) => RP.scene.frames() > n, under, { timeout: 20000 }).catch(() => null); ok('and draws again when the page is closed', (await drawn()) > under);
  ok('Back closes the page; the row says Approved', (await p.locator('.lk-view').count()) === 0 && (await row()).key === 'approved', await row());
  // taken back, then recorded on paper
  await p.locator('#tray [data-act="designlink"] .m').click(); await wait(800);
  await p.locator('.sheet.in [data-row="unapprove"]').click(); await wait(500); await p.locator('.sheet.in .bt.rf').click(); await wait(900);
  ok('a record made by mistake is withdrawn', L3.approved === null && (await p.locator('.sheet.in [data-row="record"]').count()) === 1);
  await p.locator('.sheet.in [data-row="record"]').click(); await wait(500); await p.locator('.sheet.in .c', { hasText: 'On paper' }).click(); await wait(500);
  await p.locator('.sheet.in [data-act="approverec"]').click(); await wait(900);
  ok('Record approval, on paper, with the customer\'s name', L3.approved && L3.approved.how === 'paper' && L3.approved.name === LEAD.name, L3.approved);
  // the code for the customer's camera
  await p.locator('.sheet.in [data-q="qr"]').click(); await wait(500); await snap(p, 'qr');
  ok('QR code: the address of the link as a code', Number(await p.locator('.sheet.in .lk-qr').getAttribute('data-qr')) >= 29 && (await p.locator('.sheet.in .lk-url').innerText()) === 'design.stgreenenergy.in/d/' + L3.code);
  await p.evaluate(() => RP.ui.back()); await wait(400);
  // switched off
  const open3 = await page(L3.code);
  await p.locator('.sheet.in [data-row="off"]').click(); await wait(500); await p.locator('.sheet.in .bt.rf').click(); await wait(900);
  await open3.evaluate(() => RP.page.tell(false)); await wait(300);
  ok('a page that is open when its link is switched off says so', /switched off/.test(await open3.locator('#news').innerText()), await open3.locator('#news').innerText());
  await open3.close();
  q = await page(L3.code);
  ok('a link switched off opens nothing', L3.off === true && (await q.locator('#gone h1').innerText()) === 'This link is not active');
  await snap(q, 'gone');
  await q.close(); await shut();

  // ---- the page by itself: an unknown link, a phone that draws no 3D
  q = await page('AAAAAAAAAA'); ok('an unknown link says so', (await q.locator('#gone h1').innerText()) === 'This link is not active'); await q.close();
  const q3 = await ctx.newPage(); q3.on('pageerror', (e) => errs.push(e.message));
  await q3.addInitScript(() => { window.SURYAX_ARKA = { url: 'https://arka.test/', key: 'k' }; const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (k) { return /webgl/.test(k) ? null : g.apply(this, arguments); }; });
  await q3.route('https://arka.test/**', (route) => arkaRoute(route, S));
  await q3.goto(BASE.replace(/[^/]*$/, '') + 'design.html?c=' + L2.code); await q3.waitForFunction(() => document.body.classList.contains('ready'), null, { timeout: 60000 }); await wait(500);
  s = await q3.evaluate(() => ({ flat: document.body.classList.contains('flat'), pic: !document.getElementById('poster').hidden && document.getElementById('poster').naturalWidth, facts: document.querySelectorAll('.facts div').length, appr: document.querySelector('#approval h2').textContent }));
  await snap(q3, 'flat');
  ok('a phone that cannot draw 3D shows the picture, the numbers and the approval', s.flat && s.pic >= 700 && s.facts === 3 && s.appr === 'Design approved', s);
  await q3.close();
  ok('no error on any of the customer\'s pages', errs.length === 0, errs);
  await ctx.close();
}

(async () => {
  const srv = spawn('node', [path.join(__dirname, '..', '..', 'tools', 'serve.mjs'), String(PORT)], { stdio: 'ignore' });
  await new Promise((r) => setTimeout(r, 800));
  // FINGERS_HINT=full: text drawn with full hinting, as the build machine draws it (wider at small sizes: build 159
  // failed there on 6 px of one label); a check of the room of words that fails only there shows here with it
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'].concat(process.env.FINGERS_HINT ? ['--font-render-hinting=' + process.env.FINGERS_HINT] : []) });
  try {
    await warmThumbs(browser);
    out.push(THUMBS ? '== the pictures of the kinds made once: ' + Math.round(THUMBS.length / 1024) + ' KB' : '== the pictures of the kinds could not be made first: each flow makes its own');
    const FLOWS = [['blocks', blocks], ['phone', phone], ['panels', panels], ['kit', kit], ['more', more], ['camera', camera], ['build63', build63], ['build631', build631], ['build632', build632], ['build65', build65], ['build66', build66], ['build662', build662], ['build67', build67], ['build68', build68], ['build69', build69], ['build610', build610], ['build611', build611], ['build613', build613], ['build614', build614], ['build6141', build6141], ['build6142', build6142], ['build6143', build6143], ['build615', build615], ['build6151', build6151], ['build6160', build6160], ['build6170', build6170], ['build6171', build6171], ['build6172', build6172], ['build6173', build6173], ['build6174', build6174], ['build6175', build6175], ['build6180', build6180], ['build6181', build6181], ['build6182', build6182], ['build6190', build6190], ['build6191', build6191], ['build6200', build6200], ['build6210', build6210], ['rest', rest], ['picture', picture], ['late', late], ['arka', arka]];
    // 7.0.0: a flow may have a file of its own in test/ui/flows: module.exports = { name, seconds (how long it takes), full (with the light of the sky), moves
    // (looks at motion on its way), flow: async (T, KIT) }. T as for the flows here; KIT: what this file has for all of them
    const KIT = { ok, find, boxOf, BASE, fakeArka, arkaRoute, fakePhone, issue, bare };
    const dir = path.join(__dirname, 'flows');
    for (const f of fs.existsSync(dir) ? fs.readdirSync(dir).filter((x) => /\.cjs$/.test(x)).sort() : []) {
      const m = require(path.join(dir, f));
      FLOWS.push([m.name, (T) => m.flow(T, KIT)]); LONG[m.name] = m.seconds || 60;
      if (m.full) FULL.add(m.name);
      if (m.moves) MOVES.add(m.name);
    }
    const PART = partOf(FLOWS.map((f) => f[0]));
    if (PART) out.push('== part ' + process.env.FINGERS_PART + ': ' + [...PART].join(' '));
    for (const [name, fn] of FLOWS) {
      if ((ONLY.length && !ONLY.includes(name)) || (PART && !PART.has(name))) continue;
      out.push('== ' + name);
      const f0 = failed, o0 = out.length, h0 = o0 - 1, t0 = Date.now();
      await session(browser, fn, name);
      out[h0] += ' (' + Math.round((Date.now() - t0) / 1000) + ' s)';
      // FINGERS_FAIL_ONCE=<flow>: a failure made up on the first try of that flow, to try the run again below
      if (process.env.FINGERS_FAIL_ONCE === name) { failed++; out.push('FAIL made up for FINGERS_FAIL_ONCE'); }
      // 6.13 (builds 127 to 129): on a busy build machine a check can read the page before it is ready, a different
      // one each run. A flow that failed runs once more in a fresh session; only its second try counts. A real fault
      // fails both times. The first try's failures stay in the log. FINGERS_RETRY=0: no second try.
      if (failed > f0 && process.env.FINGERS_RETRY !== '0') {
        const first = out.splice(o0).filter((l) => /^FAIL/.test(l)).map((l) => '(first try) ' + l);
        failed = f0;
        out.push(...first, '== ' + name + ', second try');
        const h1 = out.length - 1, t1 = Date.now();
        await session(browser, fn, name);
        out[h1] += ' (' + Math.round((Date.now() - t1) / 1000) + ' s)';
      }
    }
  } finally { await browser.close(); srv.kill(); }
  // written out whole before the end: process.exit cut the last lines of a list longer than a pipe holds (64 KB: the
  // build machine's log of build 162 stops 17 checks before its end; its result was right)
  const n = out.filter((l) => /^PASS/.test(l)).length;
  await new Promise((done) => process.stdout.write(out.join('\n') + '\n' + (failed ? failed + ' failed, ' + n + ' passed' : 'all passed, ' + n + ' checks') + '\n', done));
  process.exit(failed ? 1 : 0);
})();

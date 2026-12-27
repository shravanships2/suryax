/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved. */
/* 7.0.0: movement that shows what happened (www/js/motion.js, M.content, M.tray; scene.js, SC.rise). "Short (200 to 320 ms), interruptible, nothing waits for it: a tap during a movement is taken at once. Transform and
   opacity only. All of it off when the phone's animations are off." What it costs is measured by tools/dev/motion-speed.cjs. */
const flow = async (T, KIT) => {
  const { p, wait, touch } = T, { ok } = KIT;
  await T.open('demo=1');
  await p.waitForFunction(() => RP.app.state.res && RP.app.state.res.shade && !RP.app.state.busy && RP.app.needs(), null, { timeout: 60000 }); await wait(600);
  await p.evaluate(() => { RP.app.setTab('build'); RP.adding.go(1); }); await wait(700);
  /* what moves right after something was done: [what, ms, by which properties] */
  const moved = (f, a) => p.evaluate(([f, a]) => { (0, eval)('(' + f + ')')(a); return document.getAnimations().filter((x) => x.id === 'move').map((x) => { const e = x.effect.target, by = new Set(); for (const k of x.effect.getKeyframes()) for (const n of Object.keys(k)) if (!['offset', 'computedOffset', 'easing', 'composite'].includes(n)) by.add(n); return [e.id || String(e.className).split(' ')[0], x.effect.getTiming().duration, [...by].sort().join()]; }); }, [String(f), a]);
  const right = (l) => l.length > 0 && l.every((x) => x[1] >= 200 && x[1] <= 320 && x[2].split(',').every((k) => ['opacity', 'transform', 'transformOrigin'].includes(k)));
  const rest = async () => { await p.waitForFunction(() => !RP.motion.moving() && !document.getElementById('edit').classList.contains('slide'), null, { timeout: 5000 }).catch(() => {}); await wait(60); };
  const all = {};
  all.tab = await moved(() => RP.app.setTab('solar')); await rest();
  all.back = await moved(() => RP.app.setTab('build')); await rest();
  all.step = await moved(() => RP.adding.go(2)); await rest();
  all.card = await moved(() => RP.app.select({ kind: 'block', id: RP.app.state.res.W.list.find((w) => w.kind === 'mumty' && w.own).id })); await rest();
  all.closed = await moved(() => RP.app.select(null)); await rest();
  all.down = await moved(() => RP.app.trayLow(true)); await rest();
  all.up = await moved(() => RP.app.trayLow(false)); await rest();
  ok('a tab, a step, a card opened and closed, the tray down and up: each moves for 200 to 320 ms, by transform and opacity alone', Object.values(all).every(right), all);
  ok('a step of the Build tab: its bar stays where it is, the mark in it goes over to the new step', all.step.some((x) => x[0] === 'seg-m') && !all.step.some((x) => x[0] === 'tray' || x[0] === 'ad-h'), all.step);
  // the same screen drawn again does not move
  let s = await moved(() => { RP.app.redraw(); RP.app.redraw(); });
  ok('the same screen drawn again does not move', s.length === 0, s);
  // ---- what is asked is there at once
  s = await p.evaluate(() => {
    const V = document.getElementById('view'), c = V.querySelector('canvas'), h = () => Math.round(V.getBoundingClientRect().height), out = { high: h(), size: RP.scene.size()[1] };
    RP.app.trayLow(true); out.low = h(); out.lowSize = RP.scene.size()[1]; RP.motion.end();
    RP.app.trayLow(false); out.back = h(); out.backSize = RP.scene.size()[1]; out.drawn = Math.round(c.getBoundingClientRect().height); return out;
  });
  ok('the window of the view has its new size with the tap; while the tray comes up the drawing reaches under it', s.low > s.high + 100 && s.lowSize > s.size + 100 && s.back === s.high && s.backSize === s.size && s.drawn === s.low, s);
  await rest();
  s = await p.evaluate(() => { const V = document.getElementById('view'), c = V.querySelector('canvas'); return { view: Math.round(V.getBoundingClientRect().height), drawn: Math.round(c.getBoundingClientRect().height), style: [V.style.overflow, c.style.height, document.getElementById('tray').style.top].join('|'), left: document.querySelectorAll('.tray-was,.seg-m').length }; });
  ok('and nothing of it is left when it has landed', s.view === s.drawn && s.style === '||' && s.left === 0, s);
  // ---- a tap during a movement is taken at once
  const quickTap = async (x, y) => { await touch('touchStart', [[x, y]]); await touch('touchEnd', []); };
  const at = (sel) => p.evaluate((q) => { const r = document.querySelector(q).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, sel);
  const solar = await at('#tabs [data-tab="solar"]'), share = await at('#tabs [data-tab="share"]'), build = await at('#tabs [data-tab="build"]');
  await quickTap(...solar); await quickTap(...share);
  s = await p.evaluate(() => ({ tab: RP.app.state.tab, moving: RP.motion.moving(), n: document.getAnimations().filter((x) => x.id === 'move').length }));
  ok('two tabs tapped one right after the other: the second is there, its movement alone is running', s.tab === 'share' && s.n <= 1, s);
  await rest(); await quickTap(...build); await p.evaluate(() => RP.adding.go(1)); await rest();
  const all0 = await at('#tray .tile[data-kind="all"]');
  await p.evaluate(() => RP.app.setTab('solar')); await rest();
  await quickTap(...build); await quickTap(...all0);
  s = await p.waitForFunction(() => { const t = document.querySelector('.sheet.in h2'); return t && t.textContent; }, null, { timeout: 4000 }).then((h) => h.jsonValue()).catch(() => null);
  ok('a tile tapped while its tray is still coming in opens what it stands for', s === 'All objects', s);
  await p.evaluate(() => RP.ui.back()); await wait(400);
  // the handle tapped twice: down, and up again before it has landed
  const grab = await at('#trayHandle');
  await quickTap(...grab); await p.evaluate(() => new Promise((r) => setTimeout(r, 90))); await p.evaluate(() => RP.app.trayLow(false)); await rest();
  s = await p.evaluate(() => { const e = document.getElementById('edit'), V = document.getElementById('view'); return { low: RP.app.trayLow(), cls: e.className, h: [V, V.querySelector('canvas')].map((x) => Math.round(x.getBoundingClientRect().height)), tray: getComputedStyle(document.getElementById('tray')).display }; });
  ok('the tray turned round on its way: it stands raised, the view and its drawing at their size', s.low === false && !/slide|low/.test(s.cls) && s.h[0] === s.h[1] && s.tray === 'block', s);
  // a finger on the view while the tray comes up
  await p.evaluate(() => { RP.app.trayLow(true); RP.motion.end(); RP.views.go({ now: true }); }); await wait(700);
  // (on the ground beside the house: on a slow build machine the finger stood so long on a wall before it moved that the app took it, rightly, for a hold)
  const v = await p.evaluate(() => {
    const r = document.getElementById('view').getBoundingClientRect(), fit = RP.cam.atFit(); RP.app.trayLow(false);
    const free = (x, y) => { const e = document.elementFromPoint(r.left + x, r.top + y), q = RP.scene.pick(x, y); return e && !e.closest('button,.wl') && (!q || q.kind === 'ground'); };
    for (let y = 130; y < 330; y += 20) for (let x = 20; x < 250; x += 15) if (free(x, y) && free(x + 8, y)) return [r.left + x, r.top + y, fit];
    return [r.left + 20, r.top + 150, fit];
  });
  await T.drag(v[0], v[1], v[0] + 90, v[1], 8); await rest();
  s = await p.evaluate(() => ({ fit: RP.cam.atFit(), low: RP.app.trayLow(), slide: document.getElementById('edit').classList.contains('slide'), canvas: document.querySelector('#view canvas').style.height }));
  ok('a finger moves the view while the tray comes up: the view is that of the finger, no longer the one fitted to the window', v[2] && !s.fit && !s.low && !s.slide && s.canvas === '', Object.assign(s, { was: v[2] }));
  // ---- nothing runs over the side
  s = await p.evaluate(() => { RP.app.setTab('share'); const t = document.getElementById('tray'); for (const a of document.getAnimations()) if (a.id === 'move') { a.pause(); a.currentTime = 20; } const o = [document.documentElement.scrollWidth - innerWidth, t.scrollWidth > t.clientWidth && getComputedStyle(t).overflowX !== 'hidden', Math.round(t.getBoundingClientRect().left)]; RP.motion.end(); return o; });
  ok('on its way in from the side the tray makes no page that can be pushed sideways', s[0] <= 0 && !s[1] && s[2] > 5, s);
  // ---- a thing that is added rises in its place
  s = await p.evaluate(async () => {
    window.SURYAX_DOORS = 1; RP.app.setTab('build'); const H = RP.app.state.res.W.house, q = H.inner, m = (i) => q.reduce((a, v) => a + v[i], 0) / q.length, had = new Set(RP.app.state.plan.blocks.map((b) => b.id)), t0 = performance.now(), l = [];
    RP.app.change((x) => { x.blocks.push(RP.plan.makeBlock(x, 'ac', [m(0), m(1)], { on: H.id })); }, { keepPanels: true });
    const id = RP.app.state.plan.blocks.find((b) => !had.has(b.id)).id, g = () => RP.scene.group('b:' + id), first = g().scale.y;
    while (performance.now() - t0 < 6000 && g().scale.y < 1) { l.push(g().scale.y); await new Promise((r) => requestAnimationFrame(r)); }
    const out = { first, up: l.every((v, i) => !i || v >= l[i - 1]), last: g().scale.y, y: g().position.y };
    // a layout made anew, an undo that takes something away: nothing rises
    RP.app.undo(); out.undo = [...RP.app.state.res.W.list].every((w) => RP.scene.group('b:' + w.id).scale.y === 1);
    window.SURYAX_DOORS = 0; return out;
  });
  ok('an AC unit that is added rises from its footprint to its height; an undo that takes it away moves nothing', s.first < 0.1 && s.up && s.last === 1 && Math.abs(s.y) < 1e-9 && s.undo, s);
  // ---- the phone's animations off
  await p.emulateMedia({ reducedMotion: 'reduce' }); await rest();
  const off = {};
  off.tab = await moved(() => RP.app.setTab('solar')); off.step = await moved(() => { RP.app.setTab('build'); RP.adding.go(2); RP.adding.go(0); });
  off.card = await moved(() => RP.app.select({ kind: 'block', id: RP.app.state.res.W.list.find((w) => w.kind === 'mumty' && w.own).id })); off.closed = await moved(() => RP.app.select(null));
  off.down = await moved(() => RP.app.trayLow(true)); off.up = await moved(() => RP.app.trayLow(false));
  s = await p.evaluate(() => { window.SURYAX_DOORS = 1; RP.scene.rise(['b:' + RP.app.state.res.W.house.id]); const y = RP.scene.group('b:' + RP.app.state.res.W.house.id).scale.y; window.SURYAX_DOORS = 0; return { y, slide: document.getElementById('edit').classList.contains('slide'), canvas: document.querySelector('#view canvas').style.height }; });
  ok('with the phone\'s animations off nothing of it moves', Object.values(off).every((l) => l.length === 0) && s.y === 1 && !s.slide && s.canvas === '', { off, s });
  await p.emulateMedia({ reducedMotion: null });
};
module.exports = { name: 'motion700', seconds: 60, moves: true, flow };

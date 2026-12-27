/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved. */
/* 7.0.0: the number pad has one layout of its keys wherever it opens (0 under the 8, 00, the point or the sign under the 7, the green key at the right): to build 209 the 0 of a run stood where 00 stands
   on the other pads, a number ten times too large for who types without looking. What is wrong with a number can be read whole at 360 px. Every number of a thing is marked on the model, its number clear
   of the buttons of the view, and the tools of the thing wait until the pad is closed. The required measurements are taken without the panels in the way */
const flow = async (T, KIT) => {
  const { p, wait } = T, { ok } = KIT;
  await T.open('demo=1'); await p.setViewportSize({ width: 360, height: 640 }); await wait(500);
  const stand = () => p.waitForFunction(() => { const s = [...document.querySelectorAll('.sheet.kpad.in')].pop(); return s && !document.getAnimations().some((a) => a instanceof CSSTransition && a.playState === 'running'); }, null, { timeout: 30000 });
  const shut = async () => { await p.evaluate(() => { const b = document.querySelector('.sheet.kpad.in .kp-x, .sheet.kpad.in .cb[aria-label="Close"]'); if (b) b.click(); else RP.ui.back(); }); await p.waitForFunction(() => !document.querySelector('.sheet.kpad'), null, { timeout: 15000 }).catch(() => {}); await wait(250); };
  const run = "{ at: 1, of: 3, name: 'Length', next: 'Width', then: () => {}, skip: () => {}, stop: () => {} }";
  const kinds = { 'a run': 'run: ' + run, 'the last of a run': "run: { at: 3, of: 3, name: 'Height', next: null, then: () => {}, skip: () => {}, stop: () => {} }", 'alone': '', 'above or below': 'signed: true, min: -5000', 'empty allowed': 'allowEmpty: true', 'a whole number': "kind: 'int', unit: 'panels'", 'a part of a number': "kind: 'num', unit: 'kW'", 'the next one follows': 'next: true' };
  const off = [];
  for (const unit of ['mm', 'ft', 'm']) for (const [name, o] of Object.entries(kinds)) {
    if (unit !== 'mm' && /number/.test(name)) continue;
    await p.evaluate(({ o, unit }) => { RP.ui.lastUnit = unit; return new Function('RP', 'RP.ui.pad(Object.assign({ title: "Length", value: 1200, min: 0, max: 90000, unitNow: "' + unit + '", onDone: () => {} }, {' + o + '}))')(RP); }, { o, unit }); await stand();
    await p.evaluate((unit) => { const b = [...document.querySelectorAll('.sheet.kpad.in .kp-seg button')][['mm', 'ft', 'm'].indexOf(unit)]; if (b && !b.classList.contains('on')) b.click(); }, unit); await wait(120);
    const r = await p.evaluate(() => {
      const K = {}; for (const n of document.querySelectorAll('.sheet.kpad.in .kp-k')) { const q = n.getBoundingClientRect(); if (q.width > 1 && getComputedStyle(n).visibility !== 'hidden') K[n.dataset.key || '?'] = [Math.round(q.left), Math.round(q.top), Math.round(q.right), Math.round(q.bottom)]; }
      const bad = [], same = (a, b, i, why) => { if (!K[a] || !K[b] || Math.abs(K[a][i] - K[b][i]) > 1) bad.push(why); };
      same('0', '8', 0, '0 is not under the 8'); same('done', 'del', 0, 'the green key is not under Delete');
      const left = ['00', '.', 'pm', 'ft', '½'].find((k) => K[k]); if (left) same(left, '7', 0, left + ' is not under the 7');
      if (K['0'] && K.done && Math.abs(K['0'][3] - K.done[3]) > 1) bad.push('the green key does not end with the last row');
      for (const k of Object.keys(K)) { if (K[k][3] - K[k][1] + 6 < 44) bad.push(k + ' is ' + (K[k][3] - K[k][1]) + ' high'); if (K[k][2] > innerWidth - 8 || K[k][0] < 8) bad.push(k + ' at the edge'); for (const j of Object.keys(K)) if (j < k && K[k][0] < K[j][2] - 1 && K[j][0] < K[k][2] - 1 && K[k][1] < K[j][3] - 1 && K[j][1] < K[k][3] - 1) bad.push(k + ' lies on ' + j); }
      return { bad, keys: Object.keys(K).join(' ') };
    });
    if (r.bad.length) off.push([unit, name, r]);
    await shut();
  }
  ok('every pad has its keys at the same places: 0 under the 8, 00 or the sign under the 7, the green key at the right', !off.length, off.slice(0, 4));

  // what is wrong with a number, whole and beside nothing
  const wrong = await p.evaluate(async () => {
    const A = RP.app, w = A.state.res.W.list.find((x) => x.kind === 'mumty'); A.select({ kind: 'block', id: w.id });
    RP.build.pads.side(w, 0, null, { at: 1, of: 2, name: 'Length of the staircase headroom', how: 'not measured, \u00b1300 mm', next: 'Width', then: () => {}, skip: () => {}, stop: () => {} }); await new Promise((r) => setTimeout(r, 700));
    document.querySelector('.sheet.kpad.in .kp-seg button').click();   // mm
    for (const k of ['7', '0', '0']) { [...document.querySelectorAll('.sheet.kpad.in .kp-k')].find((x) => x.dataset.key === k).click(); await new Promise((r) => setTimeout(r, 60)); }
    await new Promise((r) => setTimeout(r, 900));
    const e = document.querySelector('.sheet.kpad.in .kp-row2 .small'), s = document.querySelector('.sheet.kpad.in .kp-seg').getBoundingClientRect(), q = e.getBoundingClientRect(), acts = document.querySelectorAll('#overlay .ad-acts, #overlay [data-foot]').length;
    return { text: e.textContent, bad: e.classList.contains('bad'), whole: e.scrollWidth <= e.clientWidth + 1 && q.right <= innerWidth - 4, clear: q.bottom <= s.top + 1, acts, dim: (document.querySelector('#view .dimt') || {}).className };
  });
  ok('a number that cannot be: the reason stands whole over it, not under the units; the dimension on the model is red', wrong.bad && wrong.whole && wrong.clear && /^At least/.test(wrong.text) && /bad/.test(wrong.dim || ''), wrong);
  ok('while a number is typed the tools of the thing are away', wrong.acts === 0, wrong.acts);
  await shut(); await wait(300);
  ok('and they are there when the pad is closed', await p.evaluate(() => document.querySelectorAll('#overlay .ad-acts, #overlay [data-foot]').length > 0));

  // the ridge of a sloping roof, and heights at the four corners of a roof: marked, the number clear of every button
  const marks = [];
  for (const yaw of [0.55, -0.9, 2.4]) {
    const ids = await p.evaluate((yaw) => {
      const PL = RP.plan, A = RP.app, S = A.S, pl = PL.newPlan(S, { l: 8800, w: 11600, floors: 2, faces: 200, measured: true }), H = pl.blocks[0]; H.par = { h: 1000, t: 115 }; pl.site.open = true; pl.id = 'pad-700';
      const out = [[1200, 1200], [7600, 1200], [7600, 10400], [1200, 10400]].map((c) => { const b = PL.makeBlock(pl, 'room', c, { on: H.id, l: 2000, w: 2000 }); pl.blocks.push(b); return b.id; });
      const s = PL.makeBlock(pl, 'room', [4400, 5800], { on: H.id, l: 3000, w: 3000 }); s.roof = 'tile'; pl.blocks.push(s); out.push(s.id);
      A.state.plan = pl; A.state.sel = null; A.state.undo = []; A.setTab('build'); A.evaluate({ fit: true }); RP.cam.setState(Object.assign(RP.cam.state(), { yaw })); RP.views.go(); return out;
    }, yaw);
    await wait(900);
    for (const id of ids) for (const what of ids.indexOf(id) === 4 ? ['ridge', 'height'] : ['height']) {
      marks.push([yaw, ids.indexOf(id), what, await p.evaluate(async ({ id, what }) => {
        const A = RP.app, w = A.block(id), run = { at: 1, of: 2, name: 'Height', then: () => {}, skip: () => {}, stop: () => {} }; A.select({ kind: 'block', id }); if (what === 'ridge') RP.adding.risePad(w, run); else RP.build.pads.height(w, run);
        for (let i = 0, still = 0, was = ''; i < 60 && still < 4; i++) { await new Promise((r) => setTimeout(r, 90)); const t = document.querySelector('#view .dimt'), now = t ? t.style.left + t.style.top + RP.cam.gliding() : ''; still = now && now === was ? still + 1 : 0; was = now; }
        const t = document.querySelector('#view .dimt'), v = document.getElementById('view').getBoundingClientRect(); if (!t) { RP.ui.back(); return 'no mark'; }
        const a = t.getBoundingClientRect(), under = [...document.querySelectorAll('#view .view-tl > *, #view .bartab, #view .fullb, #view .view-bl > *')].filter((b) => { const q = b.getBoundingClientRect(); return b.checkVisibility() && getComputedStyle(b).visibility !== 'hidden' && q.width > 1 && a.left < q.right - 2 && a.right > q.left + 2 && a.top < q.bottom - 2 && a.bottom > q.top + 2; }).map((b) => b.id || b.className);
        const out = a.left < v.left - 1 || a.right > v.right + 1 || a.top < v.top - 1 || a.bottom > v.bottom + 1; RP.ui.back(); A.select(null); return under.length || out ? { under, out, at: [Math.round(a.left - v.left), Math.round(a.top - v.top)] } : '';
      }, { id, what })]); await wait(120);
    }
  }
  const bad = marks.filter((x) => x[3]);
  ok('heights at the corners and the ridge of a sloping roof: marked on the model, the number under no button', marks.length === 18 && !bad.length, bad.slice(0, 5));

  // the required measurements: the house without the panels, which come back after the last
  await T.open('demo=1'); await p.setViewportSize({ width: 360, height: 640 });
  await p.evaluate(async () => { const A = RP.app; A.change((pl) => { for (const b of pl.blocks) if (b.kind === 'mumty' || b.kind === 'neighbour') { delete b.m; if (b.how) b.how = 'guess'; } }, { keepPanels: true }); for (let i = 0; i < 300 && (A.state.busy || !A.state.res.shade || A.state.res.year === undefined || !A.state.res.pending); i++) await new Promise((r) => setTimeout(r, 100)); A.setTab('share'); });
  await wait(500);
  const n = await p.evaluate(() => RP.adding.required ? RP.adding.required() : (RP.app.needs() || {}).n);
  await p.evaluate(() => RP.adding.measure()); await stand(); await wait(400);
  const inRun = await p.evaluate(() => ({ off: !!RP.app.state.noTables, tab: RP.app.state.tab, mark: !!document.querySelector('#view .dimt') }));
  await shut(); await wait(700);
  const after = await p.evaluate(() => ({ off: !!RP.app.state.noTables, on: RP.app.state.res.count }));
  ok('Measure now: the view shows the house without our tables, and with them again when the run is over', n > 0 && inRun.off && inRun.mark && !after.off && after.on > 0, { n, inRun, after });
};
module.exports = { name: 'pad700', seconds: 150, flow };

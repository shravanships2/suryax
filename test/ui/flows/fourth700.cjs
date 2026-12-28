/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved. */
/* 7.0.0, the fourth improvement round (28 Dec 2026), with real touches: an L and a slanted roof keep the numbers they were typed by, on the Roof step, in the checklist and in the measuring run; the head of a
   card stays while it is scrolled; a dish antenna under a table is a point to review; the bar of a new plan's object at the foot of the view. */
const fs = require('fs'), path = require('path');
const flow = async (T, KIT) => {
  const { p, wait } = T, { ok } = KIT;
  const ev = (f, a) => p.evaluate(f, a);
  const pad = () => p.waitForFunction(() => { const s = [...document.querySelectorAll('.sheet.kpad.in')].pop(); return s && !document.querySelector('.sheet.kpad:not(.in)') && !RP.ui.typing(); }, null, { timeout: 60000 }).then(() => wait(120));
  const press = (l) => ev((l) => { const s = [...document.querySelectorAll('.sheet.kpad.in')].pop(); for (const k of l) [...s.querySelectorAll('.kp-k')].find((x) => x.dataset.key === k).click(); }, l);
  const num = async (v) => { await pad(); await press(String(v).split('').concat('done')); await wait(320); };
  const skip = async () => { await pad(); await ev(() => [...[...document.querySelectorAll('.sheet.kpad.in')].pop().querySelectorAll('.kp-k')].find((x) => x.dataset.key === 'done').click()); await wait(320); };
  const over = () => p.waitForFunction(() => !document.querySelector('.sheet.kpad') && !RP.ui.typing(), null, { timeout: 60000 });
  const calm = () => p.waitForFunction(() => { const s = RP.app.state; return s.res && !s.busy && !s.layDue && !s.better && s.res.shade && !(RP.cam.gliding && RP.cam.gliding()) && !document.getElementById('edit').classList.contains('asking'); }, null, { timeout: 90000 }).then(() => wait(250));
  const tapOn = async (sel, text) => { const q = await ev(([s, t]) => { const n = [...document.querySelectorAll(s)].filter((x) => x.getClientRects().length && (!t || new RegExp(t).test(x.textContent))).pop(); if (!n) return null; n.scrollIntoView({ block: 'center' }); const r = n.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, [sel, text]); if (!q) throw new Error('nothing for ' + sel + ' ' + (text || '')); await T.tap(...q); await wait(350); };
  const roof = () => ev(() => { const H = RP.app.state.plan.blocks.find((b) => b.kind === 'house'), q = RP.geo.ccw(H.pts); return { cells: [...document.querySelectorAll('.ad-s button')].map((b) => b.innerText.replace(/\s+/g, ' ') + (b.classList.contains('usual') ? ' ?' : '')), len: q.map((_, i) => Math.round(RP.geo.edge(q, i).len)), m: Object.keys(H.m || {}).filter((k) => /^e\d/.test(k)).length }; });
  const start = async (name, city) => { await ev(([n, c]) => RP.app.newPlan({ customer: n, floors: 2, kw: 5, city: RP.cities.get(c, RP.app.S), mobile: '', address: '' }, {}), [name, city]); await p.waitForFunction(() => document.querySelector('#tray [data-pick="concrete"]') && !RP.app.state.busy, null, { timeout: 30000 }); await wait(500); await tapOn('[data-pick="concrete"]'); await pad(); };
  await p.setViewportSize({ width: 360, height: 640 });
  await T.open('opening=0');

  // ---------- a slanted roof ----------
  await start('Test Bhopal', 'bhopal'); await tapOn('.sheet.in button', '^Rectangle'); await wait(300); await tapOn('.sheet.in .c, .sheet.in button', '^Slanted'); for (const v of [8600, 12400, 7318, 11897, 14803]) await num(v); await num(900); await num(145); await over(); await wait(500);
  await tapOn('[data-step="0"]'); const q0 = await roof();
  ok('a slanted roof stands with its four sides and its diagonal, as they were typed', q0.cells.join() === 'Front 8,600,Right 12,400,Rear 7,318,Left 11,897,Diagonal 14,803,Parapet 900,Facing 145\u00b0' && q0.m === 4, q0);
  await tapOn('[data-strip="b"]'); await num(7400); await over(); const q1 = await roof();
  ok('its rear put right: the other sides and the diagonal stay', q1.cells.slice(0, 5).join() === 'Front 8,600,Right 12,400,Rear 7,400,Left 11,897,Diagonal 14,803' && Math.abs(q1.len[0] - 8600) < 2 && Math.abs(q1.len[3] - 11897) < 2, q1);
  await tapOn('[data-strip="d"]'); await pad(); await press('25000'.split('').concat('done')); await wait(300); const bad = await ev(() => { const s = [...document.querySelectorAll('.sheet.kpad.in')].pop(); return s ? s.innerText.replace(/\s+/g, ' ') : ''; });
  ok('a diagonal that does not meet the sides is refused by its reason', /The diagonal does not meet the sides/.test(bad), bad.slice(0, 160)); await tapOn('.sheet.kpad.in [aria-label="Close"]'); await over();

  // ---------- an L ----------
  await start('Test Indore', 'indore'); await tapOn('.sheet.in button', '^Rectangle'); await wait(300); await tapOn('.sheet.in .c, .sheet.in button', '^L-shaped'); await wait(300); await tapOn('.sheet.in [data-corner="2"]'); for (const v of [9200, 13400, 3500]) await num(v);
  await pad(); await tapOn('.sheet.kpad.in button', '^Next'); await num(950); await num(200); await over(); await wait(500); await tapOn('[data-step="0"]'); const l0 = await roof(), miss = await ev(() => RP.report.toMeasure(RP.app.state.plan, RP.app.S, RP.app.state.res).filter((x) => x.key === 'walls').map((x) => x.label));
  ok('an L stands with its four numbers, the one that was passed over grey, and it is the one to be measured', l0.cells.join() === 'Front 9,200,Side 13,400,Cut front 3,500,Cut side 4,000 ?,Parapet 950,Facing 200\u00b0' && miss.join() === 'Cut side of the roof' && l0.m === 0, [l0, miss]);
  await ev(() => RP.build.runMeasure(RP.report.toMeasure(RP.app.state.plan, RP.app.S, RP.app.state.res).filter((x) => x.key === 'walls'))); await pad(); const ask = await ev(() => { const s = [...document.querySelectorAll('.sheet.kpad.in')].pop(); return s.querySelector('h2') ? s.querySelector('h2').textContent : s.innerText.slice(0, 80); });
  await num(4800); await over(); await wait(400); const l1 = await roof();
  ok('the measuring run asks for that number alone; with it all six walls are measured', /^Missing corner along the side of the roof$|^Missing corner along the side$/.test(ask) && l1.cells.slice(0, 4).join() === 'Front 9,200,Side 13,400,Cut front 3,500,Cut side 4,800' && l1.m === 6 && l1.len.join() === '9200,8600,3500,4800,5700,13400', [ask, l1]);

  // ---------- the bar of an object while the plan is entered ----------
  await tapOn('[data-step="1"]'); await wait(500); await tapOn('#tray .tile', '^Staircase'); await wait(600);
  const at = await ev(() => { const H = RP.app.state.res.W.house, q = H.inner[5], s = RP.scene.toScreen(q[0], q[1], H.top), r = document.getElementById('view').getBoundingClientRect(); return [r.left + s[0], r.top + s[1]]; }); await T.tap(...at); for (const v of [2700, 4200, 2500]) await num(v); await over(); await wait(700);
  const bar = await ev(() => { const n = document.querySelector('.ad-q'), v = document.getElementById('view').getBoundingClientRect(), r = n && n.getBoundingClientRect(); return n && { n: n.children.length, foot: Math.round(v.bottom - r.bottom) }; });
  ok('its five actions stand at the foot of the view, not across the roof', bar && bar.n === 5 && bar.foot <= 12, bar);

  // ---------- the head of a card, and a dish antenna under the panels ----------
  const F = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'fixtures', 'slanted-house.json'), 'utf8'));
  await ev(async (q) => { await RP.store.savePlan(q); await RP.app.openPlan(q.id); }, F); await wait(300); await calm();
  await ev(() => { RP.app.setTab('build'); RP.app.select({ kind: 'block', id: RP.app.state.res.W.list.find((w) => w.kind === 'neighbour').id }); }); await wait(600);
  const head = await ev(() => { const t = document.getElementById('tray'); t.scrollTop = 260; const h = t.querySelector('.selhead').getBoundingClientRect(), x = t.querySelector('.selhead [aria-label="Close"], .selhead .cb').getBoundingClientRect(), r = t.getBoundingClientRect(), top = document.elementFromPoint(x.left + x.width / 2, x.top + x.height / 2); return { by: t.scrollTop, off: Math.round(h.top - r.top), hit: !!(top && top.closest('.selhead')) }; });
  ok('a card scrolled down keeps its name and its X', head.by > 150 && head.off >= 0 && head.off <= 2 && head.hit, head);
  const dish = async (u) => { await ev((u) => { const A = RP.app, g = A.state.res.ours[0], live = g.panels.filter((x) => !x.skip)[1].mid, q = u ? g.at(0, -g.Dv / 2 - 400) : live; A.change((pl) => { const b = pl.blocks.find((x) => x.kind === 'dish'); b.cx = Math.round(q[0]); b.cy = Math.round(q[1]); b.h = 1000; }, { keepPanels: true }); A.setTab('share'); }, u); await calm(); return ev(() => ({ short: RP.report.toReview(RP.app.state.res).map((i) => i.short), line: (document.querySelector('#tray .bshare') || {}).innerText })); };
  const d0 = await dish(false), d1 = await dish(true);
  ok('a dish antenna under a table: a point to review, in words; before the table nothing is said', d0.short.join() === 'Dish antenna under Table 1, to be moved' && /1 point to review/.test(d0.line || '') && !d1.short.length, [d0, d1]);

  // ---------- a house with an upper floor in Hyderabad: a neighbour along a part of its side ----------
  const F2 = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'fixtures', 'upper-floor-house.json'), 'utf8')), card = (sel) => ev((s) => { RP.app.select(null); RP.app.setTab('build'); RP.app.select({ kind: 'block', id: s }); }, sel).then(() => wait(700));
  await p.setViewportSize({ width: 360, height: 740 }); await ev(async (q) => { await RP.store.savePlan(q); await RP.app.openPlan(q.id); }, F2); await wait(300); await calm();
  const nb = (id) => ev((id) => { const b = RP.app.state.plan.blocks.find((x) => x.id === id), W = RP.app.state.res.W, y = W.house.poly.map((q) => q[1]), q = b.pts.map((v) => v[1]); return { side: b.side, len: Math.max(...q) - Math.min(...q), from: Math.min(...q) - Math.min(...y), cells: [...document.querySelectorAll('#tray .cd')].slice(0, 5).map((n) => n.innerText.replace(/\s+/g, ' ')) }; }, id);
  await card('b7'); await tapOn('#tray .cd', '^Length'); await num(8000); await over(); await calm(); await tapOn('#tray .cd', '^From the front corner'); await num(5250); await over(); await calm(); const n0 = await nb('b7');
  ok('the length of a neighbour and where it begins, typed on its card: they stay', n0.len === 8000 && n0.from === 5250 && /^Length 8,000/.test(n0.cells[0]) && n0.cells.some((c) => /^From the front corner 5,250/.test(c)), n0);
  await tapOn('#tray .cd', '^Gap, right'); await num(600); await over(); await calm(); const n1 = await nb('b7');
  ok('another gap: its length and its beginning stay', n1.len === 8000 && n1.from === 5250 && n1.side.gap === 600, n1);
  await ev(() => { const A = RP.app; A.select(null); A.setTab('build'); RP.adding.go(2); }); await wait(600); await ev(() => RP.adding.choose('neighbour')); await wait(900);
  const spot = await ev(() => { const s = RP.scene.toScreen(12000, 1500, 0), r = document.getElementById('view').getBoundingClientRect(); return [r.left + s[0], r.top + s[1]]; }); await T.tap(...spot); await wait(900);
  const n2 = await ev(() => { const st = RP.app.state, b = st.plan.blocks.filter((x) => x.kind === 'neighbour' && x.side && x.side.i === 1).pop(), W = st.res.W, w = W.by.get(b.id); return { id: b.id, side: b.side, bad: !!RP.plan.misfit(W, w), clear: Math.min(...w.poly.map((q) => q[0])) >= Math.max(...W.house.poly.map((q) => q[0])), pad: [...document.querySelectorAll('.sheet.kpad.in h2')].map((n) => n.textContent).pop() }; });
  ok('a second building at that side takes the stretch that is left before the first, outside our house', n2.id !== 'b7' && n2.side.off === 0 && n2.side.len === 5250 && !n2.bad && n2.clear && /^Top of/.test(n2.pad || ''), n2);
  await tapOn('.sheet.kpad.in [aria-label="Close"]'); await over();

  // ---------- nothing on the upper floor ----------
  await ev(async (q) => { await RP.store.savePlan(Object.assign(q, { id: 'fourth700c' })); await RP.app.openPlan(q.id); }, F2); await wait(300); await calm();
  const on = () => ev(() => { const r = RP.app.state.res; return { n: r.count, up: r.ours.filter((g) => g.on === 'b2').length, fit: r.ours.every((g) => g.fit.ok), toast: [...document.querySelectorAll('.toast')].map((n) => n.textContent).join(' ') }; });
  await card('b2'); const u0 = await on(); await tapOn('#tray .cd', '^Panels on top'); await p.waitForFunction(() => !RP.app.state.busy && !RP.app.state.res.ours.some((g) => g.on === 'b2'), null, { timeout: 60000 }); const u1 = await on();
  ok('Panels on top: No: the tables leave that roof at once, and one line says so', u0.up > 0 && u1.up === 0 && u1.n === 8 && u1.fit && /Layout updated: 8 of 14 panels, upper floor kept free\./.test(u1.toast), [u0, u1]);
  await ev(() => { const A = RP.app; A.select(null); A.setTab('solar'); RP.solarui.fitsHere(); }); await p.waitForSelector('.sheet.in [data-list="fits"]', { timeout: 30000 }); await wait(700); const fitsOn = await ev(() => ([...document.querySelectorAll('.sheet.in')].pop().querySelector('.sub, h2 + p, h2 + span') || [...document.querySelectorAll('.sheet.in')].pop()).innerText.replace(/\s+/g, ' ').slice(0, 90));
  ok('Sizes that fit looks at the roof that takes panels', /House/.test(fitsOn) && !/Upper floor/.test(fitsOn), fitsOn); await tapOn('.sheet.in [aria-label="Close"]'); await p.waitForFunction(() => !document.querySelector('.sheet'), null, { timeout: 15000 });
  await card('b2'); await tapOn('#tray .cd', '^Planned floor'); await calm(); await p.waitForFunction(() => RP.app.state.res.planned, null, { timeout: 60000 });
  const f0 = await ev(() => { const r = RP.app.state.res; return { a: r.planned.access, now: r.shade.score, cell: [...document.querySelectorAll('#tray .cd')].map((n) => n.innerText.replace(/\s+/g, ' ')).filter((t) => /^(Planned floor|Panels on top)/.test(t)).join('|'), notes: RP.report.customerNotes(RP.app.state.plan, RP.app.PS(), r) }; });
  await ev(() => { RP.app.select(null); RP.app.setTab('sun'); }); await wait(500); const f1 = await ev(() => { const n = document.querySelector('#tray [data-planned]'); return n && n.innerText.replace(/\s+/g, ' '); });
  ok('a planned floor: on its card, on the Sun tab with what it will take, and among what the customer reads before he approves', f0.a < f0.now - 0.05 && f0.cell === 'Planned floor 1 floor' && /^With the planned floor/.test(f1 || '') && /8 fit on this roof with the upper floor kept free/.test(f0.notes[0]) && /^With the floor planned above the upper floor/.test(f0.notes[1]), [f0, f1]);

  // ---------- a solar water heater is taken between its tubes ----------
  const hit = await ev(() => { const W = RP.app.state.res.W, w = W.by.get('b5'), out = []; for (const u of [0.2, 0.35, 0.5, 0.65, 0.8]) for (const v of [0.25, 0.5, 0.75]) { const q = w.poly, x = q[0][0] + (q[1][0] - q[0][0]) * u + (q[3][0] - q[0][0]) * v, y = q[0][1] + (q[1][1] - q[0][1]) * u + (q[3][1] - q[0][1]) * v, s = RP.scene.toScreen(x, y, w.z0 + 300), h = s && RP.scene.pick(s[0], s[1]); out.push(h && h.kind === 'block' ? h.id : h && h.kind); } return out; });
  ok('fifteen points on a solar water heater: every one takes it, or the table that stands before it', hit.every((x) => x === 'b5' || x === 'table') && hit.filter((x) => x === 'b5').length > 5, hit);

  // ---------- the layout looked at again behind the plan, overtaken by the next number: it begins again and ends ----------
  await ev(async (q) => { await RP.store.savePlan(Object.assign(q, { id: 'fourth700d' })); await RP.app.openPlan(q.id); }, F2); await wait(300); await calm();
  const again = await ev(async () => { const A = RP.app, s = A.state, t = (ms) => new Promise((r) => setTimeout(r, ms)), up = (o) => A.change((q) => { q.blocks.find((x) => x.id === 'b6').h += 100; }, o); up(); const began = s.better; await t(760); up({ keepPanels: true }); const t0 = performance.now(); while (s.better && performance.now() - t0 < 60000) await t(200); return [began, s.better, Math.round(performance.now() - t0)]; });
  ok('the layout that is looked at again behind the plan, overtaken by the next number: it begins again and ends', again[0] === true && !again[1], again);
};
module.exports = { name: 'fourth700', seconds: 130, flow };

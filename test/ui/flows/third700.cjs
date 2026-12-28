/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved. */
/* 7.0.0, the third improvement round (28 Dec 2026), with real touches, on half of a twin house: panels past the outer wall only when they are taken; nothing goes to the customer while a table does not fit;
   existing panels with a size of their own at the distances that were typed; the door nobody looked at; the side of the other owner; the customer's page: true bars, the fourth side, the whole day. */
const fs = require('fs'), path = require('path');
const flow = async (T, KIT) => {
  const { p, wait } = T, { ok, BASE } = KIT;
  const ev = (f, a) => p.evaluate(f, a);
  const pad = () => p.waitForFunction(() => { const s = [...document.querySelectorAll('.sheet.kpad.in')].pop(); return s && !document.querySelector('.sheet.kpad:not(.in)') && !RP.ui.typing(); }, null, { timeout: 60000 }).then(() => wait(120));
  const press = (l) => ev((l) => { const s = [...document.querySelectorAll('.sheet.kpad.in')].pop(); for (const k of l) [...s.querySelectorAll('.kp-k')].find((x) => x.dataset.key === k).click(); }, l);
  const num = async (v) => { await pad(); await press(String(v).split('').concat('done')); await wait(320); };
  const over = () => p.waitForFunction(() => !document.querySelector('.sheet.kpad') && !RP.ui.typing(), null, { timeout: 60000 });
  const calm = () => p.waitForFunction(() => { const s = RP.app.state; return s.res && !s.busy && !s.layDue && !s.better && s.res.shade && !(RP.cam.gliding && RP.cam.gliding()) && !document.getElementById('edit').classList.contains('asking'); }, null, { timeout: 90000 }).then(() => wait(250));
  const tapOn = async (sel, text) => { const q = await ev(([s, t]) => { const n = [...document.querySelectorAll(s)].filter((x) => x.getClientRects().length && (!t || new RegExp(t).test(x.textContent))).pop(); if (!n) return null; n.scrollIntoView({ block: 'center' }); const r = n.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, [sel, text]); if (!q) throw new Error('nothing to tap: ' + sel + ' ' + (text || '')); await wait(120); await T.tap(...q); await wait(260); };
  const in3d = (x, y) => ev(([x, y]) => { const H = RP.app.state.res.W.house, q = RP.geo.bbox(H.inner), s = RP.scene.toScreen(q[0] + (q[2] - q[0]) * x, q[1] + (q[3] - q[1]) * y, H.top), r = document.getElementById('view').getBoundingClientRect(); return [r.left + s[0], r.top + s[1]]; }, [x, y]);
  const tray = () => ev(() => document.getElementById('tray').innerText.replace(/\s+/g, ' '));
  const F = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'fixtures', 'twin-house.json'), 'utf8'));
  await p.setViewportSize({ width: 360, height: 740 });
  await T.open('opening=0');
  const open = async (id, fn) => { await ev(async ([plan, id]) => { const q = JSON.parse(JSON.stringify(plan)); q.id = id; await RP.store.savePlan(q); await RP.app.openPlan(id); }, [F, id]); await wait(300); await calm(); if (fn) { await ev(fn); await calm(); } };

  // ---------- Layout options: past the outer wall ----------
  await open('third700a'); await ev(() => RP.app.setTab('solar')); await calm();
  const l0 = await ev(() => { const r = RP.app.state.res; return { n: r.count, sizes: r.ours.map((g) => g.size).join(), units: r.units, out: [].concat(...r.ours.map((g) => g.fit.out)).length, end: r.ours.map((g) => g.fit.end && g.fit.end.d) }; });
  await ev(() => { RP.solarui.layoutOptions(); }); await p.waitForSelector('.sheet.in [data-opt="past"]', { timeout: 90000 }); await wait(500);
  await p.waitForFunction(() => !document.querySelector('.sheet.in [data-wait]'), null, { timeout: 90000 }); await wait(300);
  const opts = await ev(() => [...document.querySelectorAll('.sheet.in .sv-opt')].map((n) => [n.dataset.opt, n.innerText.replace(/\s+/g, ' ')]));
  ok('Auto lays no panel past the outer wall; the layout that does stands second, with its mm and its clearance', l0.n === 7 && l0.out === 0 && opts[0][0] === 'current' && opts[1][0] === 'past' && /\d+ mm past the front wall, clearance [\d,]+ mm/.test(opts[1][1]) && opts.slice(2).every((x) => x[0] !== 'past'), [l0, opts]);
  await tapOn('.sheet.in [data-opt="past"]'); await calm();
  const l1 = await ev(() => { const s = RP.app.state, r = s.res; return { n: r.count, units: r.units, out: [].concat(...r.ours.map((g) => g.fit.out)).map((o) => o.mm), fit: r.ours.every((g) => g.fit.ok), locked: s.plan.tables.filter((t) => t.ours !== false).map((t) => t.locked).join() }; });
  ok('taken: it stands as it was shown, locked in its place, and makes more', l1.n >= 7 && l1.units > l0.units * 1.03 && l1.out.length >= 1 && l1.out[0] > 0 && l1.fit && /^pos(,pos)*$/.test(l1.locked), [l0, l1]);
  await tapOn('#btnUndo'); await calm();
  const l2 = await ev(() => { const r = RP.app.state.res; return { n: r.count, sizes: r.ours.map((g) => g.size).join(), out: [].concat(...r.ours.map((g) => g.fit.out)).length }; });
  ok('Undo brings the layout of before', l2.n === l0.n && l2.sizes === l0.sizes && l2.out === 0, l2);

  // ---------- a table that does not fit: nothing goes to the customer ----------
  await ev(() => { const A = RP.app, own = A.state.res.ours.map((g) => Object.assign(RP.plan.clone(g.t), { locked: 'pos' })); A.change((q) => { own[1].cx = own[0].cx - 600; own[1].cy = own[0].cy + 900; own[1].az = own[0].az; q.tables = q.tables.filter((t) => t.ours === false).concat(own); }, { keepPanels: true }); A.setTab('share'); }); await calm(); await wait(400);
  const sh = await ev(() => ({ line: document.querySelector('#tray [data-before]') && document.querySelector('#tray [data-before]').innerText.replace(/\s+/g, ' '), acts: [...document.querySelectorAll('#tray [data-before] [data-act]')].map((n) => n.dataset.act).join(), send: !!document.querySelector('#tray [data-act="sendlink"]') && document.querySelector('#tray [data-act="sendlink"]').getClientRects().length > 0, badge: (document.querySelector('.tabs .bdg, #tabs .bdg, [data-tab="share"] .bdg') || {}).textContent }));
  ok('two tables in one place: Share says it and has one key, Resolve', /^2 issues to resolve Table 1 does not fit: Overlaps Table 2/.test(sh.line || '') && sh.acts === 'resolve' && !sh.send, sh);
  await tapOn('#tray .tile.wide', '^Design PDF'); await wait(500);
  const shut = await ev(() => ({ toast: [...document.querySelectorAll('.toast')].map((n) => n.textContent).join(' '), doc: !!document.querySelector('.docv, .doc-view, [data-view="doc"]'), can: RP.app.canSend(), link: (RP.linkui.status() || {}).key }));
  ok('the document does not open, and says why', /Table 1 does not fit: Overlaps Table 2\. To be resolved before sending\./.test(shut.toast) && !shut.doc && shut.can === false, shut);
  await ev(() => RP.linkui.preview()); await wait(300); ok('nor the preview of the customer\'s page', !(await ev(() => !!document.querySelector('.lk-view'))), 0);
  await tapOn('#tray [data-act="resolve"]'); await wait(600);
  const at = await ev(() => { const s = RP.app.state; return { tab: s.tab, sel: s.sel && s.sel.kind, id: s.sel && s.sel.id === s.res.ours[0].id }; });
  ok('Resolve leads to the table', at.tab === 'solar' && at.sel === 'table' && at.id, at);

  // ---------- existing panels: their own size, and the distances as typed ----------
  await open('third700b', () => { RP.app.change((q) => { q.tables = q.tables.filter((t) => t.ours !== false); }, { keepPanels: true }); RP.app.setTab('build'); });
  await ev(() => RP.adding.go(1)); await wait(500); await ev(() => RP.adding.choose('theirs')); await wait(700);
  await T.tap(...(await in3d(0.45, 0.93))); await num(1); await num(4);
  await p.waitForFunction(() => /^Panel size/.test((([...document.querySelectorAll('.sheet.in')].pop() || document.body).querySelector('h2') || {}).textContent || ''), null, { timeout: 15000 });
  const size = await ev(() => [...[...document.querySelectorAll('.sheet.in')].pop().querySelectorAll('.c .t')].map((n) => n.textContent)); await tapOn('.sheet.in .c', '^320 to 350 W');
  await pad(); const from = await ev(() => [...document.querySelectorAll('.sheet.in')].pop().querySelector('h2').textContent); await num(1000); await num(600); await over(); await calm();
  const old = () => ev(() => { const s = RP.app.state, g = s.res.tables.find((x) => !x.ours); return { L: g.t.L, W: g.t.W, std: g.t.std || 0, n: g.count, size: [g.pl, g.pw].join(), at: RP.plan.fromWalls(g.foot, g.surf).map((d) => d.i + ':' + Math.round(d.d)).sort().join() }; });
  const e0 = await old();
  ok('the run asks the size of one panel; tapped near the rear wall, the distance is asked from the rear wall', size.join('|') === '540 to 580 W|440 W|320 to 350 W|Enter the size|Not known' && /^From the rear wall/.test(from) && e0.L === 1985 && e0.W === 1003 && !e0.std && e0.n === 4 && e0.at === '2:1000,3:600', [size, from, e0]);
  await ev(() => { const A = RP.app; A.select({ kind: 'table', id: A.state.res.tables.find((x) => !x.ours).id }); }); await wait(600); await tapOn('#tray .cd', '^Low edge'); await num(400); await calm(); const e1 = await old();
  await ev(() => { const A = RP.app, m = RP.kit.panelById(A.S.panels, 'avaada-720') || A.S.panels.find((x) => x.L > 2300); A.change((q) => { q.solar.panel = m.id; q.solar.L = m.L; q.solar.W = m.W; q.solar.watt = m.watt || m.wp || q.solar.watt; }); }); await calm(); const e2 = await old();
  ok('another height, then another panel model for the new system: size and distances of the existing ones stay', e1.at === e0.at && e2.at === e0.at && e2.size === e0.size, [e0, e1, e2]);

  // ---------- the door nobody looked at ----------
  await open('third700c', () => { RP.app.change((q) => { delete q.blocks.find((b) => b.kind === 'mumty').door; }, { keepPanels: true }); RP.app.setTab('build'); });
  await ev(() => { const A = RP.app; A.select({ kind: 'block', id: A.state.res.W.list.find((w) => w.kind === 'mumty').id }); }); await wait(700);
  const door = await ev(() => { const n = [...document.querySelectorAll('#tray .cd')].find((x) => /^Door/.test(x.textContent)); return n && { t: n.innerText.replace(/\s+/g, ' '), ask: n.classList.contains('ask') }; });
  ok('the door of a headroom that nobody looked at stands grey, as every number not measured', door && door.ask && /^Door [A-Z][a-z]+ wall/.test(door.t), door);

  // ---------- a shared roof: the side of the other owner ----------
  await ev(() => RP.app.newPlan({ customer: 'Test Shared', floors: 2, kw: 3, city: RP.cities.get('agra', RP.app.S), mobile: '', address: '' }, {})); await p.waitForFunction(() => document.querySelector('#tray [data-pick="concrete"]') && !RP.app.state.busy, null, { timeout: 30000 }); await wait(500);
  await tapOn('#tray button', 'Shared roof'); await wait(200); await tapOn('[data-pick="concrete"]'); for (const v of [6000, 12000, 900, 10]) await num(v); await over(); await wait(700);
  const c0 = await tray(), off = await ev(() => { const n = [...document.querySelectorAll('#tray .bt')].find((x) => /Select the side|Next: On the roof/.test(x.textContent)); return n && [n.textContent, n.disabled]; });
  await tapOn('#tray button', '^2 Right'); await wait(400); const on = await ev(() => { const n = [...document.querySelectorAll('#tray .bt')].find((x) => /Select the side|Next: On the roof/.test(x.textContent)); return n && [n.textContent, n.disabled]; });
  ok('Shared roof: Next waits for the side of the other owner', /Side of the other owner/.test(c0) && off && off[0] === 'Select the side' && off[1] === true && on && /^Next: On the roof/.test(on[0]) && on[1] === false, [c0.slice(0, 120), off, on]);

  // ---------- the customer's page ----------
  await open('third700d'); await p.waitForFunction(() => RP.app.state.res.year !== undefined, null, { timeout: 60000 });
  const D = await ev(async () => JSON.parse(JSON.stringify(await RP.linkui.pack({ say: () => 0 }))));
  await p.route('**/sample.json', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(D) }));
  await p.goto(BASE.replace(/[^/]*$/, '') + 'design.html?c=sample');
  await p.waitForFunction(() => document.body.classList.contains('ready') || document.body.classList.contains('gone'), null, { timeout: 90000 }); await wait(600);
  const pg = await ev(() => {
    const X = (s) => [...document.querySelectorAll(s)].map((n) => n.innerText.replace(/\s+/g, ' ')), h = [...document.querySelectorAll('.bar i')].map((n) => n.getBoundingClientRect().height), m = RP.page.u.res.unitsMonth, mx = Math.max(...m);
    return { four: X('[data-part=position] .four > div'), whole: X('[data-part=sun] [data-whole]')[0], sun: X('[data-part=sun] .by li'), off: Math.max(...h.map((v, i) => Math.abs(v / Math.max(...h) - m[i] / mx))), text: X('[data-part=structure]')[0], facing: X('[data-part=position] p')[0] };
  });
  ok('the bars of the months stand in the proportion of their units', pg.off < 0.015, pg.off);
  ok('all four sides, the one to the other owner by its line; the tables look both ways', pg.four.length === 4 && /^Right \d+ mm to the dividing line$/.test(pg.four[1]) && /facing east and west/.test(pg.facing) && /columns of 6 ft in front and 8 ft at the rear/.test(pg.text), [pg.four, pg.facing]);
  ok('Sun and shade speaks of the whole day as well: the neighbour of the afternoon after 3 pm, and what the year loses', /^Over the whole day shade takes \d+% of the year's units, most of it (before 9 am and )?after 3 pm\. Already counted/.test(pg.whole || '') && pg.sun.some((t) => /^Left neighbour: after \d/.test(t)) && !pg.sun.some((t) => /3 pm\s*to|to 3 pm,/.test(t)), [pg.whole, pg.sun]);
};
module.exports = { name: 'third700', seconds: 110, flow };

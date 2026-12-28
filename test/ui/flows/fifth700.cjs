/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved. */
/* 7.0.0, the fifth improvement round (28 Dec 2026), with real touches, on a house in Noida: the sign of a number typed over a standard value; the last digit first; copies of a thing at the step that was typed once,
   their size and their row asked once; one point to review leads to its thing; every object in the document. */
const fs = require('fs'), path = require('path');
const flow = async (T, KIT) => {
  const { p, wait } = T, { ok } = KIT;
  const ev = (f, a) => p.evaluate(f, a);
  const pad = () => p.waitForFunction(() => { const s = [...document.querySelectorAll('.sheet.kpad.in')].pop(); return s && !document.querySelector('.sheet.kpad:not(.in)') && !RP.ui.typing(); }, null, { timeout: 60000 }).then(() => wait(120));
  const press = (l) => ev((l) => { const s = [...document.querySelectorAll('.sheet.kpad.in')].pop(); for (const k of l) [...s.querySelectorAll('.kp-k')].find((x) => x.dataset.key === k).click(); }, l);
  const num = async (v) => { await pad(); await press(String(v).split('').concat('done')); await wait(320); };
  const over = () => p.waitForFunction(() => !document.querySelector('.sheet.kpad') && !RP.ui.typing(), null, { timeout: 60000 });
  const calm = () => p.waitForFunction(() => { const s = RP.app.state; return s.res && !s.busy && !s.layDue && !s.better && s.res.shade && !(RP.cam.gliding && RP.cam.gliding()) && !document.getElementById('edit').classList.contains('asking'); }, null, { timeout: 90000 }).then(() => wait(250));
  const tapOn = async (sel, text) => { const q = await ev(([s, t]) => { const n = [...document.querySelectorAll(s)].filter((x) => x.getClientRects().length && (!t || new RegExp(t).test(x.textContent))).pop(); if (!n) return null; n.scrollIntoView({ block: 'center' }); const r = n.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, [sel, text]); if (!q) throw new Error('nothing for ' + sel + ' ' + (text || '')); await T.tap(...q); await wait(350); };
  const disp = () => ev(() => { const s = [...document.querySelectorAll('.sheet.kpad.in')].pop(); return s.querySelector('.kp-num').textContent + (s.querySelector('.kp-num').classList.contains('dim') ? ' ?' : ''); });
  const F = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'fixtures', 'row-of-units.json'), 'utf8'));
  const open = async (id, change) => { await ev(async ([q, id, c]) => { q.id = id; new Function('p', c)(q); await RP.store.savePlan(q); await RP.app.openPlan(id); }, [F, id, change || '']); await wait(300); await calm(); };
  await p.setViewportSize({ width: 360, height: 740 });
  await T.open('opening=0');

  // ---------- the number pad ----------
  await open('fifth700a', "for (const b of p.blocks) if (b.kind === 'tree') { b.over = -2600; b.h = 7000; b.m = { pos: 1, d: 1 }; } const n = p.blocks.find((b) => b.kind === 'neighbour' && b.side.i === 1); n.above = -1; n.floors = 2;");
  const tree = await ev(() => RP.app.state.plan.blocks.find((b) => b.kind === 'tree').id), low = await ev(() => RP.app.state.plan.blocks.find((b) => b.kind === 'neighbour' && b.side.i === 1).id), over0 = (id) => ev((id) => RP.app.state.plan.blocks.find((b) => b.id === id).over, id);
  await ev((id) => RP.build.pads.height(RP.app.block(id)), tree); await pad(); const d0 = await disp(); await press(['1', '5', '0', '0']); const d1 = await disp(); await press(['done']); await over(); await calm();
  ok('a tree at its usual height, below the roof: 1,500 typed over that grey number stands above it', /^\u22122,600 mm \?$/.test(d0) && d1 === '+1,500 mm' && (await over0(tree)) === 1500, [d0, d1, await over0(tree)]);
  await ev((id) => RP.build.pads.height(RP.app.block(id)), tree); await pad(); await press(['pm', '9', '0', '0']); const d2 = await disp(); await press(['done']); await over(); await calm();
  ok('+/- first, then the number: below the roof', d2 === '\u2212900 mm' && (await over0(tree)) === -900, d2);
  await ev((id) => RP.build.pads.height(RP.app.block(id)), low); await pad(); const d3 = await disp(); await press(['1', '2', '0', '0']); const d4 = await disp(); await press(['done']); await over(); await calm();
  ok('a building that was called lower keeps its minus', /^\u2212/.test(d3) && d4 === '\u22121,200 mm', [d3, d4]);
  const ac1 = await ev(() => RP.app.state.plan.blocks.find((b) => b.kind === 'ac').id);
  await ev((id) => RP.build.pads.side(RP.app.block(id), 0), ac1); await pad(); await press(['del']); const e1 = await disp(); await press(['del', 'del']); const e2 = await disp(); await press(['done']); await over(); await calm();
  ok('Delete takes the last digit first; an empty number changes nothing and is not measured', e1 === '85 mm' && /^0 mm/.test(e2) && (await ev((id) => { const b = RP.app.state.plan.blocks.find((x) => x.id === id); return Math.round(RP.geo.edge(RP.geo.ccw(b.pts), 0).len) + ' ' + ((b.m || {}).e0 || 0); }, ac1)) === '850 0', [e1, e2]);

  // ---------- a row of copies ----------
  await open('fifth700b', "const a = p.blocks.filter((b) => b.kind === 'ac').slice(1).map((b) => b.id); p.blocks = p.blocks.filter((b) => !a.includes(b.id));");
  const at = () => ev(() => RP.app.state.plan.blocks.filter((b) => b.kind === 'ac').map((b) => Math.min(...b.pts.map((v) => v[1]))));
  await ev((id) => { RP.app.select(null); RP.app.setTab('build'); RP.adding.go(1); RP.app.select({ kind: 'block', id }, { bare: true }); }, ac1); await wait(700);
  await ev(() => RP.build.copy(RP.app.block(RP.app.state.sel.id))); await wait(700); const c1 = await at();
  await ev(() => { const w = RP.app.block(RP.app.state.sel.id), d = RP.plan.wallDists(RP.app.state.res.W, w).find((x) => x.i === 0); RP.build.pads.dist(w, d); }); await num(2300); await over(); await wait(300);
  for (let i = 0; i < 4; i++) { await ev(() => RP.build.copy(RP.app.block(RP.app.state.sel.id))); await wait(500); }
  const c2 = await at();
  ok('Duplicate goes on at the step that was typed between the first two', c1.join() === '800,1950' && c2.join() === '800,2300,3800,5300,6800,8300', [c1, c2]);
  await ev(() => { RP.app.select(null); RP.app.setTab('solar'); RP.app.layNow(); }); await calm(); await p.waitForFunction(() => RP.app.state.res.pending, null, { timeout: 90000 });
  const P = await ev(() => RP.app.state.res.pending.required.map((x) => x.label + ' ' + (x.all ? x.all.length : '') + (x.row ? 'row' + x.row.length : '')));
  const list = await ev(() => { const ids = RP.app.state.plan.blocks.filter((b) => b.kind === 'ac').map((b) => b.id), P = RP.app.state.res.pending, x = P.required.concat(P.standard).filter((y) => ids.includes(y.id) && y.what !== 'height'); return RP.build.measureSteps(P.required.filter((y) => ids.includes(y.id))).map((s) => s.name + ' | ' + s.how); });
  ok('their size is asked once, and the place of the last one', P.some((x) => /^Size of the 6 AC units 6$/.test(x)) && P.some((x) => /^Position of AC unit 6, the last of the row row5$/.test(x)) && list.join() === 'Length of the 6 AC units | \u00b1300 mm,Width of the 6 AC units | \u00b1300 mm,From the front wall to the last AC unit | \u00b11,000 mm'.replace('front', (/From the (front|rear)/.exec(list.join()) || [])[1]), [P, list]);
  await ev(() => { const ids = RP.app.state.plan.blocks.filter((b) => b.kind === 'ac').map((b) => b.id); RP.build.runMeasure(RP.app.state.res.pending.required.filter((y) => ids.includes(y.id))); });
  await num(900); await num(350); await pad(); const last = await ev(() => { const s = [...document.querySelectorAll('.sheet.kpad.in')].pop(), rear = /From the rear/.test(s.innerText); return rear ? 16200 - 900 - 9800 : 9800; }); await num(last); await over(); await calm();
  const c3 = await ev(() => RP.app.state.plan.blocks.filter((b) => b.kind === 'ac').map((b) => { const q = RP.geo.ccw(b.pts); return Math.min(...b.pts.map((v) => v[1])) + ':' + [0, 1].map((i) => Math.round(RP.geo.edge(q, i).len)).join('x') + ':' + (b.m.pos || 0) + (b.m.e0 || 0) + (b.m.e1 || 0); }));
  ok('typed once: the size is that of all six, and the row stands evenly up to the last', c3.every((x) => /:900x350:111$/.test(x)) && [800, 2300, 4175, 6050, 7925, 9800].every((v, i) => Math.abs(parseInt(c3[i], 10) - v) < 3), c3);

  // ---------- one point to review ----------
  await open('fifth700c', "p.blocks.find((b) => b.kind === 'mumty').door = { wall: 1, at: 600 }; for (const b of p.blocks) if (b.kind === 'ac') b.m = { pos: 1, at: [1, 0], e0: 1, e1: 1, e2: 1, e3: 1, h: 1 }; p.blocks.filter((b) => b.kind === 'tank')[1].m = { pos: 1, at: [1, 2] };");
  await p.waitForFunction(() => RP.app.state.res.pending, null, { timeout: 90000 }); await ev(() => { RP.app.state.res.pending = { required: [], standard: [], n: 0 }; RP.app.setTab('share'); RP.app.redraw(); }); await wait(600);
  const line = await ev(() => (document.querySelector('#tray .bshare') || {}).innerText); await tapOn('#tray .bshare'); await wait(900);
  const to = await ev(() => ({ sel: RP.app.state.sel && RP.app.block(RP.app.state.sel.id).kind, tab: RP.app.state.tab, sheet: [...document.querySelectorAll('.sheet.in h2')].map((n) => n.textContent).pop() }));
  ok('one point to review: a tap leads to the door itself, not to the checklist', /^1 point to review/.test(line || '') && to.sel === 'mumty' && to.tab === 'build' && /^Door/.test(to.sheet || ''), [line, to]);
  await ev(() => { while (RP.ui.back()) { /* every sheet */ } });

  // ---------- the document ----------
  const names = () => ev(() => RP.doc.pageNames().join('|')), n0 = await names();
  const pages = await ev(async () => (await RP.doc.build()).map((q) => ({ title: q.title, items: q.marks.items, rows: q.marks.rows })));
  const roof = pages.find((q) => q.title === 'Roof dimensions');
  ok('every object of the roof is in the document: seventeen, the six AC units and the four columns a row each', roof && roof.items === 17 && roof.rows === 9 && !/Objects on the roof/.test(n0), [roof, n0]);
  await ev(() => { RP.app.change((q) => { const H = q.blocks.find((b) => b.kind === 'house'); for (let i = 0; i < 7; i++) q.blocks.push(RP.plan.makeBlock(q, 'box', [6000 + (i % 3) * 700, 8600 + Math.floor(i / 3) * 700], { on: H.id, l: 300 + i * 10, w: 300, h: 400 })); }, { keepPanels: true }); }); await calm();
  const n1 = await names();
  ok('more than stand under the plan: a page of their own after it', /Roof dimensions\|Objects on the roof\|Shading objects/.test(n1), n1);
};
module.exports = { name: 'fifth700', seconds: 150, flow };

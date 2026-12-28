/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved. */
/* 7.0.0, the second improvement round (28 Dec 2026), with real touches: Next leaves a value nobody measured what it is, Confirm takes it; an area of stone slab; the top of a neighbour; the voltage of a power
   line; the plans of a lead keep their numbers and a plan that was only opened keeps its state; Back in Training; the customer reads all four sides and every cause of shade. */
const fs = require('fs'), path = require('path');
const flow = async (T, KIT) => {
  const { p, wait } = T, { ok, BASE } = KIT;
  const ev = (f, a) => p.evaluate(f, a);
  const pad = () => p.waitForFunction(() => { const s = [...document.querySelectorAll('.sheet.kpad.in')].pop(); return s && !document.querySelector('.sheet.kpad:not(.in)') && !RP.ui.typing(); }, null, { timeout: 60000 }).then(() => wait(120));
  const press = (l) => ev((l) => { const s = [...document.querySelectorAll('.sheet.kpad.in')].pop(); for (const k of l) [...s.querySelectorAll('.kp-k')].find((x) => x.dataset.key === k).click(); }, l);
  const num = async (v) => { await pad(); await press(String(v).split('').concat('done')); await wait(320); };
  const next = async () => { await pad(); await press(['done']); await wait(320); };
  const over = () => p.waitForFunction(() => !document.querySelector('.sheet.kpad') && !RP.ui.typing(), null, { timeout: 60000 });
  const calm = () => p.waitForFunction(() => { const s = RP.app.state; return s.res && !s.busy && !s.layDue && !s.better && !(RP.cam.gliding && RP.cam.gliding()) && !document.getElementById('edit').classList.contains('asking'); }, null, { timeout: 90000 }).then(() => wait(250));
  const settled = () => p.waitForFunction(() => { const s = RP.app.state; return s.res && !s.busy && !s.layDue && s.res.pending; }, null, { timeout: 90000 }).then(() => wait(200));
  const tapOn = async (sel, text) => { const q = await ev(([s, t]) => { const n = [...document.querySelectorAll(s)].filter((x) => x.getClientRects().length && (!t || new RegExp(t).test(x.textContent))).pop(); if (!n) return null; n.scrollIntoView({ block: 'center' }); const r = n.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, [sel, text || '']); if (!q) throw new Error('not on the screen: ' + sel + ' ' + (text || '')); await wait(60); await T.tap(...q); };
  const head = () => ev(() => { const s = [...document.querySelectorAll('.sheet.in')].pop(), n = s && s.querySelector('h2'); return n ? n.textContent : ''; });
  const begin = async (pick) => { await ev(() => RP.app.newPlan({ customer: 'Test Second', floors: 2, kw: 3, city: RP.cities.get('agra', RP.app.S), mobile: '', address: '' }, {})); await p.waitForFunction(() => document.querySelector('#tray [data-pick="concrete"]') && !RP.app.state.busy, null, { timeout: 30000 }); await wait(500); await tapOn('[data-pick="' + pick + '"]'); await wait(300); };
  const in3d = (x, y) => ev(([x, y]) => { const H = RP.app.state.res.W.house, q = RP.geo.bbox(H.inner), s = RP.scene.toScreen(q[0] + (q[2] - q[0]) * x, q[1] + (q[3] - q[1]) * y, H.top), r = document.getElementById('view').getBoundingClientRect(); return [r.left + s[0], r.top + s[1]]; }, [x, y]);

  await p.setViewportSize({ width: 360, height: 740 });
  await T.open('opening=0');
  // ---------- a value nobody measured ----------
  await begin('concrete'); await pad();
  const grey = await ev(() => { const s = [...document.querySelectorAll('.sheet.kpad.in')].pop(); return { says: /not measured/.test(s.innerText), ok: !!s.querySelector('[data-key="ok"]'), skip: !!s.querySelector('[data-key="skip"]') }; });
  ok('a standard value says that it is not measured; the keys are Confirm and Next', grey.says && grey.ok && !grey.skip, grey);
  await next(); await next(); await next(); await num(10); await over(); await calm();
  const m0 = await ev(() => ({ m: RP.app.state.plan.blocks[0].m || {}, faces: RP.app.state.plan.site.facesHow || 'typed' }));
  ok('Next leaves the front, the side and the parapet not measured', !m0.m.e0 && !m0.m.e1 && !m0.m.par, m0);
  await ev(() => RP.adding.go(2)); await wait(300); await ev(() => { RP.app.change((q) => { q.site.open = true; q.made.a = 1; }); }); await ev(() => RP.app.setTab('solar')); await settled();
  await ev(() => RP.app.setTab('share')); await wait(500);
  const s0 = await ev(() => { const P = RP.app.state.res.pending; return { n: P.n, what: P.required.map((x) => x.what), text: document.getElementById('tray').innerText.replace(/\s+/g, ' '), measured: RP.report.surveyed(RP.app.state.plan, RP.app.S, RP.app.state.res) }; });
  ok('so Share asks for them, and for the step On the roof that was never opened', s0.what.includes('walls') && s0.what.includes('bare') && /required/.test(s0.text) && !s0.measured, s0);
  await tapOn('#tray button', '^Measure now'); await pad(); const t1 = await head(); await press(['ok']); await wait(320); await num(12000); await wait(700);
  const m1 = await ev(() => RP.app.state.plan.blocks[0].m || {});
  ok('Measure now: Confirm takes the value as it stands, a typed one is measured too', /^Front of the/.test(t1) && !!m1.e0 && !!m1.e1, [t1, m1]);
  await ev(() => { while (RP.ui.sheetOpen()) RoofApp.back(); }); await wait(500);

  // ---------- outside the usual range: the green key is the safe one ----------
  await begin('concrete'); await num(61000); await wait(300);
  const un = await ev(() => [...document.querySelectorAll('.bt')].filter((n) => n.getClientRects().length && /^(Keep|Re-enter)/.test(n.textContent)).map((n) => [n.textContent.slice(0, 8), n.classList.contains('f')]));
  ok('outside the usual range: Re-enter is the green key', un.length === 2 && un.find((x) => /^Re/.test(x[0]))[1] === true && un.find((x) => /^Keep/.test(x[0]))[1] === false, un);
  await ev(() => { while (RP.ui.sheetOpen()) RoofApp.back(); }); await wait(400);

  // ---------- a part of the roof is stone slab ----------
  await begin('stone'); await wait(300);
  const two = await ev(() => [...document.querySelectorAll('.sheet.in .c .t')].map((n) => n.textContent).join('|'));
  ok('Stone slab: the whole roof or a part of it', two === 'Whole roof|A part of the roof', two);
  await tapOn('.sheet.in .c', 'A part of the roof'); for (const v of [6100, 15200, 900, 10]) await num(v);
  await p.waitForFunction(() => document.getElementById('edit').classList.contains('asking') || RP.app.state.mode === 'add', null, { timeout: 15000 }); await wait(700);
  await T.tap(...(await in3d(0.5, 0.04))); await pad(); const t2 = await head(); await num(6000); await over(); await calm();
  const area = await ev(() => { const s = RP.app.state, W = s.res.W, w = W.list.find((x) => x.kind === 'slabstone'); return { roof: s.plan.blocks[0].roof || 'concrete', y: w && RP.geo.bbox(w.poly).map(Math.round), in: RP.geo.bbox(W.house.inner).map(Math.round), m: w && w.b.m }; });
  ok('its depth from the wall that was tapped; the roof itself is concrete', /^Depth of the stone slab area/.test(t2) && area.roof === 'concrete' && area.y[3] - area.y[1] === 6000 && area.y[1] === area.in[1] && area.y[2] - area.y[0] === area.in[2] - area.in[0], [t2, area]);
  await ev(() => { RP.app.change((q) => { q.site.open = true; q.made.a = 1; }); }); await ev(() => RP.app.setTab('solar')); await settled();
  const legs = await ev(() => { const s = RP.app.state, w = s.res.W.list.find((x) => x.kind === 'slabstone'); return { n: s.res.count, on: [].concat(...s.res.ours.map((g) => g.fit.legs.list)).filter((l) => RP.geo.overlap(l.sq, w.poly)).length }; });
  ok('no column stands on the stone', legs.n >= 6 && legs.on === 0, legs);

  // ---------- the top of a neighbour, and the voltage of a line ----------
  await ev(() => { RP.app.setTab('build'); RP.app.change((q) => { delete q.site.open; q.made.a = 0; }); RP.adding.go(2); }); await wait(900); await calm();
  // (the rear side opened on the model; the first side is asked by itself)
  await tapOn('#tray [data-row="sides"] [data-side="2"], #view .wl[data-side="2"]'); await wait(500);
  await tapOn('#tray [data-pick="mm"]'); await pad(); const t3 = await head(); await num(7300); await over().catch(() => 0); await wait(400); await ev(() => { while (RP.ui.sheetOpen()) RoofApp.back(); }); await calm();
  const nb = await ev(() => { const W = RP.app.state.res.W, w = W.roots.find((x) => !x.own); return w && { top: RP.plan.topOver(w, W.house), slab: Math.round(w.z1 - W.house.top), how: w.b.how }; });
  ok('a neighbour by its height: the top of its parapet over this roof', /^Top of building above roof/.test(t3) && nb && nb.top === 7300 && nb.slab === 6400, [t3, nb]);
  await ev(() => RP.adding.choose('powerline')); await wait(900);
  await ev(() => { const b = RP.app.state.res.W.house.bb; RP.adding.place('powerline', { on: null, c: [b[2] + 5000, (b[1] + b[3]) / 2] }); }); await pad();
  await press('4000'.split('')); await wait(200); const said = await ev(() => [...document.querySelectorAll('.sheet.kpad.in')].pop().innerText.replace(/\s+/g, ' ')); await press(['done']); await p.waitForFunction(() => /^Voltage/.test((([...document.querySelectorAll('.sheet.in')].pop() || document.body).querySelector('h2') || {}).textContent || ''), null, { timeout: 15000 }); await wait(400);
  await tapOn('.sheet.in .c', '^33 kV'); await calm();
  const line = await ev(() => { const W = RP.app.state.res.W, w = W.list.find((x) => x.kind === 'powerline'); return { d: Math.round(RP.plan.fromHouse(W, w).d), kv: w.b.kv, m: w.b.m }; });
  ok('4000 on the pad in metres is millimetres; the voltage is asked after it', /4,000 mm/.test(said) && line.d === 4000 && line.kv === 33 && line.m.kv === 1, [said.slice(0, 80), line]);

  // ---------- the plans of a lead ----------
  const ids = await ev(async () => { const A = RP.app, out = []; for (let i = 0; i < 3; i++) { await A.newPlan({ customer: 'Test Lead', floors: 2, kw: 3, city: RP.cities.get('agra', A.S), mobile: '', address: '' }, { lead: { id: 'lead-700', code: 'STG-0700', name: 'Test Lead' } }); await A.save(true); out.push([A.state.plan.id, A.state.plan.site.no]); await new Promise((r) => setTimeout(r, 30)); } return out; });
  await ev(async (id) => { const A = RP.app; await A.openPlan(id); A.change((q) => { q.blocks[0].floors = 3; }); await A.save(true); await A.showHome(); }, ids[0][0]); await p.waitForSelector('#home .leadh, .leadh', { timeout: 30000 }); await wait(400);
  await tapOn('.leadh[data-lead="lead-700"]'); await wait(400);
  const names = await ev(() => [...document.querySelectorAll('.plan.in')].map((n) => [n.dataset.plan, n.querySelector('.t').textContent]));
  ok('the plans of a lead are numbered as they were made and keep their numbers when one is changed', ids.map((x) => x[1]).join() === '1,2,3' && names.map((x) => x.join()).join('|') === ids.map((x, i) => x[0] + ',Plan ' + (i + 1)).join('|'), [ids, names]);
  const D = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'fixtures', 'design-agra.json'), 'utf8'));
  const st = await ev(async (plan) => {
    const A = RP.app, sleep = (n) => new Promise((r) => setTimeout(r, n)), q = JSON.parse(JSON.stringify(plan)); q.id = 'second700'; q.q = 2; q.made = { r: 1, o: 1, a: 1, t: 1 }; await RP.store.savePlan(q); await A.openPlan('second700');
    for (let i = 0; i < 400 && !(A.state.res && A.state.res.pending && A.state.res.year); i++) await sleep(100); await sleep(900); await A.save(true);
    const of = async () => { const r = (await RP.store.listPlans()).find((x) => x.id === 'second700'); return (r.summary || {}).state + ':' + (r.summary || {}).to_measure; }, a = await of(), n = A.state.res.pending.n;
    // opened again and left at once: nothing of the year or of what is required is worked out yet
    await A.showHome(); await A.openPlan('second700'); await A.save(true); const b = await of(), c = !!(A.state.res && A.state.res.pending); await A.showHome(); return { a, b, c, n };
  }, D.plan);
  ok('a plan that was only opened keeps the state it had', st.a === st.b && /^(measured|draft):\d+$/.test(st.a) && Number(st.a.split(':')[1]) === st.n, st);

  // ---------- Training: Back leads to the list ----------
  await ev(() => RP.trainui.open('guides')); await wait(500); await tapOn('.sheet.in .kv[data-guide="measure"]'); await wait(900); const g1 = await head(); await ev(() => RoofApp.back()); await wait(500); const g2 = await head();
  ok('Back from a guide leads to the list of guides', g1 !== 'Training' && g2 === 'Training' && (await p.locator('.sheet.in .kv[data-guide]').count()) === 6, [g1, g2]);
  await ev(() => { while (RP.ui.sheetOpen()) RoofApp.back(); }); await wait(300);

  // ---------- the customer's page of a row house ----------
  await p.route('**/sample.json', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(D) }));
  await p.goto(BASE.replace(/[^/]*$/, '') + 'design.html?c=sample');
  await p.waitForFunction(() => document.body.classList.contains('ready') || document.body.classList.contains('gone'), null, { timeout: 90000 }); await wait(600);
  const pg = await ev(() => { const T = (s) => [...document.querySelectorAll(s)].map((n) => n.innerText.replace(/\s+/g, ' ')); RP.stage.rest(); let v = 1; for (const w of RP.stage.u ? RP.stage.u.res.W.roots : []) void w; const g = RP.scene.group('b:' + (RP.stage.rear || '')); return { four: T('[data-part=position] .four > div'), by: T('[data-part=sun] .by li'), head: T('[data-part=sun] .say').join(' '), over: document.documentElement.scrollWidth > innerWidth + 1 }; });
  ok('Position on the roof names all four sides, also the one where the structure ends at the parapet', pg.four.length === 4 && /^Front /.test(pg.four[0]) && pg.four[1] === 'Right At the parapet' && /^Rear /.test(pg.four[2]) && /^Left /.test(pg.four[3]) && !pg.over, pg.four);
  ok('Sun and shade: what takes the most first', /^Rear neighbour: /.test(pg.by[0]) && /^Left neighbour: /.test(pg.by[1]) && /^Up to 5 of 6 panels partly shaded/.test(pg.head), [pg.head, pg.by]);
};
module.exports = { name: 'second700', seconds: 120, flow };

/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved. */
/* 7.0.0, the first improvement round (28 Dec 2026), with real touches: a railing on one side from the pad of the parapet; a solar water heater asks its litres first and a size chosen later leaves the
   distances as they were typed, as a tank's does; a wrong number put right brings the panels back by itself; the Layout cell says where the tables look; Maximum is not under a size; the papers. */
const flow = async (T, KIT) => {
  const { p, wait } = T, { ok } = KIT;
  const ev = (f, a) => p.evaluate(f, a);
  const pad = () => p.waitForFunction(() => { const s = [...document.querySelectorAll('.sheet.kpad.in')].pop(); return s && !document.querySelector('.sheet.kpad:not(.in)') && !RP.ui.typing(); }, null, { timeout: 60000 }).then(() => wait(120));
  const press = (l) => ev((l) => { const s = [...document.querySelectorAll('.sheet.kpad.in')].pop(); for (const k of l) ([...s.querySelectorAll('.kp-k')].find((x) => x.dataset.key === k) || [...s.querySelectorAll('.kp-k')].find((x) => k === 'skip' && x.dataset.key === 'done')).click(); }, l);   // (skip: on without a number, by Skip or by Next)
  const num = async (v) => { await pad(); await press(String(v).split('').concat('done')); await wait(320); };
  const over = () => p.waitForFunction(() => !document.querySelector('.sheet.kpad') && !RP.ui.typing(), null, { timeout: 60000 });
  const calm = () => p.waitForFunction(() => { const s = RP.app.state; return s.res && !s.busy && !s.layDue && !s.better && !(RP.cam.gliding && RP.cam.gliding()) && !document.getElementById('edit').classList.contains('asking'); }, null, { timeout: 90000 }).then(() => wait(250));
  const tapOn = async (sel, text) => { const q = await ev(([s, t]) => { const n = [...document.querySelectorAll(s)].filter((x) => x.getClientRects().length && (!t || new RegExp(t).test(x.textContent))).pop(); if (!n) return null; n.scrollIntoView({ block: 'center' }); const r = n.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, [sel, text || '']); if (!q) throw new Error('not on the screen: ' + sel + ' ' + (text || '')); await wait(60); await T.tap(...q); };
  const head = () => ev(() => { const s = [...document.querySelectorAll('.sheet.in')].pop(), n = s && s.querySelector('h2'); return n ? n.textContent : ''; });
  const of = (kind) => ev((k) => { const W = RP.app.state.res.W, w = W.list.filter((x) => x.kind === k).pop(), e = w.poly.length === 4 ? [0, 1].map((i) => Math.round(RP.geo.edge(w.poly, i).len)) : [w.b.d]; return { id: w.id, size: e.concat(Math.round(w.h)).join(' x '), usual: w.b.usual, at: RP.plan.wallDists(W, w).slice(0, 2).map((x) => x.i + ':' + Math.round(x.d)).sort().join() }; }, kind);
  const in3d = (x, y) => ev(([x, y]) => { const H = RP.app.state.res.W.house, q = RP.geo.bbox(H.inner), s = RP.scene.toScreen(q[0] + (q[2] - q[0]) * x, q[1] + (q[3] - q[1]) * y, H.top), r = document.getElementById('view').getBoundingClientRect(); return [r.left + s[0], r.top + s[1]]; }, [x, y]);

  await p.setViewportSize({ width: 360, height: 740 });
  // ---------- a railing on one side, from the pad of the parapet ----------
  await T.open('opening=0'); await tapOn('#newPlan'); await wait(400);
  await p.locator('.sheet.in [data-f="name"]').fill('Test Round'); await tapOn('.sheet.in [data-act="start"]');
  await p.waitForFunction(() => RP.app.state.screen === 'edit' && document.querySelector('#tray [data-pick="concrete"]'), null, { timeout: 30000 }); await wait(400);
  await tapOn('[data-pick="concrete"]'); await num(6700); await num(11800); await pad();
  await tapOn('.sheet.kpad.in [data-act="link"]', 'Per wall'); await p.waitForFunction(() => /Roof edge/.test(([...document.querySelectorAll('.sheet.in')].pop() || document.body).innerText), null, { timeout: 15000 }); await wait(500);
  const edge = await ev(() => { const s = [...document.querySelectorAll('.sheet.in')].pop(); return { heads: [...s.querySelectorAll('.edgel span:first-child')].map((x) => x.textContent), north: />N</.test(s.innerHTML) }; });
  ok('the pad of the parapet opens the roof edge wall by wall; no direction is named before the facing is known', edge.heads.length === 4 && edge.heads.every((t) => !/ [NSEW]{1,3} · /.test(t)) && !edge.north, edge);
  await tapOn('.sheet.in .chips[data-wall="0"] [data-edge="rail"]'); await wait(400); await ev(() => RoofApp.back()); await pad();
  const back = await ev(() => ({ on: (document.querySelector('.sheet.kpad.in [data-strip].on') || {}).innerText, m: (RP.app.state.plan.blocks[0].m || {}).par }));
  ok('closed, the height of the other walls is asked: a railing alone is no measured parapet', /Parapet/.test(back.on || '') && !back.m, back);
  await num(1000); await num(250); await over(); await calm();
  const roof = await ev(() => { const s = RP.app.state, H = s.res.W.house; return { ks: s.plan.blocks[0].par.ks, h: H.par.edges.map((e) => [e.rail ? 1 : 0, e.h]), faces: s.plan.site.faces, m: s.plan.blocks[0].m.par }; });
  ok('the railing stays, the other three walls have the height typed', roof.ks[0] === 'rail' && roof.h[0][0] === 1 && roof.h.slice(1).every((x) => x[0] === 0 && x[1] === 1000) && roof.faces === 250 && roof.m === 1, roof);

  // ---------- its size first, and the distances stay when it changes ----------
  await tapOn('#tray .tile[data-kind="heater"]'); await wait(700); await T.tap(...(await in3d(0.62, 0.22))); await pad();
  const t0 = await head(), said = await ev(() => document.querySelector('.sheet.kpad.in').innerText.replace(/\u00a0/g, ' '));
  ok('a solar water heater is asked its litres before its place, with the size that goes with them', /^Capacity of the solar water heater/.test(t0) && /1 of 3/.test(said) && /2,400 × 1,900 mm/.test(said), [t0, said.slice(0, 160)]);
  await tapOn('.sheet.kpad.in .kp-pre .chip', '^200$'); await num(700); await num(500); await over(); await calm();
  const a = await of('heater'); await ev((id) => RP.app.select({ kind: 'block', id }), a.id); await wait(500);
  await tapOn('#tray button', '300 LPD'); await calm(); const b = await of('heater'); await tapOn('#tray button', '100 LPD'); await calm(); const c = await of('heater');
  ok('another size chosen on its card: the two distances as they were typed', a.size === '2400 x 1900 x 1400' && /:500/.test(a.at) && /:700/.test(a.at) && b.size === '3200 x 1900 x 1400' && b.at === a.at && c.size === '1400 x 1900 x 1400' && c.at === a.at, [a, b, c]);
  await ev(() => RP.app.select(null)); await wait(300); await tapOn('#tray .tile[data-kind="tank"]'); await wait(700); await T.tap(...(await in3d(0.4, 0.55)));
  await pad(); await tapOn('.sheet.kpad.in .kp-pre .chip', '^1,000$'); await pad(); await press(['skip']); await num(900); await num(2600); await over(); await calm();
  const k1 = await of('tank'); await ev((id) => RP.app.select({ kind: 'block', id }), k1.id); await wait(500);
  await tapOn('#tray button', '^Capacity'); await wait(500); await tapOn('.sheet.in button', '^2,000 L'); await calm(); const k2 = await of('tank');
  ok('a tank of 2,000 L in place of 1,000: as far from its walls as before', k1.size !== k2.size && k1.at === k2.at && /900|2600/.test(k1.at), [k1, k2]);

  // ---------- the second round: a row of outdoor units along a wall; heights as they are seen from this roof ----------
  await ev(() => RP.app.select(null)); await wait(200); await tapOn('#tray .tile[data-kind="ac"]'); await wait(700);
  const mark = await ev(() => [...document.querySelectorAll('#view .wl.fr')].filter((n) => n.getClientRects().length).map((n) => n.textContent).join());
  ok('while a place is asked the front of the house stays marked', mark === 'Front', mark);
  await T.tap(...(await in3d(0.02, 0.42))); await num(100); await num(4800); await over(); await calm();
  const u1 = await of('ac'); for (let i = 0; i < 2; i++) { await tapOn('#view .ad-q [data-act="copy"]'); await calm(); }
  const units = await ev(() => { const W = RP.app.state.res.W; return W.list.filter((w) => w.kind === 'ac').map((w) => { const b = RP.geo.bbox(w.poly), g = (i) => Math.round(RP.plan.gapTo(W, w, i).d); return { along: b[3] - b[1] > b[2] - b[0], left: g(3), front: g(0), at: (w.b.m.at || []).join() }; }); });
  ok('an outdoor unit at the left wall stands with its back to it; its duplicates go along the wall and are as far from it, that distance known', /^(850|860|780)|x/.test(u1.size) && units.length === 3 && units.every((x) => x.along && x.left === 100) && units[1].front - units[0].front > 900 && units[2].front - units[1].front > 900 && units[1].at === '3', units);
  await tapOn('#tray [data-step="2"], #tray .steps button:nth-child(3)').catch(() => ev(() => RP.adding.go(2))); await wait(900);
  await ev(() => RP.adding.choose('palm')); await wait(1200); await ev(() => { const H = RP.app.state.res.W.house, b = RP.geo.bbox(H.poly); RP.adding.place('palm', { on: null, c: [b[0] + 800, b[3] + 2600] }); }); await pad();
  const p1 = await head(); await num(2500); await pad(); await press(['skip']); await pad(); await press(['skip']); await pad(); await press(['skip']); await over(); await calm();
  const palm = () => ev(() => { const W = RP.app.state.res.W, w = W.list.find((x) => x.kind === 'tree'); return { over: w.b.over, up: Math.round(w.z1 - W.house.top), h: Math.round(w.h) }; });
  const g1 = await palm(); await ev(() => RP.app.change((q) => { q.blocks[0].floors = 3; })); await calm(); const g2 = await palm();
  ok('a palm is asked by how far it rises above this roof; with another number of floors it still does', /^Coconut palm above this roof$/.test(p1) && g1.over === 2500 && g1.up === 2500 && g2.up === 2500 && g2.h - g1.h > 2500, [p1, g1, g2]);

  // ---------- a wrong number put right ----------
  await ev(() => {
    const { plan: PL, cities: C } = RP, S = RP.app.S, q = PL.newPlan(S, { l: 6700, w: 11800, floors: 2, faces: 250, measured: true, target: { kw: 5 } }), H = q.blocks[0]; C.put(q, C.get('pune', S)); H.par = { h: 900, t: 115 }; const b = RP.geo.bbox(PL.world(q, S).house.inner);
    const add = (kind, c, k, m) => { const x = PL.makeBlock(q, kind, c, k); Object.assign(x, { m: { pos: 1 } }, m || {}); q.blocks.push(x); return x; }, m = add('mumty', [b[0] + 1350, b[3] - 2150], { on: H.id, l: 2700, w: 4300, h: 2500 }, { m: { e0: 1, e1: 1, h: 1, pos: 1 } }); add('tank', [b[0] + 1350, b[3] - 2150], { on: m.id });
    add('shed', [b[2] - 1800, b[3] - 1500], { on: H.id, l: 3600, w: 3000, h: 2600 }); add('heater', [b[2] - 1500, b[1] + 1700], { on: H.id }); q.site.customer = 'Test Round'; q.site.open = true;
    return RP.app.openTemp(q, { kind: 'sample', name: 'Test' });
  });
  await wait(800); await ev(() => { RP.app.setTab('solar'); RP.app.placePanels(); }); await calm();
  const cell = () => ev(() => { const s = RP.app.state; return { n: s.res.count, want: s.res.want, looks: [...new Set(s.res.ours.map((g) => Math.round(g.facing)))].join(), text: (document.querySelector('#tray [data-row="layout"]') || document.querySelector('#tray')).innerText.replace(/\s+/g, ' ').slice(0, 260), ok: s.res.ours.every((g) => g.fit.ok) }; });
  const l0 = await cell();
  ok('5 kW stands along the other wall, and the Layout cell says where the tables look', l0.n === 9 && l0.want === 9 && l0.looks === '250' && /faces 250° WSW/.test(l0.text), l0);
  const wide = (v) => ev((v) => RP.app.change((q) => { const x = q.blocks.find((z) => z.kind === 'mumty'); x.pts = RP.plan.edgeLenPts(x.pts, 1, v); const w = RP.plan.world(q, RP.app.S), me = w.by.get(x.id), H = w.house.inner, top = RP.geo.bbox(H)[3], mine = RP.geo.bbox(me.poly)[3]; RP.plan.moveBy(q, [x.id].concat(RP.plan.descendants(q, x.id)), 0, top - mine); }), v);
  await wide(8600); await calm(); const l1 = await cell(); await wide(4300); await calm(); const l2 = await cell();
  ok('a headroom typed twice as long takes panels away; put right, they come back without a tap', l1.n < 9 && l1.ok && l2.n === 9 && l2.ok, [l1, l2]);
  await ev(() => { const s = RP.app.state, t = s.plan.tables.find((x) => x.ours !== false); RP.app.change((q) => { const z = q.tables.find((x) => x.id === t.id); RP.solar.lock(q, z, 'pos'); }); });
  await wide(4200); await calm(); const l3 = await cell(); const kept = await ev(() => RP.app.state.plan.tables.filter((x) => x.locked).length);
  ok('a table the person has locked is not laid out again behind his back', kept === 1 && l3.n === 9, [kept, l3]);
  await ev(() => RP.app.undo && RP.app.undo()); await wait(300);

  // ---------- the papers ----------
  const doc = await ev(async () => {
    const texts = [], old = CanvasRenderingContext2D.prototype.fillText; CanvasRenderingContext2D.prototype.fillText = function (t, ...a) { texts.push(String(t)); return old.call(this, t, ...a); };
    try { const pages = await RP.doc.build(); return { titles: pages.map((x) => x.title), texts }; } finally { CanvasRenderingContext2D.prototype.fillText = old; }
  });
  const all = doc.texts.join(' | ');
  ok('the document: no hour ends in 60, nothing says To be confirmed, no heading over nothing, no line cut off', !/:60|To be confirmed|No notes\.|None listed|…|undefined|NaN/.test(all) && doc.titles.length >= 11 && /System size/.test(all), (all.match(/.{30}(:60|To be confirmed|No notes\.|None listed|…|undefined|NaN).{10}/) || [''])[0]);
};
module.exports = { name: 'round700', seconds: 90, flow };

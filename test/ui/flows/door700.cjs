/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved. */
/* 7.0.0: the side of the headroom's door, asked by one tap where a table may keep it shut; and a design with such a fault says so where everyone looks: on the mark over the 3D view and at the head
   of the Share tab, which said "Ready to send" before. A small roof, 5,772 x 9,627, with the headroom at the rear left: the table comes up to it. */
const flow = async (T, KIT) => {
  const { p, wait } = T, { ok } = KIT, ev = (f, a) => p.evaluate(f, a);
  await p.setViewportSize({ width: 360, height: 740 });
  const calm = () => p.waitForFunction(() => { const s = RP.app.state; return s.res && !s.busy && !s.layDue && !s.shadeDue && s.res.shade && s.res.count > 0 && s.res.year !== undefined && s.res.pending; }, null, { timeout: 90000 }).then(() => wait(400));
  await T.open('');
  await ev(async () => {
    const PL = RP.plan, S = RP.app.S, q = PL.newPlan(S, { l: 5772, w: 9627, floors: 2, faces: 55, measured: true }), H = q.blocks[0], b = RP.geo.bbox(PL.world(q, S).house.inner), m = PL.makeBlock(q, 'mumty', [b[0] + 1250, b[3] - 1650], { on: H.id, l: 2500, w: 3300, h: 2400 });
    H.par = { h: 900, t: 150 }; H.m = { e0: 1, e1: 1, e2: 1, e3: 1, par: 1 }; m.m = { pos: 1, e0: 1, e1: 1, h: 1 }; m.how = 'tape'; q.blocks.push(m); q.site.open = true; q.site.customer = 'Test Door'; q.solar.target = { kw: 5 }; q.id = 'door-1';
    await RP.store.savePlan(q); await RP.app.openPlan(q.id);
  });
  await ev(() => RP.app.setTab('solar')); await calm(); await ev(() => RP.app.setTab('build')); await wait(500);
  const n0 = await ev(() => ({ n: RP.app.needs().n, what: RP.app.needs().required.map((x) => x.what).join(), mark: document.getElementById('statePill').getAttribute('aria-label') }));
  ok('one thing is required of a plan measured whole: the side of the door, for a table stands before the one it is drawn in; the mark says so', n0.n === 1 && n0.what === 'door' && n0.mark === 'Door blocked by Table 1', n0);
  await ev(() => RP.adding.measure()); await wait(800);
  const s = await ev(() => { const q = [...document.querySelectorAll('.sheet.in')].pop(), r = [...q.querySelectorAll('.g .c')].map((x) => [...x.querySelectorAll('.t, .s')].map((y) => y.textContent).join(': ')); return { title: q.querySelector('h2').textContent, rows: r, tall: Math.min(...[...q.querySelectorAll('.g .c')].map((x) => x.getBoundingClientRect().height)), swing: RP.app.state.doorOpen != null }; });
  ok('the question: the sides it can open to, which of them the table stands before, and Not known; never the parapet\'s sides', s.title === 'Door of the staircase headroom' && s.rows.join(' | ') === 'Front: Under Table 1 | Right: Clear | Not known' && s.tall >= 44 && s.swing, s);
  const pick = async (label) => { await ev((l) => [...[...document.querySelectorAll('.sheet.in')].pop().querySelectorAll('.g .c')].find((x) => x.querySelector('.t').textContent === l).click(), label); await wait(400); await calm(); };
  await pick('Right');
  const a = await ev(() => ({ door: RP.app.state.plan.blocks.find((b) => b.kind === 'mumty').door, n: RP.app.needs().n, review: RP.report.toReview(RP.app.state.res).length, count: RP.app.state.res.count, mark: document.getElementById('statePill').getAttribute('aria-label') }));
  ok('answered with one tap: nothing required any more, the door is clear', a.door && Number.isInteger(a.door.wall) && a.n === 0 && a.review === 0 && a.count === 9 && /^Shadow-free/.test(a.mark), a);
  await ev(() => { RP.app.undo(); }); await calm();
  // the other answer: this small roof leaves the table no other place, so the design has a fault, and says it
  await ev(() => RP.adding.measure()); await wait(800); await pick('Front');
  const f = await ev(() => { RP.app.setTab('share'); return new Promise((r) => setTimeout(() => { const h = document.querySelector('#tray .bshare'); r({ mark: document.getElementById('statePill').getAttribute('aria-label'), state: h.dataset.state, head: h.querySelector('b').textContent, sub: h.querySelector('.s').textContent }); }, 700)); });
  ok('a door that the table keeps shut: on the mark over the view and at the head of the Share tab, not "Ready to send"', f.mark === 'Door blocked by Table 1' && f.state === 'review' && f.head === '1 point to review' && f.sub === 'Door blocked by Table 1', f);
  await p.locator('#tray .bshare').click(); await wait(700);
  // (the only point: straight to the door; the Checklist by the plan's menu)
  const c = await ev(() => { const q = [...document.querySelectorAll('.sheet.in')].pop(); return { title: q.querySelector('h2').textContent, text: q.innerText.replace(/\s+/g, ' ') }; });
  ok('a tap leads to the door itself, with what is wrong and its walls', c.title === 'Door' && /Door of the staircase headroom cannot open fully: Table 1 is/.test(c.text) && /WALL/i.test(c.text), c);
  await ev(() => { while (RP.ui.back()) { /* every sheet */ } RP.share.checks(); }); await wait(700);
  const k = await ev(() => { const q = [...document.querySelectorAll('.sheet.in')].pop(); return { title: q.querySelector('h2').textContent, check: (q.querySelector('[data-step="check"]') || { dataset: {} }).dataset.state, text: q.innerText.replace(/\s+/g, ' '), go: q.querySelectorAll('.issue[data-go] .chv').length }; });
  ok('in the Checklist the step Check is not done, and the line that leads to the door shows it', k.title === 'Checklist' && k.check === 'todo' && /Door of the staircase headroom cannot open fully: Table 1 is/.test(k.text) && k.go >= 1, k);
};
module.exports = { name: 'door700', seconds: 45, flow };

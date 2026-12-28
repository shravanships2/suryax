/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved. */
/* 7.0.0: a part of a shared terrace (test/fixtures/part-terrace.json: 7,200 x 6,400 at the front right corner, the roof goes on at sides 3 and 4). The building is DRAWN some metres past the
   part for the pictures. Nobody measured that: every word on the pages of the document, the message, the summary for Arka and the customer's page are read, and none is a length or an area of the
   drawn roof (the coordinator, 27 Dec: Roof dimensions printed 13,200 x 12,400 and 163.7 m2 as measured). And no picture carries an outline of the working view. */
const fs = require('fs'), path = require('path');
const flow = async (T, KIT) => {
  const { p, wait } = T, { ok, BASE } = KIT, ev = (f, a) => p.evaluate(f, a);
  const plan = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'fixtures', 'part-terrace.json'), 'utf8'));
  const calm = () => p.waitForFunction(() => { const s = RP.app.state; return s.res && !s.busy && !s.layDue && !s.shadeDue && s.res.shade && s.res.count > 0 && s.res.pending; }, null, { timeout: 90000 }).then(() => wait(300));
  await T.open(''); await ev(async (q) => { await RP.store.savePlan(q); await RP.app.openPlan(q.id); }, plan); await calm();

  // the numbers that nobody measured: the sides and the areas of the outline as it is drawn, outside and inside its parapet, unless the part has one that is the same
  const N = await ev(() => { const U = RP.units, G = RP.geo, H = RP.app.state.res.W.house, M = RP.plan.measured(H), len = (q) => q.map((_, i) => U.mm(Math.round(G.edge(q, i).len))), sq = (q) => (Math.abs(G.area(q)) / 1e6).toFixed(1);
    const own = new Set(M.sides.map((s) => U.mm(Math.round(s.len))));
    return { part: M.part, goes: M.sides.map((s) => (s.goes ? 1 : 0)).join(''), own: [...own], area: sq(M.poly), drawn: [...new Set(len(H.poly).concat(len(H.inner)))].filter((x) => !own.has(x)), areas: [sq(H.poly), sq(H.inner)] }; });
  ok('the terrace is a part of a roof: two real walls, the roof goes on at sides 3 and 4, and it is drawn larger than it was measured', N.part && N.goes === '0011' && N.own.join() === '7,200,6,400' && N.drawn.length >= 2 && !N.areas.includes(N.area), N);

  // the line round the part stands in the working view and in no picture
  const line = await ev(() => { RP.app.setTab('build'); RP.app.select(null); const S = RP.scene, seen = () => { let n = 0; S.three.scene.traverse((x) => { if (x.isMesh && x.renderOrder === 5) { let on = true; for (let q = x; q; q = q.parent) if (!q.visible) on = false; if (on) n++; } }); return n; }; const now = seen(); let shot = -1; S.shot(64, 64, () => { shot = seen(); }); return { now, shot, after: seen() }; });
  ok('the line round the part is in the working view and in no picture', line.now > 0 && line.shot === 0 && line.after === line.now, line);

  // while a place is asked for all of the drawn roof is in sight: the headroom that shades the part stands past it (from 28 Dec, morning, only the part was framed and a far corner could not be tapped); else the part fills the view
  const inSight = () => ev(async () => { await new Promise((r) => setTimeout(r, 700)); const H = RP.app.state.res.W.house, v = document.getElementById('view').getBoundingClientRect(), on = (q) => q.every((c) => { const s = RP.scene.toScreen(c[0], c[1], H.top); return s && s[0] > 0 && s[0] < v.width && s[1] > 0 && s[1] < v.height; }), w = (q) => { const x = q.map((c) => RP.scene.toScreen(c[0], c[1], H.top)[0]); return Math.max(...x) - Math.min(...x); }; return { all: on(H.poly), part: Math.round(w(H.part || H.poly)), view: v.width }; });
  await ev(() => { RP.app.setTab('build'); RP.adding.go(1); }); const idle = await inSight(); await ev(() => RP.adding.choose('mumty')); const asked = await inSight(); await ev(() => { RP.app.setMode(null); RP.adding.go(0); }); await wait(500);
  ok('a place on the roof is asked for with all of the drawn roof in sight; else the view is that of the part, a fifth larger or more', asked.all && !idle.all && idle.part > asked.part * 1.2, [idle, asked]);

  // every word of the document
  const doc = await ev(async () => {
    const P = CanvasRenderingContext2D.prototype, was = P.fillText, said = []; P.fillText = function (s, x, y) { said.push(String(s)); return was.apply(this, arguments); };
    try { const pages = await RP.doc.build(); return { pages: pages.map((q) => q.title), said }; } finally { P.fillText = was; }
  });
  const text = doc.said.join(' | '), has = (s, t) => new RegExp('(^|[^\\d,.])' + s.replace(/[.,]/g, '\\$&') + '(?![\\d,.]*\\d)').test(t), bad = (t) => N.drawn.concat(N.areas).filter((s) => has(s, t));
  ok('no word of the document is a length or an area of the drawn roof', doc.pages.includes('Roof dimensions') && doc.said.length > 200 && !bad(text).length, { pages: doc.pages, bad: bad(text) });
  ok('Roof dimensions: the area in use with its own sides, its area, the walls it has and the sides where the roof goes on', has('7,200', text) && has('6,400', text) && text.includes(N.area + ' m²') && /Side 3, rear: roof continues/.test(text) && /Side 4, left: roof continues/.test(text) && /The roof continues at sides 3, 4 \(rear, left\)/.test(text.replace(/ \| /g, ' ')) && !/no parapet on wall/i.test(text) && doc.said.filter((s) => s === 'Area in use').length >= 3, doc.said.filter((s) => /in use|continues|parapet/i.test(s)));

  // what is sent beside it
  const out = await ev(() => { const s = RP.app.state; return [RP.report.message(s.plan, RP.app.S, s.res, s.res.year || null), JSON.stringify(RP.doc.summary(s.plan, s.res))].join(' '); });
  ok('nor of the message and the summary kept in Arka', !bad(out).length, bad(out));
  // the card of the roof in the app, and Roof edge
  const card = await ev(async () => { const A = RP.app, H = A.state.res.W.house, sleep = (n) => new Promise((r) => setTimeout(r, n)); A.setTab('build'); A.select({ kind: 'block', id: H.id }); await sleep(400); const a = document.getElementById('tray').innerText; RP.build.roofEdge(H); await sleep(600); const b = [...document.querySelectorAll('.sheet.in')].pop().innerText; while (RP.ui.back()) { /* closed */ } A.select(null); return (a + ' ' + b).replace(/\s+/g, ' '); });
  ok('nor of the roof\'s own card and Roof edge, where a side that continues has no edge to set', !bad(card).length && /3 Rear · \w+ · the roof continues/i.test(card) && /1 Front · \w+ · 7,200 long/i.test(card), [bad(card), card.slice(0, 300)]);

  // the customer's page
  const D = await ev(async () => JSON.parse(JSON.stringify(await RP.linkui.pack({}))));
  await p.route('**/sample.json', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(D) }));
  await p.goto(BASE.replace(/[^/]*$/, '') + 'design.html?c=sample');
  await p.waitForFunction(() => document.body.classList.contains('ready') || document.body.classList.contains('gone'), null, { timeout: 90000 }); await wait(600);
  const page = await ev(() => ({ ready: document.body.classList.contains('ready'), text: document.body.innerText.replace(/\s+/g, ' '), gaps: [...document.querySelectorAll('[data-part=position] .four dt')].map((e) => e.innerText), pos: document.querySelector('[data-part=position]').innerText.replace(/\s+/g, ' ') }));
  // (28 Dec, the third round: and how far it stays from the lines to the other owners)
  ok('the customer\'s page: the structure\'s distance to the two real walls, by their name on his house (front, right), and to the two dividing lines; the area of the roof in use', page.ready && page.gaps.join() === 'Front,Right,Rear,Left' && (page.pos.match(/mm to the dividing line/g) || []).length === 2 && /of the roof in use/.test(page.pos) && !/inside the parapet/.test(page.pos) && !bad(page.text).length, [page.gaps, page.pos, bad(page.text)]);
};
module.exports = { name: 'part700', seconds: 60, flow };

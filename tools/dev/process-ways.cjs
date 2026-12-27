/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* 7.0.0: how a person goes about a house of process.cjs. Each way: go(P, x, o): P the person, x the house. since7: a way of the pages from 7.0.0 on.
   "form" and "quick" are the two ways of build 180, each played as someone who knows the app well would: the shortest path it has, the numbers typed in
   the order that is not refused. What the app asks is answered with what is true of the house (a distance from another wall than the one written down is
   measured again on the roof; from the printed form it has to be worked out: one stop more). */
const U = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

/* ---------- where things truly are: rectangles inside the front left corner of the roof, for a distance from any wall ---------- */
function truth(x) {
  const at = {}, L = x.roof.l, B = x.roof.w, box = { roof: [0, 0, L, B] };
  const LIT = { 500: 820, 1000: 1100, 1500: 1250, 2000: 1400 };
  for (const t of x.things) {
    const P = box[t.on || 'roof'], l = t.l || (t.litres ? LIT[t.litres] : t.kind === 'ac' ? 780 : t.kind === 'theirs' ? t.cols * 1154 - 20 : 1000), w = t.w || (t.litres ? LIT[t.litres] : t.kind === 'ac' ? 290 : t.kind === 'theirs' ? 4400 : 1000);
    const x0 = t.at[4] != null ? P[0] + t.at[4] : P[2] - t.at[2] - l, y0 = t.at[1] != null ? P[1] + t.at[1] : P[3] - t.at[3] - w;
    box[t.id] = [x0, y0, x0 + l, y0 + w]; at[t.id] = { l, w, c: [x0 + l / 2, y0 + w / 2], from: { 1: y0 - P[1], 2: P[2] - x0 - l, 3: P[3] - y0 - w, 4: x0 - P[0] } };
  }
  return at;
}
const blocks = (P) => P.p.evaluate(() => RP.app.state.plan.blocks.map((b) => ({ id: b.id, kind: b.kind, on: b.on })));
const sel = (P) => P.p.evaluate(() => (RP.app.state.sel || {}).id || null);
const made = async (P, was) => { const now = await blocks(P); return now.filter((b) => !was.some((y) => y.id === b.id)); };
/* the point of the model where a thing of the house stands, mm: its middle, on the top it stands on */
const spotOf = (P, x, tr, t, ids) => P.p.evaluate(([c, on]) => { const W = RP.app.state.res.W, H = W.house, q = H.inner || H.poly, z = on ? W.by.get(on).top : H.top; return [q[0][0] + c[0], q[0][1] + c[1], z]; }, [tr[t.id].c, t.on ? ids[t.on] : null]);
const cell = (P, label, o) => P.tap('.cards .cd', '^' + label, o);

/* ---------- build 180 ---------- */
async function newPlan(P, x) {
  P.section('New plan, lead');
  await P.tap('#newPlan'); await P.shot('leads');
  await P.tap('.c.lead', x.lead.code, { wait: 700 }); await P.shot('form');
  P.section('Roof size, floors');
  await P.tap('.wg.two .w', 'Front'); await P.num(x.roof.l);
  await P.tap('.wg.two .w', 'Side'); await P.num(x.roof.w);
}
/* the facing in degrees, as read from a compass */
async function facing(P, x) {
  P.section('House facing');
  await P.tap('#tray .cd', '^House facing'); await P.tap('.sheet button', '^Enter degrees'); await P.num(x.roof.faces);
}
/* a run of numbers (after Add, or To measure, Start): each pad is answered by what it asks. who(id) names the thing in hand */
async function run(P, x, tr, who, o) {
  for (let i = 0; i < 60; i++) {
    // the next pad of a run comes a moment after the one before has closed
    if (i) await P.p.waitForFunction(() => { const s = [...document.querySelectorAll('.sheet.in')].pop(); return s && (s.classList.contains('kpad') || /^House facing|^Direction/.test((s.querySelector('h2') || {}).textContent || '')); }, null, { timeout: 1100 }).catch(() => 0);
    await P.still(40);
    const at = await P.padOpen();
    if (!at) {
      const s = await P.p.evaluate(() => { const n = [...document.querySelectorAll('.sheet.in h2')].pop(); return n ? n.textContent : ''; });
      if (/^House facing/.test(s)) { await P.tap('.sheet button', '^Enter degrees'); await P.num(x.roof.faces); await P.still(400); continue; }
      return;
    }
    const id = await sel(P), t = who(id), b = t && tr[t.id], wall = (/wall (\d+)/i.exec(at.title) || [])[1], R = x.roof, skip = () => P.tap('.kp-k[data-key="skip"]');
    if (!t) {
      if (/^Parapet/.test(at.title)) await P.num(R.par); else if (/length/i.test(at.title)) await P.num(R.l); else if (/width/i.test(at.title)) await P.num(R.w); else await skip();
    } else if (t.nb) { if (/^Gap/.test(at.title)) { if (t.nb.gap) await P.num(t.nb.gap); else await skip(); } else await skip(); }
    else if (wall) {
      const d = b.from[wall], own = t.at[wall] != null;
      if (!own && o.paper) { P.c.stops++; P.c.mistakes++; P.note('the form has no distance from wall ' + wall + ': worked out', true); }
      if (o.skipFar && !own) await skip();
      else { const r = await P.num(Math.max(0, d), { refuse: true }); if (r.bad) { await P.tap('.kp-k[data-key="skip"]'); } }
    } else if (/^(Inside )?length/i.test(at.title) && t.l) { const r = await P.num(t.l, { refuse: true }); if (r.bad) await skip(); }
    else if (/^(Inside )?width/i.test(at.title) && t.w) { const r = await P.num(t.w, { refuse: true }); if (r.bad) await skip(); }
    else if (/^Height/.test(at.title) && t.h) await P.num(t.h);
    else await skip();
  }
}
/* the numbers of a thing that are not as they are, or only a guess yet, by the cells of its card (a grey cell is a guess) */
async function byCells(P, x, tr, t) {
  const b = tr[t.id], R = (n) => Math.max(0, n);
  for (let i = 0; i < 9; i++) {
    const row = await P.p.evaluate(() => [...document.querySelectorAll('#tray .cards .cd')].map((n) => ({ s: n.innerText.replace(/\s*\n\s*/g, ' | '), ask: n.classList.contains('ask') })));
    const num = (q) => { const m = /\| ([\d,]+)/.exec(q.s); return m ? Number(m[1].replace(/,/g, '')) : null; };
    let go = null;
    for (const q of row) {
      const w = /^From wall (\d+) /.exec(q.s), l = /^(Inside |Opening )?length \|/i.test(q.s), wi = /^(Inside |Opening )?width \|/i.test(q.s), h = /^Height( ·[^|]*)? \|/.test(q.s), want = w ? R(b.from[w[1]]) : l && t.l ? t.l : wi && t.w ? t.w : h && t.h ? t.h : null;
      if (want == null || (!q.ask && Math.abs(num(q) - want) <= 10)) continue;
      go = { label: '^' + q.s.split(' |')[0].replace(/[()+.]/g, '\\$&'), want }; break;
    }
    if (!go) return;
    await cell(P, go.label);
    if ((await P.num(go.want, { refuse: true })).bad) { await P.tap('.sheet-head .cb'); return; }
    await P.idle();
  }
}
/* a thing that landed on another top, or at other walls than its own: held and slid to where it stands */
async function toPlace(P, x, tr, t, ids, o) {
  const id = ids[t.id], q = await spotOf(P, x, tr, t, ids);
  const s = await P.p.evaluate(([id, on]) => { const w = RP.app.state.res.W.by.get(id); return { on: w.parent, c: [w.c[0], w.c[1], w.top], off: on && w.parent !== on }; }, [id, t.on ? ids[t.on] : null]);
  const names = await P.p.evaluate((id) => { const W = RP.app.state.res.W; return RP.plan.wallDists(W, W.by.get(id)).map((d) => d.i + 1); }, id);
  // on the roof the person measures from the walls the card names; the printed form has the distances from its own walls only
  if (!s.off && (!o.paper || Object.keys(t.at).every((w) => names.includes(Number(w))))) return;
  P.c.mistakes++; P.note(t.id + ' stands ' + (s.off ? 'on another top' : 'nearer to walls ' + names.join(', ')) + ': moved', true);
  // taken up onto a top it goes where the finger points on that top; along the same roof the finger keeps hold of its top
  const up = s.off ? 0 : s.c[2] - (await P.p.evaluate((on) => RP.app.state.res.W.by.get(on).top, s.on));
  const a = await P.scr(s.c), b = await P.scr([q[0], q[1], q[2] + up]);
  await P.slide(a, b, t.id + ' to its place');
}
/* the parapet of a building, all four walls (Roof edge: a chip a wall, then the height) */
async function parapet(P, x, h, card) {
  if (card) await P.tap('#tray .tile', card);
  await P.tap('.cards .cd', '^Roof edge'); await P.shot('roof-edge');
  for (let i = 0; i < 4; i++) await P.tap('.sheet .chips[data-wall="' + i + '"] .chip', '^Parapet$');
  await P.tap('.sheet [data-kv="parh"]'); await P.num(h);
  await P.tap('.sheet-head .cb');
}
const add = async (P, kind) => { const was = await blocks(P); await P.tap('#btnAdd'); await P.tap('.adt[data-kind="' + kind + '"]', null, { wait: 900 }); return was; };
async function things(P, x, tr, ids, o) {
  for (const t of x.things) {
    P.section(t.id);
    if (t.kind === 'theirs') {
      await add(P, 'theirs'); await P.shot('old-panels');
      for (let i = 3; i < t.cols; i++) await P.tap('#tray .stepper button', 'Columns: increase'); await P.idle();
      const at = await P.p.evaluate(() => { const g = RP.app.state.res.tables.find((y) => !y.ours); return [g.t.cx, g.t.cy, g.base + (g.t.back || 0)]; }), z = await P.p.evaluate(() => RP.app.state.res.W.house.inner[0]);
      await P.slide(await P.scr(at), await P.scr([z[0] + tr.old.c[0], z[1] + tr.old.c[1], at[2]]), 'the old panels to their place, by eye'); await P.idle();
      continue;
    }
    const was = await add(P, t.kind); await P.shot('added-' + t.id);
    const id = (await made(P, was)).find((b) => b.kind === t.kind).id; ids[t.id] = id;
    await run(P, x, tr, () => t, { ...o, skipFar: o.paper }); await P.idle();
    if (t.kind === 'part') {
      // as wide as the roof: the distance first, then the length, or the pad refuses it (a typed length grows to one side)
      await toPlace(P, x, tr, t, ids, o);
      await cell(P, 'From wall 4'); await P.num(0); await cell(P, 'Length|^Inside length'); await P.num(t.l); await cell(P, 'Width|^Inside width'); await P.num(t.w);
      await cell(P, 'From wall 3'); await P.num(0); await cell(P, 'Height'); await P.num(t.h); await parapet(P, x, t.par); await P.idle(); continue;
    }
    await toPlace(P, x, tr, t, ids, o); await P.idle();
    if (t.lift) { await cell(P, 'Stand height'); await P.num(t.lift); }
    if (t.ton) await P.tap('#tray .setpick button', '^' + t.ton.replace('.', '\\.'));
    await byCells(P, x, tr, t); await P.idle(); await P.shot('done-' + t.id);
  }
}
async function around(P, x, ids) {
  P.section('Buildings around');
  for (const [i, s] of Object.entries(x.side)) {
    if (!s.floors) continue;
    const chip = await P.find('#tray [data-act="neighbour"]');
    if (chip) await P.tap('#tray [data-act="neighbour"]'); else { await P.tap('#btnAdd'); await P.tap('.adt[data-kind="neighbour"]', null, { wait: 500 }); }
    await P.tap('.sheet .c', '^Wall ' + i); await P.tap('.sheet .c', '^G' + (s.floors > 1 ? '\\+' + (s.floors - 1) : '') + ' ');
    if (s.gap) { await P.tap('.sheet .c', '^Enter the gap'); await P.num(s.gap); } else await P.tap('.sheet .c', '^Adjoining');
    await P.idle(); await P.shot('building-' + i);
  }
  for (const t of x.around || []) {
    P.section(t.id);
    await add(P, t.kind); await P.shot('added-' + t.id);
    await cell(P, 'Crown'); await P.num(t.d); await cell(P, 'Height'); await P.num(t.h);
    await cell(P, 'Distance'); await P.tap('.kp-seg button', '^mm$'); await P.num(t.dist);
    await cell(P, 'Direction'); await P.tap('.sheet button', '^Enter degrees'); await P.num(t.dir); await P.idle();
  }
}

const WAYS = {
  /* the form of New plan, then Add for each thing with the numbers it asks */
  form: { async go(P, x, o) {
    const tr = truth(x), ids = {};
    await newPlan(P, x);
    await P.tap('.sheet .bt.f', '^Start$', { wait: 900 }); await P.idle(); await P.shot('plan');
    await facing(P, x); await P.idle();
    P.section('Parapet'); await parapet(P, x, x.roof.par, '^House');
    await things(P, x, tr, ids, o);
    await around(P, x, ids);
  } },
  /* Quick start: by questions, then To measure, Start for every number that is a guess */
  quick: { async go(P, x, o) {
    const tr = truth(x), ids = {};
    await newPlan(P, x);
    // the nearest direction now, or the check before sharing opens on a fault (no facing) and not on the numbers to measure
    await P.tap('.sheet .chip', '^' + ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][Math.round(x.roof.faces / 45) % 8] + '$');
    await P.tap('.sheet [data-act="quick"]', null, { wait: 1400 }); await P.idle(); await P.shot('quick');
    P.section('Quick start');
    const step = async () => { await P.idle(); await P.still(200); };
    await P.tap('[data-q="edgeenter"]'); await P.num(x.roof.par); await step();
    const first = x.things.filter((t, i) => ['mumty', 'tank', 'duct', 'ac'].includes(t.kind) && (!t.on || t.on === 'stairs') && x.things.findIndex((y) => y.kind === t.kind) === i && !x.things.some((y) => y.kind === 'part'));
    for (const t of first) { const was = await blocks(P); await P.tap('[data-q="' + t.kind + '"]'); await step(); ids[t.id] = (await made(P, was)).find((b) => b.kind === t.kind).id; }
    await P.tap('[data-act="qsnext"]'); await step();
    const nbs = {};
    for (const [i, s] of Object.entries(x.side)) {
      if (s.floors) { const was = await blocks(P); await P.tap('[data-q="sidebuilding"]'); await P.tap('[data-q="f' + s.floors + '"]'); await step(); nbs[(await made(P, was))[0].id] = { nb: s }; }
      else { await P.tap('[data-q="' + (s.road ? 'sideroad' : 'sideopen') + '"]'); await step(); }
    }
    await P.shot('quick-size'); await P.tap('[data-q="kw' + x.kw + '"]'); await P.idle(); await P.still(400); await P.tap('[data-act="qsnext"]'); await P.idle();
    const rest = x.things.filter((t) => !ids[t.id]);
    if (rest.length) await things(P, { ...x, things: rest }, tr, ids, o);
    if (await sel(P)) await P.tap('#tray .selhead .cb');
    for (const t of x.around || []) await around(P, { ...x, side: {} }, ids);
    P.section('To measure, Start');
    await P.tap('#tabs button', '^Share'); await P.tap('#tray .bshare', null, { wait: 500 }); await P.shot('to-measure');
    await P.tap('.sheet [data-act="run"]', null, { wait: 900 }); await P.shot('run');
    await run(P, x, tr, (id) => nbs[id] || x.things.find((t) => ids[t.id] === id) || null, o); await P.idle();
    // what stands on another top, and the numbers a pad refused (a thing against a wall grows over it: its place had to be typed first)
    P.section('Corrections');
    if (await sel(P)) await P.tap('#tray .selhead .cb');
    for (const t of first) {
      const id = ids[t.id], bad = await P.p.evaluate(([id, on, l, w]) => { const b = RP.app.state.res.W.by.get(id), q = b.b.pts ? RP.geo.ccw(b.b.pts) : null, e = (i) => Math.round(RP.geo.edge(q, i).len); return (on && b.parent !== on) || !!(q && l && (Math.abs(e(0) - l) > 10 || Math.abs(e(1) - w) > 10)); }, [id, t.on ? ids[t.on] : null, t.l || 0, t.w || 0]);
      if (!bad) continue;
      P.c.mistakes++; await P.tapModel(await P.p.evaluate((id) => { const w = RP.app.state.res.W.by.get(id); return [w.c[0], w.c[1], w.top]; }, id), t.id);
      await toPlace(P, x, tr, t, ids, o); await byCells(P, x, tr, t);
    }
  } },
};
module.exports = WAYS;

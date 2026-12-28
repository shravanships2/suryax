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
/* (28 Dec: a pad names the wall by its side, "From the rear wall to the water tank", or another thing in sight, "From the staircase headroom to the AC unit") the wall's number in it, or null */
const wallOf = (title) => { const n = /wall (\d+)/i.exec(title), s = /\b(front|right|rear|left)\b[^,]*?\b(wall|edge|parapet|railing|side)\b/i.exec(title.split(' to the ')[0]); return n ? Number(n[1]) : s ? { front: 1, right: 2, rear: 3, left: 4 }[s[1].toLowerCase()] : null; };
/* the true distance a pad asks for that goes from another thing of the house: the gap between the two along the axis on which they do not overlap; null where it names none */
function gapOf(title, x, tr, t) {
  const word = { mumty: /headroom/i, part: /upper floor/i, tank: /tank/i, stand: /tank/i, duct: /duct/i, ac: /AC unit/i, heater: /heater/i, room: /room/i }, from = title.split(' to the ')[0], o = x.things.find((y) => y !== t && y.on === t.on && word[y.kind] && word[y.kind].test(from));
  if (!o) return null;
  const a = tr[t.id], b = tr[o.id], g = (i, k) => Math.abs(a.c[i] - b.c[i]) - (a[k] + b[k]) / 2, gx = g(0, 'l'), gy = g(1, 'w');
  return Math.round(Math.max(gx, gy));
}
const blocks = (P) => P.p.evaluate(() => RP.app.state.plan.blocks.map((b) => ({ id: b.id, kind: b.kind, on: b.on })));
const sel = (P) => P.p.evaluate(() => (RP.app.state.sel || {}).id || null);
const made = async (P, was) => { const now = await blocks(P); return now.filter((b) => !was.some((y) => y.id === b.id)); };
/* the point of the model where a thing of the house stands, mm: its middle, on the top it stands on */
const spotOf = (P, x, tr, t, ids) => P.p.evaluate(([c, on]) => { const W = RP.app.state.res.W, H = W.house, q = H.inner || H.poly, z = on ? W.by.get(on).top : H.top; return [q[0][0] + c[0], q[0][1] + c[1], z]; }, [tr[t.id].c, t.on ? ids[t.on] : null]);
/* a thing picked as a person does: where it is seen on the model, else by its tile in the tray */
async function pickThing(P, id, name) {
  const q = await P.p.evaluate((id) => {
    const w = RP.app.state.res.W.by.get(id), bb = w.bb, r = document.getElementById('view').getBoundingClientRect();
    for (const [u, v] of [[0.5, 0.5], [0.2, 0.2], [0.8, 0.2], [0.8, 0.8], [0.2, 0.8], [0.5, 0.15], [0.5, 0.85], [0.15, 0.5], [0.85, 0.5]]) {
      const p = [bb[0] + (bb[2] - bb[0]) * u, bb[1] + (bb[3] - bb[1]) * v, w.top], s = RP.scene.toScreen(...p); if (!s) continue;
      const hit = RP.scene.pick(s[0], s[1]), n = document.elementFromPoint(r.left + s[0], r.top + s[1]); if (hit && hit.kind === 'block' && hit.id === id && n && !n.closest('button, .hd, .wl')) return p;
    } return null;
  }, id);
  if (q) {
    await P.tapModel(q, name);
    // the line of the result opens over the view by itself when a change turns it: a finger on the way to the model lands on it and is taken to Sun
    if ((await P.p.evaluate(() => RP.app.state.tab)) === 'build') return;
    P.c.mistakes++; P.note('the line of the result opened under the finger: Build again', true); await P.tap('#tabs button', '^Build');
  }
  if (await sel(P)) await P.tap('#tray .selhead .cb');
  const label = await P.p.evaluate((id) => RP.app.state.res.W.by.get(id).label, id);
  return P.tap('#tray .tile', '^' + label.replace(/[()+.]/g, '\\$&'));
}
const cell = (P, label, o) => P.tap('.cards .cd', (label[0] === '^' ? '' : '^') + label, o);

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
async function byCells(P, x, tr, t, ids, o) {
  const b = tr[t.id], R = (n) => Math.max(0, n);
  let slid = false;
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
    const r = await P.num(go.want, { refuse: true });
    // a true size is refused where the thing stands against the wall it grows towards ("At most 2,500: wall 3"): away from that wall first, then the
    // size, then back to it
    if (r.bad) {
      await P.tap('.sheet-head .cb');
      if (!/wall \d/.test(r.bad)) { if (slid || !ids) return; slid = true; await toPlace(P, x, tr, t, ids, { ...o, force: 'behind another object' }); continue; }
      const wall = (/wall (\d+)/.exec(r.bad) || [])[1], now = row.map((q) => /^From wall (\d+) \| ([\d,]+)/.exec(q.s)).find((m) => m && m[1] === wall), most = Number(((/([\d,]+):/.exec(r.bad) || [])[1] || '0').replace(/,/g, ''));
      if (!now) return;
      await cell(P, '^From wall ' + wall); await P.num(Number(now[2].replace(/,/g, '')) + Math.ceil((go.want - most) / 100) * 100);
    }
    await P.idle();
  }
}
/* a thing that landed on another top, or at other walls than its own: held and slid to where it stands */
async function toPlace(P, x, tr, t, ids, o) {
  const id = ids[t.id], q = await spotOf(P, x, tr, t, ids);
  const s = await P.p.evaluate(([id, on]) => { const W = RP.app.state.res.W, w = W.by.get(id), to = on || W.house.id; return { on: w.parent, c: [w.c[0], w.c[1], w.top], off: w.parent !== to, by: to }; }, [id, t.on ? ids[t.on] : null]);
  const names = await P.p.evaluate((id) => { const W = RP.app.state.res.W; return RP.plan.wallDists(W, W.by.get(id)).map((d) => d.i + 1); }, id);
  // on the roof the person measures from the walls the card names; the printed form has the distances from its own walls only
  if (!s.off && !o.force && (!o.paper || Object.keys(t.at).every((w) => names.includes(Number(w))))) return;
  P.c.mistakes++; P.note(t.id + ' stands ' + (s.off ? 'on another top' : o.force || 'nearer to walls ' + names.join(', ')) + ': moved', true);
  // taken up onto a top it goes where the finger points on that top; along the same roof the finger keeps hold of its top
  const up = s.off ? 0 : s.c[2] - (await P.p.evaluate((on) => RP.app.state.res.W.by.get(on).top, s.on));
  const a = await P.scr(s.c), b = await P.scr([q[0], q[1], q[2] + up]);
  await P.slide(a, b, t.id + ' to its place');
  // still on the other top (the finger let go over its edge): once more
  const to = t.on ? ids[t.on] : null, on = await P.p.evaluate((id) => RP.app.state.res.W.by.get(id).parent, id), house = await P.p.evaluate(() => RP.app.state.res.W.house.id);
  if (on !== (to || house) && !o.again) { await P.idle(); await toPlace(P, x, tr, t, ids, { ...o, again: true }); }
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
      for (let i = 3; i < t.cols; i++) await P.tap('#tray .stepper button[aria-label="Columns: increase"]'); await P.idle();
      const at = await P.p.evaluate(() => { const g = RP.app.state.res.tables.find((y) => !y.ours); return [g.t.cx, g.t.cy, g.base + (g.t.back || 0)]; }), z = await P.p.evaluate(() => RP.app.state.res.W.house.inner[0]);
      await P.slide(await P.scr(at), await P.scr([z[0] + tr.old.c[0], z[1] + tr.old.c[1], at[2]]), 'the old panels to their place, by eye'); await P.idle();
      continue;
    }
    // the same thing once more while the first is still in hand: Duplicate on its card, the shortest path the app has
    const same = x.things.find((y) => y !== t && y.kind === t.kind && y.on === t.on && y.litres && y.litres === t.litres && y.lift === t.lift && ids[y.id]);
    if (same && (await sel(P)) === ids[same.id]) {
      const was0 = await blocks(P); await P.tap('#tray .chip', '^Duplicate', { wait: 500 }); await P.idle();
      const c0 = (await made(P, was0)).find((b) => b.kind === t.kind);
      if (c0) { ids[t.id] = c0.id; await toPlace(P, x, tr, t, ids, o); await byCells(P, x, tr, t, ids, o); await P.idle(); await P.shot('done-' + t.id); continue; }
    }
    const was = await add(P, t.kind); await P.shot('added-' + t.id);
    const id = (await made(P, was)).find((b) => b.kind === t.kind).id; ids[t.id] = id;
    await run(P, x, tr, () => t, { ...o, skipFar: o.paper }); await P.idle();
    if (t.kind === 'part') {
      // as wide as the roof: to the left wall and off the rear one first, then the sizes, or the pad refuses them (a typed length grows to one side)
      const s0 = await P.p.evaluate((id) => { const W = RP.app.state.res.W, w = W.by.get(id), q = W.house.inner[0]; return [[w.c[0], w.c[1], w.top], [q[0] + (w.bb[2] - w.bb[0]) / 2, w.bb[3] - w.bb[1], q[1]]]; }, id);
      await P.slide(await P.scr(s0[0]), await P.scr([s0[1][0], s0[1][2] + x.roof.w - t.w - 500 + s0[1][1] / 2, s0[0][2]]), t.id + ' to the left wall'); await P.idle();
      await cell(P, '(Inside l|L)ength'); await P.num(t.l); await cell(P, '(Inside w|W)idth'); await P.num(t.w);
      await cell(P, 'From wall 3'); await P.num(0); await cell(P, 'Height'); await P.num(t.h); await parapet(P, x, t.par); await P.idle(); continue;
    }
    await toPlace(P, x, tr, t, ids, o); await P.idle();
    if (t.lift) { await cell(P, 'Stand height'); await P.num(t.lift); }
    if (t.ton) await P.tap('#tray .setpick button', '^' + t.ton.replace('.', '\\.'));
    await byCells(P, x, tr, t, ids, o); await P.idle(); await P.shot('done-' + t.id);
  }
}
/* back to the Build tab: a table (existing panels) in hand has the Solar tab, where nothing around the house can be added */
async function toBuild(P) {
  await P.still(300);
  if (!(await P.p.evaluate(() => RP.app.state.tab !== 'build'))) return;
  if (await sel(P)) { await P.tap('#tray .selhead .cb'); await P.still(200); }
  await P.tap('#tabs button', '^Build');
}
async function around(P, x, ids) {
  P.section('Buildings around');
  if (Object.values(x.side).some((s) => s.floors) || (x.around || []).length) await toBuild(P);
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
    // the sheet of the direction stays open under the pad: closed by hand
    await P.still(300); if (await P.p.evaluate(() => !!document.querySelector('.sheet.in'))) await P.tap('.sheet-head .cb');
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
    await P.still(400); if (await sel(P)) await P.tap('#tray .selhead .cb');
    await P.tap('#tabs button', '^Share'); await P.tap('#tray .bshare', null, { wait: 500 }); await P.shot('to-measure');
    await P.tap('.sheet [data-act="run"]', null, { wait: 900 }); await P.shot('run');
    await run(P, x, tr, (id) => nbs[id] || x.things.find((t) => ids[t.id] === id) || null, o); await P.idle();
    // what stands on another top, and the numbers a pad refused (a thing against a wall grows over it: its place had to be typed first)
    P.section('Corrections');
    if (await sel(P)) await P.tap('#tray .selhead .cb');
    for (const t of first) {
      const id = ids[t.id], bad = await P.p.evaluate(([id, on, l, w, from]) => { const b = RP.app.state.res.W.by.get(id), q = b.b.pts ? RP.geo.ccw(b.b.pts) : null, e = (i) => Math.round(RP.geo.edge(q, i).len); return (on && b.parent !== on) || !!(q && l && (Math.abs(e(0) - l) > 10 || Math.abs(e(1) - w) > 10)) || RP.plan.wallDists(RP.app.state.res.W, b).some((d) => Math.abs(d.d - Math.max(0, from[d.i + 1])) > 10); }, [id, t.on ? ids[t.on] : null, t.l || 0, t.w || 0, tr[t.id].from]);
      if (!bad) continue;
      P.c.mistakes++; await pickThing(P, id, t.id);
      await toPlace(P, x, tr, t, ids, o); await byCells(P, x, tr, t, ids, o);
    }
    for (const [id, y] of Object.entries(nbs)) if (y.nb.gap) {
      if (await sel(P)) await P.tap('#tray .selhead .cb');
      const label = await P.p.evaluate((id) => RP.app.state.res.W.by.get(id).label, id);
      await P.tap('#tray .tile', '^' + label.replace(/[()+.]/g, '\\$&')); await cell(P, '(Gap|From wall|Distance)'); await P.num(y.nb.gap); await P.idle();
    }
  } },
  /* 7.0.0: the three steps (js/adding.js): Roof, On the roof, Around. The numbers are typed as the app asks for them; a distance from another wall than the one of the form is
     measured again on the roof, or taken by "From wall N instead" from the printed form. x.roofOnly: only the part that is used, with what stands beside it put about in its place */
  steps: { since7: true, async go(P, x, o) {
    const tr = truth(x), ids = {}, R = x.roof, part = x.roofOnly ? x.area : null, H = () => P.p.evaluate(() => { const W = RP.app.state.res.W, h = W.house, q = h.part || h.inner; return { q0: q[0], top: h.top, par: h.par ? h.par.h : 0, far: h.inner.map((v) => v.slice()) }; });
    const fresh = async (was, kind) => (await made(P, was)).find((b) => b.kind === kind || (kind === 'stand' && b.kind === 'tank'));
    // the pads of a run, each by what its head asks; far: only its place counts, Done at the first one
    const answer = async (t, far) => {
      for (let i = 0; i < 12; i++) {
        await P.p.waitForFunction(() => { const s = [...document.querySelectorAll('.sheet.kpad.in')].pop(); return !!s; }, null, { timeout: 1300 }).catch(() => 0);
        const at = await P.padOpen(); if (!at) return;
        if (far) { await P.tap('.kp-k[data-key="stop"]'); return; }
        const wall = wallOf(at.title), b = tr[t.id], gap = /^From /.test(at.title) && !wall ? gapOf(at.title, x, tr, t) : null;
        if (/^Capacity/.test(at.title)) await P.num(t.litres); else if (/^Stand height/.test(at.title)) await P.num(t.lift || 0, t.lift ? {} : { keys: false, chip: 'None' });
        else if (/^Length|^Inside length/.test(at.title)) await P.num(t.l); else if (/^Width|^Inside width/.test(at.title)) await P.num(t.w); else if (/^Depth/.test(at.title)) await P.num(t.w); else if (/^Height/.test(at.title)) await P.num(t.h);
        // (28 Dec: a tree is asked by what a person on the roof sees of it; the printed form has its height from the ground)
        else if (/ above this roof$/.test(at.title)) { if (o.paper) { await P.tap('.kp-link button', '^From the ground', { asked: true }); continue; } await P.num(t.h - await P.p.evaluate(() => Math.round(RP.app.state.res.W.house.top))); }
        else if (/^Crown/.test(at.title)) await P.num(t.d); else if (/^Distance/.test(at.title)) await P.num(t.dist / 1000); else if (/^Direction/.test(at.title)) await P.num(t.dir);
        else if (wall) {
          if (o.paper && t.at[wall] == null) { const s = await P.p.evaluate(() => { const n = [...document.querySelectorAll('.sheet.kpad.in [data-act="link"]')].pop(); return n ? n.textContent : ''; }), other = wallOf(s); if (other && t.at[other] != null) { await P.tap('.kp-link button', null, { asked: true }); continue; } }
          await P.num(Math.max(0, b.from[wall]));
        } else if (gap != null) await P.num(gap); else throw new Error('a number nobody has: ' + at.title);
      }
    };
    P.section('New plan, lead');
    await P.tap('#newPlan'); await P.shot('leads'); await P.tap('.c.lead', x.lead.code, { wait: 1200 }); await P.idle(); await P.shot('roof');
    P.section('Roof');
    if (part) await P.tap('[data-pick="' + (x.things.some((t) => t.kind === 'theirs') ? 'beside' : 'part') + '"]', null, { asked: false });
    await P.tap('[data-pick="concrete"]'); await P.shot('front');
    for (const v of [part ? part.l : R.l, part ? part.w : R.w, R.par, R.faces]) await P.num(v);
    await P.idle(); await P.still(300);
    if (part) {
      P.section('Sides where the roof continues'); await P.shot('sides');
      // the sides of the part that are no edge of the roof
      const on = { 1: part.at[1] === 0, 2: part.at[2] === 0, 3: part.at[3] === 0, 4: part.at[4] === 0 };
      for (const i of [1, 2, 3, 4]) if (!on[i]) await P.tap('[data-pick="s' + (i - 1) + '"]');
      await P.shot('sides-set'); await P.tap('[data-next="on"]'); await P.still(300);
    } else if (await P.find('[data-next="part"]')) { P.section('Whole roof'); await P.tap('[data-act="full"]'); }
    for (const t of x.things) {
      if (part && t.kind === 'theirs') continue;   // outside the mapped part, lower than it: nothing of it reaches the part
      P.section(t.id);
      const same = x.things.find((y) => y !== t && y.kind === t.kind && y.on === t.on && y.litres && y.litres === t.litres && y.lift === t.lift && ids[y.id]), was = await blocks(P);
      if (same && (await sel(P)) === ids[same.id]) { await P.tap('.ad-q [data-act="copy"]', null, { wait: 500 }); await P.idle(); ids[t.id] = (await fresh(was, t.kind)).id; await P.shot('copy-' + t.id); continue; }
      const kind = t.kind === 'stand' ? 'tank' : t.kind;
      await P.tap('#tray .tile[data-kind="' + kind + '"]', null, { wait: 420 }); await P.shot('place-' + t.id);
      // put onto the headroom at once, and it stands elsewhere
      const on = await P.p.evaluate((k) => { const w = (RP.app.state.res.W.by.get((RP.app.state.sel || {}).id)); return w && w.kind === k ? w.parent : null; }, kind);
      if (on && t.on !== undefined && on !== ids[t.on] || (on && !t.on)) { await P.p.waitForFunction(() => document.querySelector('.sheet.kpad.in [data-act="link"]'), null, { timeout: 4000 }); await P.tap('.sheet.kpad.in [data-act="link"]', null, { wait: 420 }); }
      if (await P.p.evaluate(() => RP.app.state.mode === 'add')) {
        const h = await H(), b = tr[t.id], top = t.on ? await P.p.evaluate((id) => { const w = RP.app.state.res.W.by.get(id); return { q0: w.inner[0], top: w.top, par: w.par ? w.par.h : 0, l: RP.geo.edge(w.inner, 0).len, w: RP.geo.edge(w.inner, 1).len }; }, ids[t.on]) : null, S = top || { q0: h.q0, top: h.top, par: h.par, l: R.l, w: R.w };
        let q;
        if (part) { const f = h.far, xs = f.map((v) => v[0]), ys = f.map((v) => v[1]); q = [Math.min(Math.max(...xs) - 1800, h.q0[0] + b.c[0]), Math.min(Math.max(...ys) - 2800, h.q0[1] + b.c[1]), h.top]; }
        else if (t.kind === 'part') q = [S.q0[0] + S.l / 2, S.q0[1] + S.w, S.top + S.par];
        else if (['mumty', 'room'].includes(t.kind) && Object.values(t.at).filter((d) => !d).length > 1) q = [S.q0[0] + (t.at[2] === 0 ? S.l : 0), S.q0[1] + (t.at[3] === 0 ? S.w : 0), S.top + S.par];
        // a finger is not a tape: 180 and 130 mm beside the true place, so that the numbers have to be typed
        else q = [h.q0[0] + b.c[0] + (b.c[0] > S.l / 2 ? -180 : 180), h.q0[1] + b.c[1] + (b.c[1] > S.w / 2 ? -130 : 130), S.top];
        await P.tapModel(q, 'the place of ' + t.id, true);
      }
      const n = await fresh(was, t.kind); if (!n) { await P.shot('nothing'); throw new Error(t.id + ' was not placed'); } ids[t.id] = n.id;
      await P.still(250); await P.shot('numbers-' + t.id); await answer(t, !!part); await P.idle(); await P.still(200); await P.shot('done-' + t.id);
    }
    P.section('Around'); await P.tap('[data-next="around"]'); await P.still(500);
    for (const [i, s] of Object.entries(x.side)) { await P.shot('side-' + i); const up = s.floors ? s.floors - R.floors : 0; await P.tap('[data-pick="' + (s.road ? 'road' : s.open ? 'open' : up < 0 ? 'f-1' : 'f' + up) + '"]'); await P.still(200); }
    for (const [i, s] of Object.entries(x.side)) if (s.gap) {
      // beside a part of a roof the gap is asked by itself; else it is typed on the model
      if (!(await P.padOpen())) { const g = await P.p.evaluate((i) => { const n = document.querySelector('.wl[data-gap="' + i + '"]'), r = n && n.getBoundingClientRect(); return r ? [r.left + r.width / 2, r.top + r.height / 2] : null; }, i - 1); if (!g) throw new Error('no gap shown at side ' + i); P.c.taps++; P.c.stops++; P.note('tap on the gap of side ' + i, true); await P.touch('touchStart', [g]); await P.p.waitForTimeout(30); await P.touch('touchEnd', []); await P.still(300); }
      await P.num(s.gap); await P.idle();
    }
    await P.shot('around');
    for (const t of x.around || []) {
      P.section(t.id); const was = await blocks(P);
      await P.tap('#tray .tile[data-kind="' + t.kind + '"]', null, { wait: 420 });
      const q = await P.p.evaluate(([d, b]) => { const W = RP.app.state.res.W, u = RP.plan.vecOf(W, b), H = W.house, e = RP.plan.exitOf(H, u); return [e[0] + u[0] * d + 220, e[1] + u[1] * d - 160, 0]; }, [t.dist + t.d / 2, t.dir]);
      await P.shot('place-' + t.id); await P.tapModel(q, 'the place of ' + t.id, true); if (!(await fresh(was, t.kind))) throw new Error(t.id + ' was not placed');
      await answer(t); await P.idle(); await P.shot('done-' + t.id);
    }
    P.section('Panels'); await P.tap('[data-next="panels"]', null, { wait: 900 }); await P.idle();
    if (part) {
      // the things outside the part were only put in their place: what of them can change the shade the engine says now, and it is entered (a neighbour's height stays by its counted floors, as in
      // the way of build 180)
      await P.p.waitForFunction(() => RP.app.state.res && RP.app.state.res.pending, null, { timeout: 90000 }); await P.still(300); await P.shot('panels');
      const mine = () => P.p.evaluate(() => RP.app.state.res.pending.required.filter((q) => { const w = q.id && RP.app.state.res.W.by.get(q.id); return !w || w.own; }).length);
      if (await mine()) {
        P.section('Required'); await P.tap('#tabs button', '^Share'); await P.tap('[data-act="measure"]', null, { wait: 700 });
        for (let i = 0; i < 24; i++) {
          await P.p.waitForFunction(() => !!document.querySelector('.sheet.kpad.in'), null, { timeout: 1300 }).catch(() => 0);
          const at = await P.padOpen(); if (!at) break;
          const t = x.things.find((q) => (q.kind === 'mumty' && /headroom/.test(at.title)) || (q.kind === 'tank' && /tank/.test(at.title))), wall = wallOf(at.title);
          const v = !t ? null : /^Length/.test(at.title) ? t.l : /^Width/.test(at.title) ? t.w : /^Height/.test(at.title) ? t.h : wall && !t.on ? tr[t.id].from[wall] : null;
          if (v == null) await P.tap('.kp-k[data-key="skip"]'); else await P.num(v);
        }
        await P.idle();
      }
    }
  } },
};
module.exports = WAYS;
Object.defineProperty(WAYS, "truth", { value: truth, enumerable: false });   // (for process-adding.cjs)

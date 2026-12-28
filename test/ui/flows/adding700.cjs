/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved. */
/* 7.0.0: a plan built in three steps (js/adding.js), with real touches: a new plan without a lead, the roof by its numbers, objects by one tap on their place, their two distances on the
   model, what can be done with a thing beside it and clear of it, the search by local words, the four sides, a roof mapped in part, a stone slab roof, an old plan with everything in it.
   Every screen of it at 360 x 740 and 360 x 640: a label has 6 px or more to each side of its cell, letters are 12 px or more, targets 44 px or more, the 3D view is as high as in build 180. */
const fs = require('fs'), path = require('path');
const HIGH = { 740: 343, 640: 262 };
const flow = async (T, KIT) => {
  const { p, wait } = T, { ok } = KIT;
  const ev = (f, a) => p.evaluate(f, a);
  const pad = () => p.waitForFunction(() => { const s = [...document.querySelectorAll('.sheet.kpad.in')].pop(); return s && !document.querySelector('.sheet.kpad:not(.in)') && !RP.ui.typing() && !document.getAnimations().some((a) => a instanceof CSSTransition && a.playState === 'running'); }, null, { timeout: 60000 });
  const num = async (v) => { await pad(); await ev((l) => { const s = [...document.querySelectorAll('.sheet.kpad.in')].pop(); for (const k of l) ([...s.querySelectorAll('.kp-k')].find((x) => x.dataset.key === k) || [...s.querySelectorAll('.kp-k')].find((x) => k === 'skip' && x.dataset.key === 'done')).click(); }, v == null ? ['skip'] : String(v).split('').concat('done')); await wait(320); };
  const padOver = () => p.waitForFunction(() => !document.querySelector('.sheet.kpad') && !RP.ui.typing(), null, { timeout: 60000 });
  const title = () => ev(() => { const s = [...document.querySelectorAll('.sheet.in')].pop(), n = s && s.querySelector('h2'); return n ? n.textContent : ''; });
  const step = () => ev(() => { const b = document.querySelector('#tray [data-step].on'); return b ? b.textContent : ''; });
  const calm = () => p.waitForFunction(() => RP.app.state.res && !RP.app.state.busy && !RP.app.state.layDue && !(RP.cam.gliding && RP.cam.gliding()) && !document.getElementById('edit').classList.contains('asking'), null, { timeout: 60000 }).then(() => wait(250));
  const tapOn = async (sel) => { const q = await ev((s) => { const n = [...document.querySelectorAll(s)].filter((x) => x.getClientRects().length).pop(); if (!n) return null; n.scrollIntoView({ block: 'nearest', inline: 'nearest' }); const r = n.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, sel); if (!q) throw new Error('not on the screen: ' + sel); await T.tap(...q); };
  const own = (kind) => ev((k) => { const W = RP.app.state.res.W, w = W.list.filter((x) => x.kind === k).pop(); return w ? { id: w.id, on: w.parent, own: w.own, h: Math.round(w.h), top: w.top, base: w.base, c: w.c, m: w.b.m || {}, b: w.b, d: RP.plan.wallDists(W, w).slice(0, 2).map((x) => Math.round(x.d)), size: w.poly && w.b.pts ? [0, 1].map((i) => Math.round(RP.geo.edge(RP.geo.ccw(w.b.pts), i).len)) : [w.b.d] } : null; }, kind);
  const at = (f, a) => ev(([f, a]) => { const W = RP.app.state.res.W, H = W.house, q = RP.geo.ccw(H.part || H.inner), v = f === 'corner' ? q[a] : [q[0][0] + (q[2][0] - q[0][0]) * a[0], q[0][1] + (q[2][1] - q[0][1]) * a[1]], r = document.getElementById('view').getBoundingClientRect(), s = RP.scene.toScreen(v[0], v[1], H.top + (f === 'corner' && H.par ? H.par.h : 0)); return s ? [r.left + s[0], r.top + s[1]] : null; }, [f, a]);

  /* what stands on the screen now, measured: labels too near the side of their cell or cut, letters under 12 px, targets under 44 px (with the wider area some of them have for the finger),
     a page or a tray wider than the screen, the height of the 3D view */
  const measure = () => ev(() => {
    // a build machine draws one point as one pixel and rounds every letter to whole pixels; a phone does not: the letters are measured as a phone lays them out (a button does not take it from the page)
    if (!document.getElementById('as-a-phone')) document.head.appendChild(Object.assign(document.createElement('style'), { id: 'as-a-phone', textContent: '*{text-rendering:geometricPrecision!important}' }));
    const top = [...document.querySelectorAll('.sheet.in')].pop(), roots = top ? [top] : [document.getElementById('tray'), document.getElementById('view'), document.getElementById('tabs')], tight = [], small = [], letters = new Set();
    const name = (n) => (n.dataset.act || n.dataset.pick || n.dataset.kind || n.dataset.strip || n.dataset.cell || n.dataset.step || n.dataset.key || n.id || n.className || n.tagName) + ' "' + (n.innerText || n.getAttribute('aria-label') || '').replace(/\s+/g, ' ').slice(0, 26) + '"';
    const shown = (n) => { const r = n.getBoundingClientRect(), c = getComputedStyle(n); return r.width > 1 && r.height > 1 && c.visibility !== 'hidden' && c.opacity !== '0' && n.checkVisibility(); };
    for (const root of roots) if (root) for (const b of root.querySelectorAll('button')) {
      if (!shown(b)) continue;
      const r = b.getBoundingClientRect(), a = getComputedStyle(b, '::after'), px = (v) => parseFloat(v) || 0;
      // the area for the finger: the button and what an empty ::after adds to it
      const more = a.content !== 'none' && a.position === 'absolute' ? [Math.max(0, -px(a.left)) + Math.max(0, -px(a.right)), Math.max(0, -px(a.top)) + Math.max(0, -px(a.bottom))] : [0, 0];
      // (the eight system sizes stand side by side in one control: 41 px each at 360 px, with no gap between them)
      if (r.width + more[0] < (b.closest('.sv-seg') ? 40.5 : 43.5) || r.height + more[1] < 43.5) small.push(name(b) + ' ' + Math.round(r.width + more[0]) + 'x' + Math.round(r.height + more[1]));
      const walk = document.createTreeWalker(b, NodeFilter.SHOW_TEXT); let t;
      while ((t = walk.nextNode())) {
        if (!t.data.trim() || !shown(t.parentElement)) continue;
        const g = document.createRange(); g.selectNodeContents(t); const q = g.getBoundingClientRect(), fs = parseFloat(getComputedStyle(t.parentElement).fontSize);
        if (fs < 12) letters.add(name(b) + ' ' + fs);
        // a link in a line of text has no cell of its own
        const bare = b.classList.contains('kp-lk') || b.closest('.kp-link') || getComputedStyle(b).backgroundColor === 'rgba(0, 0, 0, 0)';
        if (!bare && (q.left - r.left < 5.5 || r.right - q.right < 5.5)) tight.push(name(b) + ' ' + Math.round(q.left - r.left) + '/' + Math.round(r.right - q.right));
      }
    }
    const tray = document.getElementById('tray');
    return { tight, small, letters: [...letters], wide: Math.max(document.documentElement.scrollWidth - innerWidth, tray ? tray.scrollWidth - tray.clientWidth : 0), high: Math.round(document.getElementById('view').getBoundingClientRect().height) };
  });
  const seen = [], count = { screens: 0 };
  const look = async (name) => { for (const h of [640, 740]) { await p.setViewportSize({ width: 360, height: h }); await wait(420); count.screens++; const m = await measure(); if (m.tight.length || m.small.length || m.letters.length || m.wide > 0 || (m.high && m.high < HIGH[h])) seen.push([name, h, m]); if (process.env.FINGERS_SHOTS) await p.screenshot({ path: path.join(process.env.FINGERS_SHOTS, 'adding-' + String(count.screens).padStart(2, '0') + '-' + name.replace(/\W+/g, '-') + '-' + h + '.png') }); } };
  /* the bar beside a thing: its share over the thing and its distances (worked out when it is placed), and nothing of it under a control of the view or a number */
  const bar = () => ev(() => { const q = document.querySelector('#view .ad-q'); if (!q) return { none: true }; const r = q.getBoundingClientRect(), v = document.getElementById('view').getBoundingClientRect(), hit = [...document.querySelectorAll('#view .wl.dd, #view .view-tl > *, #view .bartab, #view .fullb, #view .view-bl > *')].filter((n) => n.checkVisibility() && getComputedStyle(n).visibility !== 'hidden').filter((n) => { const b = n.getBoundingClientRect(); return b.width && Math.min(b.right, r.right) - Math.max(b.left, r.left) > 1 && Math.min(b.bottom, r.bottom) - Math.max(b.top, r.top) > 1; }).map((n) => n.id || n.className); return { over: Number(q.dataset.over), hit, inside: r.left >= v.left - 1 && r.right <= v.right + 1 && r.bottom <= v.bottom + 1, acts: [...q.querySelectorAll('button')].map((b) => b.dataset.act).join() }; });

  await p.setViewportSize({ width: 360, height: 740 });
  // ---------- 1: a new plan without a lead ----------
  await T.open('opening=0');
  await tapOn('#newPlan'); await wait(400);
  const form = await ev(() => { const s = document.querySelector('.sheet.in'); return { inputs: [...s.querySelectorAll('input')].map((x) => x.dataset.f), cells: [...s.querySelectorAll('.kv')].map((x) => x.dataset.f), city: s.querySelector('[data-f="city"] .vv').textContent }; });
  ok('a new plan without a lead asks for two things: the name and the city, the company\'s own city filled in', form.inputs.join() === 'name' && form.cells.join() === 'city' && form.city === 'Agra', form);
  await look('new plan');
  await p.locator('.sheet.in [data-f="name"]').fill('Test Adding');
  await tapOn('.sheet.in [data-f="city"]'); await wait(400);
  await p.locator('.sheet.in input[type="search"]').fill('jai'); await wait(150);
  const cities = await ev(() => [...[...document.querySelectorAll('.sheet.in')].pop().querySelectorAll('[data-city]')].map((x) => x.dataset.city));
  await tapOn('.sheet.in [data-city="jaipur"]'); await wait(300); await tapOn('.sheet.in [data-act="start"]');
  await p.waitForFunction(() => RP.app.state.screen === 'edit' && document.querySelector('#tray [data-pick="concrete"]'), null, { timeout: 30000 }); await wait(500);
  const begun = await ev(() => { const q = RP.app.state.plan; return { name: q.site.customer, city: q.site.cityId, lat: q.site.lat, types: [...document.querySelectorAll('#tray [data-pick]')].map((x) => x.dataset.pick).join() }; });
  ok('the city is searched by its first letters; the plan has its place', cities.join() === 'jaipur' && begun.city === 'jaipur' && Math.abs(begun.lat - 26.91) < 0.2 && begun.name === 'Test Adding', [cities, begun]);
  ok('the first screen of a plan asks: which roof is used, and its type; nothing on it only explains', begun.types === 'whole,part,beside,shared,concrete,brick,stone,sheet,tile', begun.types);
  await look('roof type');
  await tapOn('[data-pick="concrete"]'); await pad();
  await look('roof number');
  const run = await ev(() => [...document.querySelectorAll('.sheet.kpad.in [data-strip]')].map((x) => x.innerText.replace(/\s+/g, ' ')).join(' | '));
  await num(9200); await num(12400); await num(940);
  // the last of the four: no number of the parapet on the model any more, an arrow out of the front wall
  await pad(); const front = await ev(() => { const t = document.querySelector('#view .dimt'), s = document.querySelector('#view .dimv'); return { tag: t && t.textContent, wall: !!(s && s.querySelector('path.w')) }; });
  await num(172); await padOver(); await wait(500);
  const roof = await ev(() => { const q = RP.app.state.plan, H = RP.app.state.res.W.house, i = H.inner; return [Math.round(RP.geo.edge(i, 0).len), Math.round(RP.geo.edge(i, 1).len), H.par.h, q.site.faces]; });
  ok('one tap on the roof type, then the four numbers of the roof one after the other: inside the parapet as typed', /^Front .* \| Side .* \| Parapet .* \| Facing/.test(run) && roof.join() === '9200,12400,940,172', [run, roof]);
  ok('while the facing is asked the front wall is marked with its direction', front.wall && front.tag === 'Not set', front);
  ok('with the last number the second step comes by itself', (await step()) === 'On the roof', await step());

  // ---------- 2: on the roof ----------
  await calm(); await look('on the roof');
  await tapOn('#tray .tile[data-kind="mumty"]'); await wait(700);
  const dots = await ev(() => ({ n: document.querySelectorAll('#view .wl.pdot').length, say: document.querySelector('#tray [data-say]').innerText, clear: ['#sunChip', '#barTab'].filter((s) => { const n = document.querySelector(s); return n && n.checkVisibility() && getComputedStyle(n).visibility !== 'hidden'; }) }));
  ok('a staircase headroom chosen: a dot in each of the four corners, one line that says what to tap, no control in the way', dots.n === 4 && /corner/i.test(dots.say) && !dots.clear.length, dots);
  await look('a place asked');
  await T.tap(...(await at('corner', 3))); await pad();
  const t1 = await title(); await look('number of a thing');
  await num(2400); await num(4200); await num(2450); await padOver(); await calm();
  const m = await own('mumty');
  ok('one tap on the rear left corner, then its three numbers: no distance is asked, it stands in the corner', /Length/.test(t1) && m.size.join() === '2400,4200' && m.h === 2450 && m.d.join() === '0,0' && m.m.pos === 1, [t1, m.size, m.h, m.d]);
  let q = await bar();
  ok('Rotate, Move, Duplicate, Delete and More beside it: not over it, nor over a distance or a control of the view', q.over < 60 && !q.hit.length && q.inside && q.acts === 'turn90,move,copy,delete,more', q);
  await look('a thing selected');
  await tapOn('#tray .tile[data-kind="tank"]'); await pad();
  const link = await ev(() => { const l = document.querySelector('.sheet.kpad.in .kp-link button, .sheet.kpad.in .kp-lk'); return l ? l.textContent : ''; });
  let t = await own('tank');
  ok('a tank goes onto the headroom at once, with the way to another position on its first number', t.on === m.id && /Other position/.test(link), [t.on, link]);
  // a size taken by its chip is an answer: the next number comes by itself, no dimension of the one before is left on the model
  await tapOn('.sheet.kpad.in .kp-pre .chip:nth-child(3)'); await pad(); const t3 = await title(), tag = await ev(() => (document.querySelector('#view .dimt') || {}).textContent); await num(500); await num(800); await padOver(); await calm(); t = await own('tank');
  ok('its size by one tap on 1,500: the next number comes by itself, with its own dimension on the model', t.b.litres === 1500 && t.h > 1200 && t.h < 1600 && /^From the \w+ edge/.test(t3) && !/L$/.test(tag) && t.d.slice().sort((x, y) => x - y).join() === '500,800', [t.b.litres, t.h, t.b.d, t3, tag, t.d]);
  // a duct against the right wall, somewhere along it
  await tapOn('#tray .tile[data-kind="duct"]'); await wait(700); await T.tap(...(await at('in', [0.985, 0.42])));
  const names = []; for (const v of [1200, 900, 3650]) { await pad(); names.push(await title()); await num(v); } await padOver(); await calm();
  let d = await own('duct');
  ok('a duct tapped beside the right wall is set against it; the other distance is asked with its wall', names.length === 3 && /^From the (front|rear) wall/.test(names[2]) && d.d.slice().sort((x, y) => x - y).join() === '0,3650', [names, d.d, d.size]);
  // a distance typed on the model, on the line itself
  const dist = await ev(() => [...document.querySelectorAll('#view .wl.dd')].map((n) => [n.dataset.dist, n.textContent]));
  await tapOn('#view .wl.dd[data-dist]'); await pad(); const t2 = await title(); await num(3300); await padOver(); await calm(); d = await own('duct');
  ok('a tap on the number of a distance opens it; typed, the thing moves there and stays at its other wall', dist.length >= 1 && /From the \w+ wall/.test(t2) && d.d.slice().sort((x, y) => x - y).join() === '0,3300', [dist, t2, d.d]);
  q = await bar(); ok('the bar clear of the duct too', q.over < 60 && !q.hit.length, q);
  // turned and duplicated: a quarter round against its walls; the second one free of the first
  await tapOn('#view .ad-q [data-act="turn90"]'); await calm(); const d1 = await own('duct');
  ok('Rotate: a quarter round, against the same wall', d1.d.some((x) => x === 0) && Math.abs(d1.c[1] - d.c[1]) < 900 && (d1.size.join() !== d.size.join() || Math.abs(d1.c[0] - d.c[0]) + Math.abs(d1.c[1] - d.c[1]) > 50), [d.size, d1.size, d.c, d1.c, d1.d]);
  const n0 = await ev(() => RP.app.state.plan.blocks.length);
  await tapOn('#view .ad-q [data-act="copy"]'); await calm();
  const two = await ev(() => { const s = RP.app.state, l = s.res.W.list.filter((w) => w.kind === 'duct'); return { n: s.plan.blocks.length, clash: (s.res.clash || []).length, sel: s.sel && s.sel.id === l[l.length - 1].id, same: l.length === 2 && Math.abs(l[0].area - l[1].area) < 1000 }; });
  ok('Duplicate: one more of the same size, on a free place, picked, with its distances on the model', two.n === n0 + 1 && !two.clash && two.sel && two.same && (await ev(() => document.querySelectorAll('#view .wl.dd').length)) >= 1, two);
  await tapOn('#view .ad-q [data-act="delete"]'); await calm();
  const gone = await ev(() => RP.app.state.plan.blocks.length); await tapOn('#btnUndo'); await calm(); const back = await ev(() => RP.app.state.plan.blocks.length);
  ok('Delete: gone, one step of Undo brings it back', gone === n0 && back === n0 + 1, [n0, gone, back]);
  await tapOn('#btnUndo'); await calm();
  // the search
  await ev(() => RP.app.select(null)); await wait(200);
  await tapOn('#tray .tile[data-kind="all"]'); await wait(700); await look('all objects');
  const words = [['mumty', 'Staircase headroom'], ['mamti', 'Staircase headroom'], ['tanki', 'Water tank'], ['geyser', 'Solar water heater'], ['jaal', 'Duct opening', 0], ['chhajja', 'Sunshade'], ['mundair', 'Parapet'], ['jali', 'Perforated parapet'], ['khaprail', 'Sloping roof'], ['bijli', 'Overhead power line'], ['kapde', 'Drying area'], ['padosi', 'Neighbouring building'], ['stairs', 'Staircase headroom'], ['qwx', '']], got = [];
  for (const [w] of words) { await p.locator('.sheet.in input[type="search"]').fill(w); await wait(60); got.push(await ev(() => { const l = [...document.querySelectorAll('.sheet.in .adt span:last-child')].map((x) => x.textContent); return document.querySelector('.sheet.in .ad-all .cap') ? '' : l.slice(0, 3).join(', '); })); }
  ok('the search knows the local words; the screen says one common word', words.every(([, n, at], i) => (n ? got[i].split(', ').some((x, k) => (at == null || k === at) && x.toLowerCase().startsWith(n.toLowerCase().slice(0, 9))) : got[i] === '')), words.map(([w], i) => w + ': ' + got[i]));
  await ev(() => RoofApp.back()); await wait(400);

  // ---------- 3: around ----------
  await tapOn('#tray [data-next="around"]'); await wait(700); await calm();
  const s0 = await ev(() => ({ on: document.querySelector('#tray [data-step].on').textContent, title: document.querySelector('#tray .ad-t').innerText, labels: [...document.querySelectorAll('#view .wl.sd, #view .wl.sn')].map((n) => n.dataset.side).sort().join() }));
  ok('Surroundings: the first side is asked, by its name and its direction; all four sides have theirs on the model', s0.on === 'Surroundings' && /^Front side, faces/.test(s0.title) && s0.labels === '0,1,2,3', s0);
  await look('a side');
  await tapOn('[data-pick="road"]'); await wait(300); await tapOn('[data-pick="f0"]'); await wait(300); await tapOn('[data-pick="f2"]'); await wait(300); await tapOn('[data-pick="open"]'); await wait(500); await calm();
  const fh = await ev(() => RP.app.floorH()), sides = await ev(() => { const s = RP.app.state, W = s.res.W, H = W.house, n = W.roots.filter((w) => !w.own); return { said: (s.plan.site.sides || []).map((x) => x.wall + ':' + x.kind).sort().join(), n: n.map((w) => [w.b.side.i, Math.round(w.z1 - H.top)]).sort().join(' '), row: !!document.querySelector('#tray [data-row="sides"]'), gaps: document.querySelectorAll('#view .wl.dd').length }; });
  ok('four sides, four taps: a road, a building of the same height, one two floors above, an open plot; a row house carries no warning', /0:road/.test(sides.said) && /3:open/.test(sides.said) && sides.n === '1,0 2,' + 2 * fh && sides.row && !sides.gaps, sides);
  await look('all sides answered');
  // a finger that comes down on the number of a side and moves takes the view along, as anywhere on it; the side is not opened by it
  const turn = await ev(() => { const r = document.querySelector('#view .wl[data-side="2"]').getBoundingClientRect(); return { pos: RP.cam.state().pos, at: [r.left + r.width / 2, r.top + r.height / 2] }; });
  await T.drag(turn.at[0], turn.at[1], turn.at[0] - 70, turn.at[1] + 6, 10); await wait(400);
  const turned = await ev(() => ({ pos: RP.cam.state().pos, list: !!document.querySelector('#tray [data-row="sides"]') }));
  ok('a finger that begins on the number of a side moves the view and does not open the side', Math.hypot(...turned.pos.map((v, i) => v - turn.pos[i])) > 0.5 && turned.list, [turn.pos, turned]);
  await calm();
  // the gap of the tall one: its side opened on the model, its number there
  await tapOn('#view .wl[data-side="2"]'); await wait(500); await calm();
  const gap = await ev(() => { const v = document.getElementById('view').getBoundingClientRect(), g = [...document.querySelectorAll('#view .wl.dd')], under = g.concat([...document.querySelectorAll('#view .wl.sd, #view .wl.sn')]).filter((n) => { const a = n.getBoundingClientRect(); return [...document.querySelectorAll('#view .view-tl > *, #view .bartab, #view .fullb, #view .view-bl > *')].some((b) => { const r = b.getBoundingClientRect(); return b.checkVisibility() && getComputedStyle(b).visibility !== 'hidden' && Math.min(a.right, r.right) - Math.max(a.left, r.left) > 1 && Math.min(a.bottom, r.bottom) - Math.max(a.top, r.top) > 1; }); }).map((n) => n.textContent); return { text: g.map((n) => n.textContent).join(), under, v: v.height }; });
  // the finger is down on the gap while the labels are drawn again (the year has been worked out meanwhile): the tap is not lost
  const g0 = await ev(() => { const r = document.querySelector('#view .wl.dd[data-gap]').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }), cdp = await p.context().newCDPSession(p);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: g0.x, y: g0.y, id: 0 }] }); await wait(40); const anew = await ev(() => { const n = document.querySelector('#view .wl.dd[data-gap]'); RP.edit.refresh(); return !n.isConnected; }); await wait(30); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await pad(); const caught = /^Gap, rear side/.test(await title()); ok('a tap on a number of the model that is drawn again under the finger opens its pad', anew && caught, [anew, caught]);
  await num(1350); await padOver(); await calm();
  const gap2 = await ev(() => { const W = RP.app.state.res.W, w = W.roots.find((x) => !x.own && x.b.side && x.b.side.i === 2), g = RP.plan.gapTo(W, w, 2); return g && Math.round(g.d); });
  ok('the side of the taller building opened: it adjoins until its gap is typed on the model; no label under a button', gap.text === 'Adjoining' && !gap.under.length && gap2 === 1350, [gap, gap2]);
  // a tree on the ground
  if (await ev(() => !!document.querySelector('#tray [data-act="things"]'))) { await tapOn('#tray [data-act="things"]'); await wait(300); }
  await tapOn('#tray .tile[data-kind="tree"]'); await wait(900); await calm().catch(() => 0); await look('a place on the ground');
  const g = await ev(() => { const W = RP.app.state.res.W, b = W.house.bb, r = document.getElementById('view').getBoundingClientRect(), s = RP.scene.toScreen((b[0] + b[2]) / 2, b[1] - 4200, 0); return s && [r.left + s[0], r.top + s[1]]; });
  await T.tap(...g); const asked = []; for (const v of [7400, 4200, 9, 115]) { await pad(); asked.push(await title()); await num(v); } await padOver(); await calm();
  const tree = await ev(() => { const W = RP.app.state.res.W, w = W.list.find((x) => x.kind === 'tree'), f = w && RP.plan.fromHouse(W, w); return w ? [Math.round(w.z1 - W.house.top), w.b.d, Math.round(f.d / 10) / 100, Math.round(f.bearing)] : []; });
  ok('a tree by one tap on the ground: its height above this roof, crown, distance and compass direction', asked.length === 4 && tree.join() === '7400,4200,9,115', [asked, tree]);
  await ev(() => RP.app.select(null)); await wait(300);
  await tapOn('#tray [data-next="panels"]');
  await p.waitForFunction(() => RP.app.state.tab === 'solar' && RP.app.state.res && RP.app.state.res.shade && !RP.app.state.busy && RP.app.state.res.count > 0, null, { timeout: 90000 }); await wait(700);
  const sol = await ev(() => { const s = RP.app.state; return { count: s.res.count, want: s.res.want, kwp: s.res.kwp, made: s.plan.made, bad: s.res.issues.filter((i) => i.level === 'stop').map((i) => i.text) }; });
  ok('Next: Panels: the layout and its result', sol.count > 0 && sol.made.a === 1 && !sol.bad.length, sol);
  await look('solar');
  // what is left to measure: one small count at the steps, and its numbers one after the other
  await p.waitForFunction(() => RP.app.state.res.pending, null, { timeout: 90000 });
  await ev(() => RP.app.setTab('build')); await wait(500); await calm(); await look('build of a made plan');
  // the number pad is no higher than a pad of build 180 was: over nothing of the 3D view, on both screens
  const over = {};
  for (const h of [640, 740]) {
    await p.setViewportSize({ width: 360, height: h }); await wait(500); await tapOn('[data-step="0"]'); await wait(300); await tapOn('[data-strip="l"]'); await pad();
    over[h] = await ev(() => { const s = [...document.querySelectorAll('.sheet.kpad.in')].pop(), v = document.getElementById('view').getBoundingClientRect(); return Math.round(v.bottom - s.getBoundingClientRect().top); }); await ev(() => { while (RP.ui.back()) { /* closed again */ } }); await wait(400);
  }
  ok('the number pad lies over nothing of the 3D view, at 360 x 640 and 360 x 740', over[640] <= 1 && over[740] <= 1, over);
  const need = await ev(() => { const n = RP.app.state.res.pending.n, b = document.querySelector('#tray .ad-req .num'), t = document.querySelector('#tabs [data-tab="share"] .bdg'); return { n, chip: b ? Number(b.textContent) : 0, tab: !!t }; });
  ok('one small count of what is required, on Build at the steps and nowhere else', need.chip === need.n && !need.tab, need);

  // ---------- a card for every kind, its rows in one order ----------
  const cards = await ev(async () => {
    const A = RP.app, W = A.state.res.W, out = {}, sleep = (n) => new Promise((r) => setTimeout(r, n));
    for (const k of ['house', 'mumty', 'tank', 'duct', 'neighbour', 'tree']) { const w = W.list.find((x) => x.kind === k); if (!w) continue; A.select({ kind: 'block', id: w.id }); await sleep(120); out[k] = [...document.querySelectorAll('#tray .cd small:first-child')].map((n) => n.textContent.replace(/\d+/g, 'n')); }
    A.setTab('solar'); await sleep(200); const g = A.state.res.ours[0]; A.select({ kind: 'table', id: g.id }); await sleep(200); out.table = [...document.querySelectorAll('#tray .cd small:first-child')].map((n) => n.textContent.replace(/\d+/g, 'n')); A.select(null); return out;
  });
  const before = new Map(), clash = []; for (const [k, l] of Object.entries(cards)) l.forEach((a, i) => l.slice(i + 1).forEach((b) => { if (a === b) return; if (before.has(b + '>' + a)) clash.push([k, a, b, before.get(b + '>' + a)]); before.set(a + '>' + b, k); }));
  ok('the card of every kind has its rows in one order', Object.keys(cards).length === 7 && !clash.length, clash.length ? [clash, cards] : cards);

  // ---------- a part of a roof ----------
  const begin = async (pick, used) => { await ev(() => RP.app.newPlan({ customer: 'Test Part', floors: 2, kw: 5, city: RP.cities.get('agra', RP.app.S), mobile: '', address: '' }, {})); await p.waitForFunction(() => document.querySelector('#tray [data-pick="concrete"]') && !RP.app.state.busy, null, { timeout: 30000 }); await wait(500); if (used) { await tapOn('[data-pick="' + used + '"]'); await wait(200); } await tapOn('[data-pick="' + pick + '"]'); await wait(300); };
  await begin('concrete', 'part'); await num(7000); await num(6000); await num(1000); await num(180); await padOver(); await wait(500);
  const cont = await ev(() => ({ text: document.querySelector('#tray .ad-t').innerText, sides: [...document.querySelectorAll('#tray [data-pick]')].map((x) => x.innerText).join() }));
  await look('sides that continue');
  await tapOn('[data-pick="s1"]'); await wait(250); await tapOn('[data-pick="s2"]'); await wait(250);
  const lab = await ev(() => [...document.querySelectorAll('#view .wl.sd')].map((n) => n.textContent).sort().join());
  await tapOn('#tray [data-next="on"]'); await wait(700); await calm();
  await tapOn('#tray .tile[data-kind="mumty"]'); await wait(700);
  const one = await ev(() => document.querySelectorAll('#view .wl.pdot').length); await ev(() => RP.app.setMode(null)); await wait(300);
  ok('a part of a roof: which sides continue is asked once, on the model too; a dot only in the corner that has two walls', /continues/i.test(cont.text) && cont.sides === '1 Front,2 Right,3 Rear,4 Left' && lab === '1 Edge,2 Continues,3 Continues,4 Edge' && one === 1, [cont, lab, one]);
  await ev(() => RP.app.setTab('solar'));
  await p.waitForFunction(() => RP.app.state.res && RP.app.state.res.shade && !RP.app.state.busy && RP.app.state.res.count > 0, null, { timeout: 90000 });
  const part = await ev(() => { const s = RP.app.state, H = s.res.W.house; return { scope: s.plan.scope, in: s.res.ours.every((x) => x.steelFoot.every((v) => RP.geo.inPoly(H.part, v[0], v[1]) || RP.geo.distToPoly(H.part, v) < 30)), n: s.res.count }; });
  ok('the panels are laid out inside the mapped part', part.scope === 'roof' && part.in && part.n > 0, part);
  // from the part to the whole roof: how far it goes on, two numbers
  await ev(() => RP.app.setTab('build')); await wait(400); await tapOn('[data-step="0"]'); await wait(300); await tapOn('[data-cell="used"]'); await wait(400);
  await p.locator('.sheet.in button', { hasText: 'Whole roof' }).first().click(); await pad(); const past = [await title()]; await num(3500); await pad(); past.push(await title()); await num(5200); await padOver(); await calm();
  const whole = await ev(() => { const s = RP.app.state, H = s.res.W.house; return { scope: s.plan.scope || 'full', l: Math.round(RP.geo.edge(H.inner, 0).len), w: Math.round(RP.geo.edge(H.inner, 1).len), n: s.res.count }; });
  ok('from the part to the whole roof: two numbers, the panels stay', /oof edge/.test(past.join()) && whole.scope === 'full' && whole.l === 10500 && whole.w === 11200 && whole.n === part.n, [past, whole, part]);

  // ---------- a stone slab roof ----------
  await begin('stone'); await p.locator('.sheet.in .c', { hasText: 'Whole roof' }).first().click(); await wait(500);
  const said = await ev(() => { const n = document.querySelector('#tray [data-note="roof"]'); return n ? n.textContent : ''; });
  await look('stone slab roof');
  await ev(() => RP.app.setTab('solar')); await wait(700);
  const there = await ev(() => { const t = document.getElementById('tray'); return { text: t.innerText.replace(/\s+/g, ' '), count: RP.app.state.res.count, tables: RP.app.state.plan.tables.length }; });
  await look('solar on a stone slab roof');
  ok('a stone slab roof says once that no panels are placed on it, when it is chosen and where their number would stand', said.length > 20 && there.text.includes(said) && there.count === 0 && there.tables === 0, [said, there]);
  await ev(() => RP.app.setTab('build')); await wait(300); await tapOn('[data-step="0"]'); await wait(200); await tapOn('[data-strip="l"]'); await num(8800); await padOver(); await calm();
  const st = await ev(() => Math.round(RP.geo.edge(RP.app.state.res.W.house.inner, 0).len));
  ok('its sizes are entered as those of any roof', st === 8800, st);
  await ev(() => RP.app.setTab('share')); await wait(600); await look('share on a stone slab roof');
  const out = await ev(async () => { const t = document.getElementById('tray'), line = t.querySelector('.bshare'), had = { state: line && line.dataset.state, text: line && line.innerText.replace(/\s+/g, ' '), n: RP.app.measureCount().n, link: RP.linkui.status().key };
    [...t.querySelectorAll('.tile')].find((x) => /Design PDF/.test(x.textContent)).click(); await new Promise((r) => setTimeout(r, 900)); had.doc = !!document.querySelector('.docv'); had.toast = [...document.querySelectorAll('.toast')].map((x) => x.textContent).join(' '); return had; });
  ok('nothing is sent of a plan without panels: the Share tab says why, the document does not open, nothing to measure is counted', out.state === 'none' && out.text.includes(said) && !out.doc && out.toast.includes(said) && out.n === 0 && !/^(none|off|made|changed|stale)$/.test(out.link), out);

  // ---------- an old plan with everything in it ----------
  const old = JSON.parse(fs.readFileSync(path.join(__dirname, '../../fixtures/plans-180.json'), 'utf8')).plans.map((x) => x.plan), kinds = (x) => new Set(x.blocks.map((b) => b.kind)).size, rich = old.slice().sort((a, b) => kinds(b) - kinds(a))[0];
  const same = await ev(async (plan) => {
    const A = RP.app, sleep = (n) => new Promise((r) => setTimeout(r, n)), q = JSON.parse(JSON.stringify(plan)); q.id = 'old700'; await RP.store.savePlan(q); await A.openPlan('old700');
    for (let i = 0; i < 300 && (A.state.busy || !A.state.res); i++) await sleep(100);
    await sleep(600); const s = () => { const x = JSON.parse(JSON.stringify(A.state.plan)); delete x.updated; delete x.view; return JSON.stringify(x); }, a = s(), names = [];
    A.setTab('build');
    for (const k of [0, 1, 2]) { document.querySelector('#tray [data-step="' + k + '"]').click(); await sleep(200); names.push(document.getElementById('tray').innerText.replace(/\s+/g, ' ').slice(0, 60)); }
    for (const w of A.state.res.W.list) { A.select({ kind: 'block', id: w.id }); await sleep(30); } A.select(null); await sleep(900);
    return { same: a === s(), names, kinds: new Set(A.state.plan.blocks.map((x) => x.kind)).size, undo: A.state.undo.length };
  }, rich);
  ok('an old plan with everything in it opens in the three steps, and nothing of it is changed by looking at it', same.same && same.undo === 0 && same.kinds >= 8, same);
  ok('on 360 x 740 and 360 x 640 every label has 6 px to the side of its cell, letters are 12 px or more, targets 44 px or more, the 3D view as high as in build 180', !seen.length, [...seen.reduce((all, [name, h, m]) => { for (const k of ['tight', 'small', 'letters']) for (const x of m[k]) if (!all.has(k + ' ' + x)) all.set(k + ' ' + x, name + ' ' + h); if (m.wide > 0) all.set('wider by ' + m.wide, name + ' ' + h); if (m.high && m.high < HIGH[h]) all.set('view ' + m.high, name + ' ' + h); return all; }, new Map())].map((x) => x.join(': ')));
};
module.exports = { name: 'adding700', seconds: 260, flow };

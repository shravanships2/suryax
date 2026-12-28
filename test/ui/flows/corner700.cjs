/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved. */
/* 7.0.0, the fifth improvement round (28 Dec 2026), the reviewer's house: a corner house in Lucknow (test/fixtures/corner-house.json), first from a phone call: a plan that counts as not measured and is not
   approved, until it is measured on site; the clearance that is typed is kept; a thing that stands there is taken for correcting; no mark of the team on the customer's page. */
const fs = require('fs'), path = require('path');
const flow = async (T, KIT) => {
  const { p, wait } = T, { ok, fakeArka, arkaRoute, fakePhone, BASE } = KIT, S = fakeArka(), ev = (f, a) => p.evaluate(f, a);
  const F = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'fixtures', 'corner-house.json'), 'utf8'));
  const calm = () => p.waitForFunction(() => { const s = RP.app.state; return s.screen === 'edit' && s.res && !s.busy && !s.layDue && !s.better && s.res.shade && !(RP.cam.gliding && RP.cam.gliding()); }, null, { timeout: 90000 }).then(() => wait(250));
  const known = () => p.waitForFunction(() => RP.app.state.res.pending && RP.app.state.res.year, null, { timeout: 120000 }).then(() => wait(200));
  const tapOn = async (sel, text) => { const q = await ev(([s, t]) => { const n = [...document.querySelectorAll(s)].filter((x) => x.getClientRects().length && (!t || new RegExp(t).test(x.textContent))).pop(); if (!n) return null; n.scrollIntoView({ block: 'center' }); const r = n.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, [sel, text]); if (!q) throw new Error('nothing for ' + sel + ' ' + (text || '')); await T.tap(...q); await wait(400); };
  const sheet = () => ev(() => [...document.querySelectorAll('.sheet.in h2')].map((n) => n.textContent).pop() || '');
  await p.setViewportSize({ width: 360, height: 740 });
  await p.addInitScript(fakePhone);
  await p.addInitScript(() => { window.SURYAX_ARKA = { url: 'https://arka.test/', key: 'sb_publishable_test' }; });
  await p.route('https://arka.test/**', (route) => arkaRoute(route, S));
  await p.goto(BASE + '?opening=0'); await p.waitForFunction(() => window.RP && RP.app && RP.app.state.screen === 'login');
  await p.locator('#login input[type=tel]').fill('9811100001'); await p.locator('#login .lg-pw input').fill('arka123456'); await p.locator('#login [data-go=login]').click();
  await p.waitForFunction(() => RP.app.state.screen === 'home', null, { timeout: 20000 }); await wait(900);

  // ---------- a plan from a phone call ----------
  await tapOn('#newPlan'); await p.waitForSelector('.sheet.in .c.lead', { timeout: 20000 }); await wait(400);
  const how = () => ev(() => ({ on: (document.querySelector('.sheet.in [data-how] .on') || {}).textContent, cap: (document.querySelector('.sheet.in .pk-how .cap') || {}).textContent || '', h: Math.min(...[...document.querySelectorAll('.sheet.in [data-how] button')].map((b) => b.parentElement.getBoundingClientRect().height)) }));
  const a = await how(); await tapOn('.sheet.in [data-told="1"]'); const b = await how();
  ok('New plan: on site without a tap, by phone with one', a.on === 'On site' && !a.cap && a.h >= 44 && b.on === 'By phone' && /not measured until the site visit/.test(b.cap), [a, b]);
  await tapOn('.sheet.in .c.lead'); await wait(900);
  if (/saved plan/.test(await sheet())) await tapOn('.sheet.in .c', 'Create new plan');
  await p.waitForFunction(() => RP.app.state.screen === 'edit' && RP.app.state.plan && RP.app.state.res, null, { timeout: 30000 }); await wait(600);
  const t0 = await ev(() => ({ told: RP.app.state.plan.told, sub: document.getElementById('ttSub').textContent, q: RP.app.state.plan.q }));
  ok('the plan knows it, and its head says so', t0.told === 1 && /By phone/.test(t0.sub), t0);
  // the house as the customer told it
  await ev((F) => { RP.app.change((q) => { q.blocks = F.blocks; q.tables = F.tables; q.solar = F.solar; q.made = F.made; Object.assign(q.site, { faces: 40, facesHow: 'typed', sides: F.site.sides }); if (F.site.cityId) q.site.cityId = F.site.cityId; }, { keepPanels: true }); }, F); await calm(); await known();
  const n = await ev(() => RP.app.state.res.pending.n);
  await ev(() => RP.app.setTab('share')); await wait(500); const s1 = await ev(() => (document.querySelector('#tray .bs2, #tray .bshare') || {}).innerText.replace(/\s+/g, ' '));
  ok('every number of it is still to be measured, though all of them were typed', n >= 8 && new RegExp('^' + n + ' measurements required Details by phone').test(s1), [n, s1]);
  // the page: no approval, what it is drawn from, no mark of the team
  const page = async () => {
    await ev(() => { RP.linkui.preview(); }); await p.waitForFunction(() => RP.linkui.viewing() && RP.linkui.viewing().ready, null, { timeout: 90000 }); await wait(2500);
    const r = await ev(() => { const w = document.querySelector('.lk-page').contentWindow, d = w.document, S = w.RP.scene; const t = (q) => [...d.querySelectorAll(q)].map((x) => x.innerText.replace(/\s+/g, ' ')).join(' | '); return { approve: d.querySelectorAll('[data-act=approve]').length, bar: t('#bar .bt'), foot: t('.foot .fine'), four: t('[data-part=position] .four dd'), marks: S.workMarks(), seen: S.workMarks(true), team: t('[data-part=sun]') + t('[data-part=notes]') }; });
    await ev(() => RP.linkui.close()); await wait(400); return r;
  };
  const g1 = await page();
  ok('the design page of it has no approval and says what it was drawn from', g1.approve === 0 && /^Request a change/.test(g1.bar) && /Drawn to scale from the details given by phone\./.test(g1.foot) && !/measurements of this site/.test(g1.foot), g1);
  ok('its lengths no nearer than they were said', (g1.four.match(/[\d,]+(?= mm)/g) || []).length > 0 && (g1.four.match(/[\d,]+(?= mm)/g) || []).every((x) => Number(x.replace(/,/g, '')) % 100 === 0), g1.four);
  ok('the clearance of the power line, a mark of the team, is in the scene and not to be seen; no Table by its number', g1.marks > 0 && g1.seen === 0 && !/Table \d/.test(g1.team), g1);
  // the document: what its dimensions come from, and nothing to sign
  const paper = () => ev(async () => { const P = CanvasRenderingContext2D.prototype, was = P.fillText, said = []; P.fillText = function (t) { said.push(String(t)); return was.apply(this, arguments); }; try { const g = await RP.doc.build(); return { n: g.length, t: said.join(' ').replace(/\s+/g, ' '), cut: said.filter((x, i) => i && (/\d$/.test(said[i - 1]) && /^(× \d|(mm|m²|kWp?|W|ft)(?!\w))/.test(x) || /(^|\W)[Tt]able$/.test(said[i - 1]) && /^\d/.test(x) && said[i - 1].length > 20)).slice(0, 5) }; } finally { P.fillText = was; } });
  const d1 = await paper(), of = (t) => ({ phone: /Dimensions from the details given by phone\./.test(t), site: /Dimensions from the site survey/.test(t), sign: /Signature/i.test(t) });
  ok('the document of it says that its dimensions were given by phone, and has no box to sign', d1.n > 8 && of(d1.t).phone && !of(d1.t).site && !of(d1.t).sign, [d1.n, of(d1.t)]);
  ok('no line of it ends between a number and its unit', d1.cut.length === 0, d1.cut);
  // on site
  await tapOn('#tray [data-act="measure"]'); const h1 = await sheet(); await tapOn('.sheet.in [data-act="onsite"]'); await wait(900); await p.waitForSelector('.sheet.kpad.in', { timeout: 60000 }); await wait(300);
  const on = await ev(() => ({ told: RP.app.state.plan.told, how: RP.app.state.plan.site.facesHow, m: RP.app.state.plan.blocks.reduce((x, b) => x + Object.keys(b.m).length, 0), head: document.querySelector('.sheet.kpad.in h2').textContent, ok: [...document.querySelectorAll('.sheet.kpad.in .kp-k')].some((k) => k.dataset.key === 'ok') }));
  ok('Measure now asks once whether it is on site; then every number is asked as on any roof', h1 === 'Measure on site' && !on.told && on.how === 'chip' && on.m === 0 && on.head === 'House facing' && on.ok, [h1, on]);
  await ev(() => { while (RP.ui.back()) { /* the run ends */ } }); await wait(700);
  // measured: the page has its approval and vouches for the measurements
  await ev((F) => { RP.app.change((q) => { q.blocks = F.blocks; q.site.facesHow = 'typed'; }, { keepPanels: true }); }, F); await calm(); await known(); const g2 = await page();
  ok('measured, the page asks for the approval and says that it was drawn from the measurements', g2.approve > 0 && /^Approve design/.test(g2.bar) && /Drawn to scale from the measurements of this site/.test(g2.foot), g2);

  const d2 = await paper();
  ok('and measured, its document says the site survey and has the boxes', !of(d2.t).phone && of(d2.t).site && of(d2.t).sign, [d2.n, of(d2.t)]);

  // ---------- the clearance that is typed ----------
  await ev(() => { RP.app.select(null); RP.app.setTab('solar'); }); await wait(400);
  const cell = () => ev(() => document.querySelector('#tray [data-cell="clearance"]').innerText.replace(/\s+/g, ' ')), c0 = await cell();
  await tapOn('#tray [data-cell="clearance"]'); await wait(300); await ev(() => { const s = document.querySelector('.sheet.kpad.in'); for (const k of ['6', '0', '0', 'done']) [...s.querySelectorAll('.kp-k')].find((x) => x.dataset.key === k).click(); }); await wait(500); await calm();
  const c1 = await cell(), free = await ev(() => { const r = RP.app.state.res, q = r.W.house.inner, G = RP.geo; return { n: r.count, fit: r.ours.every((g) => g.fit.ok), least: Math.round(Math.min(...r.ours.flatMap((g) => g.fit.legs.list.reduce((a, l) => a.concat(l.sq), g.steelFoot.concat(g.foot)).flatMap((v) => q.map((_, i) => { const e = G.edge(q, i); return -((v[0] - e.a[0]) * e.n[0] + (v[1] - e.a[1]) * e.n[1]); }))))) }; });
  ok('Parapet clearance: none as it comes; 600 typed, and every table keeps it', /None Default$/.test(c0) && /600 mm This plan$/.test(c1) && free.n === 9 && free.fit && free.least >= 599, [c0, c1, free]);
  // tables that look two ways, placed so by a person: the team reads what the inverter needs
  await ev(() => { RP.app.change((q) => { q.solar.wallGap = null; q.tables = q.tables.map((t, i) => Object.assign({}, t, { az: i ? (t.az + 90) % 360 : t.az, locked: 'pos' })); }, { keepPanels: true }); RP.app.redraw(); }); await calm();
  const lay = await ev(() => document.querySelector('#tray [data-lay]').innerText.replace(/\s+/g, ' ')), two = await ev(() => RP.report.waysText(RP.app.state.res));
  const sum = await ev(() => { const n = (e) => Number(e.textContent.replace(/[^\d]/g, '')); return { of: [...document.querySelectorAll('#tray .sv-tb .sv-tr')].map((r) => n(r.querySelectorAll('.num')[2])), all: n(document.querySelector('#tray [data-gen] .num')), t: RP.solarui.tens([4335.6, 2066.1], 6401.7) }; });
  ok('the units of the tables add up to the total above them (4,340 and 2,070 stood under 6,400)', sum.of.length > 1 && sum.of.reduce((a, v) => a + v, 0) === sum.all && String(sum.t) === '4330,2070', sum);
  ok('two ways are told with their panels and what they ask of the inverter', /: one MPPT input each$/.test(two) && (lay.includes(two) || /does not fit/.test(lay)), [lay, two]);

  // ---------- a tap on a thing of that kind ----------
  await ev(() => { RP.app.setTab('build'); RP.adding.go(1); RP.adding.choose('tank'); }); await wait(1200);
  // (a place of the screen where one of the two tanks is what a finger meets)
  const at = await ev(() => { const v = document.getElementById('view'), W = RP.app.state.res.W; for (let y = 60; y < v.clientHeight - 30; y += 6) for (let x = 20; x < v.clientWidth - 60; x += 6) { const h = RP.scene.pick(x, y, { skip: (u) => u.kind === 'table' }), w = h && h.kind === 'block' ? W.by.get(h.id) : null; if (w && w.kind === 'tank' && w.own) { const r = v.getBoundingClientRect(); return { id: w.id, xy: [r.left + x + 4, r.top + y + 4], n: RP.app.state.plan.blocks.filter((z) => z.kind === 'tank').length }; } } return null; });
  await T.tap(...at.xy); await wait(800);
  const sel = await ev(() => ({ sel: RP.app.state.sel && RP.app.state.sel.id, mode: RP.app.state.mode, n: RP.app.state.plan.blocks.filter((x) => x.kind === 'tank').length }));
  ok('a tap on a tank that stands there takes it for correcting, and puts no other into it', sel.sel === at.id && sel.n === at.n && sel.mode !== 'add', [at, sel]);
};
module.exports = { name: 'corner700', seconds: 110, flow };

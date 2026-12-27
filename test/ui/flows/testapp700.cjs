/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved. */
/* 7.0.0, the build SuryaX Test (js/testapp.js): "Plans made in the test app must never break or overwrite present plans". Its Arka here answers the
   functions of request R97 (suryax_test_*) and keeps SuryaX's plans beside: at the end not one of them has changed, and none of SuryaX's own functions
   for saving, for the design link or for Google Drive was called. */
const flow = async (T, KIT) => {
  const { p, wait } = T, { ok, fakeArka, arkaRoute, fakePhone, BASE } = KIT, S = fakeArka(), calls = [], X = { plans: {}, saves: [] };
  S.host = 'design.example.in';
  const LEAD = Object.values(S.facts)[0], me = 'Gaurav Sharma', at = new Date(Date.now() - 86400000).toISOString();
  const lead = (id) => S.leads.find((l) => l.id === id);
  await p.addInitScript(fakePhone);
  await p.addInitScript(() => { window.SURYAX_ARKA = { url: 'https://arka.test/', key: 'sb_publishable_test', channel: 'next' }; });
  await p.route('https://arka.test/**', async (route) => {
    const req = route.request(), url = new URL(req.url()), fn = url.pathname.replace('/rest/v1/rpc/', '');
    if (req.method() === 'OPTIONS') return arkaRoute(route, S);
    calls.push(fn);
    if (!/^suryax_test_/.test(fn)) return arkaRoute(route, S);
    const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*' }, b = JSON.parse(req.postData() || '{}');
    const json = (status, data) => route.fulfill({ status, headers: Object.assign({ 'Content-Type': 'application/json' }, cors), body: JSON.stringify(data) }), err = (c, d) => json(400, { code: 'P0001', message: c, details: d == null ? null : String(d) });
    const row = (r, live) => Object.assign({ id: r.id, lead_id: r.lead_id, code: lead(r.lead_id).code, lead_name: lead(r.lead_id).name, version: r.version, title: r.title, summary: r.summary, updated_at: r.updated_at, updated_by: r.updated_by }, live ? { live: true } : {});
    const both = (f) => Object.values(X.plans).filter(f).map((r) => row(r)).concat(Object.values(S.plans).filter(f).map((r) => row(r, true)));
    if (fn === 'suryax_test_save') {
      if (S.plans[b.p_id]) return err('live_plan');
      const r = X.plans[b.p_id];
      if (r && (b.p_base || 0) !== r.version) return err('stale_version', r.version);
      X.plans[b.p_id] = { id: b.p_id, lead_id: b.p_lead, version: r ? r.version + 1 : 1, plan: b.p_plan, summary: b.p_summary, title: b.p_title, app: b.p_app, updated_at: new Date().toISOString(), updated_by: me };
      X.saves.push({ id: b.p_id, base: b.p_base });
      return json(200, { id: b.p_id, lead_id: b.p_lead, version: X.plans[b.p_id].version, updated_at: X.plans[b.p_id].updated_at });
    }
    if (fn === 'suryax_test_get') { const r = X.plans[b.p_id] || S.plans[b.p_id]; return r ? json(200, Object.assign(row(r, !X.plans[b.p_id]), { plan: r.plan })) : err('not_found'); }
    if (fn === 'suryax_test_mine') return json(200, both(() => true));
    if (fn === 'suryax_test_lead') return json(200, Object.assign({}, S.facts[b.p_lead], { plans: both((r) => r.lead_id === b.p_lead) }));
    return err('not_found');
  });
  const calm = () => p.waitForFunction(() => RP.app.state.screen === 'edit' && RP.app.state.res && RP.app.state.res.shade && !RP.app.state.busy && !RP.app.state.shadeDue, null, { timeout: 60000 }).then(() => wait(300));
  const flush = async () => { await p.evaluate(() => RP.app.save(true)); await wait(150); await p.evaluate(() => RP.arka.flush()); await wait(400); };
  // sent until the stand-in has it: on a slow machine the copy as it was opened can be on its way when the change is made, and the change goes a round later
  const until = async (is) => { for (let i = 0; i < 40 && !is(); i++) { await flush(); await p.waitForTimeout(250); } };
  const plan = () => p.evaluate(() => ({ id: RP.app.state.plan.id, lead: RP.app.state.plan.lead, notes: RP.app.state.plan.site.notes, panels: RP.app.state.res.count }));
  const chats = () => p.evaluate(() => window.__phone.chats);

  await p.goto(BASE + '?opening=0');
  await p.waitForFunction(() => window.RP && RP.app && RP.app.state.screen === 'login');
  ok('SuryaX Test says so on its login screen: beside the name of the app and at the foot', /^SuryaX Test\. /.test(await p.locator('#login .lg-foot').innerText()) && (await p.locator('#login .home-top .nm-t').innerText()) === 'Test' && (await p.evaluate(() => /^SuryaX Test\. /.test(RP.app.about()) && document.querySelector('#home .home-top .nm-t').textContent === 'Test')));
  // a plan of SuryaX on the lead: the standard house, saved by the present app
  S.plans['plan-live-1'] = await p.evaluate(async ([l, t]) => { const pl = RP.training.build('b1', RP.app.S); pl.id = 'plan-live-1'; pl.site.notes = 'Made in SuryaX'; pl.site.customer = l.name; return { id: 'plan-live-1', lead_id: l.id, version: 5, plan: JSON.parse(JSON.stringify(pl)), summary: { panels: 8, kwp: 4.96 }, title: l.name, app: 'SuryaX 6.21.0, build 180', updated_at: t, updated_by: 'Rajkumar Chahar' }; }, [LEAD, at]);
  const before = JSON.stringify(S.plans);
  await p.locator('#login input[type=tel]').fill('9811100001'); await p.locator('#login .lg-pw input').fill('arka123456'); await p.locator('#login [data-go=login]').click();
  await p.waitForFunction(() => RP.app.state.screen === 'home', null, { timeout: 20000 }); await wait(900);

  // ---- a plan of SuryaX is read and opened as a copy
  await p.evaluate(() => { RP.arka.plansSheet(); }); await wait(900);
  const rows = await p.evaluate(() => [...document.querySelectorAll('.sheet.in .c[data-plan]')].map((e) => [e.dataset.plan, (e.querySelector('[data-live]') || {}).textContent]));
  ok('Plans in Arka: a plan of SuryaX is marked, and none is downloaded with Download all', rows.length === 1 && rows[0][0] === 'plan-live-1' && rows[0][1] === 'SuryaX, opens as a copy' && (await p.locator('.sheet.in .bt', { hasText: 'Download all' }).count()) === 0, rows);
  await p.locator('.sheet.in .c[data-plan="plan-live-1"]').click(); await calm();
  const c1 = await plan();
  ok('it opens as a copy on the same lead, with an id of its own', c1.id !== 'plan-live-1' && /^plan-/.test(c1.id) && c1.lead.code === LEAD.code && c1.notes === 'Made in SuryaX' && c1.panels > 0, c1);
  await p.evaluate(() => RP.app.change((q) => { q.site.notes = 'Changed in SuryaX Test'; }, { keepPanels: true })); await until(() => X.plans[c1.id] && X.plans[c1.id].plan.site.notes === 'Changed in SuryaX Test');
  ok('its save goes to the plans of SuryaX Test, from nothing', !!X.plans[c1.id] && X.saves[0].base === 0 && X.plans[c1.id].plan.site.notes === 'Changed in SuryaX Test' && /^SuryaX Test /.test(X.plans[c1.id].app || ''), [X.saves, X.plans[c1.id] && X.plans[c1.id].app]);
  await T.leave(900);
  await p.evaluate(() => RP.arka.bring('plan-live-1')); await calm();
  ok('opened again, it is the copy made before', (await plan()).id === c1.id && (await plan()).notes === 'Changed in SuryaX Test', await plan());
  await T.leave(900);
  S.plans['plan-live-1'].version = 6;
  await p.evaluate(() => { RP.arka.bring('plan-live-1'); }); await wait(900);
  ok('changed in SuryaX since: the person picks the copy or the newer version', (await p.locator('.sheet.in h2').last().innerText()) === 'Changed in SuryaX');
  await p.locator('.sheet.in .c', { hasText: 'Copy version 6' }).click(); await calm();
  ok('the newer version is a copy of its own', (await plan()).id !== c1.id && (await plan()).notes === 'Made in SuryaX', await plan());
  S.plans['plan-live-1'].version = 5;
  await T.leave(900);

  // ---- a plan whose id SuryaX has (from another folder, say): never written over it
  const own = await p.evaluate(async (l) => { const pl = RP.training.build('b1', RP.app.S); pl.id = 'plan-live-1'; pl.lead = { id: l.id, code: l.code, name: l.name }; pl.site.notes = 'With the id of SuryaX'; await RP.store.savePlan(pl); await RP.app.openPlan(pl.id); return pl.id; }, LEAD);
  await calm(); await p.evaluate(() => RP.app.change((q) => { q.site.notes = 'With the id of SuryaX, changed'; }, { keepPanels: true })); await until(() => Object.values(X.plans).some((r) => r.plan.site.notes === 'With the id of SuryaX, changed'));
  const c3 = await plan();
  ok('refused by Arka, the plan goes on under an id of its own', own === 'plan-live-1' && c3.id !== 'plan-live-1' && !!X.plans[c3.id] && X.plans[c3.id].plan.site.notes === 'With the id of SuryaX, changed', [c3, X.saves]);

  // ---- a new plan: the lead's saved plans of both
  await T.leave(900);
  ok('its file under the id of before is gone from the folder: Home offers nothing to restore', (await p.evaluate(async () => (await RP.backup.missing()).length)) === 0 && !(await p.evaluate(() => RP.ui.sheetOpen())));
  await p.locator('#newPlan').click(); await wait(900);
  await p.locator('.sheet.in .c.lead').first().click(); await wait(900);
  const opts = await p.evaluate(() => { const e = [...document.querySelectorAll('.sheet.in')].pop(); return { title: e.querySelector('h2').textContent, rows: [...e.querySelectorAll('.c')].map((x) => x.innerText.replace(/\s+/g, ' ')) }; });
  ok('the lead\'s saved plans: those of SuryaX Test and, marked, that of SuryaX', /4 saved plans/.test(opts.title) && opts.rows.filter((x) => /From SuryaX, opens as a copy/.test(x)).length === 1, opts);
  await p.evaluate(() => { while (RP.ui.back()); }); await wait(400);

  // ---- the design link: made and kept on this phone
  await p.evaluate((id) => RP.app.openPlan(id), c1.id); await calm();
  await p.evaluate((l) => RP.app.change((q) => { q.site.mobile = l.phones[0]; }, { keepPanels: true }), LEAD); await calm();
  await p.evaluate(() => RP.app.setTab('share')); await wait(700);
  await p.locator('#tray [data-act="sendlink"]').click();
  await p.waitForFunction(() => window.__phone.chats.length === 1, null, { timeout: 90000 }).catch(() => null); await wait(600);
  const c = (await chats())[0], L = await p.evaluate((id) => RP.linkui.of(id), c1.id);
  ok('Send opens the chat; the message begins with what it is', !!c && /^SuryaX Test\. The link in this message does not open\./.test(c.text) && !!L && /^TEST/.test(L.code) && c.text.includes('/d/' + L.code), [c && c.text.slice(0, 90), L && L.code]);
  await p.evaluate(() => RP.linkui.open()); await wait(700);
  ok('the sheet of the link says it too', /does not open on the web/.test(await p.locator('.sheet.in [data-note="testapp"]').innerText()));
  await p.evaluate(() => { while (RP.ui.back()); }); await wait(400);
  const a = await p.evaluate(async () => { const r = await RP.linkui.answers.approve('Surya Prakash', { w: 600, h: 200, s: [[1, 1, 2, 2]] }); return { r, key: RP.linkui.status().key }; });
  ok('an approval on this phone is kept on this phone', a.r.approved && a.r.approved.name === 'Surya Prakash' && a.key === 'approved', a);
  // the PDF: not uploaded
  await p.evaluate(() => { const b = new Uint8Array(900); b.set([37, 80, 68, 70, 45]); return RP.arka.pdfShared(RP.app.state.plan, b); }); await flush();
  ok('a shared PDF does not go to Google Drive, and the plan says so', S.pdfs.length === 0 && /does not upload/.test((await p.evaluate(() => RP.arka.pdfState(RP.app.state.plan.id))).text));

  // ---- what of SuryaX was touched: nothing
  const used = [...new Set(calls)], bad = used.filter((f) => /^(roof_plan|roof_plans|design_|suryax_lead$)/.test(f) || /functions\/v1\/drive/.test(f));
  ok('not one of SuryaX\'s own functions was called', bad.length === 0 && used.includes('suryax_test_save'), used);
  ok('and its plans are the same to the last letter', JSON.stringify(S.plans) === before && S.saves.length === 0 && S.linkCalls.length === 0);
};
module.exports = { name: 'testapp700', seconds: 60, flow };

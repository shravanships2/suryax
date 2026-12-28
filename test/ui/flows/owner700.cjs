/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved. */
/* 7.0.0, the Owner account (the brief, C: "Only he can change Company settings ... For everyone else these are visible but locked ... Keep the settings in Arka, so every phone gets the
   same ones. The last copy works without a network. The lock must be on the server too, not only hidden in the app. Test it with one owner login and one employee login").
   Arka here (test/ui/standins.cjs, companySettings) refuses in the order and in the words of its migration 20261227160000_suryax_company_settings.sql. The logins are made up. */
const OWNER = ['9811100003', 'made-up-owner'], STAFF = ['9811100004', 'made-up-staff'];
const flow = async (T, KIT) => {
  const { p, wait } = T, { ok, fakeArka, arkaRoute, fakePhone, BASE } = KIT, S = fakeArka(), SHOTS = process.env.FINGERS_SHOTS;
  let down = false;                          // Arka does not answer
  S.host = 'design.example.in';
  await p.addInitScript(fakePhone);
  await p.addInitScript(() => { window.SURYAX_ARKA = { url: 'https://arka.test/', key: 'sb_publishable_test' }; });
  await p.route('https://arka.test/**', (route) => (down ? route.abort() : arkaRoute(route, S)));
  const pic = async (n) => { if (SHOTS) await p.screenshot({ path: SHOTS + '/owner700-' + n + '.png' }); };
  const at = () => p.evaluate(() => ({ screen: RP.app.state.screen, may: RP.company.may(), st: RP.company.status(), wall: RP.app.S.wallGap, item: RP.app.S.itemGap, name: (RP.app.S.company || {}).name }));
  const head = () => p.evaluate(() => { const s = [...document.querySelectorAll('.sheet.in')].pop(); return s ? { title: s.querySelector('h2').textContent, sub: (s.querySelector('.sheet-head .small') || {}).textContent || '' } : null; });
  const shut = async () => { await p.evaluate(() => { let n = 0; while (n++ < 12 && RP.ui.back()); }); await wait(300); };
  const newest = () => S.settings[S.settings.length - 1];
  const until = async (is, ms) => { for (let i = 0; i < (ms || 15000) / 100 && !is(); i++) await p.waitForTimeout(100); await wait(200); };
  const login = async ([phone, pw]) => {
    await p.waitForFunction(() => RP.app.state.screen === 'login', null, { timeout: 20000 });
    await p.locator('#login input[type=tel]').fill(phone); await p.locator('#login .lg-pw input').fill(pw); await p.locator('#login [data-go=login]').click();
    await p.waitForFunction(() => RP.app.state.screen === 'home', null, { timeout: 20000 }); await wait(900);
  };
  const part = async (key) => { await shut(); await p.evaluate((k) => RP.settings.part(k), key); await wait(450); };
  // a length in the part that is open, by the pad
  const len = async (row, v) => { await p.locator('.sheet.in [data-row="' + row + '"]').click(); await wait(350); await T.press(String(v).split('')); };
  const plan = () => p.evaluate(() => { const pl = RP.app.state.plan; return { id: pl.id, rules: pl.rules, wall: RP.app.PS().wallGap, item: pl.solar.itemGap || 0 }; });
  const makePlan = async (name) => { await shut(); await p.evaluate((n) => RP.app.newPlan({ customer: n, floors: 2, l: 9000, w: 12000, m: 1 }), name); await p.waitForFunction(() => RP.app.state.screen === 'edit' && RP.app.state.res && !RP.app.state.busy, null, { timeout: 40000 }); await wait(400); return plan(); };

  // ---- the Owner, with nothing of the company's in Arka: his phone's settings are offered once
  await p.goto(BASE + '?opening=0'); await login(OWNER);
  await p.waitForFunction(() => document.querySelector('.sheet.in [data-act="usethis"]'), null, { timeout: 15000 }).catch(() => {});
  const offer = await p.evaluate(() => [...document.querySelectorAll('.sheet.in [data-list="offer"] [data-row]')].map((e) => e.dataset.row));
  await pic('offer');
  ok('at his first login his phone\'s settings are offered for the company, part by part; nothing is in Arka before his tap', (await head() || {}).title === 'Company settings' && offer.length === 12 && S.settings.length === 0 && (await at()).may, [await head(), offer, S.settings.length]);
  await p.locator('.sheet.in [data-act="later"]').click(); await wait(500);
  await p.evaluate(() => RP.arka.check()); await wait(1200);
  ok('Not now: nothing written, and it is not asked again', S.settings.length === 0 && (await head()) === null);
  await p.evaluate(() => RP.settings.company()); await wait(450);
  ok('Company settings say that nothing is saved for the company, with the way to do it', (await head()).sub === 'Not saved for the company' && await p.locator('.sheet.in [data-act="usethis"]').count() === 1, await head());
  await p.locator('.sheet.in [data-act="usethis"]').click(); await wait(450);
  await p.locator('.sheet.in [data-list="offer"]').waitFor(); await p.locator('.sheet.in [data-act="usethis"]').last().click(); await until(() => S.settings.length === 1);
  const keys = S.settings.length ? Object.keys(newest().body.set) : [], paths = await p.evaluate(() => [].concat(...RP.company.PARTS.map((x) => x[2])));
  ok('his tap writes version 1: the company\'s settings and nothing of the phone\'s own', S.settings.length === 1 && keys.length > 25 && keys.every((k) => paths.includes(k)) && !keys.some((k) => /executive|feet|eyeH|quality|guideMode|lockHouse|awake|contrast|city$|designPage|before|unit$/.test(k)), keys);
  await wait(400);
  ok('and the screen says so: Version 1, every phone', /^Version 1 · .+ · every phone$/.test((await head()).sub), await head());
  await pic('company');

  // ---- a change goes to Arka by itself: a run of changes is one version; a plan made before keeps what it was made with
  const before = await makePlan('Before the change');
  ok('a new plan writes down the company\'s rules of that day', before.rules && before.rules.wallGap === 300 && before.rules.checkFrom === 9 && before.rules.unitsPerKwp === 1310, before.rules);
  await T.leave(700);
  await part('place'); await len('wallGap', 450); await len('itemGap', 350); await len('steelClear', 80);
  ok('while the settings are open nothing is sent', S.settings.length === 1 && (await at()).st.state === 'wait', (await at()).st);
  await shut(); await p.evaluate(() => RP.company.flush()); await until(() => S.settings.length === 2);
  ok('three changes are one version in Arka, with who made it', S.settings.length === 2 && newest().body.set.wallGap === 450 && newest().body.set.itemGap === 350 && newest().changed_by === 'Nikhil Arora' && (await at()).st.state === 'saved', [S.settings.length, newest().body.set.wallGap, (await at()).st]);
  await p.evaluate((id) => RP.app.openPlan(id), before.id); await p.waitForFunction(() => RP.app.state.screen === 'edit' && RP.app.state.res && !RP.app.state.busy, null, { timeout: 40000 }); await wait(400);
  const same = await plan();
  ok('the plan made before still has its parapet clearance', same.wall === 300 && same.rules.wallGap === 300, same);
  // Plan settings say what the company has today, and one tap takes it
  // (7.0.0: of a raised structure the two free widths are the plan's own; the company's hold where a structure is cut to size)
  await p.evaluate(() => RP.settings.plan()); await wait(450); await p.locator('.sheet.in [data-act="more"]').click(); await wait(300);
  const own = await p.evaluate(() => [...document.querySelectorAll('.sheet.in [data-back]')].map((e) => e.dataset.back + ' ' + e.querySelector('.k').textContent));
  await pic('plan');
  ok('Plan settings show the company\'s values of today where they differ', own.join('|') === 'steelClear Company: 80 mm', own);
  await p.locator('.sheet.in [data-back="steelClear"]').click(); await wait(700);
  ok('one tap takes the company\'s value into this plan', (await plan()).rules.steelClear === 80 && (await plan()).rules.wallGap === 300 && await p.locator('.sheet.in [data-back]').count() === 0, await plan());
  await shut(); await T.leave(700);
  const after = await makePlan('After the change');
  ok('a plan made after the change has the new values', after.rules.wallGap === 450 && after.rules.itemGap === 350, after.rules);
  await T.leave(700);

  // ---- without a network: the settings are there, his change waits and goes when the network is back
  await p.context().setOffline(true); await wait(300);
  await part('place'); await len('tankGap', 30); await shut(); await wait(300);
  await p.evaluate(() => RP.settings.company()); await wait(450);
  ok('without a network a change stays on this phone and the screen says so', S.settings.length === 2 && (await at()).st.state === 'wait' && /^Offline\. Saved on this phone, sent when online$/.test((await head()).sub), [await head(), (await at()).st]);
  await shut(); await p.context().setOffline(false); await until(() => S.settings.length === 3);
  ok('back online it goes to Arka by itself', S.settings.length === 3 && newest().body.set.tankGap === 30, [S.settings.length, S.settings.length && newest().body.set.tankGap]);

  // ---- another phone changed them in between: both are shown before anything is written
  const other = (set) => { const n = newest(); S.settings.push({ version: n.version + 1, body: Object.assign({}, n.body, { set: Object.assign({}, n.body.set, set) }), app_version: 'SuryaX 7.0.0', changed_by: 'Nikhil Arora', changed_at: new Date().toISOString() }); };
  other({ floorH: 3000, checkTo: 16 });
  await part('place'); await len('steelClear', 60); await shut(); await p.evaluate(() => RP.company.flush());
  await p.waitForFunction(() => document.querySelector('.sheet.in [data-list="differs"]'), null, { timeout: 15000 }).catch(() => {});
  const diff = await p.evaluate(() => [...document.querySelectorAll('.sheet.in [data-list="differs"] [data-row]')].map((e) => [e.dataset.row, ...[...e.querySelectorAll('small')].map((x) => x.textContent)]));
  await pic('differs');
  ok('a newer version of another phone: what differs is shown, both sides, and nothing is written', S.settings.length === 4 && (await head() || {}).title === 'Company settings differ' && diff.map((x) => x[0]).join() === 'Floor height,Beside columns and bracing,Shade check hours' && diff[0].slice(1).join() === 'This phone3,200 mm,Company3,000 mm', [S.settings.length, await head(), diff]);
  await p.locator('.sheet.in [data-act="mine"]').click(); await until(() => S.settings.length === 5);
  ok('Save the settings of this phone: a version of its own on top of the newer one', S.settings.length === 5 && newest().version === 5 && newest().body.set.steelClear === 60 && newest().body.set.floorH === 3200 && (await at()).st.state === 'saved', [S.settings.length, (await at()).st]);
  other({ checkTo: 16 });
  await part('place'); await len('steelClear', 70); await shut(); await p.evaluate(() => RP.company.flush());
  await p.waitForFunction(() => document.querySelector('.sheet.in [data-list="differs"]'), null, { timeout: 15000 }).catch(() => {});
  await p.locator('.sheet.in [data-act="theirs"]').click(); await wait(600);
  ok('Use the company\'s: his change goes, the newer version stands', S.settings.length === 6 && await p.evaluate(() => RP.app.S.steelClear === 60 && RP.app.S.checkTo === 16) && (await at()).st.v === 6, (await at()).st);

  // ---- what the server refuses of the Owner's own login
  const call = (fn, a) => p.evaluate(([f, x]) => RP.arka.rpc(f, x).then((r) => ({ r }), (e) => ({ code: e.code, detail: e.details || e.detail || null })), [fn, a]);
  const stale = await call('suryax_settings_set', { p_body: { v: 1, set: {} }, p_base: 2, p_app: 'x' }), bad = await call('suryax_settings_set', { p_body: null, p_base: 6, p_app: 'x' }), big = await call('suryax_settings_set', { p_body: { x: 'a'.repeat(2000001) }, p_base: 6, p_app: 'x' });
  ok('the server refuses an older version, no settings, and more than 2 MB', stale.code === 'stale_version' && bad.code === 'invalid_value' && big.code === 'too_big' && S.settings.length === 6, [stale, bad.code, big.code]);

  // ---- an employee on the same phone: the company's settings are open to read and locked
  await p.evaluate(() => RP.arka.logout()); await login(STAFF);
  ok('an employee is not asked anything about the company\'s settings', (await head()) === null && !(await at()).may);
  await p.evaluate(() => RP.settings.company()); await wait(450);
  const list = await p.evaluate(() => [...document.querySelectorAll('.sheet.in [data-list="parts"] [data-part]')].map((e) => e.dataset.part));
  ok('every part of Company settings is there, "Set by the company", without Pending setup', (await head()).sub === 'Set by the company' && list.join() === 'company,designpage,pdf,structures,panels,cities,defaults' && await p.locator('.sheet.in [data-list="pending"]').count() === 0, [await head(), list]);
  await pic('employee');
  const seen = [];
  for (const k of ['company', 'designpage', 'pdf', 'structures', 'panels', 'cities', 'defaults', 'spacing', 'inverters', 'place', 'sun', 'elec']) {
    await part(k);
    seen.push([k].concat(await p.evaluate(() => {
      const s = [...document.querySelectorAll('.sheet.in')].pop(), all = [...s.querySelectorAll('.sheet-body button,.sheet-body input,.sheet-body textarea,.sheet-body [role=button]')];
      const live = all.filter((x) => !x.disabled && x.getAttribute('aria-disabled') !== 'true' && !x.closest('[data-go]'));
      return [s.querySelector('.sheet-head .small').textContent, live.length, s.querySelector('.sheet-body').textContent.trim().length > 10];
    })));
  }
  ok('each part says "Set by the company", shows its values, and nothing in it takes a tap', seen.every((x) => x[1] === 'Set by the company' && x[2] === 0 && x[3]), seen.filter((x) => x[1] !== 'Set by the company' || x[2] || !x[3]));
  await part('place'); await pic('locked');
  const was = await at();
  await p.locator('.sheet.in [data-row="wallGap"]').click({ force: true, timeout: 3000 }).catch(() => {}); await wait(400);
  ok('a tap on a locked value opens nothing', (await head()).title === 'Clearances', await head());
  const guarded = await p.evaluate(() => { const q = RP.app.S; q.wallGap = 900; q.company = Object.assign({}, q.company, { name: 'Another company' }); RP.app.saveSettings(); return [q.wallGap, q.company.name]; });
  ok('a company value changed on this phone by any other way goes back to the company\'s with the next save', guarded[0] === was.wall && guarded[1] === was.name, guarded);
  // the lock on the server: the same call as the Owner's phone makes, with this login
  const no = await call('suryax_settings_set', { p_body: { v: 1, settings: 17, set: { wallGap: 900 } }, p_base: 6, p_app: 'x' }), got = await call('suryax_settings_get', { p_have: 0 }), none = await call('suryax_settings_get', { p_have: 6 });
  ok('the server refuses the employee\'s login: not_allowed, and nothing is written', no.code === 'not_allowed' && S.settings.length === 6 && newest().body.set.wallGap === 450, no);
  ok('reading is open to them: the newest version, and no body where the phone has it', got.r.version === 6 && got.r.body.set.wallGap === 450 && none.r.version === 6 && none.r.body === null, [got.r && got.r.version, none.r]);

  // ---- everything else is theirs
  const mine = await makePlan('Employee\'s plan');
  await p.evaluate(() => RP.settings.plan()); await wait(450); await len('itemGap', 600); await wait(300);
  ok('Plan settings: the clearance of this plan is theirs to change', (await plan()).item === 600 && (await plan()).rules.itemGap === 350 && mine.item === 0 && await p.evaluate(() => RP.app.S.itemGap) === 350, await plan());
  await shut(); await p.evaluate(() => RP.settings.phone()); await wait(450);
  await p.locator('.sheet.in [data-row="contrast"]').click(); await wait(300);
  ok('Phone settings: theirs too, and they never go to Arka', await p.evaluate(() => RP.app.S.contrast === true && document.documentElement.classList.contains('hc')) && S.settings.length === 6 && !S.settings.some((x) => 'contrast' in x.body.set));
  await p.locator('.sheet.in [data-row="contrast"]').click(); await wait(300); await shut();

  // ---- a new version reaches this phone; the plan that is open does not change by it
  other({ wallGap: 500, 'company.name': 'ST Green Energy Pvt Ltd', unitsPerKwp: 1350 });
  await p.evaluate(() => RP.arka.check()); await until(() => false, 700);
  const got2 = await at(), open = await plan();
  ok('a newer version comes with the next check: the values are the company\'s, the open plan keeps its own', got2.wall === 500 && got2.name === 'ST Green Energy Pvt Ltd' && got2.st.v === 7 && open.wall === 450 && open.rules.unitsPerKwp === 1310, [got2, open]);
  await T.leave(700);

  // ---- days without a network: the last copy
  down = true;
  await p.goto(BASE + '?opening=0'); await p.waitForFunction(() => window.RP && RP.app && RP.app.state && RP.app.state.screen === 'home', null, { timeout: 30000 }); await wait(900);
  await p.evaluate(() => RP.settings.company()); await wait(450);
  ok('Arka out of reach: the last copy is there after a restart, still locked', (await at()).wall === 500 && (await at()).st.v === 7 && (await head()).sub === 'Set by the company', await at());
  const off = await makePlan('Without a network');
  ok('and a new plan is made with it', off.rules.wallGap === 500 && off.rules.unitsPerKwp === 1350, off.rules);
  await T.leave(700);
  down = false;

  // ---- an Arka from before the company's settings: nothing is asked, nothing is broken, nothing can be changed
  S.settings = null;
  await p.evaluate(() => RP.arka.logout()); await login(OWNER); await wait(800);
  ok('an Arka without the company\'s settings yet: no question, the settings stand as they are, locked', (await head()) === null && !(await at()).may && (await at()).wall === 500, await at());
};
module.exports = { name: 'owner700', seconds: 110, flow };

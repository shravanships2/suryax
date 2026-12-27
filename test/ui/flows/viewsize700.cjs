/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved. */
/* 7.0.0: "Never make the 3D view smaller than it is today" (Bharat, 27 Dec 2026). Today: build 180, measured on 27 Dec; the 3D view is as wide as the screen and
   at least as high as here, in every tab, with a thing selected or not, with the tray raised and lowered. A build may only raise these numbers. */
const FLOOR = { '360x640': [262, 453], '360x740': [343, 553], '412x839': [404, 652] };
const flow = async (T, KIT) => {
  const { p, wait } = T, { ok } = KIT;
  await T.open('demo=1');
  await p.waitForFunction(() => RP.app.state.res && RP.app.state.res.shade && !RP.app.state.busy, null, { timeout: 60000 });
  for (const [size, [high, low]] of Object.entries(FLOOR)) {
    const [w, h] = size.split('x').map(Number);
    await p.setViewportSize({ width: w, height: h }); await wait(500);
    const seen = {}, look = async (name) => { await wait(900); const r = await p.evaluate(() => { const b = document.getElementById('view').getBoundingClientRect(); return [Math.round(b.width), Math.round(b.height)]; }); seen[name] = r; return r[0] >= w && r[1] >= (name === 'lowered' ? low : high); };
    let good = true;
    for (const t of ['build', 'solar', 'sun', 'share']) { await p.evaluate((x) => { RP.app.select(null); RP.app.trayLow(false); RP.app.setTab(x); }, t); good = (await look(t)) && good; }
    await p.evaluate(() => { RP.app.setTab('build'); RP.app.select({ kind: 'block', id: RP.app.state.plan.blocks.find((x) => x.kind === 'mumty').id }); }); good = (await look('a building selected')) && good;
    await p.evaluate(() => { RP.app.select({ kind: 'table', id: RP.app.state.plan.tables[0].id }); }); good = (await look('a table selected')) && good;
    await p.evaluate(() => { RP.app.select(null); RP.app.trayLow(true); }); good = (await look('lowered')) && good;
    await p.evaluate(() => RP.app.trayLow(false));
    ok('on a screen of ' + size + ' the 3D view is no smaller than in build 180: ' + high + ' px high, ' + low + ' with the tray lowered', good, seen);
  }
};
module.exports = { name: 'viewsize700', seconds: 45, flow };

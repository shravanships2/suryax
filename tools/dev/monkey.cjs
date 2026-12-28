// SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
/* 7.0.0: the app tapped at random on the plans of test/fixtures/plans-180.json, by somebody who reads nothing: it finds what no list of checks names. After every tap it looks for a fault of the page, a word that is none
   (NaN, undefined, null, Infinity, [object, a dash), a screen wider than the phone, a number in the plan that is none; after every 20 for work that never ends, and for a result on the screen that is not the
   one the plan gives when it is worked out anew. Each finding comes with the taps before it and a picture; --seed plays the same taps again.
     NODE_PATH=/opt/node-tools/node_modules node tools/dev/monkey.cjs [--plans "sample site,training b1"] [--steps 300] [--seed 1] [--out /tmp/monkey] [--www <folder>] [--tab build]
   It works beside another hand (its own is named monkey) and takes no lock. */
const fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const OUT = arg('out', '/tmp/monkey'), STEPS = Number(arg('steps', 300)), SEED = Number(arg('seed', 1)), PORT = '/tmp/suryax-hand-monkey.port', TAB = arg('tab', 'build');
const ALL = JSON.parse(fs.readFileSync(path.join(__dirname, '../../test/fixtures/plans-180.json'), 'utf8')).plans, pick = arg('plans', ''), file = arg('file', '');
const PLANS = file ? file.split(',').map((f) => ({ name: path.basename(f, '.json'), plan: JSON.parse(fs.readFileSync(f, 'utf8')) })) : pick ? pick.split(',').map((n) => ALL.find((x) => x.name === n.trim())).filter(Boolean) : ALL;
fs.mkdirSync(OUT, { recursive: true });
const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));
const ask = async (t) => fetch('http://127.0.0.1:' + fs.readFileSync(PORT, 'utf8') + '/', { method: 'POST', body: t }).then((x) => x.text());

/* runs in the hand: STEPS taps on what can be tapped; what is wrong comes back as a list */
const walk = async function (o) {
  let s = o.seed * 7919 + 17; const rnd = () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; }, log = [], bad = [], seen = new Set();
  // (not tapped: what ends the login or throws every plan away, what opens another app, what takes minutes: the video)
  const SKIP = /log ?out|delete all|start over|video|film|render|whatsapp|share sheet|restore|reset|change login|send again|update/i;
  const errs0 = () => count().errors.slice();
  let had = errs0().length ? errs0() : [];
  const find = async (what, extra) => {
    const key = what + '|' + (extra || '').slice(0, 80); if (seen.has(key)) return; seen.add(key);
    const n = o.name.replace(/\W+/g, '-') + '-' + o.seed + '-' + bad.length; await shot('../monkey/' + n).catch(() => 0);
    bad.push({ what, extra: (extra || '').slice(0, 300), after: log.slice(-8), shot: n });
  };
  const look = async () => {
    const e = errs0(); if (e.length !== had.length || e.join() !== had.join()) { await find('a fault of the page', e.slice(-1)[0]); had = e; }
    const r = await app(() => {
      const out = [], t = document.body.innerText || '', m = /(.{0,40})(\bNaN\b|\bundefined\b|\bnull\b|Infinity|\[object|[\u2013\u2014])(.{0,30})/.exec(t); if (m) out.push(['a word that is none', m[0].replace(/\s+/g, ' ')]);
      if (document.documentElement.scrollWidth > innerWidth + 1) out.push(['wider than the phone', String(document.documentElement.scrollWidth)]);
      const p = RP.app.state.plan, walkN = (v, at) => { if (typeof v === 'number' && !Number.isFinite(v)) out.push(['a number of the plan that is none', at]); else if (v && typeof v === 'object') for (const k of Object.keys(v)) walkN(v[k], at + '.' + k); }; if (p) walkN(p, 'plan');
      // cut off without dots, or with them in a button
      for (const e of document.querySelectorAll('button,.bt,.chip,.tt')) { if (!e.offsetParent || !e.childElementCount && !e.textContent.trim()) continue; const c = getComputedStyle(e); if (e.scrollWidth > e.clientWidth + 2 && c.overflowX !== 'auto' && c.overflowX !== 'scroll' && e.clientWidth > 0 && c.overflowX === 'hidden') { out.push(['cut off', e.textContent.replace(/\s+/g, ' ').trim().slice(0, 80)]); break; } }
      return out;
    }).catch((x) => [['the page does not answer', x.message]]);
    for (const [w, x] of r) await find(w, x);
  };
  const idle = async () => {
    const ok = await app(async () => { const st = RP.app.state; for (let i = 0; i < 300; i++) { if (st.screen !== 'edit' || !st.plan || (!st.busy && !st.layDue && !st.shadeDue)) return true; await new Promise((r) => setTimeout(r, 100)); } return JSON.stringify({ busy: st.busy, layDue: st.layDue, shadeDue: st.shadeDue, tab: st.tab, mode: st.mode }); });
    if (ok !== true) await find('work that never ends', ok);
    const d = await app(() => {
      const st = RP.app.state; if (st.screen !== 'edit' || !st.plan || !st.res || st.busy || st.layDue || st.shadeDue || RP.edit.dragging()) return null;
      const q = RP.plan.clone(st.plan), S = RP.app.S, a = st.res, b = RP.report.evaluate(q, S), f = (r) => JSON.stringify({ count: r.count, kwp: r.kwp, tables: r.tables.map((g) => [g.id, g.panels ? g.panels.length : 0, g.fit ? g.fit.ok : null, g.fit ? g.fit.why : null]) });
      return f(a) === f(b) ? null : f(a).slice(0, 140) + ' anew ' + f(b).slice(0, 140);
    }).catch((x) => 'fault: ' + x.message);
    if (d) await find('the screen has another result than the plan', d);
  };
  for (let i = 0; i < o.steps; i++) {
    const L = (await list()).filter((x) => !x.dis && !SKIP.test(x.t || x.k)), r = rnd(), pad = L.filter((x) => /^(\d|00|dot|next|ok|del|clr|skip)$/.test(x.k)), here = await app(() => [RP.app.state.screen, !!document.querySelector('.sheet.in'), RP.app.state.tab]);
    if (here[0] !== 'edit' && !here[1]) { log.push('(open again)'); await app(async (q) => { for (const e of document.querySelectorAll('.sheet.in')) e.remove(); await RP.app.openPlan(q[0]); RP.app.setTab(q[1]); }, [o.id, o.tab]); await wait(400); continue; }
    if (pad.length > 8 && r < 0.75) { const k = pad[Math.floor(rnd() * pad.length)]; log.push('key ' + (k.t || k.k)); await touch('touchStart', [[k.b[0], k.b[1]]]); await touch('touchEnd', []); await wait(40); }
    else if (r < 0.1 && !here[1]) { const a = [40 + rnd() * 280, 110 + rnd() * 240]; log.push('view ' + a.map(Math.round)); await touch('touchStart', [a]); await wait(40); await touch('touchEnd', []); await wait(160); }
    else if (r < 0.16 && !here[1]) { const a = [60 + rnd() * 240, 130 + rnd() * 200], b = [60 + rnd() * 240, 130 + rnd() * 200]; log.push('drag ' + a.map(Math.round) + ' to ' + b.map(Math.round)); await drag(a, b, 160); }
    else if (r < 0.2) { log.push('Back'); await app(() => RP.app.back()); await wait(200); }
    else if (L.length) { const x = L[Math.floor(rnd() * L.length)]; log.push((x.t || '(' + x.k + ')').slice(0, 40)); await touch('touchStart', [[x.b[0], x.b[1]]]); await wait(35); await touch('touchEnd', []); await wait(150); }
    await look();
    if (i % 20 === 19) await idle();
    if (bad.length > 14) break;
  }
  return JSON.stringify({ steps: o.steps, bad });
};

(async () => {
  if (fs.existsSync(PORT)) { await ask('stop').catch(() => 0); fs.rmSync(PORT, { force: true }); }
  const kid = spawn(process.execPath, [path.join(__dirname, 'hand.cjs'), 'start'], { env: Object.assign({}, process.env, { HAND: 'monkey', W: arg('w', '360'), H: arg('h', '740'), DPR: '1', SHOTS: path.join(OUT, '..', 'monkey-shots'), LEAD: '{"name":"Test Agra","city":"Agra"}' }, arg('www', '') ? { WWW: path.resolve(arg('www', '')) } : {}), stdio: 'ignore' });
  for (let i = 0; i < 120 && !fs.existsSync(PORT); i++) await sleep(500);
  await ask('await login()'); let n = 0;
  for (const x of PLANS) {
    const open = await ask('return app(async (t) => { const A = RP.app, p = JSON.parse(t[0]); for (const s of document.querySelectorAll(".sheet.in")) s.remove(); p.id = t[2]; await RP.store.savePlan(p); await A.openPlan(p.id); A.setTab(t[1]); await new Promise((r) => setTimeout(r, 900)); return A.state.screen; }, ' + JSON.stringify([JSON.stringify(x.plan), TAB, 'monkey' + (++n)]) + ')');
    // (a hundred steps a question: an answer that takes more than five minutes is given up on by node)
    const t0 = Date.now(), q = { bad: [] }, said = new Set();
    for (let done = 0, k = 0; done < STEPS && q.bad.length < 15; done += 100, k++) {
      const r = await ask('const f = ' + walk.toString() + '; return f(' + JSON.stringify({ seed: (SEED + n) * 100 + k, steps: Math.min(100, STEPS - done), name: x.name, tab: TAB, id: 'monkey' + n }) + ')').catch((e) => 'gone: ' + e.message);
      let one; try { one = JSON.parse(r).bad; } catch (e) { one = [{ what: 'the walk ended', extra: r.slice(0, 300), after: [] }]; }
      for (const y of one) { const w = y.what + '|' + y.extra.slice(0, 80); if (!said.has(w)) { said.add(w); q.bad.push(y); } }
    }
    console.log(`${x.name} (${open}): ${STEPS} steps in ${Math.round((Date.now() - t0) / 1000)} s, ${q.bad.length} findings`);
    for (const b of q.bad) console.log('   ' + b.what + ': ' + b.extra + '\n      after: ' + b.after.join(' > ') + (b.shot ? '   [' + b.shot + ']' : ''));
  }
  await ask('stop').catch(() => 0); kid.kill(); process.exit(0);
})();

// SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
/* 7.0.0: the app in a phone-size Chrome that stays open and is worked by hand from the command line, one step at a time, as a person on a roof would: what is on the
   screen is listed, one thing is tapped, the next screen is looked at. For the improvement rounds and for finding a fault step by step.
     NODE_PATH=/opt/node-tools/node_modules node tools/dev/hand.cjs start [port] &        (W=360 H=740 DPR=2 LEAD='{"name":"...","city":"..."}' WWW=<folder> in front)
     node tools/dev/hand.cjs 'await tap("New plan")' ['await shot("home")' ...]            each argument is run in turn; what it returns is printed
     node tools/dev/hand.cjs stop
   Two at once: HAND=<name> in front of every one of these lines. It takes no lock (/tmp/suryax-heavy.lock).
   Words of the hand: tap(what) (a text on the screen, a css selector, or [x, y]), hold(x, y), drag([x, y], [x, y], ms), pinch(k), keys("3200") (the number pad), type(selector, text), login(),
   see() (what can be tapped now, with its place), top() (the text of the sheet, tray or screen on top), shot(name), wait(ms), app(fn, arg) (runs in the page), count() (taps, digits, drags, seconds so far).
   Arka is a stand-in that knows one lead (LEAD) and keeps plans as SuryaX Test does; WhatsApp is not there: messages are kept in window.__sent. */
const http = require('http'), fs = require('fs'), path = require('path');
const PORTF = '/tmp/suryax-hand' + (process.env.HAND ? '-' + process.env.HAND.replace(/[^\w]/g, '') : '') + '.port', args = process.argv.slice(2);
if (args[0] !== 'start') {
  const port = fs.existsSync(PORTF) ? Number(fs.readFileSync(PORTF, 'utf8')) : 0;
  if (!port) { console.error('not started: node tools/dev/hand.cjs start &'); process.exit(1); }
  (async () => { for (const a of args) { const r = await fetch('http://127.0.0.1:' + port + '/', { method: 'POST', body: a }).then((x) => x.text()).catch((e) => 'gone: ' + e.message); console.log(r); if (/^ERROR/.test(r)) process.exit(1); } })();
} else (async () => {
  // one hand at a time by that name: a second one took over the port file of the first, which was then worked by two people at once
  if (fs.existsSync(PORTF) && await fetch('http://127.0.0.1:' + fs.readFileSync(PORTF, 'utf8') + '/', { method: 'POST', body: "'here'" }).then((x) => x.ok).catch(() => false)) { console.error('a hand is at work already: put HAND=<another name> in front of this and of every call, or stop that one'); process.exit(1); }
  const { companySettings } = require('../../test/ui/standins.cjs'), set = { settings: [], settingsCalls: [] };
  const { chromium } = require('playwright'), www = path.resolve(process.env.WWW || path.join(__dirname, '../../www')), SHOTS = process.env.SHOTS || '/tmp/hand', W = Number(process.env.W || 360), H = Number(process.env.H || 740);
  fs.mkdirSync(SHOTS, { recursive: true });
  const TYPE = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', json: 'application/json', png: 'image/png', jpg: 'image/jpeg', ttf: 'font/ttf', mp3: 'audio/mpeg', m4a: 'audio/mp4' };
  const files = http.createServer((q, r) => { const f = path.join(www, path.normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)).replace(/^[/\\]+/, '') || 'index.html'); if (!f.startsWith(www) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPE[f.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
  await new Promise((ok) => files.listen(0, '127.0.0.1', ok));
  // ---- the stand-in of Arka
  const L = Object.assign({ id: '0b8c6a52-1111-4c3e-9d1a-0000000000a1', code: 'AG2101', name: 'Sample customer', phone: '9811100101', area: '', address: '', city: 'Agra', floors: 2, kw: 5 }, JSON.parse(process.env.LEAD || '{}')), today = new Date(); today.setHours(11, 30, 0, 0);
  const lead = { id: L.id, code: L.code, name: L.name, phone: L.phone, area: L.area, address: L.address, city: L.city, lat: L.lat || null, lng: L.lng || null, stage: 'visit', status: 'open', visit_today: today.toISOString() }, plans = {}, calls = [];
  const me = { staff_id: 's1', name: 'Gaurav Sharma', phone: '9811100001', active: true, use: true, settings: process.env.OWNER === '1', manage: process.env.OWNER === '1', settings_version: 0, design_page: '' };
  const arka = async (route) => {
    const q = route.request(), u = new URL(q.url()), cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': '*' };
    if (q.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors });
    const json = (s, d) => route.fulfill({ status: s, headers: Object.assign({ 'Content-Type': 'application/json' }, cors), body: JSON.stringify(d) }), b = q.postData() ? JSON.parse(q.postData()) : {}, fn = u.pathname.split('/').pop(); calls.push(fn);
    if (fn === 'token') return json(200, { access_token: 'a', refresh_token: 'r', expires_in: 86400, token_type: 'bearer', user: { id: 'u1', user_metadata: {} } });
    if (fn === 'suryax_me') return json(200, Object.assign({}, me, { settings_version: set.settings.length ? set.settings[set.settings.length - 1].version : 0 }));
    if (fn === 'suryax_leads') return json(200, [Object.assign({}, lead, { plans: Object.keys(plans).length })]);
    const row = (r) => ({ id: r.id, lead_id: L.id, code: L.code, lead_name: L.name, version: r.version, title: r.title, summary: r.summary, updated_at: r.at, updated_by: me.name });
    if (/_lead$/.test(fn)) return json(200, Object.assign({}, lead, { phones: [L.phone], floors: L.floors, works: true, requirement: { line: 'r1', version: 1, name: 'Option 1', system_kw: L.kw, system_type: 'on_grid', panel_brand: '', panel_watt: '', panel_count: null, structure_material: 'hdg', structure_mounting: 'elevated', structure_height: '6x8' }, plans: Object.values(plans).map(row) }));
    if (/_save$/.test(fn)) { const r = plans[b.p_id]; plans[b.p_id] = { id: b.p_id, version: r ? r.version + 1 : 1, plan: b.p_plan, summary: b.p_summary, title: b.p_title, at: new Date().toISOString() }; return json(200, { id: b.p_id, lead_id: L.id, version: plans[b.p_id].version, updated_at: plans[b.p_id].at }); }
    if (/_get$/.test(fn) && b.p_id) { const r = plans[b.p_id]; return r ? json(200, Object.assign(row(r), { plan: r.plan })) : json(400, { code: 'P0001', message: 'not_found' }); }
    if (/_mine$/.test(fn)) return json(200, Object.values(plans).map(row));
    // (the same refusals as Arka's: test/ui/standins.cjs, companySettings)
    if (/^suryax_settings_[gs]et$/.test(fn)) return companySettings(set, fn, b, json, (code, detail) => json(400, { code: 'P0001', message: code, details: detail == null ? null : String(detail) }), me);
    return json(404, { code: 'PGRST202', message: 'no such function here: ' + fn });
  };
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: Number(process.env.DPR || 2), isMobile: true, hasTouch: true, locale: 'en-IN', timezoneId: 'Asia/Kolkata', userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Mobile Safari/537.36' });
  const p = await ctx.newPage(), cdp = await ctx.newCDPSession(p), errs = [], C = { taps: 0, digits: 0, drags: 0, t0: Date.now(), log: [] };
  p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (/ROOFAPP (error|failed|rejection)|Shader Error/.test(m.text())) errs.push(m.text().slice(0, 300)); });
  await p.addInitScript(() => { window.SURYAX_ARKA = { url: 'https://arka.test/', key: 'k', channel: 'next' }; window.__sent = []; });
  await p.route('https://arka.test/**', arka);
  const touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y], id) => ({ x, y, id })) }), wait = (ms) => p.waitForTimeout(ms);
  /* what can be touched now: seen, in the window, nothing over it */
  const list = () => p.evaluate(() => {
    const out = [], ok = (e) => { const r = e.getBoundingClientRect(); if (r.width < 4 || r.height < 4 || r.bottom < 1 || r.top > innerHeight - 1 || r.right < 1 || r.left > innerWidth - 1) return null; const x = Math.min(innerWidth - 2, Math.max(1, r.left + r.width / 2)), y = Math.min(innerHeight - 2, Math.max(1, r.top + r.height / 2)), at = document.elementFromPoint(x, y); return at && (at === e || e.contains(at) || at.contains(e)) ? [Math.round(x), Math.round(y), Math.round(r.width), Math.round(r.height)] : null; };
    for (const e of document.querySelectorAll('button,[role=button],input,textarea,select,a[href],.chip,.c[data-kind],.kv,.kp-k,[data-act],[data-kind],[data-row]')) { const b = ok(e); if (!b) continue; const t = (e.getAttribute('aria-label') || e.value || e.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 70); out.push({ t, b, k: e.dataset.act || e.dataset.key || e.dataset.kind || e.dataset.row || e.id || '', dis: !!e.disabled }); }
    return out;
  });
  /* where it is once it stands still: a sheet that slides in is not tapped before it is there (its keys were "tapped" below the screen, and the first digit of a number was lost: the hand's fault) */
  const place = async (what) => { let a = await find(what); if (Array.isArray(what)) return a; for (let i = 0; i < 25; i++) { await wait(40); const b = await find(what); if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 1 && b[1] < H) return b; a = b; } return a; };
  const find = async (what) => {
    if (Array.isArray(what)) return what;
    if (/^[#.[]/.test(what)) { const r = await p.evaluate((s) => { const e = [...document.querySelectorAll(s)].filter((x) => x.offsetParent !== null || getComputedStyle(x).position === 'fixed').pop(); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const b = e.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; }, what); if (!r) throw new Error('nothing for ' + what); return r; }
    const all = await list(), w = what.toLowerCase(), f = all.filter((x) => x.t.toLowerCase() === w)[0] || all.filter((x) => x.t.toLowerCase().startsWith(w)).sort((a, b) => a.t.length - b.t.length)[0] || all.filter((x) => x.t.toLowerCase().includes(w)).sort((a, b) => a.t.length - b.t.length)[0];
    if (!f) throw new Error('"' + what + '" is not on the screen. There is: ' + all.map((x) => x.t || x.k).filter(Boolean).join(' | ').slice(0, 900));
    return [f.b[0], f.b[1]];
  };
  const tap = async (what, ms) => { const at = await place(what); await touch('touchStart', [at]); await wait(45); await touch('touchEnd', []); C.taps++; C.log.push('tap ' + (Array.isArray(what) ? at.map(Math.round).join(',') : what)); await wait(ms == null ? 480 : ms); return 'tapped ' + (Array.isArray(what) ? at.map(Math.round) : what); };
  const hold = async (x, y, ms) => { await touch('touchStart', [[x, y]]); await wait(ms || 600); await touch('touchEnd', []); C.taps++; await wait(400); };
  const drag = async (a, b, ms, still) => { const n = 14; await touch('touchStart', [a]); await wait(still || 60); for (let i = 1; i <= n; i++) { await touch('touchMove', [[a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n]]); await wait((ms || 400) / n); } await wait(80); await touch('touchEnd', []); C.drags++; C.log.push('drag'); await wait(500); };
  const pinch = async (k) => { const c = [W / 2, 260], d = 60; await touch('touchStart', [[c[0] - d, c[1]], [c[0] + d, c[1]]]); for (let i = 1; i <= 10; i++) { const r = d * (1 + ((k - 1) * i) / 10); await touch('touchMove', [[c[0] - r, c[1]], [c[0] + r, c[1]]]); await wait(25); } await touch('touchEnd', []); C.drags++; await wait(400); };
  const keys = async (s) => { for (const ch of String(s)) { await tap('.kp-k[data-key="' + (ch === '.' ? 'dot' : ch) + '"]', 60); C.taps--; C.log.pop(); C.digits++; } C.log.push('keys ' + s); await wait(200); return s; };
  const type = async (sel, t) => { await tap(sel); await p.keyboard.insertText(t); C.log.push('type ' + t); await wait(200); };
  // the login with a number and a password that are nobody's; the counting starts after it
  const login = async () => { await type('#login input[type=tel]', '9811100001'); await type('#login input[type=password]', 'nobody-1'); await tap('Log in'); await wait(2500); Object.assign(C, { taps: 0, digits: 0, drags: 0, t0: Date.now(), log: [] }); };
  const top = () => p.evaluate(() => { const s = [...document.querySelectorAll('.sheet.in')].pop(), e = s || document.querySelector('.kp.in, .numpad.in') || (document.getElementById('edit') && !document.getElementById('edit').hidden ? document.getElementById('tray') : document.querySelector('.screen:not([hidden])')); return (s ? 'SHEET ' : '') + (e ? e.innerText.replace(/\n+/g, '\n').slice(0, 2600) : ''); });
  const see = async () => (await list()).map((x) => (x.t || '(' + x.k + ')') + (x.dis ? ' [off]' : '') + '  @' + x.b.join(',')).join('\n');
  const shot = async (n) => { const f = path.join(SHOTS, n + '.png'); await p.screenshot({ path: f }); return f; };
  const app = (fn, a) => p.evaluate(fn, a), count = () => ({ taps: C.taps, digits: C.digits, drags: C.drags, seconds: Math.round((Date.now() - C.t0) / 1000), errors: errs.slice(-5) }), zero = () => { C.taps = C.digits = C.drags = 0; C.t0 = Date.now(); C.log.length = 0; };
  const env = { login, p, tap, hold, drag, pinch, keys, type, top, see, shot, wait, app, count, zero, plans, calls, log: () => C.log.join(' > '), touch, list };
  const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
  const srv = http.createServer((q, r) => {
    let t = ''; q.on('data', (d) => { t += d; }); q.on('end', async () => {
      if (t.trim() === 'stop') { r.end('stopped'); await browser.close(); srv.close(); files.close(); fs.rmSync(PORTF, { force: true }); process.exit(0); }
      try { const v = await new AsyncFunction(...Object.keys(env), /\breturn\b|;/.test(t) ? t : 'return ' + t)(...Object.values(env)); r.end(typeof v === 'string' ? v : v === undefined ? 'ok' : JSON.stringify(v, null, 1)); } catch (e) { r.end('ERROR ' + e.message); }
    });
  });
  await new Promise((ok) => srv.listen(Number(args[1]) || 0, '127.0.0.1', ok));
  await p.goto('http://127.0.0.1:' + files.address().port + '/index.html' + (process.env.QUERY || '?opening=0'));
  await p.waitForFunction(() => window.RP && RP.app && RP.app.state, null, { timeout: 60000 });
  fs.writeFileSync(PORTF, String(srv.address().port));
  console.log('the hand is ready on ' + srv.address().port);
})();

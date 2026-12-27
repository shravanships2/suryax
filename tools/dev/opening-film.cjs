// SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
/* 7.0.0: the opening of the app as a film strip, picture by picture on a clock of its own: the page's time (its animations, its timers, performance.now) goes on only when a picture has been taken, so every picture is that
   of its moment however slow this computer draws.
     NODE_PATH=/opt/node-tools/node_modules node tools/dev/opening-film.cjs <strip.png>     WWW=<folder> another build   W=360 H=740 DPR=2   TO=2400 the last moment, ms   EVERY=60 ms between two pictures   COLS=10
       HOUR=9 the hour of the day (the sky of the greeting)   LOGIN=1 the app without a login (its login screen)   FRAMES=<folder> every picture by itself too
   At its end it says how long the opening took by the page's own clock (RP.motion.opening.took()): what is written down in docs/now/home.md. */
const http = require('http'), fs = require('fs'), path = require('path'), { fakeArka, arkaRoute } = require('../../test/ui/standins.cjs');
const OUT = path.resolve(process.argv[2] || '/tmp/opening.png'), WWW = path.resolve(process.env.WWW || path.join(__dirname, '../../www')), n = (k, d) => Number(process.env[k] || d), W = n('W', 360), H = n('H', 740), DPR = n('DPR', 2), TO = n('TO', 2400), EVERY = n('EVERY', 60), COLS = n('COLS', 10), HOUR = n('HOUR', 9);
const TYPE = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', json: 'application/json', png: 'image/png', jpg: 'image/jpeg', ttf: 'font/ttf' };
function CLOCK(day) {
  const F = (window.__film = { t: 0, timers: [], id: 1e6, seen: new Map(), on: false });
  const st = window.setTimeout.bind(window), D = Date;
  performance.now = () => F.t;
  window.setTimeout = (f, ms, ...a) => { if (!ms || ms < 4) return st(f, 0, ...a); F.timers.push({ at: F.t + ms, f, a, id: ++F.id }); return F.id; };
  const ct = window.clearTimeout.bind(window); window.clearTimeout = (id) => { if (id > 1e6) F.timers = F.timers.filter((x) => x.id !== id); else ct(id); };
  window.Date = class extends D { constructor(...a) { if (a.length) super(...a); else super(day + F.t); } static now() { return day + F.t; } };
  /* the clock goes on by ms: what is due runs, every animation stands where it is by then */
  F.step = (ms) => {
    F.t += ms;
    for (let i = 0; i < 50; i++) { const due = F.timers.filter((x) => x.at <= F.t).sort((a, b) => a.at - b.at)[0]; if (!due) break; F.timers = F.timers.filter((x) => x !== due); try { due.f(...due.a); } catch (e) { console.log('film: ' + e.message); } }
    F.set();
  };
  F.set = () => { for (const a of document.getAnimations()) { if (!F.seen.has(a)) F.seen.set(a, F.t); a.pause(); const T = a.effect.getComputedTiming(), t = F.t - F.seen.get(a); if (t >= T.endTime && T.iterations !== Infinity) { try { a.finish(); } catch (e) { a.currentTime = t; } } else a.currentTime = t; } };
}
(async () => {
  const files = http.createServer((q, r) => { const f = path.join(WWW, path.normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)).replace(/^[/\\]+/, '') || 'index.html'); if (!f.startsWith(WWW) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TYPE[f.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
  await new Promise((ok) => files.listen(0, '127.0.0.1', ok));
  const { chromium } = require('playwright'), browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), S = fakeArka();
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: DPR, isMobile: true, hasTouch: true, locale: 'en-IN', timezoneId: 'Asia/Kolkata' }), p = await ctx.newPage(), url = 'http://127.0.0.1:' + files.address().port + '/index.html', errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  await p.addInitScript(() => { window.SURYAX_ARKA = { url: 'https://arka.test/', key: 'sb_publishable_test' }; }); await p.route('https://arka.test/**', (r) => arkaRoute(r, S));
  if (!process.env.LOGIN) {   // logged in once, in the usual way
    await p.goto(url + '?opening=0'); await p.waitForSelector('#login [data-go=login]', { timeout: 60000 });
    await p.evaluate(async () => { const s = document.querySelector('#login'), put = (e, v) => { e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); }; put(s.querySelector('input[type=tel]'), '9811100001'); put(s.querySelector('.lg-pw input'), 'arka123456'); s.querySelector('[data-go=login]').click(); });
    await p.waitForFunction(() => RP.app.state.screen === 'home' && !RP.motion.opening.running(), null, { timeout: 60000 }); await p.waitForTimeout(1500);
  }
  const day = new Date(); day.setHours(HOUR, 0, 0, 0);
  await p.addInitScript(CLOCK, day.getTime()); await p.goto(url, { waitUntil: 'commit' });
  await p.waitForFunction(() => window.__film && document.querySelector('#splash.go'), null, { timeout: 60000 });
  const shots = [], cdp = await ctx.newCDPSession(p);
  await p.evaluate(() => { __film.t0 = __film.t; __film.set(); });
  for (let t = 0; t <= TO; t += EVERY) {
    if (t) for (let k = 0; k < EVERY; k += 10) { await p.evaluate(() => __film.step(10)); await p.waitForTimeout(t < 1000 ? 60 : 6); }
    await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
    // (the app is read behind the first pictures: its first screen stands by the time the clock says so on a phone)
    if (t + EVERY > 900 && t < 960) await p.waitForFunction(() => window.RP && RP.app && RP.app.state && RP.app.state.screen && !document.querySelector('#home').hidden | !document.querySelector('#login').hidden, null, { timeout: 60000 });
    shots.push([t, Buffer.from((await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 88 })).data, 'base64')]);
  }
  const took = await p.evaluate(() => [Math.round(RP.motion.opening.took()), RP.motion.opening.running(), RP.app.state.screen]);
  if (process.env.FRAMES) { fs.mkdirSync(process.env.FRAMES, { recursive: true }); for (const [t, b] of shots) fs.writeFileSync(path.join(process.env.FRAMES, String(t).padStart(5, '0') + '.jpg'), b); }
  const q = await browser.newPage({ viewport: { width: COLS * 186 + 12, height: 400 }, deviceScaleFactor: 2 });
  await q.setContent('<style>body{margin:6px;background:#fff;font:12px Inter,system-ui,sans-serif;display:grid;grid-template-columns:repeat(' + COLS + ',180px);gap:8px 6px}figure{margin:0}img{width:180px;display:block;border-radius:6px}figcaption{padding:2px 2px 0;color:#444}</style>' + shots.map(([t, b]) => '<figure><img src="data:image/jpeg;base64,' + b.toString('base64') + '"><figcaption>' + t + ' ms</figcaption></figure>').join(''));
  await q.screenshot({ path: OUT, fullPage: true, type: /jpe?g$/.test(OUT) ? 'jpeg' : 'png' });
  console.log(OUT + ': ' + shots.length + ' pictures; the opening took ' + took[0] + ' ms by the clock of the page' + (took[1] ? ' and is not over yet' : '') + ', first screen ' + took[2] + (errs.length ? '; faults: ' + errs.slice(0, 3).join(' | ') : ''));
  await browser.close(); files.close();
})().catch((e) => { console.error(e); process.exit(1); });

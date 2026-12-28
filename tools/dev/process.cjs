/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* 7.0.0: the building process counted. A written house (HOUSES: what a tape and an eye find on the roof) is entered through the real screens of
   the app in a phone-size Chrome (360 x 740, touch), from New plan with a lead to a finished roof with the panels placed, as a person would: only
   what is on the screen is touched, a target out of sight is scrolled to, a sheet that has to be opened is opened. At the end the plan is compared
   with the house, number by number, so that two processes are compared on the same result.

     NODE_PATH=/opt/node-tools/node_modules node tools/dev/process.cjs [--www <folder>] [--way form,quick,...] [--house h1,h2,h3] [--shots <folder>]
                                                                       [--trace] [--json <file>] [--paper]
     --www    the pages of another version (build 180: git archive v6.21.0-build-180 www | tar -x -C <folder>)
     --way    how the person goes about it (WAYS); none: every way the pages have
     --paper  entered later from the printed form: no walk, no look at the roof, the numbers in the order of the form

   WHAT IS COUNTED, one rule for every version:
     taps      every touch of the glass that is not a digit: buttons, chips, cells, the model, Next and Done of a number pad
     digits    the keys of a number (00 is one key)
     numbers   numbers entered (a number kept as the app shows it, with Next, counts as one)
     drags     press and hold, slide, let go
     scrolls   swipes to bring the target into sight, each 65% of what the list shows
     sheets    sheets, number pads and cards that opened
     stops     places where the person has to find out alone what comes next: a tap on something the app did not put forward. Not a stop: a key or a
               chip of the number pad that is open; an answer in a sheet that asks one thing and shows at most 8 choices; the one filled button of a
               screen; a tap the app asks for (a mode of the view is on, or the step says so with data-ask). Everything else is one stop: Add, a tile
               among many, a cell of a card, a tab, a thing on the model. A target that has to be scrolled to is one more (a search)
     mistakes  a number the app refuses, a thing that lands at the wrong wall and has to be moved, a panel table that stops fitting
   THE TIME is a model, the same seconds for the old and the new app (T below); it is not the time of this computer, and it leaves out the measuring
   itself (walking, holding the tape), which is the same in both. */
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');

/* Seconds. A tap: the thumb goes to a target in sight and the screen answers. A stop: reading the screen and deciding (KLM's mental operator is 1.35 s
   at a desk; outdoors, with a customer talking, 2). A number: a look at the tape or the form and the number kept in mind. */
const T = { tap: 1.0, digit: 0.4, drag: 2.5, scroll: 1.0, stop: 2.0, number: 2.0, sheet: 0.5, letter: 0.35 };

/* ---------- the houses ----------
   Lengths in mm, as the tape gives them: a roof inside its parapet, a thing by its sides, its height, and its distance from the walls named
   (1 the front, then anticlockwise seen from above: 2 right, 3 rear, 4 left). side: what stands at each wall. */
const HOUSES = {
  h1: {
    name: 'Row house, 30 x 40 ft, G+1, 5 kW', lead: { code: 'AG2001', name: 'Mahesh Agrawal', floors: 2, kw: 5 },
    roof: { l: 8840, w: 11890, floors: 2, faces: 95, par: 930 },
    things: [
      { id: 'stairs', kind: 'mumty', l: 2450, w: 4300, h: 2350, at: { 3: 0, 4: 0 } },
      { id: 'tank', kind: 'tank', on: 'stairs', litres: 1000, at: { 3: 700, 4: 650 } },
      { id: 'duct', kind: 'duct', l: 1050, w: 1350, at: { 1: 5200, 2: 0 } },
    ],
    side: { 1: { road: true }, 2: { floors: 2 }, 3: { open: true }, 4: { floors: 3 } }, kw: 5,
  },
  h2: {
    name: 'Corner house, second floor on the rear half, 6 kW', lead: { code: 'AG2002', name: 'Seema Chauhan', floors: 2, kw: 6 },
    roof: { l: 11600, w: 14900, floors: 2, faces: 200, par: 1050 },
    things: [
      { id: 'second', kind: 'part', l: 11600, w: 6200, h: 3050, at: { 3: 0, 4: 0 }, par: 1050 },
      { id: 'stairs', kind: 'mumty', on: 'second', l: 2600, w: 4200, h: 2300, at: { 3: 0, 2: 0 } },
      { id: 'tank1', kind: 'stand', on: 'second', litres: 1000, lift: 1500, at: { 2: 3100, 3: 350 } },
      { id: 'tank2', kind: 'stand', on: 'second', litres: 1000, lift: 1500, at: { 2: 4500, 3: 350 } },
      { id: 'ac', kind: 'ac', ton: '1.5 ton', at: { 1: 250, 4: 400 } },
    ],
    side: { 1: { road: true }, 2: { road: true }, 3: { floors: 2 }, 4: { floors: 4, gap: 3600 } },
    around: [{ id: 'tree', kind: 'tree', h: 9000, d: 5000, dist: 4500, dir: 140 }], kw: 6,
  },
  h3: {
    name: 'Large roof, old panels on a part of it, 3 kW', lead: { code: 'AG2003', name: 'Rakesh Bansal', floors: 3, kw: 3 }, roofOnly: true,
    roof: { l: 18200, w: 24300, floors: 3, faces: 180, par: 900 },
    // the part of the roof that will be used, where only that is mapped: from its walls
    area: { l: 9000, w: 9000, at: { 1: 0, 4: 0 } },
    things: [
      { id: 'stairs', kind: 'mumty', l: 3050, w: 5200, h: 2400, at: { 3: 0, 2: 0 }, far: true },
      { id: 'tank', kind: 'tank', on: 'stairs', litres: 2000, at: { 3: 600, 2: 600 }, far: true },
      { id: 'old', kind: 'theirs', rows: 2, cols: 4, at: { 1: 1500, 4: 9600 }, far: true },
    ],
    side: { 1: { road: true }, 2: { floors: 2 }, 3: { open: true }, 4: { floors: 4, gap: 4200 } }, kw: 3,
  },
};
const LITRES = { 500: [820, 1050], 1000: [1100, 1250], 1500: [1250, 1450], 2000: [1400, 1550] };

/* ---------- the pages and an Arka of its own ---------- */
function serve(www) {
  const types = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.ttf': 'font/ttf', '.txt': 'text/plain' };
  return new Promise((ok) => { const s = http.createServer((req, res) => {
    const f = path.join(www, path.normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^([/\\])+/, '') || 'index.html');
    if (req.url.startsWith('/version.json')) { res.writeHead(200, { 'Content-Type': 'application/json' }); res.end('{"version":"0","build":0,"commit":"x","date":""}'); return; }
    if (!f.startsWith(www) || !fs.existsSync(f) || !fs.statSync(f).isFile()) { res.writeHead(404).end(); return; }
    res.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
  }).listen(0, () => ok(s)); });
}
/* the login and one lead a house (test names and numbers) */
async function arka(route, keep) {
  const url = new URL(route.request().url()), cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': '*' };
  const json = (status, data) => route.fulfill({ status, headers: { 'Content-Type': 'application/json', ...cors }, body: JSON.stringify(data) });
  if (route.request().method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors });
  let b = {}; try { b = JSON.parse(route.request().postData() || '{}'); } catch (e) { /* no body */ }
  if (url.pathname === '/auth/v1/token') return json(200, { access_token: 'a', refresh_token: 'r', expires_in: 86400, token_type: 'bearer', user: { id: 'u1', user_metadata: { temp_password: false } } });
  const fn = url.pathname.split('/').pop(), leads = Object.entries(HOUSES).map(([k, x], i) => ({ id: '00000000-0000-4000-8000-00000000000' + (i + 1), key: k, code: x.lead.code, name: x.lead.name, phone: '981110000' + (i + 3), area: 'Kamla Nagar', address: 'Kamla Nagar, Agra', city: 'Agra', stage: 'visit', status: 'open', plans: 0, visit_today: null }));
  if (fn === 'suryax_me') return json(200, { staff_id: 's1', name: 'Test Executive', phone: '9811100001', active: true, use: true, settings: false, design_page: '' });
  if (fn === 'suryax_leads') return json(200, leads);
  if (fn === 'suryax_lead') { const l = leads.find((x) => x.id === b.p_lead), x = HOUSES[l.key]; return json(200, { ...l, phones: [l.phone], floors: x.lead.floors, works: true, requirement: { line: 'r', version: 1, system_kw: x.lead.kw, system_type: 'on_grid' }, plans: [] }); }
  if (fn === 'roof_plan_save') { keep.v = (keep.v || 0) + 1; return json(200, { id: b.p_id, lead_id: b.p_lead, version: (b.p_base || 0) + 1, updated_at: new Date().toISOString() }); }
  if (/^(roof_plans_mine|design_links_mine|design_links_of)$/.test(fn)) return json(200, []);
  return json(200, null);
}

/* ---------- the person ---------- */
class Person {
  constructor(p, cdp, o) { this.p = p; this.cdp = cdp; this.o = o; this.c = { taps: 0, digits: 0, numbers: 0, drags: 0, scrolls: 0, sheets: 0, stops: 0, mistakes: 0, letters: 0 }; this.log = []; this.part = ''; this.parts = []; this.shotN = 0; this.shown = []; }
  section(name) { this.end(); this.part = name; this.was = { ...this.c }; }
  end() { if (this.part) { const d = {}; for (const k of Object.keys(this.c)) d[k] = this.c[k] - this.was[k]; this.parts.push([this.part, d]); } this.part = ''; }
  note(what, stop) { this.log.push((stop ? '* ' : '  ') + (this.part ? this.part + ': ' : '') + what); if (this.o.trace) console.log(this.log[this.log.length - 1]); }
  touch(type, pts) { return this.cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y], i) => ({ x, y, id: i })) }); }
  // a picture of the screen, with what it took to get there (tools/dev/process-sheet.py puts two processes side by side)
  async shot(name) {
    if (!this.o.shots) return;
    const file = this.o.tag + '-' + String(++this.shotN).padStart(2, '0') + '-' + name.replace(/[^\w]+/g, '-').toLowerCase() + '.png';
    await this.p.screenshot({ path: path.join(this.o.shots, file) }); this.shown.push({ file, taps: this.c.taps, digits: this.c.digits, stops: this.c.stops, seconds: Math.round(this.seconds()) });
  }
  /* the screen has answered: what slides stands still, nothing is being laid out (a person sees that and waits) */
  async still(ms) {
    await this.p.waitForTimeout(ms || 160);
    await this.p.evaluate(() => new Promise((done) => {
      const t0 = performance.now(); let n = 0;
      const go = () => { const on = (document.getAnimations ? document.getAnimations() : []).some((a) => a instanceof CSSTransition && a.playState === 'running'), glide = window.RP && RP.cam && RP.cam.gliding && RP.cam.gliding(); n = on || glide ? 0 : n + 1; if (n >= 3 || performance.now() - t0 > 2500) done(); else requestAnimationFrame(go); };
      requestAnimationFrame(go);
    }));
    const n = await this.p.evaluate(() => window.__opened || 0);
    this.c.sheets += n - (this.seen || 0); this.seen = n;
  }
  idle() { return this.p.waitForFunction(() => window.RP && RP.app && (RP.app.state.screen !== 'edit' || (RP.app.state.res && !RP.app.state.busy)), null, { timeout: 90000 }); }
  /* a thing of the page: css, and what it says. Where it is, whether it has to be scrolled to, and what kind of tap it is */
  find(css, text, o) {
    return this.p.evaluate(([css, text, o]) => {
      const sheets = [...document.querySelectorAll('.sheet.in')], top = sheets[sheets.length - 1] || null, scr = ['login', 'edit', 'home'].map((x) => document.getElementById(x)).find((x) => x && !x.hidden);
      const root = o.page ? document : top || scr || document, re = text == null ? null : new RegExp(text);
      const say = (n) => (n.innerText || n.getAttribute('aria-label') || '').replace(/\s*\n\s*/g, ' | ').trim();
      const all = [...root.querySelectorAll(css)].filter((n) => n.offsetParent !== null || n.getClientRects().length).filter((n) => !re || re.test(say(n)));
      const el = all[o.nth || 0];
      if (!el) return null;
      let sc = el.parentElement;
      while (sc && !(/(auto|scroll)/.test(getComputedStyle(sc).overflowY) && sc.scrollHeight > sc.clientHeight + 2)) sc = sc.parentElement;
      let sx = el.parentElement;
      while (sx && !(/(auto|scroll)/.test(getComputedStyle(sx).overflowX) && sx.scrollWidth > sx.clientWidth + 2)) sx = sx.parentElement;
      const r = el.getBoundingClientRect(), box = sc ? sc.getBoundingClientRect() : { top: 0, bottom: innerHeight }, mid = r.top + r.height / 2, lo = Math.max(box.top, 0) + 8, hi = Math.min(box.bottom, innerHeight) - 8;
      const bx = sx ? sx.getBoundingClientRect() : { left: 0, right: innerWidth }, cx = r.left + r.width / 2;
      const off = mid < lo ? mid - lo : mid > hi ? mid - hi : 0, offX = cx < bx.left + 8 ? cx - bx.left : cx > bx.right - 8 ? cx - bx.right : 0;
      const show = [...(top || document).querySelectorAll('.sheet-body button, .tray button')].filter((n) => { const q = n.getBoundingClientRect(); return q.width && q.top >= box.top - 4 && q.bottom <= box.bottom + 4; }).length;
      const pad = !!(top && top.classList.contains('kpad')), fills = [...(top || scr || document).querySelectorAll('.bt.f, [data-next]')].filter((n) => n.offsetParent && !n.disabled);
      const asked = !!el.closest('[data-ask]') || (pad && (!el.closest('.sheet-head') || !!el.closest('.kp-row2'))) || (!!top && !off && show <= 8) || (fills.length === 1 && fills[0] === el);
      return { x: cx, y: mid, w: r.width, h: r.height, off, offX, view: sc ? sc.clientHeight : innerHeight, viewX: sx ? sx.clientWidth : innerWidth, asked, text: say(el).slice(0, 60), n: all.length };
    }, [css, text instanceof RegExp ? text.source : text == null ? null : String(text), o || {}]);
  }
  async tap(css, text, o) {
    o = o || {};
    let f = null;
    for (let i = 0; i < 12 && !f; i++) { f = await this.find(css, text, o); if (!f) await this.p.waitForTimeout(120); }
    if (!f) { await this.shot('missing'); throw new Error('not on the screen: ' + css + ' ' + text + ' (after: ' + this.log.slice(-2).join(' / ') + ')'); }
    let stop = !f.asked && !o.asked;
    if (f.off || f.offX) {
      const n = f.off ? Math.ceil(Math.abs(f.off) / (f.view * 0.65)) : Math.ceil(Math.abs(f.offX) / (f.viewX * 0.65));
      this.c.scrolls += n; this.c.stops++; this.note('scrolls ' + n + ' to "' + f.text + '"', true);
      await this.p.evaluate(([css, text, o]) => { const sheets = [...document.querySelectorAll('.sheet.in')], top = sheets[sheets.length - 1] || null, scr = ['login', 'edit', 'home'].map((x) => document.getElementById(x)).find((x) => x && !x.hidden), root = o.page ? document : top || scr || document, re = text == null ? null : new RegExp(text), say = (n) => (n.innerText || n.getAttribute('aria-label') || '').replace(/\s*\n\s*/g, ' | ').trim(); const el = [...root.querySelectorAll(css)].filter((n) => n.offsetParent !== null || n.getClientRects().length).filter((n) => !re || re.test(say(n)))[o.nth || 0]; el.scrollIntoView({ block: 'center', inline: 'center' }); }, [css, text instanceof RegExp ? text.source : text == null ? null : String(text), o]);
      await this.p.waitForTimeout(80);
      f = await this.find(css, text, o);
    }
    // the finger touches what is there: something over the target is a fault of the screen
    const over = await this.p.evaluate(([x, y, css]) => { const n = document.elementFromPoint(x, y); return n && n.closest(css) ? '' : n ? (n.id || n.className || n.tagName) + '' : 'nothing'; }, [f.x, f.y, css]);
    if (over) { await this.shot('covered'); throw new Error('"' + f.text + '" is covered by ' + over); }
    this.c.taps++; if (stop) this.c.stops++;
    this.note('tap "' + f.text + '"', stop);
    await this.touch('touchStart', [[f.x, f.y]]); await this.p.waitForTimeout(30); await this.touch('touchEnd', []);
    await this.still(o.wait);
    return f;
  }
  /* a point of the model, mm: a tap, or press and hold and slide. asked: the app asks for it */
  async scr(q) { return this.p.evaluate((q) => { const r = document.getElementById('view').getBoundingClientRect(), s = RP.scene.toScreen(q[0], q[1], q[2]); return s ? [r.left + s[0], r.top + s[1]] : null; }, q); }
  async tapModel(q, what, asked) {
    const s = await this.scr(q);
    this.c.taps++; if (!asked) this.c.stops++;
    this.note('tap on the model: ' + what, !asked);
    await this.touch('touchStart', [s]); await this.p.waitForTimeout(30); await this.touch('touchEnd', []);
    await this.still(420);
  }
  async slide(a, b, what, hold) {
    this.c.drags++; this.c.stops++; this.note('press, hold and slide: ' + what, true);
    await this.touch('touchStart', [a]); await this.p.waitForTimeout(hold == null ? 480 : hold);
    for (let i = 1; i <= 14; i++) { await this.touch('touchMove', [[a[0] + ((b[0] - a[0]) * i) / 14, a[1] + ((b[1] - a[1]) * i) / 14]]); await this.p.waitForTimeout(16); }
    await this.touch('touchEnd', []); await this.still(300);
  }
  padOpen() { return this.p.evaluate(() => { const s = [...document.querySelectorAll('.sheet.in')].pop(); return s && s.classList.contains('kpad') ? { title: s.querySelector('h2') ? s.querySelector('h2').textContent : '', sub: (s.querySelector('.small') || {}).textContent || '', run: s.classList.contains('run'), chips: [...s.querySelectorAll('.kp-pre button')].map((n) => n.textContent) } : null; }); }
  /* the number on the pad that is open: a chip that says it, else its digits and Next (or Done). key: 'done' Next or Done, 'stop' ends the run */
  /* on without a number: the key Skip, or Next where the value shown stays not measured */
  async leave() { const k = await this.p.evaluate(() => { const n = [...document.querySelectorAll('.sheet.kpad.in')].pop(); return n && n.querySelector('.kp-k[data-key="skip"]') ? 'skip' : 'done'; }); await this.tap('.kp-k[data-key="' + k + '"]'); }
  async num(v, o) {
    o = o || {};
    await this.still(40);   // the pad stands before a key is touched
    const at = await this.padOpen();
    if (!at) { await this.shot('no-pad'); throw new Error('no number pad for ' + v + ' (after: ' + this.log.slice(-2).join(' / ') + ')'); }
    this.c.numbers++;
    const now = await this.p.evaluate(() => { const n = [...document.querySelectorAll('.sheet.kpad.in .kp-num')].pop(); return n ? Number(n.textContent.replace(/[^\d.-]/g, '')) : null; });
    const chip = at.chips.findIndex((t) => new RegExp('^' + (o.chip || String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ',')) + '\\b').test(t));
    if (o.chip != null && chip < 0) throw new Error('no chip ' + o.chip + ' on ' + at.title);
    if (chip >= 0 && !o.keys) { await this.tap('.kp-pre button', null, { nth: chip }); return at; }
    if (now !== v) {
      let s = String(v), keys = [];
      const zz = await this.p.evaluate(() => { const n = [...document.querySelectorAll('.sheet.kpad.in')].pop(); return !!(n && n.querySelector('.kp-k[data-key="00"]')); });
      while (s) { if (s.startsWith('00') && keys.length && zz) { keys.push('00'); s = s.slice(2); } else { keys.push(s[0]); s = s.slice(1); } }
      for (const k of keys) {
        const q = await this.p.evaluate((k) => { const n = [...document.querySelectorAll('.sheet.kpad.in .kp-k')].filter((x) => x.dataset.key === k).pop(), r = n && n.getBoundingClientRect(); return r ? [r.left + r.width / 2, r.top + r.height / 2] : null; }, k);
        if (!q) throw new Error('no key ' + k + ' on ' + at.title);
        await this.touch('touchStart', [q]); await this.p.waitForTimeout(12); await this.touch('touchEnd', []); await this.p.waitForTimeout(25);
        this.c.digits++;
      }
      this.note('enters ' + v + ' (' + at.title + ')');
      const bad = await this.p.evaluate(() => { const n = [...document.querySelectorAll('.sheet.kpad.in .kp-note.bad')].pop(); return n ? n.textContent : ''; });
      if (bad) { this.c.mistakes++; this.note('the pad refuses ' + v + ': ' + bad, true); if (!o.refuse) { await this.shot('refused'); throw new Error(at.title + ' refuses ' + v + ': ' + bad); } return Object.assign(at, { bad }); }
    } else this.note('keeps ' + v + ' (' + at.title + ')');
    // (7.0.0: a standard value that is the measured one is taken by Confirm; Next would leave it not measured)
    const sure = !o.key && now === v && (await this.p.evaluate(() => { const n = [...document.querySelectorAll('.sheet.kpad.in')].pop(); return !!(n && n.querySelector('.kp-k[data-key="ok"]')); }));
    await this.tap('.kp-k[data-key="' + (o.key || (sure ? 'ok' : 'done')) + '"]');
    if (await this.p.evaluate(() => { const n = [...document.querySelectorAll('.sheet.kpad.in .kp-ask')].pop(); return !!(n && !n.hidden); })) { this.note('the pad asks whether ' + v + ' is right', true); this.c.stops++; await this.tap('.kp-ask [data-act="keep"]', null, { asked: true }); }
    return at;
  }
  write(css, text) { this.c.letters += text.length; this.note('types "' + text + '"'); return this.p.locator(css).first().fill(text); }
  seconds() { const c = this.c; return c.taps * T.tap + c.digits * T.digit + c.drags * T.drag + c.scrolls * T.scroll + c.stops * T.stop + c.numbers * T.number + c.sheets * T.sheet + c.letters * T.letter; }
}

/* ---------- what the plan holds, in the words of the house ---------- */
const readPlan = (p) => p.evaluate(() => {
  const A = RP.app, G = RP.geo, W = A.state.res.W, H = W.house, ref = (w) => { const P = w.parent ? W.by.get(w.parent) : null; return P ? P.inner || P.poly : H.poly; };
  const dist = (w) => { const q = ref(w), inside = !!w.parent; return q.map((_, i) => { const e = G.edge(q, i); let d = Infinity; for (const v of w.poly) { const s = (v[0] - e.a[0]) * e.n[0] + (v[1] - e.a[1]) * e.n[1]; d = Math.min(d, inside ? -s : s); } return Math.round(d); }); };
  const side = (w, i) => { const q = G.ccw(w.b.pts || w.poly); return Math.round(G.edge(q, i).len); };
  return { house: { l: side(H, 0), w: side(H, 1), floors: H.b.floors, faces: A.state.plan.site.faces, how: A.state.plan.site.facesHow, par: H.par ? H.par.h : 0, parOn: H.par ? H.par.edges.filter((e) => e.h > 0).length : 0 },
    list: W.list.filter((w) => w !== H).map((w) => ({ id: w.id, kind: w.kind, on: w.parent, l: w.b.pts ? side(w, 0) : null, w: w.b.pts ? side(w, 1) : null, d: w.b.d || null, h: Math.round(w.h), lift: w.b.lift || 0, floors: w.b.floors || null, dist: dist(w), c: w.c, base: w.base, top: w.top, own: w.own, usual: w.b.usual || null, from: !w.parent && H ? RP.plan.fromHouse(W, w) : null, bb: w.bb })),
    theirs: A.state.res.tables.filter((g) => !g.ours).map((g) => ({ rows: g.t.rows, cols: g.t.cols })),
    inner: H.inner || H.poly, poly: H.poly, top: H.top, count: A.state.res.count, want: A.state.res.want, fit: A.state.res.ours.every((g) => g.fit.ok), dec: A.state.res.shade ? A.state.res.shade.decPanels : null,
    // what is not measured at the end: since 7.0.0 the engine says which of it can change the result (required)
    pending: RP.report.toMeasure(A.state.plan, A.S, A.state.res).map((x) => x.label + ' (' + x.how + ')'), required: RP.report.pending ? RP.report.pending(A.state.plan, A.S, A.state.res).required.map((x) => x.label) : null, open: !!A.state.plan.site.open, sides: A.state.plan.site.sides || [], city: A.state.plan.site.city };
});
/* what differs from the house, in words: numbers more than 10 mm off, things missing */
function differs(P, x) {
  const out = [], near = (a, b, tol) => a != null && Math.abs(a - b) <= (tol || 10), r = x.roof;
  if (!near(P.house.l, r.l) || !near(P.house.w, r.w)) out.push('roof ' + P.house.l + ' x ' + P.house.w);
  if (P.house.floors !== r.floors) out.push('floors ' + P.house.floors); if (P.house.par !== r.par || P.house.parOn !== 4) out.push('parapet ' + P.house.par + ' on ' + P.house.parOn + ' walls');
  if (P.house.faces !== r.faces || P.house.how === 'chip') out.push('facing ' + P.house.faces + ' ' + P.house.how);
  const used = new Set(), idOf = {};
  for (const t of x.things) {
    if (t.kind === 'theirs') { if (!P.theirs.some((g) => g.rows === t.rows && g.cols === t.cols)) out.push('no ' + t.id); continue; }
    const w = P.list.filter((y) => y.own && y.kind === t.kind && !used.has(y.id)).sort((a, b) => Object.entries(t.at).reduce((s, [i, d]) => s + Math.abs(Math.max(0, a.dist[i - 1]) - d) - Math.abs(Math.max(0, b.dist[i - 1]) - d), 0))[0];
    if (!w) { out.push('no ' + t.id); continue; }
    used.add(w.id); idOf[t.id] = w.id;
    if (t.l && !(near(w.l, t.l) && near(w.w, t.w)) && !(near(w.l, t.w) && near(w.w, t.l))) out.push(t.id + ' ' + w.l + ' x ' + w.w);
    if (t.h && !near(w.h, t.h)) out.push(t.id + ' height ' + w.h);
    if (t.lift && !near(w.lift, t.lift)) out.push(t.id + ' stand ' + w.lift);
    if (t.on && w.on !== idOf[t.on]) out.push(t.id + ' does not stand on ' + t.on);
    for (const [i, d] of Object.entries(t.at)) if (!near(Math.max(0, w.dist[i - 1]), d)) out.push(t.id + ' from wall ' + i + ': ' + w.dist[i - 1]);
  }
  for (const [i, s] of Object.entries(x.side)) if (s.floors) {
    const w = P.list.find((y) => !y.own && y.kind === 'neighbour' && !used.has(y.id) && near(y.dist[i - 1], s.gap || 0, 60));
    if (!w) out.push('no building at wall ' + i); else { used.add(w.id); if (w.floors !== s.floors) out.push('building at wall ' + i + ': ' + w.floors + ' floors'); }
  }
  for (const t of x.around || []) { const w = P.list.find((y) => y.kind === t.kind); if (!w) { out.push('no ' + t.id); continue; } if (!near(w.h, t.h) || !near(w.d, t.d)) out.push(t.id + ' size'); if (!near(w.from.d, t.dist, 60) || !near(w.from.bearing, t.dir, 2)) out.push(t.id + ' at ' + w.from.d + ', ' + Math.round(w.from.bearing)); }
  if (P.count < P.want && P.want < 1e6) out.push(P.count + ' of ' + P.want + ' panels');
  if (!P.fit) out.push('a table does not fit');
  return out;
}

module.exports = { T, HOUSES, LITRES, Person, serve, arka, readPlan, differs };

/* ---------- the ways ---------- */
const WAYS = require('./process-ways.cjs');

async function run(browser, base, way, key, o) {
  const x = HOUSES[key], ctx = await browser.newContext({ viewport: { width: 360, height: 740 }, deviceScaleFactor: o.shots ? 2 : 1, hasTouch: true, isMobile: true, userAgent: 'Mozilla/5.0 (Linux; Android 13; Phone) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Mobile Safari/537.36' });
  await ctx.addInitScript(() => {
    for (const [k, v] of [['SURYAX_GATHER', 1], ['SURYAX_BAKE', 0], ['SURYAX_SUN', 1024], ['SURYAX_DOORS', 0]]) if (window[k] == null) window[k] = v;
    window.SURYAX_ARKA = { url: 'https://arka.test/', key: 'k' };
    // every sheet and pad that opens, and every card and screen that takes the tray
    window.__opened = 0;
    addEventListener('DOMContentLoaded', () => new MutationObserver((l) => { for (const m of l) for (const n of m.addedNodes) if (n.classList && n.classList.contains('sheet')) window.__opened++; }).observe(document.body, { childList: true }));
  });
  const p = await ctx.newPage(), keep = {}, errs = [];
  p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (/ROOFAPP error/.test(m.text())) errs.push(m.text().slice(0, 300)); });
  await p.route('https://arka.test/**', (r) => arka(r, keep));
  const cdp = await ctx.newCDPSession(p), P = new Person(p, cdp, { ...o, tag: key + '-' + way });
  const t0 = Date.now();
  let fault = '';
  try {
    await p.goto(base + '/index.html?opening=0');
    await p.waitForFunction(() => window.RP && RP.app && RP.app.state.screen === 'login', null, { timeout: 60000 });
    await p.locator('#login input[type=tel]').fill('9811100001'); await p.locator('#login .lg-pw input').fill('test1234'); await p.locator('#login [data-go=login]').click();
    await p.waitForFunction(() => RP.app.state.screen === 'home', null, { timeout: 20000 }); await p.waitForTimeout(1500);
    P.seen = await p.evaluate(() => window.__opened);
    await WAYS[way].go(P, x, o);
    P.end(); await P.idle(); await p.waitForFunction(() => !RP.app.state.shadeDue && RP.app.state.res.shade, null, { timeout: 60000 }).catch(() => 0);
    await P.shot('finished');
  } catch (e) { fault = e.message.split('\n')[0]; P.end(); }
  const got = await readPlan(p).catch(() => null), off = got ? differs(got, x) : ['no plan'];
  await ctx.close();
  return { house: key, way, ...P.c, touches: P.c.taps + P.c.digits, seconds: Math.round(P.seconds()), parts: P.parts, log: P.log, shots: P.shown, differs: off, pending: got && got.pending, required: got && got.required, dec: got && got.dec, count: got && got.count, fault, errs, took: Date.now() - t0 };
}

async function main() {
  const a = process.argv.slice(2), opt = (n, d) => { const i = a.indexOf('--' + n); return i < 0 ? d : a[i + 1]; }, has = (n) => a.includes('--' + n);
  const www = path.resolve(opt('www', path.join(__dirname, '../../www'))), shots = opt('shots', ''), server = await serve(fs.existsSync(path.join(www, 'www')) ? path.join(www, 'www') : www), base = 'http://localhost:' + server.address().port;
  if (shots) fs.mkdirSync(shots, { recursive: true });
  // the pages have the three steps of 7.0.0
  const own = fs.existsSync(path.join(www, 'www')) ? path.join(www, 'www') : www, steps = path.join(own, 'js/adding.js'), newer = fs.existsSync(steps) && /AD\.start = /.test(fs.readFileSync(steps, 'utf8'));
  const ways = opt('way', '') ? opt('way').split(',') : Object.keys(WAYS).filter((w) => !!WAYS[w].since7 === newer), houses = opt('house', 'h1,h2,h3').split(',');
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), all = [];
  for (const h of houses) for (const w of ways) {
    const r = await run(browser, base, w, h, { shots, trace: has('trace'), paper: has('paper') });
    all.push(r);
    console.log([h, w.padEnd(8), 'taps ' + r.taps, 'numbers ' + r.numbers, 'digits ' + r.digits, 'touches ' + r.touches, 'drags ' + r.drags, 'scrolls ' + r.scrolls, 'sheets ' + r.sheets, 'stops ' + r.stops, 'mistakes ' + r.mistakes, 'time ' + Math.floor(r.seconds / 60) + ':' + String(r.seconds % 60).padStart(2, '0')].join('  '));
    for (const [name, d] of r.parts) console.log('     ' + name.padEnd(26) + ' taps ' + String(d.taps).padStart(3) + '  digits ' + String(d.digits).padStart(3) + '  drags ' + d.drags + '  scrolls ' + d.scrolls + '  stops ' + String(d.stops).padStart(2) + (d.mistakes ? '  mistakes ' + d.mistakes : ''));
    if (r.differs.length) console.log('     the plan differs: ' + r.differs.join('; ')); if (r.pending && r.pending.length) console.log('     not measured: ' + r.pending.join('; ')); if (r.required) console.log('     of these required: ' + (r.required.join('; ') || 'none'));
    if (r.fault) console.log('     stopped: ' + r.fault); if (r.errs.length) console.log('     page errors: ' + r.errs.slice(0, 3).join(' | '));
  }
  if (opt('json', '')) fs.writeFileSync(opt('json'), JSON.stringify(all, null, 1));
  await browser.close(); server.close();
}
if (require.main === module) main().catch((e) => { console.error(e); process.exit(1); });

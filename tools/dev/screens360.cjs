// SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
/* 7.0.0: every screen of the app at 360 x 740 and 360 x 640, opened by itself, measured and photographed (the brief: "Check every screen, sheet and card at 360 px. Fix anything squeezed,
   cut off, overlapping or misaligned. Every button must be easy to tap").
     NODE_PATH=/opt/node-tools/node_modules flock -w 3000 /tmp/suryax-heavy.lock node tools/dev/screens360.cjs
       ONLY=<words>    only the starting places whose name has one of them (a|b)        SIZE=360x740   one size            OUT=<folder>   /tmp/screens360
       ICONS=1         a sheet of every icon where it stands, at its real size (icons.png)
       TALK=1          every press as it is made, with its time       SHOTS=0         no pictures                                                      WWW=<folder>   another build        PLACES=1       print the starting places and end
   How it works. It starts from a number of places (places(), below: each tab, each kind of thing on some plan, the login, Home, a plan of a lead ..) and from each it presses every control it
   finds, one after the other, on to the sheets those open and what those open in turn. A screen seen before (the same place with the same rows) is not gone through again, a control pressed
   once is not pressed again. After a control the plan, the settings and the screen are put back as they were. What leaves the phone goes to stand-ins (test/ui/standins.cjs).
   What it measures on each screen, all of it, also what is scrolled away:
     cut      a text cut by its box or ended with dots, a text that runs out of its button or cell
     tight    a text nearer than 5.5 px to the side of its button
     over     two texts, two buttons, a text and an icon on each other; a button something else lies on
     off      a thing past the side of the screen; a sheet or tray that can be moved sideways; the end of a sheet that cannot be reached
     small    a target under 44 x 44 px for the finger (with the wider area an empty ::after or ::before gives it)
     broken   the line of a button, a tag, a value, the name of a cell or a heading broken in two; a line of words of more than three
     line     rows of one card that do not line up: the texts, the right ends, the heights and lines of cells side by side
     letters  letters under 12 px
     words    a dash that is no hyphen, undefined, NaN, null, [object; a word of the word list's "not" or a local one (js/engine/words.js)
     error    a fault of the page while the screen was opened
   The controls that stand over the 3D view are measured too and listed apart (view): they are finished work of another file (js/full.js, js/edit.js).
   The list is complete, or it says what is missing: every call in www/js that opens a sheet, a list, a pad or a question is read from the source (acorn) and ticked when it was seen open; what is left
   is printed with its place in the code. */
const http = require('http'), fs = require('fs'), path = require('path');
const { fakeArka, arkaRoute, fakePhone } = require('../../test/ui/standins.cjs');
const WWW = path.resolve(process.env.WWW || path.join(__dirname, '../../www')), OUT = path.resolve(process.env.OUT || '/tmp/screens360'), ONLY = process.env.ONLY ? new RegExp(process.env.ONLY, 'i') : null;
const SHOTS = process.env.SHOTS !== '0', SIZES = (process.env.SIZE || '360x740,360x640').split(',').map((s) => s.split('x').map(Number)), DPR = Number(process.env.DPR || 2), DEPTH = Number(process.env.DEPTH || 6);

/* ---------- what is known and right as it is: [the kind of finding, a selector of the thing, why] ---------- */
const KNOWN = [
  ['small', '.sv-seg button', 'the eight system sizes stand side by side in one control, 41 px each, without a gap between them'],
  ['broken', '.kp-k.go small', 'the name of the next number on the tall Next key has up to four lines'],
  ['cut', '.topbar .tt b', 'a customer\'s name longer than the bar ends with dots: the whole of it stands in Share, Customer, and on Home'],
  ['cut', '.lk-row .s', 'the customer\'s own words on the row of the design link: two lines of them, all of them one tap further'],
];

/* ---------- the calls that open something, read from the source ---------- */
function callSites() {
  const acorn = require('acorn'), out = [], OPEN = new Set(['sheet', 'pick', 'pad', 'keypad', 'confirm']);
  for (const f of fs.readdirSync(path.join(WWW, 'js')).filter((n) => n.endsWith('.js') && !['ui.js', 'icons.js', 'config.js'].includes(n))) {
    const src = fs.readFileSync(path.join(WWW, 'js', f), 'utf8'), tree = acorn.parse(src, { ecmaVersion: 'latest', locations: true }), uses = new Set();
    // the names that are RP.ui's in this file: const { h, sheet } = RP.ui
    const walk = (n, fn) => { if (!n || typeof n.type !== 'string') return; fn(n); for (const k of Object.keys(n)) { const v = n[k]; if (Array.isArray(v)) v.forEach((x) => x && typeof x.type === 'string' && walk(x, fn)); else if (v && typeof v.type === 'string') walk(v, fn); } };
    walk(tree, (n) => { if (n.type === 'VariableDeclarator' && n.id.type === 'ObjectPattern' && n.init && src.slice(n.init.start, n.init.end) === 'RP.ui') for (const p of n.id.properties) uses.add(p.value.name); });
    walk(tree, (n) => {
      if (n.type !== 'CallExpression') return;
      const c = n.callee, name = c.type === 'Identifier' ? (uses.has(c.name) ? c.name : '') : c.type === 'MemberExpression' && !c.computed && /^(RP\.)?ui$/.test(src.slice(c.object.start, c.object.end)) ? c.property.name : '';
      if (!OPEN.has(name)) return;
      const at = c.type === 'Identifier' ? c.loc.start : c.property.loc.start, a = n.arguments[0], t = a && a.type === 'ObjectExpression' ? a.properties.find((p) => p.key && p.key.name === 'title') : null;
      out.push({ file: f, line: at.line, col: at.column + 1, kind: name, title: t ? src.slice(t.value.start, t.value.end).slice(0, 80) : a ? src.slice(a.start, a.end).slice(0, 60).replace(/\s+/g, ' ') : '' });
    });
  }
  return out;
}

/* ---------- in the page ---------- */
function LIB() {
  Error.stackTraceLimit = 40;
  window.SURYAX_GATHER = 1; window.SURYAX_BAKE = 0; window.SURYAX_SUN = 1024; window.SURYAX_DOORS = 0;
  const S = (window.__S = { sites: {}, faults: [] });
  // what takes a tap, and by which code
  const listen = EventTarget.prototype.addEventListener;
  EventTarget.prototype.addEventListener = function (t, f, o) { if (t === 'click' && this.nodeType === 1 && typeof f === 'function') this.__tap = f; return listen.call(this, t, f, o); };
  // a sheet that closes slides out for 180 ms, and what follows it opens after 220: neither is waited for here
  const later = window.setTimeout; window.setTimeout = function (f, ms, ...a) { return later(f, ms === 180 || ms === 220 ? 0 : ms, ...a); };
  // nothing leaves the page: a link opens nothing
  document.addEventListener('click', (e) => { const a = e.target.closest && e.target.closest('a[href]'); if (a && !/^#/.test(a.getAttribute('href'))) e.preventDefault(); }, true);
  window.open = () => null;
  // RP.ui is wrapped as it is made: every opening is noted with its place in the code
  const RP0 = (window.RP = window.RP || {}); let ui = null;
  const placeOf = () => { for (const l of (new Error().stack || '').split('\n').slice(2)) { const m = /\/js\/([\w./-]+\.js):(\d+):(\d+)/.exec(l); if (m && m[1] !== 'ui.js') return m.slice(1).join(':'); } return '?'; };
  Object.defineProperty(RP0, 'ui', { configurable: true, enumerable: true, get: () => ui, set(v) {
    for (const k of ['sheet', 'pick', 'pad', 'keypad', 'confirm']) {
      const f = v[k];
      if (f) v[k] = function (o) { const at = placeOf(); S.sites[at] = (S.sites[at] || 0) + 1; const r = f.apply(this, arguments); const el = (r && r.el) || [...document.querySelectorAll('.sheet')].pop(); if (el && !el.__at) { el.__at = at; el.__k = k; el.__api = r; } return r; };
    }
    ui = v;
  } });

  const css = (e, q) => getComputedStyle(e, q), px = (v) => parseFloat(v) || 0;
  const seen = (e) => !!(e && e.isConnected && e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }) && e.getClientRects().length);
  const words = (e) => (e.innerText || e.getAttribute('aria-label') || e.value || '').replace(/\s+/g, ' ').trim();
  const bare = (t) => t.replace(/( ?\(copy\))+/g, '').replace(/[\d.,'½"°:]+/g, '#').replace(/(# ?)+/g, '# ').trim();

  /* the screen on top: a sheet, a whole screen over the app, or the app's own */
  S.layer = () => {
    const s = [...document.querySelectorAll('.sheet.in')].pop();
    if (s) return s;
    const own = [...document.body.children].filter((e) => !e.matches('script,template,link,style,.screen,.scrim,.toast,.sheet,#splash') && seen(e)).filter((e) => { const r = e.getBoundingClientRect(); return r.width > innerWidth * 0.9 && r.height > innerHeight * 0.6; });
    return own.pop() || [...document.querySelectorAll('.screen')].find((e) => !e.hidden) || document.body;
  };
  const kindOf = (w) => w.kind + (w.own ? '' : ' next') + (w.b && w.b.on && w.b.m && w.b.m.on ? ' ' + w.b.m.on : '');
  S.name = () => {
    const l = S.layer(), A = RP.app, st = A && A.state;
    if (l.classList.contains('sheet')) { const t = l.querySelector('h2'); return l.__k + ' ' + (l.__at || '?').replace(/:\d+$/, '') + ' ' + bare(t ? t.textContent : (l.querySelector('.kp-strip .on small') || {}).textContent || ''); }
    if (l.id !== 'edit') return l.id || l.className.split(' ')[0];
    const step = document.querySelector('#tray [data-step].on'), w = st.sel && st.sel.kind === 'block' && st.res && st.res.W.by.get(st.sel.id);
    const what = st.mode ? 'mode ' + st.mode : st.sel && st.bare !== st.sel.id ? 'card ' + (w ? kindOf(w) : st.sel.kind) : 'tab ' + st.tab + (step ? ' ' + words(step) : '');
    return (st.trayLow ? 'lowered ' : '') + (st.full ? 'full ' : '') + what;
  };

  /* ---------- what can be pressed ---------- */
  const isTap = (e) => !!(e.__tap || e.onclick || e.matches('button,a[href],select,input[type=checkbox],input[type=file],input[type=date]'));
  const taps = (l) => [...l.querySelectorAll('*')].filter((e) => isTap(e) && seen(e) && !e.closest('svg') && !e.closest('iframe'));
  const labelOf = (e) => {
    const d = e.dataset, id = d.act || d.pick || d.kind || d.key || d.row || d.cell || d.step || d.strip || d.f || d.tab || e.id || '';
    const small = e.matches('.cd') ? e.querySelector('small') : e.matches('.kv') ? e.querySelector('.k') : e.matches('.c') ? e.querySelector('.t') : null;
    return (id ? '[' + id + '] ' : '') + bare((small ? small.textContent : words(e)).slice(0, 40));
  };
  /* every icon in sight: its name in js/icons.js, its size on the screen, the words it stands with, and the piece of the screen round it */
  S.icons = () => {
    const I = RP.icons, by = new Map(), out = [], ring = (c) => c.map((q) => q.map(Number).join()).join('|');
    for (const k of Object.keys(I.ms)) for (const d of I.ms[k]) by.set(d, k);
    for (const k of Object.keys(I.tr)) by.set((I.tr[k].s || '') + ring(I.tr[k].c || []), k);
    for (const e of document.querySelectorAll('svg.ic')) {
      const r = e.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2; if (r.width < 6 || x < 2 || x > innerWidth - 2 || y < 2 || y > innerHeight - 2) continue;
      const top = document.elementFromPoint(x, y); if (!top || !(top === e || e.contains(top) || top.contains(e))) continue;
      const path = e.querySelector('path'), key = ((path && path.getAttribute('d')) || '') + (e.classList.contains('tr') ? ring([...e.querySelectorAll('circle')].map((c) => ['cx', 'cy', 'r'].map((a) => c.getAttribute(a)))) : '');
      const b = e.closest('button,[role=button],.c,.kv,.nt,.selhead,.issue,.field,.empty') || e.parentElement, t = (b.getAttribute('aria-label') || b.innerText || (e.parentElement.getAttribute('aria-label') || '')).replace(/\s+/g, ' ').trim();
      out.push({ n: e.classList.contains('tt') ? 'tab' : by.get(key) || '?', s: Math.round(r.width), t: t.slice(0, 46), x: Math.max(0, Math.min(innerWidth - 176, r.x - 12)), y: Math.max(0, Math.min(innerHeight - 52, y - 26)) });
    }
    return out;
  };
  S.controls = () => {
    const l = S.layer(), n = new Map(), code = new Map(), out = [];
    for (const e of taps(l)) {
      if (e.disabled || e.matches('.off,.scrim')) continue;
      // the keys of a pad: only what leads on (Skip opens the next number of a run)
      if (e.matches('.kp-k') && !['skip', 'own'].includes(e.dataset.key)) continue;
      if (e.matches('.cb') && e.getAttribute('aria-label') === 'Close') continue;
      const label = labelOf(e), k = n.get(label) || 0; n.set(label, k + 1);
      // many of one kind (a list of cities, of leads): the first of them and the last
      const c = String(e.__tap || e.onclick || '').slice(0, 160) + e.className.replace(/\b(on|sel|dim)\b/g, ''), m = code.get(c) || []; code.set(c, m);
      const it = { label, k, all: !!e.closest('.topbar,#tabs,#view,#trayHandle,.kp-seg') }; m.push(it); out.push(it);
    }
    for (const m of code.values()) if (m.length > 16) m.slice(3, -1).forEach((x) => { x.many = true; });
    return out.filter((x) => !x.many).map((x) => ({ label: x.label, k: x.k, all: x.all }));
  };
  S.press = (c) => { const n = new Map(); for (const e of taps(S.layer())) { if (e.disabled || e.matches('.off,.scrim') || (e.matches('.kp-k') && !['skip', 'own'].includes(e.dataset.key)) || (e.matches('.cb') && e.getAttribute('aria-label') === 'Close')) continue; const label = labelOf(e), k = n.get(label) || 0; n.set(label, k + 1); if (label === c.label && k === c.k) { e.scrollIntoView({ block: 'nearest' }); e.click(); return true; } } return false; };

  /* ---------- where the app is, and back to it ---------- */
  const hash = (s) => { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return h; };
  const planText = () => { const p = RP.app.state.plan; return p ? JSON.stringify(p, (k, v) => (k === 'updated' ? undefined : v)) : ''; };
  /* the pads one line of the code opens (From wall 1, From wall 2 ..) are one screen: gone through once, and measured again only with a longer title than before */
  S.pad = () => { const l = S.layer(); return l.classList.contains('kpad') ? { sig: 'pad ' + (l.__at || '') + ' ' + [...l.querySelectorAll('.kp-pre .chip,.kp-seg button,.kp-link button,.kp-x')].length + ' ' + (l.classList.contains('strip') ? 'strip' : ''), n: (l.querySelector('.sheet-head') || l).textContent.length } : null; };
  S.sig = () => { const pad = S.pad(); if (pad) return pad.sig; const l = S.layer(), rows = new Set(l.classList.contains('ro') ? ['read only'] : []); for (const e of taps(l)) if (!e.closest('#view,.topbar,#tabs,.kp-seg')) rows.add(labelOf(e).replace(/# ?/g, '')); return S.name() + ' ' + hash([...rows].sort().join('|')); };
  S.at = () => { const A = RP.app, st = A.state; return JSON.stringify([S.sig(), st.screen, st.tab, st.mode, st.sel, !!st.trayLow, !!st.full, !!st.steel, !!st.map, !!st.path, !!st.score, !!st.zone, A.viewBar(), hash(planText()), hash(JSON.stringify(A.S))]); };
  S.busy = () => { const A = RP.app, st = A && A.state; return !!(!st || st.busy || st.layDue || RP.ui.typing() || document.querySelector('.sheet:not(.in)') || (RP.thumbs && RP.thumbs.pending && 0) || [...document.querySelectorAll('[data-wait],.ld:not(.gone),.docv-work:not(.gone)')].some(seen)); };
  S.settle = async (max) => { const t0 = performance.now(); let last = '', same = 0; while (performance.now() - t0 < (max || 2600)) { await new Promise((r) => setTimeout(r, 30)); const s = S.busy() ? '' : S.sig(); if (s && s === last) { if (++same > 1) return true; } else same = 0; last = s; } return false; };
  S.base = () => { const A = RP.app, st = A.state; return (S.b = { plan: st.plan ? JSON.stringify(st.plan) : null, text: planText(), S: JSON.stringify(A.S), tab: st.tab, sel: st.sel, bare: st.bare, screen: st.screen, unit: RP.ui.lastUnit, flags: ['steel', 'map', 'path', 'score', 'zone', 'inside'].map((k) => [k, st[k]]), temp: st.temp }) && true; };
  /* the screen is another one than the place it started from: Home instead of the plan, a sample plan of Training: looked at, and gone through from its own place */
  S.away = () => { const st = RP.app.state, b = S.b; return !!b && (st.screen !== b.screen || (st.temp ? st.temp.id : 0) !== (b.temp ? b.temp.id : 0) || !!(st.plan && b.plan && st.plan.id !== JSON.parse(b.plan).id)); };
  /* every layer closed, the plan and the settings as they were, the same tab with the same thing picked. false: the page has to be opened again */
  S.back = async () => {
    const A = RP.app, st = A.state, b = S.b, rest = () => new Promise((r) => setTimeout(r, 25));
    for (let i = 0; i < 24; i++) { const l = S.layer(); if (l.matches('.screen,body')) break; if (l.classList.contains('sheet')) RP.ui.back(); else RoofApp.back(); await rest(); }
    if (!S.layer().matches('.screen')) return false;
    if (JSON.stringify(A.S) !== b.S) { const n = JSON.parse(b.S); for (const k of Object.keys(A.S)) if (!(k in n)) delete A.S[k]; Object.assign(A.S, n); RP.store.set('settings5', JSON.parse(b.S)); }
    RP.ui.lastUnit = b.unit;
    if (b.screen === 'login') return st.screen === 'login';
    if (b.screen === 'home') { if (st.screen !== 'home') await A.showHome(); else await A.drawHome(); return st.screen === 'home'; }
    if (S.away()) { const q = JSON.parse(b.plan); if (b.temp) { st.temp = null; await A.openTemp(q, b.temp); } else { st.temp = null; await RP.store.savePlan(q); await A.openPlan(q.id); } await S.settle(4000); }
    if (st.screen !== 'edit') return false;
    for (let i = 0; i < 4 && st.mode; i++) { A.back(); await rest(); }
    if (st.mode) A.setMode(null);
    if (st.full) RP.full.to(false);
    st.job++; st.busy = false; st.layDue = false;
    let draw = false;
    if (planText() !== b.text) { st.plan = JSON.parse(b.plan); st.undo = []; st.redo = []; draw = true; }
    for (const [k, v] of b.flags) if (st[k] !== v) { st[k] = v; draw = true; }
    st.note = null; st.options = null; st.sizes = null;
    if (draw) { RP.sunmap.reset(); A.evaluate({}); }
    clearTimeout(st.saveTimer);
    if (st.trayLow) A.trayLow(false);
    if (st.tab !== b.tab) A.setTab(b.tab);
    A.select(b.sel, b.bare ? { bare: true } : undefined);
    A.viewBar(false); A.redraw();
    const t = document.getElementById('tray'); if (t) t.scrollTop = 0;
    return true;
  };

  /* ---------- the measuring ---------- */
  const nameOf = (e) => { const c = e.closest('button,.c,.kv,.cd,.tg,.chip,[data-act],[data-row]') || e, d = c.dataset || {}; const key = d.act || d.pick || d.kind || d.key || d.row || d.cell || d.f || c.id || ''; const cl = (typeof c.className === 'string' ? c.className : '').trim().split(/\s+/).slice(0, 2).join('.'); return c.tagName.toLowerCase() + (cl ? '.' + cl : '') + (key ? '[' + key + ']' : '') + ' "' + words(c).slice(0, 34) + '"'; };
  const cls = (e) => { const f = (x) => x.tagName.toLowerCase() + ((typeof x.className === 'string' ? x.className : '').trim() ? '.' + x.className.trim().split(/\s+/).filter((k) => !/^(on|sel|dim|in|dis)$/.test(k)).slice(0, 2).join('.') : ''); const p = e.parentElement; return (p ? f(p) + ' > ' : '') + f(e); };
  S.measure = (KNOWN) => {
    const l = S.layer(), W = innerWidth, H = innerHeight, out = [], view = document.getElementById('view');
    const say = (kind, e, text) => { if (KNOWN.some(([k, sel]) => k === kind && e.closest(sel))) return; out.push({ kind, what: nameOf(e), cls: cls(e), text, view: !!(view && view.contains(e)) }); };
    // the box that cuts a thing, and whether it can be scrolled to it
    const clips = (e) => { const r = { l: -1e9, r: 1e9, t: -1e9, b: 1e9, sx: false, sy: false }; for (let p = e; p && p !== document.documentElement; p = p.parentElement) { const c = css(p), b = p.getBoundingClientRect(); if (c.overflowX !== 'visible' && p !== e) { if (/auto|scroll/.test(c.overflowX) && p.scrollWidth > p.clientWidth + 1) r.sx = true; else if (!r.sx) { r.l = Math.max(r.l, b.left); r.r = Math.min(r.r, b.right); } } if (c.overflowY !== 'visible' && p !== e) { if (/auto|scroll/.test(c.overflowY) && p.scrollHeight > p.clientHeight + 1) r.sy = true; else if (!r.sy) { r.t = Math.max(r.t, b.top); r.b = Math.min(r.b, b.bottom); } } if (p === l) break; } return r; };
    // what can be seen of a thing now, and the box it scrolls in: two things of one box are compared where they stand, two of different boxes only by what is seen of them
    const shown = (e, r, self) => { const q = { left: r.left, right: r.right, top: r.top, bottom: r.bottom }; let sc = null, up = null; for (let p = self ? e : e.parentElement; p && p !== document.documentElement; p = p.parentElement) { const c = css(p); if (c.overflowX === 'visible' && c.overflowY === 'visible') continue; const b = p.getBoundingClientRect(); q.left = Math.max(q.left, b.left); q.right = Math.min(q.right, b.right); q.top = Math.max(q.top, b.top); q.bottom = Math.min(q.bottom, b.bottom); if (!sc && ((/auto|scroll/.test(c.overflowY) && p.scrollHeight > p.clientHeight + 1) || (/auto|scroll/.test(c.overflowX) && p.scrollWidth > p.clientWidth + 1))) sc = p; if (!up && /auto|scroll/.test(c.overflowY) && p.scrollHeight > p.clientHeight + 1) up = p; }
      // (what scrolls under a foot that stands over it, New plan on Home, is not seen there; at the end of the list nothing may be left under it)
      if (foot && !foot.contains(e) && up && !up.contains(foot) && up.scrollTop + up.clientHeight < up.scrollHeight - 2) q.bottom = Math.min(q.bottom, foot.getBoundingClientRect().top);
      return { q, sc }; };
    const foot = [...l.querySelectorAll('.home-foot')].find(seen) || null;
    const box = (e) => { for (let p = e; p && p !== l.parentElement; p = p.parentElement) { if (p.matches('button,.c,.kv,.cd,.tg,.chip,.inp,input')) return p; } return null; };
    const filled = (e) => { const c = css(e); return c.backgroundColor !== 'rgba(0, 0, 0, 0)' || c.backgroundImage !== 'none' || px(c.borderLeftWidth) > 0 || /inset/.test(c.boxShadow); };
    const texts = [], atoms = [];
    const walk = document.createTreeWalker(l, NodeFilter.SHOW_TEXT); let t;
    while ((t = walk.nextNode())) {
      const e = t.parentElement;
      if (!t.data.trim() || !seen(e) || e.closest('iframe,script,style')) continue;
      const g = document.createRange(); g.selectNodeContents(t);
      const rs = [...g.getClientRects()].filter((r) => r.width > 0.5 && r.height > 0.5); if (!rs.length) continue;
      const lines = []; for (const r of rs) { const q = lines.find((x) => Math.abs(x.top - r.top) < 4); if (q) { q.left = Math.min(q.left, r.left); q.right = Math.max(q.right, r.right); q.bottom = Math.max(q.bottom, r.bottom); } else lines.push({ left: r.left, right: r.right, top: r.top, bottom: r.bottom }); }
      const q = { left: Math.min(...lines.map((r) => r.left)), right: Math.max(...lines.map((r) => r.right)), top: Math.min(...lines.map((r) => r.top)), bottom: Math.max(...lines.map((r) => r.bottom)) };
      const it = { t: t.data.trim(), e, lines, q, k: clips(e) }; texts.push(it);
      const c = css(e), svg = e.closest('svg');
      // letters: in a drawing by the size they have on the screen
      const fs = svg ? px(c.fontSize) * ((svg.getScreenCTM && e.getScreenCTM ? Math.abs(e.getScreenCTM().d) : 1) || 1) : px(c.fontSize);
      if (fs < 11.95) say('letters', e, Math.round(fs * 10) / 10 + ' px "' + it.t.slice(0, 24) + '"' + (svg ? ' (drawing)' : ''));
      if (!e.closest('.lic') && (/[\u2013\u2014]/.test(it.t) || /\bundefined\b|\bNaN\b|\[object|\bnull\b/.test(it.t))) say('words', e, '"' + it.t.slice(0, 60) + '"');
      // a word the word list replaces, or a local one (js/engine/words.js), as it stands on the screen when its pieces are put together
      const w0 = window.RP && RP.words && !e.closest('.lic') ? RP.words.wrong(it.t) : null; if (w0) say('words', e, '"' + it.t.slice(0, 60) + '": ' + w0.t + ', the word is ' + w0.w);
      if (svg) continue;
      // cut: by dots, by a clamp, by a box that does not scroll
      for (let p = e; p && p !== l.parentElement; p = p.parentElement) {
        const d = css(p);
        if (d.textOverflow === 'ellipsis' && p.scrollWidth > p.clientWidth + 1 && d.overflowX !== 'visible') { say('cut', e, 'ends with dots: "' + it.t.slice(0, 40) + '"'); break; }
        if (d.webkitLineClamp !== 'none' && d.webkitLineClamp && p.scrollHeight > p.clientHeight + 2) { say('cut', e, 'more lines than its room: "' + it.t.slice(0, 40) + '"'); break; }
        if (d.display !== 'inline' && d.display !== 'contents') break;
      }
      if (q.right > it.k.r + 1 || q.left < it.k.l - 1) say('cut', e, 'cut at the side by ' + Math.round(Math.max(q.right - it.k.r, it.k.l - q.left)) + ' px: "' + it.t.slice(0, 40) + '"');
      if (q.bottom - 2.5 > it.k.b || q.top + 2.5 < it.k.t) say('cut', e, 'cut above or below by ' + Math.round(Math.max(q.bottom - it.k.b, it.k.t - q.top)) + ' px: "' + it.t.slice(0, 40) + '"');
      const b = box(e);
      if (b) {
        const r = b.getBoundingClientRect();
        if (q.right > r.right + 0.6 || q.left < r.left - 0.6 || q.bottom > r.bottom + 1.5 || q.top < r.top - 1.5) say('cut', e, 'runs out of its box: "' + it.t.slice(0, 40) + '"');
        else if (b.matches('button,.tg,.chip') && !b.matches('.kp-lk,.c,.kv') && filled(b) && (q.left - r.left < 5.4 || r.right - q.right < 5.4)) say('tight', e, Math.round(q.left - r.left) + ' and ' + Math.round(r.right - q.right) + ' px at its sides: "' + it.t.slice(0, 40) + '"');
      }
      // (the line under a name may take two, a customer's name and a choice in a list as well; the name of a cell, of a row and of a button have one)
      // (so may the value of a row that has the line under the name for itself: a list of names, a period of the year)
      const vv = e.closest('.kv .vv'), kk = vv && vv.parentElement.querySelector('.k'), own = !!kk && vv.getBoundingClientRect().top >= kk.getBoundingClientRect().bottom - 2;
      if (e.closest('.lk-q')) { for (const r of lines) atoms.push({ e, r, k: it.k, t: it.t }); continue; }
      const two = own ? vv : e.closest('.kv .k small,.c .s,.c .t,.sheet-head .small,p');
      if (two ? lines.length > (e.closest('p') ? 4 : e.closest('.kv .k small,.c .s') ? 3 : 2) : lines.length > 1 && (e.closest('.lbl,.tlbl,.cdsec,.sv-cap,.bt,.chip,.seg button,.tabs button,.tg,button.lk,h1,h2,.kp-k,.kv .k,.kv .vv,.c .v') || (b && b.matches('.cd') && e.closest('small,b')) || (b && b.matches('button') && !b.matches('.c,.kv,.tile,.adt') && e.closest('b')))) say('broken', e, lines.length + ' lines: "' + it.t.slice(0, 60) + '"');
      const ob = c.overflowX !== 'visible' ? e.getBoundingClientRect() : q;
      if (!it.k.sx && (Math.max(q.left, ob.left) < -0.6 || Math.min(q.right, ob.right) > W + 0.6)) say('off', e, 'past the side of the screen: "' + it.t.slice(0, 40) + '"');
      for (const r of lines) atoms.push({ e, r, k: it.k, t: it.t });
    }
    // a text in a field of one line that is longer than the field
    for (const e of l.querySelectorAll('input:not([type=range]):not([type=checkbox]):not([type=date]):not([type=file])')) if (seen(e) && e.value && e.scrollWidth > e.clientWidth + 1) say('cut', e, 'longer than its field: "' + e.value.slice(0, 40) + '"');
    // icons and pictures that stand beside a text
    for (const e of l.querySelectorAll('svg.ic,.sw,.ck,.dt')) if (seen(e) && !(e.parentElement && e.parentElement.closest('svg'))) { const r = e.getBoundingClientRect(); atoms.push({ e, r, k: clips(e), icon: true }); }
    const loose = (e) => { for (let p = e; p && p !== l.parentElement; p = p.parentElement) { const c = css(p); if (c.position === 'fixed' || c.position === 'sticky') return p; } return null; };
    // (a text ended with dots ends where its box ends)
    const cut = (a) => { const o = a.icon ? null : css(a.e), b = o && o.overflowX !== 'visible' ? a.e.getBoundingClientRect() : null; return { left: Math.max(a.r.left, a.k.l, b ? b.left : -1e9), right: Math.min(a.r.right, a.k.r, b ? b.right : 1e9), top: Math.max(a.r.top, a.k.t), bottom: Math.min(a.r.bottom, a.k.b) }; };
    const parts = atoms.map((a) => { const w = shown(a.e, a.r, !a.icon); return Object.assign(a, { c: cut(a), n: w.q, s: w.sc, f: loose(a.e), v: !!(view && view.contains(a.e)) }); }).filter((a) => a.c.right > a.c.left && a.c.bottom > a.c.top).sort((a, b) => a.c.top - b.c.top), told = new Set();
    for (let i = 0; i < parts.length; i++) for (let j = i + 1; j < parts.length && parts[j].c.top < parts[i].c.bottom; j++) {
      const a = parts[i], b = parts[j];
      if (a.e === b.e || a.e.contains(b.e) || b.e.contains(a.e) || a.f !== b.f || a.v !== b.v || (a.icon && b.icon)) continue;
      const A = a.s === b.s ? a.c : a.n, B = a.s === b.s ? b.c : b.n, w = Math.min(A.right, B.right) - Math.max(A.left, B.left), h = Math.min(A.bottom, B.bottom) - Math.max(A.top, B.top);
      // (the box of a line of text is higher than its letters: two lines close together share a few px)
      if (w < 1.5 || h < (a.icon || b.icon ? 3 : 5)) continue;
      const key = nameOf(a.e) + nameOf(b.e); if (told.has(key)) continue; told.add(key);
      say('over', a.icon ? b.e : a.e, (a.t || 'an icon').slice(0, 30) + ' and ' + (b.t || 'an icon').slice(0, 30) + ': ' + Math.round(w) + ' x ' + Math.round(h) + ' px on each other');
    }
    // the targets
    const ctl = taps(l).filter((e) => !e.matches('#view,.scrim,.overlay,.kp') && !(e.closest('svg'))), rects = [];
    for (const e of ctl) {
      const r = e.getBoundingClientRect(), wide = [0, 0];
      for (const q of ['::after', '::before']) { const a = css(e, q); if (a.content !== 'none' && a.position === 'absolute' && a.pointerEvents !== 'none') { wide[0] = Math.max(wide[0], Math.max(0, -px(a.left)) + Math.max(0, -px(a.right))); wide[1] = Math.max(wide[1], Math.max(0, -px(a.top)) + Math.max(0, -px(a.bottom))); } }
      const w = r.width + wide[0], h = r.height + wide[1], up = e.parentElement && e.parentElement.closest('button,.c,.kv,.cd');
      if ((w < 43.5 || h < 43.5) && !(e.matches('input') && up)) say('small', e, Math.round(w) + ' x ' + Math.round(h) + ' px');
      if (!words(e) && !e.getAttribute('aria-label') && !e.matches('input,select')) say('words', e, 'a button without a name');
      const k = clips(e), z = shown(e, r); rects.push({ e, r, k, f: loose(e), n: z.q, s: z.sc });
      if (!k.sx && (r.left < -0.6 || r.right > W + 0.6)) say('off', e, 'past the side of the screen');
    }
    for (let i = 0; i < rects.length; i++) for (let j = i + 1; j < rects.length; j++) {
      const a = rects[i], b = rects[j];
      if (a.f !== b.f || a.e.contains(b.e) || b.e.contains(a.e) || (view && view.contains(a.e) !== view.contains(b.e))) continue;
      const one = a.s === b.s, A = one ? a.r : a.n, B = one ? b.r : b.n;
      const w = Math.min(A.right, B.right, a.k.r, b.k.r) - Math.max(A.left, B.left, a.k.l, b.k.l), h = Math.min(A.bottom, B.bottom, a.k.b, b.k.b) - Math.max(A.top, B.top, a.k.t, b.k.t);
      if (w > 1.5 && h > 1.5) say('over', a.e, 'and ' + nameOf(b.e) + ': two buttons on each other, ' + Math.round(w) + ' x ' + Math.round(h) + ' px');
    }
    // is a button really the one that gets the tap at its middle: what is on the screen now
    for (const { e, r, k } of rects) {
      const x = (Math.max(r.left, k.l) + Math.min(r.right, k.r)) / 2, y = (r.top + r.bottom) / 2, sc = e.closest('.sheet-body,.tray,.home-body,.docv-pages'), sr = sc && sc.getBoundingClientRect();
      if (x < 1 || x > W - 1 || y < 1 || y > H - 1 || (sr && (y < sr.top + 1 || y > sr.bottom - 1)) || css(e).pointerEvents === 'none') continue;
      if (Math.min(r.right, k.r) <= Math.max(r.left, k.l) || (foot && !foot.contains(e) && y > foot.getBoundingClientRect().top)) continue;
      // (a sliver of what is scrolled away sideways; what lies under the button that stays at the foot of the tray comes up from there with a scroll)
      if (Math.min(r.right, k.r) - Math.max(r.left, k.l) < Math.min(16, r.width)) continue;
      const hit = document.elementFromPoint(x, y);
      if (hit && hit.closest('.stick') && sc && sc.scrollTop + sc.clientHeight < sc.scrollHeight - 2) continue;
      if (hit && !e.contains(hit) && !hit.contains(e)) say('over', e, 'something lies on its middle: ' + nameOf(hit));
    }
    // a pad takes the room of the tray and the tabs: the 3D view keeps its height over it
    if (l.classList.contains('kpad') && view && seen(view) && document.querySelectorAll('.sheet.in').length === 1) { const o = Math.round(view.getBoundingClientRect().bottom - l.getBoundingClientRect().top); if (o > 8) say('over', l, 'the pad lies ' + o + ' px over the foot of the view'); }
    // sideways: nothing but a row that is meant to
    if (document.documentElement.scrollWidth > W + 0.5) say('off', l, 'the page is ' + document.documentElement.scrollWidth + ' px wide');
    for (const e of [l, ...l.querySelectorAll('.sheet-body,.tray,.home-body,.docv-pages,.mid,.bot')]) if (seen(e) && e.scrollWidth > e.clientWidth + 1 && css(e).overflowX !== 'hidden') say('off', e, 'moves sideways by ' + (e.scrollWidth - e.clientWidth) + ' px');
    if (l.classList.contains('sheet') && l.getBoundingClientRect().top < -0.6) say('off', l, 'its head is above the screen by ' + Math.round(-l.getBoundingClientRect().top) + ' px');
    // the end of what scrolls can be reached
    for (const e of l.querySelectorAll('.sheet-body,.tray,.home-body,.docv-pages')) {
      if (!seen(e) || e.scrollHeight <= e.clientHeight + 1) continue;
      const keep = e.scrollTop; e.scrollTop = 1e7;
      const last = [...e.querySelectorAll('*')].filter(seen).reduce((m, x) => Math.max(m, x.getBoundingClientRect().bottom), 0), b = e.getBoundingClientRect(), foot = [...l.querySelectorAll('.home-foot,.docv-foot')].filter(seen).map((x) => x.getBoundingClientRect().top), end = Math.min(b.bottom, H, ...foot);
      if (last > end + 1) say('off', e, 'its end stays ' + Math.round(last - end) + ' px under the edge');
      e.scrollTop = keep;
    }
    /* rows that line up. In one group: the texts begin at one line, what stands at the right ends at one line. Cells side by side: as high as each other, their names and values on one line */
    for (const g of l.querySelectorAll('.g')) {
      if (!seen(g)) continue;
      const rows = [...g.children].filter((r) => r.matches('.c,.kv') && seen(r));
      if (rows.length < 2) continue;
      const lefts = new Map(), rights = new Map();
      for (const r of rows) {
        const tx = r.querySelector('.t,.k,.tr-n'), b = r.getBoundingClientRect(); if (tx && seen(tx)) { const x = Math.round((tx.getBoundingClientRect().left - b.left) * 2) / 2; lefts.set(x, (lefts.get(x) || []).concat(r)); }
        const kids = [...r.children].filter(seen), end = kids[kids.length - 1]; if (kids.length > 1 && end && !end.matches('.m,.k')) { const x = Math.round((b.right - end.getBoundingClientRect().right) * 2) / 2; rights.set(x, (rights.get(x) || []).concat(r)); }
      }
      for (const [m, w] of [[lefts, 'the texts begin at '], [rights, 'the right ends stand at ']]) if (m.size > 1) { const s = [...m.entries()].sort((a, b) => b[1].length - a[1].length); if (Math.abs(s[0][0] - s[1][0]) > 1) say('line', s[1][1][0], w + s.map(([x, r]) => x + ' (' + r.length + ')').join(', ') + ' px'); }
    }
    for (const g of l.querySelectorAll('.cards,.setpick,.wg,.ad-g,.tiles,.kp-pre.grid')) {
      if (!seen(g)) continue;
      const rows = []; for (const e of g.children) { if (!seen(e)) continue; const r = e.getBoundingClientRect(), q = rows.find((x) => Math.abs(x[0].r.top - r.top) < 8); if (q) q.push({ e, r }); else rows.push([{ e, r }]); }
      for (const q of rows) {
        if (q.length < 2) continue;
        if (q.some((x) => Math.abs(x.r.top - q[0].r.top) > 1 || Math.abs(x.r.height - q[0].r.height) > 1)) say('line', q[0].e, 'cells side by side of different heights: ' + q.map((x) => Math.round(x.r.height)).join(', '));
        for (const s of ['small', 'b']) { const at = q.map((x) => { const n = x.e.matches('.cd,button') ? x.e.querySelector(s) : null; return n && seen(n) ? Math.round(n.getBoundingClientRect().top - x.r.top) : null; }).filter((x) => x != null); if (at.length > 1 && Math.max(...at) - Math.min(...at) > 1) say('line', q[0].e, 'the ' + (s === 'b' ? 'values' : 'names') + ' of cells side by side stand at different heights: ' + at.join(', ')); }
      }
    }
    // the message at the head of the screen, while it is there
    const toast = document.querySelector('.toast.in');
    if (toast) { const r = toast.getBoundingClientRect(); if (r.left < 7 || r.right > W - 7 || r.height > 96) say('off', toast, 'the message "' + words(toast).slice(0, 60) + '" is ' + Math.round(r.width) + ' x ' + Math.round(r.height) + ' px'); }
    return { name: S.name(), title: ((l.querySelector('h2') || {}).textContent || '').slice(0, 60), out, view: view && l.id === 'edit' ? Math.round(view.getBoundingClientRect().height) : null, scroll: S.scroller() ? [S.scroller().scrollHeight, S.scroller().clientHeight] : null };
  };
  /* the 3D view is drawn only for the pictures and the measuring of what stands over it */
  S.draw = async (on) => { if (!RP.scene.ok) return; RP.scene.setPaused(!on); if (on && S.layer().id === 'edit') { const n = RP.scene.frames(), t0 = performance.now(); while (RP.scene.frames() < n + 1 && performance.now() - t0 < 4000) { RP.scene.request(); await new Promise((r) => setTimeout(r, 16)); } } };
  /* the window has another height: a pad takes the room under the view, as it does when it opens */
  const still = () => Promise.race([Promise.all(document.getAnimations().filter((a) => a.playState === 'running' && a.effect && a.effect.getTiming().iterations !== Infinity).map((a) => a.finished.catch(() => {}))), new Promise((r) => later(r, 1600))]);
  const quiet = async () => { let t = performance.now(); const t1 = t, m = new MutationObserver((l) => { if (l.some((x) => !(x.target.nodeType === 1 && x.target.closest('#view')))) t = performance.now(); }); m.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['class', 'hidden'] }); while (performance.now() - t < 70 && performance.now() - t1 < 1500) await new Promise((r) => later(r, 20)); m.disconnect(); };
  S.fit = async () => { void document.body.offsetHeight; await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); await still(); await quiet(); const l = S.layer(), v = document.getElementById('view'); if (l.classList.contains('kpad') && l.__api && l.__api.refresh) { const room = Math.round(innerHeight - v.getBoundingClientRect().bottom); l.style.minHeight = v.clientHeight > 1 && room > 200 ? room + 'px' : ''; l.__api.refresh(); await new Promise((r) => setTimeout(r, 40)); } };
  /* the longest numbers a pad can carry, typed with its own keys in each of its units: whole, and under nothing else (the lead, 27 Dec: "+6,400 mm" ran under the camera button) */
  S.longest = () => {
    const l = S.layer(), out = []; if (!l.classList.contains('kpad')) return out;
    const key = (k) => { const b = [...l.querySelectorAll('.kp-k')].find((x) => x.dataset.key === k && !x.classList.contains('off')); if (b) b.click(); return !!b; }, units = [...l.querySelectorAll('.kp-seg button')], was = units.find((b) => b.classList.contains('on')), names = units.length ? units.map((b) => b.textContent) : [''];
    for (const u of names) {
      const b = [...l.querySelectorAll('.kp-seg button')].find((x) => x.textContent === u); if (b) b.click();
      if (l.querySelector('[data-key="pm"]') && !/[+\u2212]/.test(l.querySelector('.kp-num').textContent)) key('pm');
      for (const k of u === 'ft in' ? ['1', '8', '8', 'ft', '1', '1', 'ft'] : u === 'm' ? ['1', '8', '8', '.', '8', '8'] : u ? ['1', '8', '8', '8', '8', '8'] : ['8', '8', '8', '8']) if (!key(k) && k === 'ft') key("'");
      const n = l.querySelector('.kp-num'), g = document.createRange(); g.selectNodeContents(n); const q = g.getBoundingClientRect();
      for (const e of l.querySelectorAll('.kp-x,.kp-seg,.kp-link,.kp-pre,.kp-conv,.kp-note,.cb')) { if (!seen(e) || !e.textContent.trim() && !e.matches('.kp-x,.cb')) continue; const r = e.getBoundingClientRect(), w = Math.min(q.right, r.right) - Math.max(q.left, r.left), h = Math.min(q.bottom, r.bottom) - Math.max(q.top, r.top); if (w > 0.5 && h > 7) out.push({ kind: 'over', what: nameOf(n), cls: cls(n), text: 'the number ' + n.textContent + ' and ' + nameOf(e) + ': ' + Math.round(w) + ' x ' + Math.round(h) + ' px on each other', view: false }); }
      const v = l.querySelector('.kp-val').getBoundingClientRect(); if (q.right > v.right + 1 || q.right > innerWidth - 12) out.push({ kind: 'cut', what: nameOf(n), cls: cls(n), text: 'the number ' + n.textContent + ' runs ' + Math.round(q.right - Math.min(v.right, innerWidth - 12)) + ' px out of its room', view: false });
      for (let i = 0; i < 9; i++) key('del');
    }
    if (was) { const b = [...l.querySelectorAll('.kp-seg button')].find((x) => x.textContent === was.textContent); if (b) b.click(); }
    return out;
  };
  S.scroller = () => { const l = S.layer(); return l.classList.contains('sheet') ? l.querySelector('.sheet-body') : l.id === 'edit' ? document.getElementById('tray') : l.id === 'home' ? document.getElementById('homeBody') : l.querySelector('.docv-pages') || null; };
}
if (process.env.LIBTEST) { module.exports = { LIB, callSites, KNOWN }; return; }

/* ---------- the starting places ----------
   { name, link (what is opened: index.html?..), arka (with a login: its config), before (the stand-in of Arka made ready), phone (what the stand-in of the phone keeps), go (in node, once the page
     stands: a login, plans kept), set (in the page, once), open (in the page, before each look: a sheet no button leads to), many (gives [name, what is picked or added], each a place of its own),
     slow (ms: what is worked out first takes that long), only (looked at, not gone through), theirs (a screen of a file that is not to be touched: listed apart) } */
const cards = () => { const st = RP.app.state, out = [], seen = (window.__kinds = window.__kinds || new Set()); for (const w of st.res.W.list) { const k = w.kind + (w.own ? '' : ' next') + (w.b && w.b.m && w.b.m.on ? ' ' + w.b.m.on : ''); if (!seen.has(k)) { seen.add(k); out.push([k, { kind: 'block', id: w.id }]); } } for (const g of st.res.tables) { const k = g.ours ? 'table' : 'table theirs'; if (!seen.has(k)) { seen.add(k); out.push([k, { kind: 'table', id: g.id }]); } } for (const L of st.res.la || []) if (!L.none && !seen.has('la')) { seen.add('la'); out.push(['la', { kind: 'la', id: L.id }]); } return out; };
const added = () => { const have = new Set(RP.app.state.res.W.list.map((w) => w.kind)); return Object.keys(RP.plan.KINDS).filter((k) => !have.has(k) && k !== 'house').map((k) => ['added ' + k, { add: k }]); };
const placed = () => [...['tank', 'stub', 'slope', 'part'].map((k) => [k]), ...['tower', 'palm', 'neighbour', 'powerline', 'hoarding'].map((k) => [k, true])].map(([k, out]) => ['placed ' + k, { place: k, out }]);
/* walls by their longest names: a house with a corner cut out has two right and two rear walls ("right wall 4", "rear wall 5"); at them a staircase headroom, a tank, a sloping roof, a metal sheet
   roof fixed to the headroom, a heater, tables, a sunshade on some walls, buildings beside them, a line, a tank and a tower further off */
const corners = () => {
  const A = RP.app, PL = RP.plan;
  A.change((p) => {
    p.blocks = []; p.tables = []; p.site.sides = []; p.site.faces = 170;
    const H = PL.makeBlock(p, 'house', [4500, 6000]); H.pts = [[0, 0], [9000, 0], [9000, 7000], [5500, 7000], [5500, 12000], [0, 12000]]; H.par = { h: 900, t: 150, ks: [null, null, 'rail', 'open', null, null] }; H.ch = { out: 450, t: 100, drop: 300, es: [true, true, false, true, false, false] }; p.blocks.push(H);
    const on = (kind, c, o) => { const b = Object.assign(PL.makeBlock(p, kind, c, { on: H.id }), o || {}); p.blocks.push(b); return b; };
    on('mumty', [3700, 10400]); on('tank', [4700, 7600]); on('slope', [1500, 7800]); on('shed', [1000, 10400], { form: 'wall', low: 3, slope: 10 }); on('heater', [7600, 5600]); on('ac', [8300, 3200]); on('duct', [4300, 5800]);
    PL.setSide(p, 1, 'road'); PL.setSide(p, 4, 'road');
    const W = PL.world(p, A.S); for (const i of [3, 5]) { const b = PL.makeBlock(p, 'neighbour', [0, 0]); b.pts = PL.besideWall(W, i, 1500); b.side = { i, gap: 1500 }; b.above = 1; delete b.floors; p.blocks.push(b); }
    for (const [k, c] of [['powerline', [4500, -6000]], ['ohtank', [-9000, 20000]], ['tower', [20000, 16000]], ['hoarding', [15000, -8000]]]) p.blocks.push(PL.makeBlock(p, k, c));
  }, { placeAgain: true });
};
const allHere = () => { const r = RP.app.state.res; return r.W.list.filter((w) => !w.virtual).map((w) => ['here ' + w.label, { kind: 'block', id: w.id }]).concat(r.tables.map((g) => ['here ' + g.name, { kind: 'table', id: g.id }])); };
const PLANS = ['', 'things', 'showcase', 'most', 'free', 'objects'], LONG = 'Surya Prakash Chaturvedi';
const demo = (x, more) => '?demo=1' + (x === 'objects' ? '&objects=1' : x ? '&example=' + x : '') + (more ? '&' + more : '');
const loginAs = (phone, pw) => async ({ ev, settle }) => { await ev(async ([a, b]) => { const s = document.querySelector('#login'), put = (e, v) => { e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); }; put(s.querySelector('input[type=tel]'), a); put(s.querySelector('.lg-pw input'), b); s.querySelector('[data-go=login]').click(); for (let i = 0; i < 400 && RP.app.state.screen !== 'home'; i++) await new Promise((r) => setTimeout(r, 25)); }, [phone, pw]); await settle(3000); };
const login = loginAs('9811100001', 'arka123456'), asOwner = loginAs('9811100003', 'made-up-owner'), asStaff = loginAs('9811100004', 'made-up-staff');
/* the company's settings in the stand-in of Arka, as version 3; then the Owner's phone with a change of its own on an older version */
const kept = async ({ ev, S }) => { const set = await ev(() => JSON.parse(JSON.stringify(RP.company.body(RP.app.S)))); S.settings.push({ version: 3, body: set, changed_by: 'Nikhil Arora', changed_at: new Date(Date.now() - 36e5).toISOString() }); };
const differ = async (o) => { const { ev, settle, S } = o; await kept(o); await asOwner(o); await ev(() => RP.ui.back()); S.settings.push({ version: 4, body: Object.assign({}, S.settings[0].body, { set: Object.assign({}, S.settings[0].body.set, { floorH: 3000, checkTo: 16, wallGap: 450, approval: 'none' }) }), changed_by: 'Nikhil Arora', changed_at: new Date(Date.now() - 6e5).toISOString() }); await ev(async () => { RP.app.S.steelClear = 60; RP.app.saveSettings(); await RP.company.flush(); while (RP.ui.back()) { /* asked on Home */ } }); await settle(2000); };
/* names and places as long as they come: a lead of today with a long name, one with a survey; the plans of Home in every status they can have */
const long = (S) => { for (const l of [S.leads[1], S.facts[S.leads[1].id]]) Object.assign(l, { name: LONG, area: 'Kamla Nagar Extension', address: '12 Kamla Nagar Extension, Agra' }); };
const plansOnHome = async ({ ev, settle, S }) => {
  await login({ ev, settle });
  await ev(async (leads) => {
    const n = [['Surya Prakash Chaturvedi', { state: 'draft', to_measure: 14 }, 0], ['Meena Gupta', { state: 'measured' }, 1], ['Ritu Agrawal', { state: 'measured' }, 2, '2026-12-20T10:00:00.000Z'], ['Harish Chandra Vishwakarma', { state: 'approved' }, -1], ['Anil', { state: 'changed' }, -1], ['', {}, -1]];
    for (let i = 0; i < n.length; i++) { const q = RP.plan.samplePlan(RP.app.S), l = leads[n[i][2]]; q.id = 'plan-shown-' + i; q.site.customer = n[i][0]; q.summary = Object.assign({ kwp: 4.64, panels: 8, title: '' }, n[i][1]); if (n[i][3]) q.shared = n[i][3]; if (l) q.lead = { id: l.id, code: l.code, name: l.name }; q.updated = new Date(Date.now() - i * 36e5).toISOString(); await RP.store.savePlan(q); }
    await RP.app.showHome();
  }, S.leads);
  await settle(3000);
};
/* a plan of the lead with the long name, laid out and kept in Arka; then what the customer did with its link */
const leadPlan = (then) => async (o) => {
  const { ev, settle, S } = o; await login(o);
  await ev(async (l) => { const q = RP.training.build('b1', RP.app.S); q.id = 'plan-of-lead'; RP.arka.apply(q, l); await RP.store.savePlan(q); await RP.app.openPlan(q.id); }, S.facts[S.leads[1].id]); await settle(20000);
  await ev(async () => { const st = RP.app.state; for (let i = 0; i < 600 && (st.busy || st.shadeDue || !st.res || !st.res.shade); i++) await new Promise((r) => setTimeout(r, 50)); await RP.app.save(true); await RP.arka.flush(); });
  if (then) await then(o);
  await ev(() => RP.app.setTab('share')); await settle(3000);
};
const linked = (what) => leadPlan(async ({ ev, S }) => {
  await ev(async () => { await RP.linkui.make(); });
  const L = Object.values(S.links)[0], now = new Date(Date.now() - 36e5).toISOString(); L.sent_at = now; L.sent_by = 'Gaurav Sharma';
  if (what !== 'sent') Object.assign(L, { opened: 4, first_opened: now, last_opened: now, seen_at: now, seconds: 340, parts: { model: 200, sun: 90, price: 50 } });
  if (what === 'request') L.requests.push({ id: 1, at: now, name: LONG, text: 'Please keep the panels clear of the water tank and leave a wider walkway on the side of the stairs', pin: null, done_at: null });
  if (what === 'approved' || what === 'paper') L.approved = { at: now, name: LONG, how: what === 'paper' ? 'paper' : 'link', by: what === 'paper' ? 'Gaurav Sharma' : null, sign: null };
  await ev(async () => { await RP.linkui.refresh(RP.app.state.plan.id); });
});
const host = (S) => { long(S); S.host = 'design.example.in'; };
function places() {
  const L = [];
  // a plan's own screens: the three steps, the tabs, a plan without panels, on a sample plan, with Guide mode, with the views' layers on
  L.push({ name: 'step roof', link: demo(''), set: () => RP.adding.go(0) }, { name: 'step on', link: demo(''), set: () => RP.adding.go(1) }, { name: 'step around', link: demo(''), set: () => RP.adding.go(2) });
  L.push({ name: 'tab solar', link: demo('house', 'kw=6'), set: () => RP.app.setTab('solar'), slow: 20000 }, { name: 'tab sun', link: demo('house', 'kw=6'), set: () => RP.app.setTab('sun'), slow: 20000 }, { name: 'tab share', link: demo('house', 'kw=6'), set: () => RP.app.setTab('share'), slow: 20000 });
  for (const x of PLANS) L.push({ name: 'cards ' + (x || 'sample'), link: demo(x), many: cards });
  L.push({ name: 'cards added', link: demo(''), many: added }, { name: 'longest wall names', link: demo(''), set: corners, many: allHere, slow: 20000 }, { name: 'longest wall names, the run', link: demo(''), go: async ({ ev, settle }) => { await ev(corners); await settle(20000); await ev(async () => { for (let i = 0; i < 400 && !(RP.app.needs() && RP.app.needs().required.length); i++) await new Promise((r) => setTimeout(r, 50)); }); }, open: () => RP.build.runMeasure(RP.app.measureNow()), slow: 20000 });
  // a plan just begun: the roof's type and its numbers; a thing just placed: its numbers one after the other
  L.push({ name: 'new plan', link: demo(''), set: () => { while (RP.ui.back()) { /* all */ } RP.adding.demo('quick'); } }, { name: 'placed', link: demo(''), many: placed, open: () => { const id = RP.app.state.sel.id; RP.build.runOf(RP.adding.steps(id, [0, 1], false), { end: () => RP.app.redraw() }); } });
  L.push({ name: 'solar without panels', link: demo(''), set: () => { RP.app.state.plan.tables = []; RP.app.state.plan.solar.target = null; RP.app.evaluate({}); RP.app.setTab('solar'); } }, { name: 'share without panels', link: demo(''), set: () => { RP.app.state.plan.tables = []; RP.app.state.plan.solar.target = null; RP.app.evaluate({}); RP.app.setTab('share'); } });
  L.push({ name: 'guide mode', link: demo(''), set: () => { RP.app.S.guideMode = true; RP.app.setTab('build'); } }, { name: 'sample plan', link: demo('', 'sheet=train-a1'), set: () => { while (RP.ui.back()) { /* its brief */ } }, slow: 30000 });
  L.push({ name: 'irradiance', link: demo('house', 'kw=6&tab=solar&map=1'), slow: 20000 }, { name: 'sun path', link: demo('house', 'kw=6&tab=sun&path=1&time=10'), slow: 20000 }, { name: 'locked table', link: demo('house', 'kw=6&tab=solar&lock=1'), slow: 20000 });
  L.push({ name: 'annual shade', link: demo('house', 'kw=6&tab=solar'), open: () => RP.solarui.generation(), slow: 40000 }, { name: 'design document', link: demo('house', 'kw=6'), open: () => RP.doc.open(), slow: 90000 }, { name: 'customer page', link: demo('house', 'kw=6'), open: () => RP.linkui.preview(), slow: 30000, only: true });
  L.push({ name: 'satellite image', link: demo(''), go: async ({ ev, settle }) => { await ev(async () => { const c = document.createElement('canvas'); c.width = 600; c.height = 800; const x = c.getContext('2d'); x.fillStyle = '#8a8f7c'; x.fillRect(0, 0, 600, 800); x.fillStyle = '#c9c4b8'; x.fillRect(180, 240, 240, 320); await RP.picture.add(await new Promise((r) => c.toBlob(r, 'image/jpeg'))); RP.adding.go(0); }); await settle(3000); } });
  L.push({ name: 'image menu', link: demo(''), go: async (o) => { await L.find((x) => x.name === 'satellite image').go(o); }, open: () => RP.picture.menu() });
  L.push({ name: 'shared image', link: demo(''), open: () => { fetch('img/stg-logo.svg').then((r) => r.blob()).then((b) => RP.app.offerPicture(b)); } });
  L.push({ name: 'video', link: demo('house', 'kw=6'), open: () => { RP.video.open({ quick: true }); }, slow: 120000 });
  // without a login, on a computer
  L.push({ name: 'home without a login', link: '?opening=0' });
  // with Arka
  L.push({ name: 'login', link: '?opening=0', arka: {} }, { name: 'home without plans', link: '?opening=0', arka: {}, before: (S) => { S.leads = []; }, go: login }, { name: 'home', link: '?opening=0', arka: {}, before: host, go: plansOnHome });
  L.push({ name: 'plan of a lead', link: '?opening=0', arka: {}, before: long, go: leadPlan(), slow: 20000 });
  for (const w of ['sent', 'opened', 'request', 'approved']) L.push({ name: 'design link ' + w, link: '?opening=0', arka: {}, before: host, go: linked(w), open: () => RP.linkui.open(), slow: 20000 });
  L.push({ name: 'home with answers', link: '?opening=0', arka: {}, before: host, go: async (o) => { await linked('request')(o); await o.ev(() => RP.app.showHome()); await o.settle(4000); } });
  L.push({ name: 'saved plans of a lead', link: '?opening=0', arka: {}, before: long, go: async (o) => { await leadPlan()(o); await o.ev(() => RP.app.showHome()); await o.settle(3000); }, open: () => RP.arka.leads('').then((r) => RP.arka.startFor((r.list || r).find((x) => x.code === 'AG1042'))) });
  L.push({ name: 'the outbox', link: '?opening=0', arka: {}, before: (S) => { long(S); S.denied.push(S.leads[1].id); }, go: async (o) => { await leadPlan()(o); await o.ev(() => RP.app.showHome()); await o.settle(3000); } });
  // the settings: the Owner's, everybody else's (to be read), the first question, two versions
  L.push({ name: 'company settings', link: '?opening=0', arka: {}, before: host, go: async (o) => { await kept(o); await asOwner(o); }, open: () => RP.settings.company() }, { name: 'company settings locked', link: '?opening=0', arka: {}, before: host, go: async (o) => { await kept(o); await asStaff(o); }, open: () => RP.settings.company() });
  L.push({ name: 'company settings offered', link: '?opening=0', arka: {}, before: host, go: async (o) => { await asOwner(o); await o.ev(() => { RP.company.offered(); while (RP.ui.back()) { /* the question itself */ } }); }, open: () => RP.settings.offer() }, { name: 'company settings differ', link: '?opening=0', arka: {}, before: host, go: differ, open: () => RP.settings.clash() });
  L.push({ name: 'phone settings', link: '?opening=0', arka: {}, phone: {}, before: host, go: login, open: () => RP.settings.phone() }, { name: 'plan settings', link: demo(''), set: () => RP.app.change((q) => { RP.plan.pin(q, RP.app.S); Object.assign(q.rules, { itemGap: 600, tankGap: 40 }); q.own = { tolerance: 20 }; }, { keepPanels: true }), open: () => RP.settings.plan() });
  // the folder on the phone: not allowed yet; plans of an earlier installation in it
  L.push({ name: 'backup folder off', link: '?opening=0', phone: { fakeState: 'ask' }, open: () => RP.backup.sheet() }, { name: 'plans found', link: '?opening=0', phone: { fakeFolder: JSON.stringify({ Plans: { 'A.json': '{}', 'B.json': '{}' }, PDF: {}, Videos: {} }) }, open: () => RP.backup.offer() });
  // what a button leads to only after something else was done, opened by its own call: the parts of the settings one by one (the Owner's), a city without units, a site-cut structure, the scenario
  for (const k of ['company', 'designpage', 'pdf', 'structures', 'panels', 'cities', 'defaults', 'spacing', 'inverters', 'place', 'sun', 'elec']) L.push({ name: 'settings, ' + k, link: '?opening=0', arka: {}, before: host, go: async (o) => { await kept(o); await asOwner(o); }, open: '() => RP.settings.part(' + JSON.stringify(k) + ')' });
  L.push({ name: 'next steps', link: '?opening=0', arka: {}, before: host, go: async (o) => { await kept(o); await asOwner(o); }, open: () => RP.linkui.stepsSheet() }, { name: 'licences', link: demo(''), open: () => RP.share.licences() }, { name: 'rendered files', link: demo(''), open: () => RP.share.rendered() });
  L.push({ name: 'city without units', link: demo(''), set: () => { RP.app.change((q) => { q.site.cityId = 'hyderabad'; q.site.city = 'Hyderabad'; }, { keepPanels: true }); RP.app.setTab('solar'); }, open: () => RP.solarui.generation(), slow: 20000 });
  L.push({ name: 'site-cut structure', link: demo(''), set: () => { RP.app.change((q) => { Object.assign(q.solar.structure, { kind: 'raised', front: 1800, back: 2400, rows: 2, portrait: true }); }, { placeAgain: true }); RP.app.setTab('solar'); }, slow: 20000 });
  L.push({ name: 'site-cut table', link: demo(''), go: async ({ ev, settle }) => { await ev(() => { RP.app.change((q) => { Object.assign(q.solar.structure, { kind: 'raised', front: 1800, back: 2400, rows: 2, portrait: true }); }, { placeAgain: true }); RP.app.setTab('solar'); }); await settle(20000); await ev(() => { const g = RP.app.state.res.tables.find((x) => x.ours); RP.app.select({ kind: 'table', id: g.id }); }); await settle(4000); } });
  L.push({ name: 'neighbours higher', link: demo('', 'tab=sun'), open: () => RP.sunui.whatIf(), slow: 60000 }, { name: 'layout options', link: demo('house', 'kw=6&tab=solar'), open: () => RP.solarui.layoutOptions(), slow: 60000 }, { name: 'sizes on this roof', link: demo('house', 'kw=6&tab=solar'), open: () => RP.solarui.sizeComparison(), slow: 60000 });
  L.push({ name: 'no satellite image', link: demo(''), open: () => RP.picture.menu() }, { name: 'floor height', link: demo(''), open: () => RP.build.floorHeight() }, { name: 'linked lead', link: '?opening=0', arka: {}, before: long, go: leadPlan(), open: () => RP.arka.leadSheet(), slow: 20000 }, { name: 'not linked', link: '?opening=0', arka: {}, before: long, go: async (o) => { await login(o); await o.ev(async () => { const q = RP.plan.samplePlan(RP.app.S); q.id = 'plan-loose'; await RP.store.savePlan(q); await RP.app.openPlan(q.id); }); await o.settle(8000); }, open: () => RP.arka.leadSheet(), slow: 20000 });
  L.push({ name: 'design link paper', link: '?opening=0', arka: {}, before: host, go: linked('paper'), open: () => RP.linkui.open(), slow: 20000 });
  L.push({ name: 'design link again', link: '?opening=0', arka: {}, before: host, go: async (o) => { await linked('opened')(o); await o.ev(async () => { RP.app.change((q) => { const t = q.tables.find((x) => x.ours !== false); t.cy += 300; t.locked = 'pos'; }, { keepPanels: true }); await RP.app.save(true); }); await o.settle(8000); }, open: () => RP.linkui.open(), slow: 20000 });
  L.push({ name: 'design link revised', link: '?opening=0', arka: {}, before: host, go: (o) => L.find((x) => x.name === 'design link again').go(o), open: () => RP.linkui.send(), slow: 20000 }, { name: 'second step', link: demo(''), open: () => RP.share.next({ kind: 'video', files: [], text: '' }) });
  L.push({ name: 'electrical layout', link: demo('house', 'kw=6'), set: () => { RP.app.change((p) => { p.elec = RP.elec.make(); }, { keepPanels: true }); RP.app.setTab('elec'); }, slow: 20000, theirs: true });
  return L;
}

/* ---------- the walk ---------- */
let count = 0;
const slug = (s) => s.toLowerCase().replace(/\.js/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 70);
const t0 = Date.now(), talk = process.env.TALK ? (...a) => console.log(((Date.now() - t0) / 1000).toFixed(1), ...a) : () => {};
const seen = new Map(), longest = new Map(), pressed = new Set(), sites = {}, found = [], shots = [], log = [];
/* one browser; two of them work side by side through the same list of places, and neither goes through a screen the other has seen */
async function walker(port, browser, queue) {
  const [W, H] = SIZES[0]; let p = null, ctx = null, errs = [], Arka = null;
  /* a place opened: the page, the stand-ins, what it keeps, and the screen it starts from */
  const open = async (pl) => {
    const link = pl.link; Arka = fakeArka(); if (pl.before) pl.before(Arka);
    if (ctx) await ctx.close();
    ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: DPR, isMobile: true, hasTouch: true, locale: 'en-IN', timezoneId: 'Asia/Kolkata', reducedMotion: 'reduce', permissions: ['camera', 'geolocation'], geolocation: { latitude: 27.18, longitude: 78.01 }, userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Mobile Safari/537.36' });
    p = await ctx.newPage(); p.setDefaultTimeout(30000);
    p.on('pageerror', (e) => errs.push(e.message + ' ' + ((e.stack || '').split('\n')[1] || '').trim())); p.on('console', (m) => { if (/ROOFAPP (error|failed|rejection)/.test(m.text())) errs.push(m.text().slice(0, 300)); });
    p.on('filechooser', () => {}); p.on('dialog', (d) => d.dismiss().catch(() => {}));
    // (what the phone keeps is there before its stand-in reads it)
    if (pl.phone) await p.addInitScript((o) => { try { for (const k of Object.keys(o)) if (localStorage.getItem(k) == null) localStorage.setItem(k, o[k]); } catch (e) { /* closed */ } }, pl.phone);
    await p.addInitScript(fakePhone); await p.addInitScript(LIB); await p.addInitScript(() => { try { localStorage.setItem('fakeApps', 'com.whatsapp,com.whatsapp.w4b'); } catch (e) { /* closed */ } });
    if (pl.arka) await p.addInitScript((c) => { window.SURYAX_ARKA = Object.assign({ url: 'https://arka.test/', key: 'sb_publishable_test' }, c); }, pl.arka);
    if (THUMBS) await p.addInitScript((v) => { try { if (!localStorage.getItem('suryax.thumbs')) localStorage.setItem('suryax.thumbs', v); } catch (e) { /* closed */ } }, THUMBS);
    await p.route('https://arka.test/**', (r) => arkaRoute(r, Arka));
    await p.goto('http://127.0.0.1:' + port + '/index.html' + link);
    await p.waitForFunction((d) => { if (!window.RP || !RP.app || !RP.app.state || !RP.share || !window.RoofApp) return false; const s = RP.app.state; return d ? s.screen === 'edit' && s.res && !s.busy : s.screen === 'home' || s.screen === 'login'; }, /demo=1/.test(link), { timeout: 120000 });
    await settle(pl.slow || 6000);
    if (pl.go) await pl.go({ ev, settle, p, S: Arka });
    if (pl.set) await ev(pl.set);
    await settle(pl.slow || 6000);
    await ev(() => { if (RP.scene.ok) RP.scene.quality('fast'); });
  };
  // the state a place starts from is kept, then its own sheet opened
  const start = async (pl) => { await ev(() => { __S.base(); return __S.draw(false); }); if (pl.open) { await ev((f) => { (0, eval)('(' + f + ')')(); }, String(pl.open)); await p.waitForFunction(() => !!document.querySelector('.sheet.in') || !__S.layer().matches('.screen'), null, { timeout: 8000 }).catch(() => log.push('nothing opened: ' + pl.name)); await settle(pl.slow); } };
  const choose = async (what) => { await ev((x) => { while (RP.ui.back()) { /* all */ } RP.app.setTab(x.kind === 'table' || x.kind === 'la' ? 'solar' : 'build'); if (x.place) { const H = RP.app.state.res.W.house, q = H.inner, m = (i) => q.reduce((a, v) => a + v[i], 0) / q.length; RP.adding.place(x.place, x.place === 'part' ? { on: H.id, side: 0, c: [(q[0][0] + q[1][0]) / 2, (q[0][1] + q[1][1]) / 2] } : x.out ? { on: null, c: [Math.max(...q.map((v) => v[0])) + 9000, m(1)] } : { on: H.id, c: [m(0), m(1)] }); } else if (x.add) { RP.app.select(null); RP.build.addHere(x.add); } else RP.app.select(x); }, what); await settle(4000); if (what.place) { await ev(() => { while (RP.ui.back()) { /* its numbers: asked again as the place's own screen */ } }); await settle(); } };
  const ev = (f, a) => p.evaluate(f, a), settle = (ms) => ev((m) => __S.settle(m), ms);
  const note = async () => { const s = await ev(() => { const x = __S.sites; __S.sites = {}; return x; }).catch(() => ({})); for (const k of Object.keys(s)) sites[k] = (sites[k] || 0) + s[k]; };
  /* a screen: measured and photographed at each height when it is a new one */
  const look = async (node) => {
    const sig = await ev(() => __S.sig()), pad = await ev(() => __S.pad()); await note();
    if (seen.has(sig) && !(pad && pad.n > (longest.get(sig) || 0) + 2)) return null;
    if (pad) longest.set(sig, pad.n);
    const id = String(++count).padStart(3, '0'); seen.set(sig, id); talk('  new screen ' + id + ' ' + sig);
    const one = { id, name: '', path: node.say, files: {}, view: {} }; shots.push(one);
    for (const [w, h] of SIZES) {
      const size = w + 'x' + h;
      if (SIZES.length > 1) await p.setViewportSize({ width: w, height: h });
      await ev(async () => { const e = __S.scroller(); if (e) e.scrollTop = 0; await __S.draw(true); await __S.fit(); });
      // (a screen that became another one while it was measured is measured again)
      let m = null;
      for (let i = 0; i < 3; i++) { const s = await ev(() => __S.sig()); m = await ev((k) => __S.measure(k), KNOWN); if ((await ev(() => __S.sig())) === s) break; await settle(3000); await ev(() => __S.fit()); }
      const files = (one.files[size] = []);
      one.name = m.name; one.title = m.title; one.view[size] = m.view;
      if (errs.length) { m.out.push(...errs.map((e) => ({ kind: 'error', what: 'page', cls: '', text: e }))); errs = []; }
      if (SHOTS) {
        const base = id + '-' + slug(m.name);
        await ev(() => { const t = document.querySelector('.toast'); if (t) t.classList.remove('in'); });
        const shot = async (n) => { const f = base + n + '.jpg'; await p.screenshot({ path: path.join(OUT, size, f), type: 'jpeg', quality: 80 }).catch(() => {}); files.push(f); };
        await shot('');
        if (process.env.ICONS && h === SIZES[0][1]) for (const q of await ev(() => __S.icons())) {
          const k = q.n + '|' + q.s + '|' + q.t.replace(/[\d,.]+/g, '#'); if (icons.has(k)) { icons.get(k).on++; continue; }
          const b = await p.screenshot({ clip: { x: q.x, y: q.y, width: 176, height: 52 }, type: 'png' }).catch(() => null); if (b) icons.set(k, Object.assign(q, { on: 1, at: m.name, pic: b.toString('base64') }));
        }
        if (m.scroll && m.scroll[0] > m.scroll[1] + 30) { for (let n = 2, y = m.scroll[1] - 60; n < 7 && y < m.scroll[0] - 60; n++, y += m.scroll[1] - 60) { await ev((v) => { __S.scroller().scrollTop = v; }, y); await shot('-' + n); } await ev(() => { __S.scroller().scrollTop = 0; }); }
      }
      m.out.push(...(await ev(() => __S.longest())));
      if (node.place.theirs) for (const o of m.out) o.view = true;
      if (m.out.length) found.push({ id, size, name: m.name, title: m.title, path: node.say, out: m.out });
    }
    if (SIZES.length > 1) { await p.setViewportSize({ width: W, height: H }); await ev(() => __S.fit()); }
    await ev(() => __S.draw(false));
    return { sig, id, name: one.name, plain: await ev(() => __S.layer().id === 'edit' && !RP.app.state.mode), controls: await ev(() => __S.controls()) };
  };
  const goTo = async (node) => {
    talk('  back to ' + node.say);
    if (!(await ev(() => __S.back()))) { talk('  opened again: ' + (await ev(() => __S.name()))); await open(node.place); if (node.place.pick) await choose(node.place.pick); await start(node.place); }
    else { await settle(); if (node.place.open) { await ev((f) => { (0, eval)('(' + f + ')')(); }, String(node.place.open)); await settle(node.place.slow); } }
    for (const c of node.path) { if (!(await ev((x) => __S.press(x), c))) return false; await settle(); }
    return true;
  };
  /* a place gone through, the shortest ways first: every control of its first screen, then those of the screens that opened, and so on. The tabs of a plan and the cards of its things are
     places of their own: met on the way they are looked at, no more */
  const explore = async (place, say) => {
    // (a place that was met before from another one is not photographed again, but it is gone through all the same)
    const first = (await look({ place, path: [], say })) || (await ev(() => ({ name: __S.name(), controls: __S.controls() }))), list = [Object.assign(first, { place, path: [], say, depth: 0 })];
    for (let node; (node = list.shift()); ) {
      if (node.place.only || node.depth > DEPTH) continue;
      if (node.path.length && !(await goTo(node))) { log.push('lost: ' + node.say); continue; }
      const at = await ev(() => __S.at());
      for (const c of node.controls) {
        // (the tabs, the bar at the top and the view's own controls are the same on every card)
        const key = (c.all ? (/^sample plan/.test(place.name) ? 'sample' : 'plan') : node.name) + '|' + c.label + '|' + c.k;
        if (pressed.has(key)) continue; pressed.add(key);
        if ((await ev(() => __S.at())) !== at && !(await goTo(node))) { log.push('lost: ' + node.say); break; }
        talk('press ' + node.path.length + ' ' + c.label);
        if (!(await ev((x) => __S.press(x), c))) continue;
        const still = await settle(place.slow && node.depth < 2 ? place.slow : 0);
        if (await ev(() => !window.__S || !RP.app).catch(() => true)) { log.push('the page was left: ' + node.say + ' > ' + c.label); await open(place); if (place.pick) await choose(place.pick); await start(place); continue; }
        await note();
        if (!still) { talk('  not at rest'); log.push('not at rest: ' + node.say + ' > ' + c.label); }
        const next = { place, path: node.path.concat(c), say: node.say + ' > ' + c.label, depth: node.depth + (/\[skip\]/.test(c.label) ? 0 : 1) }, got = await look(next);
        if (errs.length) { found.push({ id: node.id, size: SIZES[0].join('x'), name: node.name, title: '', path: next.say, out: errs.map((e) => ({ kind: 'error', what: 'page', cls: '', text: e })) }); errs = []; }
        // a question (yes or no) leads nowhere new; both of its answers are the end of something
        if (got && !/^confirm /.test(got.name) && !(await ev(() => __S.away())) && !(got.plain && got.name !== first.name)) list.push(Object.assign(next, got));
      }
    }
  };
  for (let pl; (pl = queue.shift()); ) {
    const t1 = Date.now(), n0 = shots.length, p0 = pressed.size;
    try {
      await open(pl);
      if (pl.many) {
        await ev(() => { __S.base(); __S.b0 = __S.b; });
        for (const [name, pick] of await ev(pl.many)) {
          if (DONE.has(name)) continue; DONE.add(name);
          const one = Object.assign({}, pl, { pick });
          await choose(pick); await start(one); await explore(one, pl.name + ', ' + name);
          await ev(async () => { __S.b = __S.b0; await __S.back(); }); await settle();
        }
      } else { await start(pl); await explore(pl, pl.name); }
    } catch (e) { log.push('stopped in ' + pl.name + ': ' + e.message.split('\n')[0]); }
    console.log(pl.name + ': to ' + shots.length + ' screens (+' + (shots.length - n0) + '), ' + (pressed.size - p0) + ' controls, ' + Math.round((Date.now() - t1) / 1000) + ' s');
  }
  if (ctx) await ctx.close();
}
const DONE = new Set();   // the kinds of thing whose card was gone through
const icons = new Map();  // ICONS=1: each use of an icon once: its name, its size, its words
let THUMBS = null;
(async () => {
  if (process.env.PLACES) { console.log(places().map((x) => x.name + '  ' + x.link).join('\n')); return; }
  const { chromium } = require('playwright');
  fs.mkdirSync(OUT, { recursive: true });
  const TYPE = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', json: 'application/json', png: 'image/png', jpg: 'image/jpeg', ttf: 'font/ttf', mp3: 'audio/mpeg', m4a: 'audio/mp4' };
  const files = http.createServer((q, r) => { const f = path.join(WWW, path.normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)).replace(/^[/\\]+/, '') || 'index.html'); if (!f.startsWith(WWW) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPE[f.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
  await new Promise((ok) => files.listen(0, '127.0.0.1', ok));
  const args = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'];
  for (const s of SIZES) { const d = path.join(OUT, s.join('x')); fs.rmSync(d, { recursive: true, force: true }); fs.mkdirSync(d, { recursive: true }); }
  const queue = places().filter((x) => !ONLY || ONLY.test(x.name));
  await Promise.all(Array.from({ length: Math.min(Number(process.env.JOBS || 2), queue.length) }, async () => { const b = await chromium.launch({ args }); try { await walker(files.address().port, b, queue); } finally { await b.close(); } }));
  files.close();
  const calls = callSites(), left = calls.filter((c) => !Object.keys(sites).some((k) => { const m = k.split(':'); return m[0] === c.file && Number(m[1]) === c.line && Math.abs(Number(m[2]) - c.col) < 3; }));
  fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify({ screens: shots, found, calls: calls.length, left, log, seconds: Math.round((Date.now() - t0) / 1000) }, null, 1));
  console.log('\n' + shots.length + ' screens, ' + pressed.size + ' controls pressed, ' + Math.round((Date.now() - t0) / 60000) + ' minutes');
  for (const [w, h] of SIZES) {
    const size = w + 'x' + h, all = found.filter((f) => f.size === size), mine = all.map((f) => Object.assign({}, f, { out: f.out.filter((o) => !o.view) })).filter((f) => f.out.length), n = {}; for (const f of mine) for (const o of f.out) n[o.kind] = (n[o.kind] || 0) + 1;
    console.log('\n' + size + ': faults on ' + mine.length + ' screens: ' + (Object.entries(n).map(([k, v]) => k + ' ' + v).join(', ') || 'none'));
    // the same part at fault on many screens is one fault of the part
    const by = new Map(); for (const f of mine) for (const o of f.out) { const k = o.kind + '  ' + o.cls; if (!by.has(k)) by.set(k, { n: 0, on: new Set(), eg: o, f }); const q = by.get(k); q.n++; q.on.add(f.id); }
    for (const [k, q] of [...by.entries()].sort((a, b) => b[1].on.size - a[1].on.size)) console.log('  ' + String(q.n).padStart(4) + ' on ' + String(q.on.size).padStart(3) + '  ' + k + '   e.g. ' + q.f.id + ' ' + q.f.name + ': ' + q.eg.what + ' ' + q.eg.text);
    const v = all.flatMap((f) => f.out.filter((o) => o.view).map((o) => o.kind + '  ' + o.cls)), vn = {}; for (const k of v) vn[k] = (vn[k] || 0) + 1;
    if (v.length) console.log('  over the 3D view and in the Electrical layout (not to be touched): ' + Object.entries(vn).sort((a, b) => b[1] - a[1]).slice(0, 14).map(([k, x]) => x + ' ' + k).join('; '));
  }
  if (icons.size) {
    const list = [...icons.values()].sort((a, b) => (a.n < b.n ? -1 : a.n > b.n ? 1 : b.s - a.s)), names = [...new Set(list.map((q) => q.n))], b = await chromium.launch(), pg = await b.newPage({ viewport: { width: 1180, height: 800 }, deviceScaleFactor: 2 });
    await pg.setContent('<style>body{font:12px Inter,system-ui,sans-serif;margin:16px;background:#fff;color:#1c1c1e}h1{font-size:17px}h2{font-size:14px;margin:14px 0 6px;border-top:1px solid #ddd;padding-top:10px}.g{display:flex;flex-wrap:wrap;gap:10px 12px}figure{margin:0;width:176px}img{width:176px;height:52px;border:1px solid #e3e3e8;border-radius:6px;display:block}figcaption{color:#666;font-size:11px;line-height:14px;margin-top:3px}</style><h1>The icons of the app where they stand, at their real size on a phone 360 px wide: ' + names.length + ' icons, ' + list.length + ' uses</h1>'
      + names.map((n) => '<h2>' + n + '</h2><div class="g">' + list.filter((q) => q.n === n).map((q) => '<figure><img src="data:image/png;base64,' + q.pic + '"><figcaption>' + q.s + ' px, ' + q.at.replace(/</g, '&lt;') + '</figcaption></figure>').join('') + '</div>').join(''));
    await pg.screenshot({ path: path.join(OUT, 'icons.png'), fullPage: true }); await b.close();
    fs.writeFileSync(path.join(OUT, 'icons.json'), JSON.stringify(list.map((q) => [q.n, q.s, q.t, q.at, q.on])));
    console.log('\n' + names.length + ' icons in ' + list.length + ' uses: ' + path.join(OUT, 'icons.png'));
  }
  if (log.length) console.log('\n' + log.slice(0, 60).join('\n'));
  console.log('\nopened ' + (calls.length - left.length) + ' of ' + calls.length + ' places in the code that open a sheet, a list, a pad or a question' + (left.length ? '; not opened:' : ''));
  for (const c of left) console.log('  ' + c.file + ':' + c.line + '  ' + c.kind + ' ' + c.title);
  console.log('\npictures and report.json: ' + OUT);
  process.exit(found.some((f) => f.out.some((o) => !o.view)) ? 1 : 0);
})();

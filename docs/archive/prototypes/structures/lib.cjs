// Shared helpers for the checks of 8 Dec (22:15): the app's own page in a phone-size browser, real touches.
const { chromium, devices } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.ttf': 'font/ttf', '.mp3': 'audio/mpeg', '.json': 'application/json' };
exports.run = async (root, port, fn, size) => {
  const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }).listen(port);
  const b = await chromium.launch();
  const ctx = await b.newContext({ ...devices['Pixel 7'], viewport: size || { width: 412, height: 915 }, deviceScaleFactor: 2 }), p = await ctx.newPage();
  const cdp = await ctx.newCDPSession(p);
  const errs = []; p.on('pageerror', (e) => errs.push(String(e).split('\n')[0]));
  const touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y], i) => ({ x, y, id: i })) });
  const wait = (ms) => p.waitForTimeout(ms);
  const T = {
    p, wait, errs,
    open: async (q) => { await p.goto('http://localhost:' + port + '/index.html?' + q); await p.waitForFunction(() => window.RP && RP.app && RP.app.state && RP.app.state.res && !RP.app.state.busy && RP.app.state.res.W, null, { timeout: 40000 }); await wait(1800); },
    idle: async () => { await p.waitForFunction(() => RP.app.state.res && !RP.app.state.busy, null, { timeout: 40000 }); await wait(250); },
    tap: async (x, y) => { await touch('touchStart', [[x, y]]); await wait(40); await touch('touchEnd', []); await wait(420); },
    // hold, then slide: as a finger lifts a block and takes it somewhere
    drag: async (x0, y0, x1, y1, n = 16, hold = 620) => { await touch('touchStart', [[x0, y0]]); await wait(30 + hold); for (let i = 1; i <= n; i++) { await touch('touchMove', [[x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n]]); await wait(22); } await wait(120); await touch('touchEnd', []); await wait(700); },
    scr: (x, y, z) => p.evaluate(([x, y, z]) => { const r = document.getElementById('view').getBoundingClientRect(), s = RP.scene.toScreen(x, y, z); return s ? [r.left + s[0], r.top + s[1]] : null; }, [x, y, z]),
    pick: (x, y) => p.evaluate(([x, y]) => { const r = document.getElementById('view').getBoundingClientRect(); const h = RP.scene.pick(x - r.left, y - r.top); return h ? { kind: h.kind, id: h.id, up: !!h.up, z: h.p && Math.round(h.p[2]) } : null; }, [x, y]),
    blocks: () => p.evaluate(() => RP.app.state.res.W.list.map((w) => ({ id: w.id, kind: w.kind, label: w.label, own: w.own, c: w.c.map(Math.round), top: Math.round(w.top), z0: Math.round(w.z0), base: Math.round(w.base), on: w.parent || null, area: Math.round(w.area), shape: w.shape, item: !!w.k.item, att: !!w.b.att }))),
    tables: () => p.evaluate(() => RP.app.state.res.tables.map((g) => ({ id: g.id, name: g.name, ours: g.ours, on: g.on, cx: Math.round(g.t.cx), cy: Math.round(g.t.cy), ok: g.fit.ok, why: g.fit.why || '', base: Math.round(g.base), size: g.size, count: g.count }))),
    // two solid things in the same space that do not stand on each other
    inside: () => p.evaluate(() => {
      const W = RP.app.state.res.W, G = RP.geo, out = [];
      const solid = (w) => (w.shape === 'prism' || w.shape === 'round') && !w.b.att;
      const anc = (a, b) => { for (let x = a; x; x = x.parent ? W.by.get(x.parent) : null) if (x.id === b.id) return true; return false; };
      const L = W.list.filter(solid);
      for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
        const a = L[i], b = L[j];
        if (anc(a, b) || anc(b, a)) continue;
        const z = Math.min(a.top, b.top) - Math.max(a.z0, b.z0);
        if (z < 60) continue;
        const hit = G.inPoly(b.poly, a.c[0], a.c[1]) || G.inPoly(a.poly, b.c[0], b.c[1]) || a.poly.some((v) => G.inPoly(b.poly, v[0], v[1])) || b.poly.some((v) => G.inPoly(a.poly, v[0], v[1]));
        if (hit) out.push(a.label + ' and ' + b.label + ' share ' + Math.round(z) + ' mm of height');
      }
      // a tree, a pole or a tower whose foot is inside a building
      for (const t of W.list.filter((w) => w.shape === 'tree' || w.shape === 'tower' || (w.shape === 'round' && w.k.group === 'around'))) for (const b of W.list.filter((w) => w.shape === 'prism' && w.k.room)) if (!anc(t, b) && G.inPoly(b.poly, t.c[0], t.c[1]) && t.z0 < b.top - 60) out.push(t.label + ' has its foot inside ' + b.label);
      return [...new Set(out)];
    }),
    issues: () => p.evaluate(() => (RP.app.state.res.issues || []).map((i) => i.level + ': ' + i.text)),
    undoAll: async () => { for (let i = 0; i < 40 && await p.evaluate(() => RP.app.state.undo.length > 0); i++) { await p.evaluate(() => RP.app.undo()); await wait(60); } await T.idle(); },
  };
  try { await fn(T); } catch (e) { console.log('STOPPED ' + (e && e.stack ? e.stack.split('\n').slice(0, 3).join(' | ') : e)); }
  if (errs.length) console.log('PAGE ERRORS ' + errs.join(' || '));
  await ctx.close(); await b.close(); srv.close();
};

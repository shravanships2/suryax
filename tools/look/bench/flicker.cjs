/* node flicker.cjs <app folder> [<link>]: do the joints of the floor flicker? (7.0.0)
   The view of a phone 360 px wide as it moves (one frame a picture, no view at rest): turned, tilted and moved closer in small steps, as by a slow
   finger. Of each frame the points of the roof's floor are read where they are on the screen, after a blur of one point (what an eye
   at arm's length sees). Points in the sun or in one shade all the time, away from edges, shadows and things. Said, in steps of 255:
     joint     how much darker the joints are than the tiles beside them, in the mean of all frames
     still     how much a point of the floor changes from its own mean (root mean square): [on a joint, between joints]
     jump      the change from one frame to the next that only one of a hundred points exceeds: [on a joint, between joints]
   A line drawn badly jumps from point to point of the screen as the view moves: then still and jump are large beside joint. */
const { chromium } = require('/opt/node-tools/node_modules/playwright'); const { spawn } = require('child_process'); const path = require('path');
(async () => {
  const dir = process.argv[2], link = process.argv[3] || 'example=house&kw=3', port = 8800 + Math.floor(Math.random() * 180), srv = spawn('node', [path.join(dir, 'tools/serve.mjs'), String(port)], { stdio: 'ignore', cwd: dir }); await new Promise((r) => setTimeout(r, 900));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  try {
    const cx = await b.newContext({ viewport: { width: 360, height: 780 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }); await cx.addInitScript('window.SURYAX_GATHER = 1;');
    const p = await cx.newPage(); p.setDefaultTimeout(240000); p.on('pageerror', (e) => console.log('PAGE ERROR', e.message));
    await p.goto(`http://localhost:${port}/index.html?demo=1&${link}`);
    await p.waitForFunction(() => window.RP && RP.app && RP.app.state.res && !RP.app.state.busy && RP.scene.ok, null, { timeout: 60000 });
    if (process.env.PRE) { await p.evaluate(process.env.PRE); await p.waitForTimeout(600); }
    await p.evaluate(([day, hr]) => { RP.app.setDay(day); RP.app.setTime(hr); document.getElementById('btnFit').click(); }, [process.env.DAY || '12-21', Number(process.env.HOUR || 12)]); await p.waitForTimeout(1500);
    const r = await p.evaluate(async (N) => {
      const SC = RP.scene, CAM = RP.cam, R = SC.three.renderer, g = R.getContext(), W = RP.app.state.res.W, H = W.house, G = RP.geo, T = THREE, z = H.top;
      RP.look.bake.finish(); SC.setPaused(true); const s0 = CAM.state(), cam = SC.camera, w = g.drawingBufferWidth, h = g.drawingBufferHeight, C = SC.V(H.c[0], H.c[1], z);
      // the points of the floor: every 30 mm, 0.5 m and more from a wall and from all that stands on it
      const inner = G.inset(H.inner || H.poly, 500), tables = RP.app.state.res.tables, pts = [], bb = G.bbox(inner), pitch = Number(window.PITCH || 1200);
      const near = (q) => W.list.some((x) => x.parent === H.id && x.shape !== 'zone' && G.distToPoly(x.poly, q) < 500) || W.list.some((x) => x.parent === H.id && x.shape !== 'zone' && G.inPoly(x.poly, ...q)) || tables.some((t) => G.inPoly(t.foot, ...q) || G.distToPoly(t.foot, q) < 300);
      for (let x = bb[0]; x < bb[2]; x += 30) for (let y = bb[1]; y < bb[3]; y += 30) if (G.inPoly(inner, x, y) && !near([x, y])) pts.push([x, y]);
      const px = new Uint8Array(w * h * 4), v = new T.Vector3();
      const frame = () => {
        R.render(SC.three.scene, cam); g.readPixels(0, 0, w, h, g.RGBA, g.UNSIGNED_BYTE, px);
        const a = new Float32Array(w * h), q = new Float32Array(w * h), K = [0.06, 0.24, 0.40, 0.24, 0.06]; for (let i = 0; i < w * h; i++) a[i] = 0.2126 * px[i * 4] + 0.7152 * px[i * 4 + 1] + 0.0722 * px[i * 4 + 2];
        for (let y = 0; y < h; y++) for (let x = 2; x < w - 2; x++) { let s = 0; for (let k = -2; k <= 2; k++) s += a[y * w + x + k] * K[k + 2]; q[y * w + x] = s; }
        for (let y = 2; y < h - 2; y++) for (let x = 0; x < w; x++) { let s = 0; for (let k = -2; k <= 2; k++) s += q[(y + k) * w + x] * K[k + 2]; a[y * w + x] = s; }
        cam.updateMatrixWorld(true);
        return Float32Array.from(pts, ([x, y]) => { v.copy(SC.V(x, y, z)).project(cam); const X = (v.x + 1) / 2 * w - 0.5, Y = (v.y + 1) / 2 * h - 0.5, i = Math.floor(X), j = Math.floor(Y), s = X - i, t = Y - j; if (i < 3 || j < 3 || i > w - 5 || j > h - 5) return NaN; const o = j * w + i; return (a[o] * (1 - s) + a[o + 1] * s) * (1 - t) + (a[o + w] * (1 - s) + a[o + w + 1] * s) * t; });
      };
      const turnTo = (a, t, k) => { const x = s0.pos[0] - C.x, y = s0.pos[1] - C.y, zz = s0.pos[2] - C.z, c = Math.cos(a), s = Math.sin(a); CAM.setState({ yaw: s0.yaw + a, pitch: s0.pitch + t, pos: [C.x + (x * c + zz * s) * k, C.y + y * k, C.z + (-x * s + zz * c) * k] }); };
      const out = {}, med = (l) => l.sort((p, q) => p - q)[l.length >> 1];
      for (const [name, step] of [['turn', (i) => turnTo(i * 0.0011, 0, 1)], ['tilt', (i) => turnTo(0, i * 0.0004, 1)], ['closer', (i) => turnTo(0, 0, 1 - i * 0.0012)]]) {
        const F = []; for (let i = 0; i < N; i++) { step(i); F.push(frame()); if (i % 8 === 7) await new Promise((r) => setTimeout(r, 0)); }
        const on = [], off = [], J = [], mean = pts.map((_, k) => F.reduce((s, f) => s + f[k], 0) / N);
        // what is sunny or shaded all the time: no shadow's edge runs through its surroundings (a step of more than 14 in 90 mm)
        const at = new Map(pts.map((q, k) => [q.join(), k])), calm = (k) => { const q = pts[k]; for (const [a, b] of [[90, 0], [-90, 0], [0, 90], [0, -90]]) { const o = at.get((q[0] + a) + ',' + (q[1] + b)); if (o === undefined || !(Math.abs(mean[o] - mean[k]) < 22)) return false; } return true; };
        const o0 = H.inner ? H.inner[0] : H.poly[0], far = (v) => { const m = ((v % pitch) + pitch) % pitch; return Math.min(m, pitch - m); };
        const mj = [], mt = [], Jt = []; let hid = 0;
        pts.forEach((q, k) => {
          if (!isFinite(mean[k]) || !calm(k)) return;
          // a panel or a wall passes before it as the view turns: no point of the floor all the time
          if (F.some((f) => Math.abs(f[k] - mean[k]) > 7)) { hid++; return; }
          const d = Math.min(far(q[0] - o0[0]), far(q[1] - o0[1])), v = Math.sqrt(F.reduce((s, f) => s + (f[k] - mean[k]) ** 2, 0) / N), l = d < 16 ? J : d > 90 ? Jt : null;
          (d < 16 ? on : d > 90 ? off : []).push(v); if (d < 16) mj.push(mean[k]); else if (d > 90 && d < 200) mt.push(mean[k]);
          if (l) for (let i = 1; i < N; i++) l.push(Math.abs(F[i][k] - F[i - 1][k]));
        });
        const rms = (l) => Math.sqrt(l.reduce((s, v) => s + v * v, 0) / Math.max(1, l.length)), p99 = (l) => { l = Float32Array.from(l).sort(); return +l[Math.floor(l.length * 0.99)].toFixed(3); };
        out[name] = { points: on.length + off.length, hid, floor: +med(mt).toFixed(1), joint: +(med(mt) - med(mj)).toFixed(2), still: [+rms(on).toFixed(3), +rms(off).toFixed(3)], jump: [p99(J), p99(Jt)] };
      }
      return out;
    }, Number(process.env.N || 40));
    console.log(path.basename(dir), JSON.stringify(r));
  } catch (e) { console.log('FAILED', e.message.slice(0, 900)); }
  await b.close(); srv.kill();
})();

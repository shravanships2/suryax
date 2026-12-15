/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* The numbers of the Sun tab board, read from the engine of 6.14 on the sample site (15 Dec 2026): sunrise, solar
   noon, sunset and the sun at 10 am on the three days; the annual shade by object; each panel's share of the sun;
   the tilt and facing factor; the units by month; the panels in shade every half hour of 21 December.
   NODE_PATH=/opt/node-tools/node_modules node sunfacts.cjs */
const { open } = require('./lib.cjs');
(async () => {
  const T = await open('demo=1&tab=sun', { scale: 1 });
  {
  const r = await T.p.evaluate(async () => {
      const A = RP.app, SH = RP.shade, R = RP.report, S = A.S, st = A.state, W = st.res.W;
      const out = {};
      const hm = (h) => { const m = Math.round(h * 60); return Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0'); };
      for (const day of ['12-21', '3-21', '6-21']) {
        const d = SH.daylight(S.location, day);
        // solar noon: the hour of the highest sun, searched by the minute
        let best = null;
        for (let h = 11; h <= 13.5; h += 1 / 60) { const s = SH.sunAt(S.location, W.faces, day, h); if (!best || s.el > best.el) best = { h, el: s.el, az: s.az }; }
        const at10 = SH.sunAt(S.location, W.faces, day, 10);
        out[day] = { rise: hm(d.rise), set: hm(d.set), length: hm(d.set - d.rise), noon: hm(best.h), noonEl: best.el.toFixed(1), az10: at10.az.toFixed(1), el10: at10.el.toFixed(1), compass10: RP.sun.compass(at10.az) };
      }
      const t0 = performance.now();
      const y = await A.year();
      out.yearMs = Math.round(performance.now() - t0);
      out.year = y ? { n: y.n, keys: Object.keys(y), objects: (y.objects || []).map((o) => ({ name: o.name, periods: R.periodsText(o.periods), from: R.hourText(o.from), to: R.hourText(o.to), panels: o.panels, minutes: o.minutes, worst: o.worst && { doy: R.dayText(o.worst.doy), h: R.hourText(o.worst.h), n: o.worst.n } })), may: (y.may || []).length } : null;
      const sh = st.res.shade;
      out.shade = { keys: Object.keys(sh), score: sh.score, loss: sh.loss, decPanels: sh.decPanels, n: sh.n };
      const all = [...sh.panels.values()].flat();
      out.panelKeys = Object.keys(all[0] || {});
      out.panels = all.map((x) => ({ i: x.i, score: x.score != null ? +x.score.toFixed(3) : null, dec: x.decAt && x.decAt.length ? [R.hourText(Math.min(...x.decAt)), R.hourText(Math.max(...x.decAt)), x.decAt.length] : null }));
      out.units = st.res.units; out.kwp = st.res.kwp; out.months = st.res.months || null; out.resKeys = Object.keys(st.res);
      out.loc = S.location;
      return out;
    });
  console.log(JSON.stringify(r, null, 1).slice(0, 6000));
  }
  {
  const r = await T.p.evaluate(async () => {
      const A = RP.app, SH = RP.shade, R = RP.report, S = A.S, st = A.state, W = st.res.W, g = st.res.tables.find((x) => x.ours);
      const out = {};
      out.tof = SH.directionFactor(g.tiltDeg, g.facing != null ? g.facing : 180, S.location);
      out.facing = g.facing; out.tilt = g.tiltDeg;
      out.tofFlat = SH.directionFactor(0, 180, S.location); out.tof27 = SH.directionFactor(27, 180, S.location); out.tof20 = SH.directionFactor(20, 180, S.location); out.tof25 = SH.directionFactor(25, 180, S.location); out.tof30 = SH.directionFactor(30, 180, S.location);
      out.unitsMonth = st.res.unitsMonth; out.unitsDay = st.res.unitsDay; out.units = st.res.units; out.kwp = st.res.kwp;
      out.S = { unitsPerKw: S.unitsPerKw, checkFrom: S.checkFrom, checkTo: S.checkTo, keys: Object.keys(S) };
      // the panels in shade at the slider's time on 21 Dec, hour by hour, and what blocks each
      const tables = st.res.tables, cs = SH.casters(W, tables, {});
      const hours = [];
      for (let h = 8; h <= 16.01; h += 0.5) {
        const sun = SH.sunAt(S.location, W.faces, '12-21', h), s = SH.vec(sun.az, sun.el, W.faces);
        let n = 0; const by = {};
        for (const p of g.panels) { if (p.skip) continue; const pts = SH.samples(p, 3, 3); let hit = 0; for (const q of pts) { const b = SH.blockerAt(q, s, cs); if (b) { hit++; const w = W.by.get(String(b.id).split('~')[0]) || {}; by[w.label || b.id] = (by[w.label || b.id] || 0) + 1; } } if (hit >= pts.length / 2) n++; }
        hours.push({ h, el: +sun.el.toFixed(1), az: +sun.az.toFixed(0), n, by });
      }
      out.hours = hours;
      return out;
    });
  console.log(JSON.stringify(r).slice(0, 5000));
  }
  await T.close();
})().catch((e) => { console.log('failed', e.message.split('\n')[0]); process.exit(1); });

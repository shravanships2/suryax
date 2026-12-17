/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* The Sun tab: the day and the time of the sun on the view, playing the day, the Solar access on the
   panels, the Shade zone of a taller building, and the shade numbers. 6.14.2: the trade's terms. */
(function (root) {
  const G360 = (a) => ((a % 360) + 360) % 360;
  const RP = root.RP, A = RP.app, SH = RP.shade, U = RP.units, R = RP.report;
  const { h, icon, ic, sheet, toast } = RP.ui;
  const N = (RP.sunui = {});
  let sliderBox = null;

  N.tray = function (t) {
    const st = A.state, p = st.plan, res = st.res;
    const days = [['12-21', '21 Dec'], ['3-21', '21 Mar'], ['6-21', '21 Jun'], ['today', 'Today']];
    // 6.6: a day set from the annual shade analysis has a chip of its own
    if (!days.some((d) => d[0] === p.view.day)) { const D = SH.dayOf(p.view.day); days.push([p.view.day, D.d + ' ' + R.MONTHS[D.m - 1].slice(0, 3)]); }
    t.appendChild(h('div', { class: 'row' }, days.map(([k, l]) => h('button', { class: 'chip' + (p.view.day === k ? ' on' : ''), text: l, onclick: () => A.setDay(k) }))));
    sliderBox = h('div', { class: 'slider' });
    t.appendChild(sliderBox);
    N.slider();
    const sw = (on, label, sub, fn) => h('button', { class: 'kv', onclick: fn }, h('span', { class: 'k' }, label, h('small', { text: sub })), h('span', { class: 'sw' + (on ? ' on' : '') }));
    t.appendChild(h('div', { class: 'g', style: { marginTop: '8px' } },
      sw(st.score, 'Solar access on the panels', 'Green 95% and up, amber 85, orange 75, red below', () => { st.score = !st.score; A.rebuild(); A.redraw(); }),
      sw(st.zone, 'Shade zone', 'Where a building 3 m taller than our roof would shade, 9 to 3, all year', () => { st.zone = !st.zone; A.rebuild(); A.redraw(); })));
    const sh = res && res.shade;
    const rows = [];
    if (!res || !res.count) rows.push(['Panels', 'None yet']);
    else if (!sh) rows.push(['Shade', 'Calculating…']);
    else {
      const all = [...sh.panels.values()].flat();
      const times = all.flatMap((x) => x.decAt);
      const from = times.length ? Math.min(...times) : null, to = times.length ? Math.max(...times) : null;
      rows.push(['21 Dec, ' + R.hourText(A.S.checkFrom) + ' to ' + R.hourText(A.S.checkTo), sh.decPanels ? sh.decPanels + ' of ' + sh.n + ' panels get shade, ' + R.hourText(from) + ' to ' + R.hourText(to) : sh.decThin ? 'No shade on any panel · the LA\'s thin line crosses ' + (sh.decThin === 1 ? 'one panel' : sh.decThin + ' panels') : 'No shade on any panel']);
      // 6.14.2 (the fifth paper, 4): the trade's terms
      rows.push(['Solar access', Math.round(sh.score * 100) + '% of the sun a panel with nothing round it gets']);
      rows.push(['Shading loss', (sh.loss * 100).toFixed(1) + '% a year']);
      if (res.units != null) rows.push(['Generation*', U.num(Math.round(res.units / 10) * 10) + ' units a year (' + R.kwText(res.kwp) + ')']);
      if (res.units != null && res.kwp > 0) rows.push(['Specific yield*', U.num(Math.round(res.units / res.kwp)) + ' units per kW a year']);
      if (res.doubtPanels) rows.push(['Uncertain', res.doubtPanels + ' panels may be shaded if a neighbour is taller than entered']);
    }
    t.appendChild(h('div', { class: 'g', style: { marginTop: '8px' } }, rows.map(([k, v]) => h('div', { class: 'kv' }, h('span', { class: 'k', text: k }), h('span', { class: 'vv dark', text: v })))));
    // 6.6: the annual shade analysis, worked out in the background the first time the tab shows
    if (res && res.count) {
      const y = A.yearNow(), yt = y ? R.yearText(y, A.S, false) : null;
      t.appendChild(h('div', { class: 'g', style: { marginTop: '8px' } },
        h('button', { class: 'kv', data: { year: 1 }, onclick: () => N.year() },
          h('span', { class: 'k' }, 'Annual shade analysis', h('small', { class: yt ? (yt.ok ? 'ok' : 'warn') : '', text: yt ? yt.head : 'Calculating every day of the year…' })),
          h('span', { class: 'vv', html: icon('chev', 18) }))));
      if (!y) watch();
    }
    t.appendChild(h('p', { class: 'hint', text: '*Estimate from the sun data for Agra and the roof as built here. The shadows on the view are the same sun the numbers use.' }));
  };
  /* the analysis being worked out: the tab is drawn again once, when it is ready */
  function watch() {
    const pr = A.year(), j = A.state.year;
    if (!j || j.watched) return;
    j.watched = true;
    pr.then((v) => { if (v && A.state.year === j && A.state.tab === 'sun') A.redraw(); });
  }

  /* ---------- 6.6: the annual shade analysis ---------- */
  /* Every day of the year, every 10 minutes, the panels and what shades them: one statement, the months by
     the hours of the day, each thing that shades the panels with its period, its time of day, the panels
     it reaches and the longest it stays in a day. A tap on a thing sets the Sun tab to its worst day and
     hour, so its shadow shows on the roof. */
  N.year = function () {
    const S = A.S;
    let api = null;
    api = sheet({ title: 'Annual shade analysis', sub: 'Every day of the year, every 10 minutes, from the site as built here.', tall: true, content: () => {
      const y = A.yearNow();
      if (!y) {
        // while the panels are being placed there is nothing to work out yet: look again in a moment
        if (A.state.busy) setTimeout(() => { if (api && api.isOpen()) api.refresh(); }, 700);
        else A.year().then((v) => { if (v && api && api.isOpen()) api.refresh(); });
        return [h('div', { class: 'nt mint', text: A.state.busy ? 'The panels are being placed. The analysis follows.' : 'Calculating every day of the year…' })];
      }
      const yt = R.yearText(y, S, false), out = [];
      out.push(h('div', { class: 'yr-st ' + (yt.ok ? 'ok' : 'warn') }, h('i'), h('div', {}, h('b', { text: yt.head }), yt.sub ? h('span', { text: yt.sub }) : null)));
      out.push(chart(y, S));
      if (y.objects.length) {
        out.push(h('div', { class: 'lbl', text: 'By object, ' + R.hourText(S.checkFrom) + ' to ' + R.hourText(S.checkTo) }));
        out.push(h('div', { class: 'g' }, y.objects.map((o) => h('button', { class: 'kv', data: { obj: o.id }, onclick: () => { api.close(); N.showYear(o); } },
          h('span', { class: 'k' }, o.name, h('small', { text: (o.thin ? 'Thin shadow line · ' : '') + R.periodsText(o.periods) + ' · ' + R.hourText(o.from) + ' to ' + R.hourText(o.to) })),
          h('span', { class: 'vv dark', text: o.panels + ' of ' + y.n + ' panels · ' + R.minText(o.minutes) })))));
      }
      if (y.may && y.may.length) {
        out.push(h('div', { class: 'lbl', text: 'Possible shade: heights not measured' }));
        out.push(h('div', { class: 'g' }, y.may.map((o) => h('button', { class: 'kv', data: { may: o.id }, onclick: () => { api.close(); N.showYear(o, true); } },
          h('span', { class: 'k' }, o.name, h('small', { text: 'If ' + U.mm(o.up) + ' mm taller than set: ' + R.periodsText(o.periods) + ', ' + R.hourText(o.from) + ' to ' + R.hourText(o.to) })),
          h('span', { class: 'vv gold', text: 'Measure its height' })))));
      }
      out.push(h('p', { class: 'hint', text: 'A panel is counted in shade when half or more of the direct sun is stopped on any part of it. A height 300 mm more or less moves a period by a few days: measure heights, do not count floors. Tap a row to see its shadow on its worst day.' }));
      return out;
    } });
    return api;
  };
  /* the chart, drawn by the design PDF's own drawing at the size of the phone */
  function chart(y, S) {
    const dpr = Math.min(3, window.devicePixelRatio || 1), w = Math.max(280, Math.min(window.innerWidth, 560) - 32);
    const px = 11.5, rowH = 17, hh = Math.ceil(px * 1.7 + 12 * rowH + px * 1.5 + px * 1.9 + px * 1.6 + px * 1.2 + 4);
    const cv = h('canvas', { class: 'yr-chart', width: Math.round(w * dpr), height: Math.round(hh * dpr), style: { width: w + 'px', height: hh + 'px' } });
    const ctx = cv.getContext('2d');
    ctx.scale(dpr, dpr);
    try { RP.doc.yearChart(ctx, y, S, 0, 0, w, { px, rowH, labelW: 30, frame: 2 }); } catch (e) { console.log('ROOFAPP error year chart ' + (e && e.stack)); }
    return cv;
  }
  /* the Sun tab at a thing's worst day and hour: its shadow on the roof, the panels it reaches */
  N.showYear = function (o, may) {
    const w = o.worst;
    if (!w) return;
    const st = A.state;
    if (st.tab !== 'sun') A.setTab('sun');
    A.setDay(R.dayKey(w.doy));
    A.setTime(w.h);
    RP.views.go({ play: true });
    toast(o.name + ', ' + R.dayText(w.doy) + ', ' + R.hourText(w.h) + ': ' + (may ? 'shade if ' + U.mm(o.up) + ' mm taller than set.' : w.n + (w.n === 1 ? ' panel' : ' panels') + ' in its shade.'));
  };

  let parts = null;
  N.slider = function () {
    if (!sliderBox || !sliderBox.isConnected) return;
    const st = A.state, p = st.plan;
    const d = SH.daylight(A.S.location, p.view.day);
    const v = p.view.time;
    const sun = SH.sunAt(A.S.location, st.res.W.faces, p.view.day, v);
    // built once; after that only its numbers change, so a finger on it keeps hold of it
    if (!parts || parts.box !== sliderBox) {
      sliderBox.innerHTML = '';
      const play = h('button', { class: 'cb', 'aria-label': 'Play the day', onclick: () => A.play(!A.state.play) });
      const input = h('input', { type: 'range', step: String(1 / 12) });
      input.addEventListener('input', () => { if (A.state.play) A.play(false); A.setTime(Number(input.value)); });
      const when = h('div', { class: 'when' }), sub = h('small');
      sliderBox.append(play, input, when);
      parts = { box: sliderBox, play, input, when, sub };
    }
    parts.play.innerHTML = icon(st.play ? 'pause' : 'play', 18, 2.4);
    parts.input.min = String(Math.ceil(d.rise * 12) / 12);
    parts.input.max = String(Math.floor(d.set * 12) / 12);
    if (document.activeElement !== parts.input || st.play) parts.input.value = String(v);
    parts.when.textContent = R.hourText(Math.round(v * 12) / 12);
    parts.sub.textContent = Math.round(sun.el) + '° high · ' + Math.round(G360(sun.az)) + '° ' + RP.sun.compass(sun.az);
    parts.when.appendChild(parts.sub);
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);

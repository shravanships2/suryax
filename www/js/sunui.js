/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* The Sun tab: the day and the time of the sun on the view, playing the day, what the sun does on the view, the shade at
   the time shown, on that day and over the year, and the units. 6.14.2: the trade's terms. 6.16.0: the tab of the fifth
   paper (docs/archive/fixes-plan-proposal.md, 3.10): a date of any day, sunrise, solar noon, sunset and daylight; four chips for
   the view (Sun path, Solar access, Sun map, Shade zone); the panels in shade at the time shown and what shades them; the
   shade free hours of the day; the year in four numbers, with the range while heights are not measured; each thing that
   shades the panels; What if a neighbour builds a floor; the months. */
(function (root) {
  const G360 = (a) => ((a % 360) + 360) % 360;
  const RP = root.RP, A = RP.app, SH = RP.shade, U = RP.units, R = RP.report;
  const { h, icon, ic, sheet, toast } = RP.ui;
  const N = (RP.sunui = {});
  let sliderBox = null, nowRow = null;
  const MON = R.MONTHS.map((m) => m.slice(0, 3));
  const dayName = (key) => { const D = SH.dayOf(key); return D.d + ' ' + MON[D.m - 1]; };
  const clock = (hr) => R.hourText(Math.round(hr * 12) / 12);
  const pc = (v) => Math.round(v * 100) + '%';
  const r10 = (v) => U.num(Math.round(v / 10) * 10);
  const lbl = (text, link, fn, data) => h('div', { class: 'tlbl two' }, h('span', { text }), link ? h('button', { class: 'lk', data: data || {}, onclick: fn }, link + ' ›') : null);
  const cd = (label, value, sub, o) => h(o && o.onclick ? 'button' : 'div', Object.assign({ class: 'cd', data: (o && o.data) || {} }, o && o.onclick ? { onclick: o.onclick } : {}), h('small', { text: label }), h('span', { class: 'ln col' }, h('b', { class: 'num', text: value }), sub ? h('small', { text: sub }) : null));

  /* the day shown, checked once and kept while nothing it depends on changes */
  let dayC = { key: null, v: null };
  function dayNow() {
    const st = A.state, p = st.plan, res = st.res, key = JSON.stringify([p.view.day === 'today' ? SH.dayOf('today') : p.view.day, p.updated, p.blocks.length, p.tables.map((t) => [t.cx, t.cy, t.az, t.size, t.skip]), p.site.faces, A.PS().checkFrom, A.PS().checkTo]);
    if (dayC.key !== key || dayC.res !== res) dayC = { key, res, v: SH.dayShade(res.W, res.tables, A.PS(), p.view.day, A.PS().checkFrom, A.PS().checkTo) };
    return dayC.v;
  }
  N.dayNow = dayNow;

  N.tray = function (t) {
    const st = A.state, p = st.plan, res = st.res, day = p.view.day;
    const days = [['12-21', '21 Dec'], ['3-21', '21 Mar'], ['6-21', '21 Jun'], ['today', 'Today']];
    // 6.16.0: any date; 6.6: a day set from the annual shade analysis shows on its chip too
    const own = !days.some((d) => d[0] === day);
    t.appendChild(h('div', { class: 'row days' }, days.map(([k, l]) => h('button', { class: 'chip' + (day === k ? ' on' : ''), text: l, onclick: () => A.setDay(k) }))
      .concat([h('button', { class: 'chip' + (own ? ' on' : ''), data: { day: 'date' }, text: own ? dayName(day) : 'Date', onclick: datePick })])));
    sliderBox = h('div', { class: 'slider' });
    t.appendChild(sliderBox);
    // the day's facts
    const D = SH.daylight(A.PS().location, day), top = SH.noon(A.PS().location, day), len = Math.round((D.sunset - D.sunrise) * 60);
    t.appendChild(h('div', { class: 'wg four facts' }, [['Sunrise', R.hourText(Math.round(D.sunrise * 60) / 60)], ['Solar noon', R.hourText(Math.round(top.h * 60) / 60)], ['Sunset', R.hourText(Math.round(D.sunset * 60) / 60)], ['Daylight', Math.floor(len / 60) + ' h' + (len % 60 ? ' ' + (len % 60) + ' min' : '')]].map(([l, v]) => h('div', { class: 'w', data: { fact: l } }, h('span', { text: l }), h('b', { class: 'num', text: v.trim() })))));
    // what the sun shows on the view
    t.appendChild(lbl('View layers'));
    const chip = (on, label, data, fn) => h('button', { class: 'chip' + (on ? ' on' : ''), data: { view: data }, 'aria-pressed': on ? 'true' : 'false', text: label, onclick: fn });
    t.appendChild(h('div', { class: 'row onview' },
      chip(st.path, 'Sun path', 'path', () => RP.sunmap.togglePath()),
      chip(st.score, 'Solar access', 'score', () => { st.score = !st.score; A.rebuild(); A.redraw(); }),
      chip(st.map, 'Irradiance map', 'map', () => RP.sunmap.toggle()),
      chip(st.zone, 'Shadow area', 'zone', () => { st.zone = !st.zone; A.rebuild(); A.redraw(); })));
    const said = [st.score ? '<b>Solar access</b> of each panel, a year: green 95% and up, amber 85%, orange 75%, red below.' : '', st.zone ? '<b>Shadow area</b> of a building 3 m taller than the house roof, ' + R.hourText(A.PS().checkFrom) + ' to ' + R.hourText(A.PS().checkTo) + ', all year.' : ''].filter(Boolean);
    if (said.length) t.appendChild(h('p', { class: 'hint', html: said.join(' ') }));

    const sh = res && res.shade;
    if (!res || !res.count) { t.appendChild(h('div', { class: 'g', style: { marginTop: '8px' } }, h('div', { class: 'kv' }, h('span', { class: 'k', text: 'Panels' }), h('span', { class: 'vv dark', text: 'None' })))); N.slider(); return; }
    const kv = (label, value, sub, o) => h(o && o.onclick ? 'button' : 'div', Object.assign({ class: 'kv', data: (o && o.data) || {} }, o && o.onclick ? { onclick: o.onclick } : {}), h('span', { class: 'k' }, label, sub ? h('small', { text: sub }) : null), h('span', { class: 'vv dark' }, value));

    // the time shown: it follows the slider
    nowRow = h('div', { class: 'kv', data: { sun: 'now' } });
    const d = dayNow(), months = res.unitsMonth, mi = SH.dayOf(day).m - 1, hours = R.hourText(A.PS().checkFrom) + ' to ' + R.hourText(A.PS().checkTo);
    t.appendChild(h('div', { class: 'g', style: { marginTop: '10px' } }, nowRow));
    // the day shown, in the check hours
    t.appendChild(lbl((day === 'today' ? 'Today' : dayName(day)) + ', ' + hours));
    const runs = [];
    for (const s of d.steps) { const l = runs[runs.length - 1]; if (s.k) { if (l && l.on) l.b = s.h; else runs.push({ on: true, a: s.h, b: s.h }); } else if (l) l.on = false; }
    const last = d.steps.length ? d.steps[d.steps.length - 1].h : A.PS().checkTo, runText = runs.map((r) => R.hourText(r.a) + ' to ' + R.hourText(Math.min(last, r.b + 1 / 6))).join(' · ');
    t.appendChild(h('div', { class: 'g', data: { day: 'check' } },
      kv('Shadow-free period', d.panels ? (d.free ? R.hourText(d.free[0]) + ' to ' + R.hourText(d.free[1]) : 'None') : hours, null, { data: { row: 'free' } }),
      kv('Panels shaded', d.panels ? d.panels + ' of ' + d.n : 'None', d.panels ? runText : d.thin ? 'Thin shadow line of the ' + PLlow(R.shadeName(res.W, res.tables, d.thinId)) + ': ' + d.thin + (d.thin === 1 ? ' panel' : ' panels') : null, { data: { row: 'shaded' } }),
      months ? kv('Average daily generation*', (months[mi] / R.DAYS[mi]).toFixed(1) + ' units', R.MONTHS[mi], { data: { row: 'avg' } }) : null));

    // the year
    t.appendChild(lbl('Annual', 'Annual shade analysis', () => N.year(), { year: 1 }));
    if (!sh) t.appendChild(h('div', { class: 'g' }, RP.motion.row('sun', 'Calculating shade')));
    else {
      // 7.0.0: the main result, and what its number is: the most panels in shade on any one day, not all the time. A tap shows that day
      const L = A.mainLine(), Y = res.year;
      t.appendChild(h('div', { class: 'g', data: { main: L ? L.state : 'wait' } }, !L || L.state === 'wait' ? RP.motion.row('sun', 'Calculating annual shade')
        : L.state === 'ok' ? kv('Panels shaded', 'None all year', hours)
          : kv('Panels shaded', L.n + ' of ' + res.count, 'Maximum on one day · ' + L.when + ' · ' + hours, { onclick: () => A.setDay(R.dayKey(Y.worst)) })));
      const all = [...sh.panels.values()].flat(), low = Math.min(...all.map((x) => x.score)), g = R.rangeOf(p, A.S, res);
      t.appendChild(h('div', { class: 'cards yr' },
        cd('Solar access', pc(sh.score), g && pc(g.access[0]) !== pc(g.access[1]) ? pc(g.access[0]).replace('%', '') + ' to ' + pc(g.access[1]) : 'lowest panel ' + pc(low), { data: { y: 'access' } }),
        cd('Shading loss', (R.lossOf(res) * 100).toFixed(1) + '%', 'of annual generation', { data: { y: 'loss' } }),
        // (a city without units per kW has no generation, here as everywhere)
        res.units == null ? null : cd('Generation*', r10(res.units), g && g.units ? r10(g.units[0]) + ' to ' + r10(g.units[1]) + ' units' : 'units a year', { data: { y: 'units' }, onclick: () => RP.solarui.generation() }),
        res.units == null ? null : cd('Specific yield*', U.num(Math.round(res.units / res.kwp)), 'units per kW a year', { data: { y: 'yield' } })));
      if (g) t.appendChild(h('p', { class: 'hint', data: { range: 1 }, text: 'Range: ' + g.n + (g.n === 1 ? ' height' : ' heights') + ' not measured. Lowest panel ' + pc(low) + '.' }));
    }
    // what shades the panels, over the year
    const y = A.yearNow();
    t.appendChild(lbl('Shading by obstruction, ' + hours));
    if (!y) { t.appendChild(h('div', { class: 'g', data: { objects: 'wait' } }, RP.motion.row('sun', 'Calculating annual shade'))); watch(); }
    else if (!y.objects.length) t.appendChild(h('div', { class: 'g', data: { objects: 0 } }, kv('No shading', 'All year')));
    else t.appendChild(h('div', { class: 'g', data: { objects: y.objects.length } }, y.objects.map((o) => kv(o.name, (o.thin ? '' : o.panels + (o.panels === 1 ? ' panel' : ' panels') + ' · up to ' + R.minText(o.minutes)) || o.panels + (o.panels === 1 ? ' panel' : ' panels'), (o.thin ? 'Thin shadow line · ' : '') + R.periodsText(o.periods) + ' · ' + R.spanText(o, y), { data: { obj: o.id }, onclick: () => N.showYear(o) }))));
    // 7.0.0: with the floor that is planned on an upper floor of ours
    const F = res.planned, own1 = res.W.list.some((w) => w.own && w.kind === 'part');
    if (sh && F) t.appendChild(h('div', { class: 'g', data: { planned: 1 }, style: { marginTop: '8px' } }, kv('With the planned floor', F.units == null ? pc(F.access) : r10(F.units), (F.units == null ? 'Solar access' : 'Generation*, solar access ' + pc(F.access)) + ', floor built above the ' + F.label)));
    // what a neighbour may build, or we ourselves
    if (sh && (own1 || res.W.roots.some((w) => !w.own && w.kind === 'neighbour'))) t.appendChild(h('div', { class: 'g', style: { marginTop: '8px' } }, h('button', { class: 'kv', data: { act: 'whatif' }, onclick: () => N.whatIf() }, h('span', { class: 'k' }, own1 ? 'One floor higher' : 'Neighbours one floor higher', h('small', { text: own1 ? 'Scenario: upper floor and neighbours' : 'Scenario: shading and generation' })), h('span', { class: 'vv', html: icon('chev', 18) }))));
    // the months
    if (months && res.units > 0) {
      t.appendChild(lbl('Monthly generation*', 'Generation', () => RP.solarui.generation(), { gen: 'sheet' }));
      t.appendChild(h('div', { class: 'gen mini' }, RP.ui.monthBars(months)));
    }
    t.appendChild(h('p', { class: 'hint', text: RP.doc.estimate(A.PS()) }));
    N.slider();
  };
  /* what shades the panels at the time shown */
  function nowText() {
    const st = A.state, res = st.res, v = st.plan.view, s = SH.dayShade(res.W, res.tables, A.PS(), v.day, v.time, v.time, 1), x = s.steps[0];
    if (!x || x.el <= 1) return 'Sun below the horizon';
    if (!x.k) return 'No panels shaded';
    const names = x.by.slice(0, 2).map((b) => PLlow(R.shadeName(res.W, res.tables, b.id)));
    return x.k + (x.k === 1 ? ' panel' : ' panels') + ' shaded by ' + names.join(' and ') + (x.by.length > 2 ? ' and ' + (x.by.length - 2) + ' more' : '');
  }
  const PLlow = (t) => (/^(Neighbour|AC|Table|Existing)/.test(t) ? t : t.charAt(0).toLowerCase() + t.slice(1));
  N.nowText = nowText;
  /* 6.16.0: a date of any day of the year, for a day the customer asks about */
  function datePick() {
    const D = SH.dayOf(A.state.plan.view.day);
    let m = D.m, d = D.d;
    const set = () => A.setDay(m + '-' + d);
    sheet({ title: 'Date', content: (api) => {
      d = Math.min(d, R.DAYS[m - 1]);
      const word = h('b', { class: 'num', text: d + ' ' + R.MONTHS[m - 1] }), inp = h('input', { type: 'range', min: '1', max: String(R.DAYS[m - 1]), step: '1', value: String(d), 'aria-label': 'Day of the month' });
      inp.addEventListener('input', () => { d = Number(inp.value); word.textContent = d + ' ' + R.MONTHS[m - 1]; });
      inp.addEventListener('change', set);
      return [
        h('div', { class: 'chips months' }, MON.map((x, i) => h('button', { class: 'chip' + (m === i + 1 ? ' on' : ''), data: { month: i + 1 }, text: x, onclick: () => { m = i + 1; set(); api.refresh(); } }))),
        h('div', { class: 'slider date' }, inp, h('div', { class: 'when' }, word)),
        h('div', { class: 'acts pad' }, h('button', { class: 'bt f bl', data: { act: 'date' }, text: 'Done', onclick: () => { set(); api.close(); } })),
      ];
    } });
  }
  /* 6.16.0 (the look and accuracy paper): each neighbour one floor taller, then all of them. A tap shows its shadow */
  N.whatIf = function () {
    const st = A.state, res = st.res, w = R.whatIf(st.plan, A.S, res);
    if (!w) { toast('Shadow analysis in progress.'); return; }
    // 7.0.0: the shade over the whole year, as the main line says it; without units per kW the solar access
    const none = w.now.units == null, yearOf = (y) => (y && y.days ? y.panels + ' of ' + res.count + ' panels shaded, ' + R.whenText(y, res.count) : 'shadow-free all year'), val = (x) => (none ? pc(x.access) : r10(x.units));
    const row = (label, sub, x, data) => { const cut = none ? 1 - x.access / w.now.access : w.now.units > 0 ? 1 - x.units / w.now.units : 0; return h('div', { class: 'kv', data }, h('span', { class: 'k' }, label, h('small', { text: sub + ' · ' + yearOf(x.year) })), h('span', { class: 'vv' + (cut > 0.05 ? ' red' : cut > 0.005 ? ' gold' : ' dark'), text: val(x) + (cut > 0.0005 ? ' (' + (cut * 100).toFixed(cut < 0.1 ? 1 : 0) + '% less)' : '') })); };
    sheet({ title: w.list.some((x) => x.own) ? 'One floor higher' : 'Neighbours one floor higher', sub: (none ? 'Solar access now ' + pc(w.now.access) : 'Generation* now ' + r10(w.now.units) + ' units a year') + ', ' + yearOf(w.now.year) + '.', tall: true, content: () => [
      h('div', { class: 'g' }, w.list.map((x) => row(x.label, 'One floor more, ' + U.mm(x.floorH) + ' mm', x, { what: x.id })), w.all ? row('All neighbours', 'One floor more each', w.all, { what: 'all' }) : null),
      h('p', { class: 'hint', text: 'The plan is unchanged. Its generation is for the surroundings as they are.' }),
      h('p', { class: 'hint', text: RP.doc.estimate(A.PS()) }),
    ] });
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
    api = sheet({ title: 'Annual shade analysis', sub: 'Every day of the year, every 10 minutes', tall: true, content: () => {
      const y = A.yearNow();
      if (!y) {
        // while the panels are being placed there is nothing to work out yet: look again in a moment
        if (A.state.busy) setTimeout(() => { if (api && api.isOpen()) api.refresh(); }, 700);
        else A.year().then((v) => { if (v && api && api.isOpen()) api.refresh(); });
        return [RP.motion.screen(null, A.state.busy ? 'Calculating layout' : 'Calculating annual shade', A.state.busy ? 'layout' : 'sun', 'fig').el];
      }
      const yt = R.yearText(y, S, false), out = [];
      out.push(h('div', { class: 'yr-st ' + (yt.ok ? 'ok' : 'warn') }, h('i'), h('div', {}, h('b', { text: yt.head }), yt.sub ? h('span', { text: yt.sub }) : null)));
      out.push(chart(y, S));
      if (y.objects.length) {
        out.push(h('div', { class: 'lbl', text: 'By object, ' + R.hourText(S.checkFrom) + ' to ' + R.hourText(S.checkTo) }));
        out.push(h('div', { class: 'g' }, y.objects.map((o) => h('button', { class: 'kv', data: { obj: o.id }, onclick: () => { api.close(); N.showYear(o); } },
          h('span', { class: 'k' }, o.name, h('small', { text: (o.thin ? 'Thin shadow line · ' : '') + R.periodsText(o.periods) + ' · ' + R.spanText(o, y) })),
          h('span', { class: 'vv dark', text: o.panels + ' of ' + y.n + ' panels · ' + R.minText(o.minutes) })))));
      }
      // 7.0.0: over the whole day, by what each takes of the direct sun that is lost: what costs the most is often outside the check hours
      const day = (y.whole || []).filter((o) => o.w >= 0.02), loss = R.lossOf(A.state.res);
      if (day.length && loss >= 0.005) {
        out.push(h('div', { class: 'lbl', text: 'Whole day, share of the direct shading' }));
        out.push(h('div', { class: 'g', data: { whole: day.length } }, day.slice(0, 6).map((o) => h('div', { class: 'kv' }, h('span', { class: 'k' }, o.name, h('small', { text: R.wholeText(o) })), h('span', { class: 'vv dark', text: Math.round(o.w * 100) + '%' })))));
        out.push(h('p', { class: 'cap', text: 'Shading loss ' + (loss * 100).toFixed(1) + '% of annual generation: ' + R.lossParts(A.state.res, A.PS()) + '.' }));
      }
      if (y.may && y.may.length) {
        out.push(h('div', { class: 'lbl', text: 'Possible shade: heights not measured' }));
        out.push(h('div', { class: 'g' }, y.may.map((o) => h('button', { class: 'kv', data: { may: o.id }, onclick: () => { api.close(); N.showYear(o, true); } },
          h('span', { class: 'k' }, o.name, h('small', { text: 'If ' + U.mm(o.up) + ' mm taller than entered: ' + R.periodsText(o.periods) + ', ' + R.spanText(o, y) })),
          h('span', { class: 'vv gold', text: 'Measure its height' })))));
      }
      out.push(h('p', { class: 'hint', text: 'Shaded: half or more of the direct sun blocked on any part of a panel. A height error of 300 mm moves a period by a few days.' }));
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
    toast(o.name + ', ' + R.dayText(w.doy) + ', ' + R.hourText(w.h) + ': ' + (may ? 'shade if ' + U.mm(o.up) + ' mm taller than entered.' : w.n + (w.n === 1 ? ' panel' : ' panels') + ' shaded.'));
  };

  let parts = null;
  N.slider = function () {
    if (!sliderBox || !sliderBox.isConnected) return;
    const st = A.state, p = st.plan;
    const d = SH.daylight(A.PS().location, p.view.day);
    const v = p.view.time;
    const sun = SH.sunAt(A.PS().location, st.res.W.faces, p.view.day, v);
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
    parts.sub.textContent = Math.round(sun.el) + '° elevation · azimuth ' + Math.round(G360(sun.az)) + '° ' + RP.sun.compass(sun.az);
    parts.when.appendChild(parts.sub);
    if (nowRow && nowRow.isConnected && st.res && st.res.count) {
      const tx = nowText(), bad = /shaded by/.test(tx);
      nowRow.innerHTML = '';
      nowRow.append(h('span', { class: 'k', text: 'At ' + R.hourText(Math.round(v * 12) / 12) }), h('span', { class: 'vv ' + (bad ? 'gold' : 'dark'), text: tx }));
    }
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);

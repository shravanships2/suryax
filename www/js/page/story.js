/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* 6.20.0, the customer's design page: its parts and their words. Each part is short: a heading, a line or two, the
   figures that belong to it, while the 3D view above (or beside it, on a computer) shows it. Every number is of the plan:
   the engine's own, or the results the phone sent with it. */
(function (root) {
  const RP = root.RP, K = RP.kit, R = RP.report, U = RP.units, SH = RP.shade, LK = RP.link, G = RP.geo;
  const SY = (RP.story = {});
  const ST = RP.stage;

  /* a figure and its unit stay together at the end of a line: "6 x 8 ft", "580 W", "3 pm", "1,371 sq ft" */
  const whole = (t) => String(t).replace(/(\d) (?=(?:mm|ft|in|W|kWp|kW|am|pm|sq ft|m\u00b2|m|\u00d7)(?![A-Za-z]))/g, '$1\u00a0').replace(/\u00d7 (?=\d)/g, '\u00d7\u00a0').replace(/\bsq ft\b/g, 'sq\u00a0ft');
  SY.whole = whole;
  /* a small builder of elements: h('p', { class, text, onclick, data, aria... }, ...children) */
  function h(tag, o) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(o || {})) {
      if (v == null || v === false) continue;
      if (k === 'class') e.className = v; else if (k === 'text') e.textContent = whole(v); else if (k === 'html') e.innerHTML = v;
      else if (k === 'data') for (const [d, x] of Object.entries(v)) e.dataset[d] = x;
      else if (k === 'style') for (const [p, x] of Object.entries(v)) { if (p.startsWith('--')) e.style.setProperty(p, x); else e.style[p] = x; }
      else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v === true ? '' : v);
    }
    for (const c of Array.prototype.slice.call(arguments, 2).flat(4)) if (c != null && c !== false) e.append(c);
    return e;
  }
  SY.h = h;
  const icon = (name, size) => { const I = RP.icons, k = (I.as && I.as[name]) || name, d = I.ms[k], s = size || 22; return h('span', { class: 'i', 'aria-hidden': 'true', html: d ? '<svg width="' + s + '" height="' + s + '" viewBox="0 -960 960 960"><path d="' + d[0] + '"/></svg>' : '' }); };
  SY.icon = icon;

  /* ---------- the words of a number ---------- */
  // 7.0.0: a design from a phone call (d.told): lengths to the 100 mm and the half foot, no nearer than they were said
  const rough = () => !!(u && u.d && u.d.told);
  const feet = (mm) => { const half = rough() ? Math.max(1, Math.round(Math.abs(mm) / 152.4)) * 12 : Math.round((Math.abs(mm) / 25.4) * 2), f = Math.floor(half / 24), r = (half - f * 24) / 2, inch = r % 1 ? (Math.floor(r) || '') + '\u00bd' : String(r); return (f ? f + '\u00a0ft' : '') + (r ? (f ? '\u00a0' : '') + inch + '\u00a0in' : f ? '' : '0\u00a0in'); };
  // a figure and its unit stay on one line
  const mmt = (v) => U.mm(rough() ? Math.max(100, Math.round(v / 100) * 100) : v) + '\u00a0mm';
  const kwp = (kw) => (Math.round(kw * 100) / 100).toFixed(2).replace(/\.?0+$/, '') + '\u00a0kWp';
  const units = (v) => U.num(Math.round(v / 10) * 10);
  const sqm = (a) => Math.round(a / 1e6) + ' m\u00b2', sqft = (a) => U.num(Math.round(a / 92903.04)) + ' sq ft';
  const date = (t) => new Date(t).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
  const time = (t) => new Date(t).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' }).toLowerCase();
  const cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
  const list = (a) => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]);
  Object.assign(SY, { feet, mmt, kwp, units, date, time });

  let u = null, main = null;
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

  const rows = (items, cls) => h('dl', { class: 'rows' + (cls ? ' ' + cls : '') }, items.filter(Boolean).map(([k, v, sub]) => h('div', {}, h('dt', { text: k }), h('dd', {}, h('span', { text: whole(v) }), sub ? h('small', { text: whole(sub) }) : null))));
  const part = (key, title, ...body) => h('section', { class: 'ch', data: { part: key }, 'aria-label': title }, title ? h('h2', { text: title }) : null, ...body);
  /* 7.0.0: a part that is longer to scroll (Bharat, 27 Dec: "so the view stays there a little longer"). Its words stay in their place under the view for
     HOLD of a window more of the scroll; page.js holds the camera as long. The same number is in design.css (--hold) */
  SY.HOLD = { position: 0.38 };
  const long = (key, title, ...body) => h('section', { class: 'ch long', data: { part: key }, style: { '--hold': SY.HOLD[key] * 100 }, 'aria-label': title }, h('div', { class: 'stay' }, h('h2', { text: title }), ...body));

  /* the panel model in words: "Adani 620 W, TOPCon, bifacial" */
  function panelText(long) {
    const sl = u.plan.solar, m = u.d.panel, L = m ? K.lookOf(m) : null;
    return [(m && m.make ? m.make + ' ' : '') + sl.watt + ' W', long && L && L.cells === 'hjt' ? 'HJT cells' : long && L && L.cells === 'topcon' ? 'TOPCon cells' : '', long && L && L.rear === 'glass' ? 'bifacial' : ''].filter(Boolean).join(', ');
  }
  // (south-west is not broken at its hyphen)
  const facing = () => { const all = [...new Set(u.res.ours.map((g) => LK.facesWord(g.facing).replace('-', '\u2011')))]; return list(all); };
  /* the height of the panels over the roof as the design PDF gives it: the lower side at the low edge, the top at the high one */
  const heights = () => { const f = u.res.ours.map((g) => g.front), b = u.res.ours.map((g) => g.back); return [Math.min(...f), Math.max(...b)]; };
  SY.heights = heights;

  /* ---------- the parts ---------- */
  function cover(on) {
    const d = u.d, res = u.res, st = SY.state || {};
    const name = u.plan.site.customer || 'Your roof';
    return h('section', { class: 'ch cover', data: { part: 'cover' }, 'aria-label': 'Overview' },
      h('div', { id: 'news' }),
      h('p', { class: 'lead1', text: 'Rooftop solar design' }),
      h('h1', { text: name }),
      h('p', { class: 'meta' }, h('span', { text: u.plan.site.city || 'Agra' }), h('span', { text: date(st.made_at || d.at) }), st.rev ? h('span', { class: 'rev', text: 'Design ' + st.rev }) : null),
      d.note ? h('p', { class: 'changed' }, h('b', { text: 'What changed: ' }), d.note) : null,
      h('dl', { class: 'facts' },
        h('div', {}, h('dd', { text: kwp(res.kwp) }), h('dt', { text: 'System size' })),
        h('div', {}, h('dd', { text: String(res.count) }), h('dt', { text: res.count === 1 ? 'Panel' : 'Panels' })),
        res.units != null ? h('div', {}, h('dd', { text: units(res.units) + '*' }), h('dt', { text: 'Units a year' })) : null),
      h('div', { class: 'acts' },
        h('button', { class: 'bt', data: { act: 'tour' }, onclick: on.tour }, icon('play', 22), 'Play tour'),
        h('button', { class: 'bt line', data: { act: 'free' }, onclick: on.free }, icon('cube', 22), '3D view')),
      // there is more under the fold: said once, at the foot of the first screen
      h('button', { class: 'more', data: { act: 'more' }, onclick: () => SY.goTo(ST.parts[1]) }, res.units != null ? 'Position, height, sun and units' : 'Position, height and sun', icon('chev', 20)));
  }
  function position() {
    const g = main, gaps = ST.gaps(), res = u.res, over = [].concat(...res.ours.map((t) => (t.fit && t.fit.out) || []));
    // 7.0.0: the sides of his house as he knows them, the front at the road, and not those of the table, which can stand across it (a house that faces east: its front parapet was "Right").
    // Two lines to one side (a table at an angle): the directions of the compass
    const way = (q) => { const x = q.b[0] - q.a[0], y = q.b[1] - q.a[1]; return Math.abs(x) > Math.abs(y) ? (x > 0 ? 'Right' : 'Left') : y > 0 ? 'Rear' : 'Front'; };
    const two = new Set(gaps.map(way)).size < gaps.length, cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
    const name = (q) => (two ? cap(LK.facesWord(RP.plan.bearingOf(res.W, [q.b[0] - q.a[0], q.b[1] - q.a[1]]))) : way(q));
    const order = ['Front', 'Right', 'Rear', 'Left'];
    /* 7.0.0 (the second improvement round: "Front, Rear and Left", and nothing of the right, where the structure stood over the parapet): the side where it does, with how far */
    const cross = new Map(); for (const t of res.ours) if (!((t.fit && t.fit.out) || []).length) for (const o of (t.fit && t.fit.walls) || []) { const n = G.edge(t.surf.poly, o.i).n, q = { a: [0, 0], b: n }, k = name(q); if (!cross.has(k) || cross.get(k).mm < o.over) cross.set(k, { k, w: way(q), mm: o.over, by: !!o.by }); }
    const four = gaps.map((q) => ({ k: name(q), w: way(q), v: q.at ? 'At the' : mmt(q.mm), s: q.at ? (q.room ? RP.plan.low(q.room) : q.edge || 'parapet') : feet(q.mm) })).filter((x) => !cross.has(x.k)).concat([...cross.values()].map((x) => ({ k: x.k, w: x.w, v: mmt(x.mm), s: 'over the parapet' })));
    // (the third improvement round: half of a twin house: how far the structure stays from the line to the other owner)
    const ends = new Map(); if (g.surf && g.surf.use) for (const t of res.ours.filter((x) => x.on === g.on)) for (const o of RP.solar.endsOf(t)) { const q = { a: [0, 0], b: o.n }, k = name(q); if (o.d < 3000 && (!ends.has(k) || ends.get(k).d > o.d)) ends.set(k, { k, w: way(q), d: Math.max(0, o.d) }); }
    for (const x of ends.values()) if (!four.some((q) => q.k === x.k)) four.push({ k: x.k, w: x.w, v: mmt(Math.round(x.d / 10) * 10), s: 'to the ' + (u.plan.used === 'shared' ? 'dividing line' : 'end of the area'), two: 1 });
    four.sort((q, r) => (two ? 0 : order.indexOf(q.w) - order.indexOf(r.w)));
    const area = res.ours.reduce((a, t) => a + t.Wu * t.Dv, 0), roofs = [...new Map(res.ours.filter((t) => t.surf && t.surf.inner).map((t) => [t.surf.id, t.surf])).values()], part = roofs.some((s) => s.cont);
    // (a part of a roof: the area that was measured, not the roof as it is drawn. The fourth improvement round: "21 of the 101 m\u00b2 inside the parapet", and 41 of those lay under the upper floor: without the rooms on it)
    const built = part ? [] : res.W.list.filter((w) => w.own && (w.k.room || w.shape === 'hole') && !w.b.att && w.poly && roofs.some((s) => s.id === w.parent)), roof = Math.max(area, roofs.reduce((a, s) => a + (s.cont ? RP.plan.measured(s).area : Math.abs(G.area(s.inner))), 0) - built.reduce((a, w) => a + Math.abs(G.area(w.shape === 'hole' ? w.poly : RP.plan.wallsOf(w))), 0));
    // "Distance from the structure to the parapet, at the rear to the upper floor:"
    const toWhat = () => { const l = gaps.filter((q) => q.room).map((q) => ({ Front: 'at the front', Rear: 'at the rear', Left: 'on the left', Right: 'on the right' }[name(q)] || name(q).toLowerCase()) + ' to the ' + q.room); const on = roofs.length > 1 && main.surf && main.surf.parent ? ' On the ' + RP.plan.low(main.surf.label) + ', distance' : roofs.length > 1 ? ' On the main roof, distance' : ' Distance'; return on + ' from the structure to the parapet' + (l.length ? ', ' + l.join(', ').replace(/, ([^,]*)$/, ' and $1') : '') + ':'; };
    const where = res.ours.length > 1 ? res.ours.length + ' tables of panels' : 'One table of ' + res.count + ' panels';
    return long('position', 'Position on the roof',
      h('p', { text: where + ', facing ' + facing() + '.' + (over.length ? ' The panels reach past the parapet by up to ' + mmt(Math.max(...over.map((o) => o.mm))) + ' (' + feet(Math.max(...over.map((o) => o.mm))) + ').' : gaps.length ? toWhat() : '') }),
      four.length ? h('dl', { class: 'four' + (four.length > 3 || four.some((q) => q.two) ? ' tight' : '') }, four.map((q) => h('div', {}, h('dt', { text: q.k }), h('dd', {}, h('span', { text: q.v }), h('small', { text: q.s }))))) : null,
      [...cross.values()].some((x) => x.by) ? h('p', { class: 'fine', text: 'The next house adjoins ' + list([...cross.values()].filter((x) => x.by).map((x) => ({ Front: 'at the front', Rear: 'at the rear', Left: 'on the left', Right: 'on the right' }[x.k] || 'to the ' + x.k.toLowerCase()))) + ': the structure stands above the parapet between the two roofs.' }) : null,
      // 7.0.0: the part of his roof that carries nothing, and why the columns stand where they do
      ...res.W.ours.filter((w) => w.k.slab).map((w) => { const e = w.b.along != null && w.poly.length === 4 ? Math.round(Math.min(...[0, 1].map((i) => G.edge(w.poly, i).len)) / 10) * 10 : 0; return h('p', { class: 'fine', text: (e ? 'At the ' + RP.plan.sideWord(res.W.house.poly, w.b.along) + ' of the roof ' + mmt(e) + ' (' + feet(e) + ') are ' : 'A part of the roof is ') + (w.k.slab === 'brick' ? 'brick' : 'stone') + ' slab: no column stands there.' }); }),
      h('p', { class: 'fine', text: 'The panels take ' + sqm(area) + ' (' + sqft(area) + ') of the ' + sqm(roof) + ' (' + sqft(roof) + ') ' + (part ? 'of the roof in use.' : built.length ? 'of open roof.' : 'inside the parapet.') }));
  }
  function structure() {
    const [lo, hi] = heights(), free = RP.types.ofPlan(u.plan, u.S).group === 'elevated', person = 1727;
    return part('structure', free ? 'Raised structure' : 'Structure',
      h('p', { text: free ? 'The panels stand ' + feet(lo) + ' above the roof at the lower edge and ' + feet(hi) + ' at the upper edge. The roof below remains free for use.' : 'The panels stand ' + mmt(lo) + ' (' + feet(lo) + ') above the roof at the lower edge and ' + mmt(hi) + ' (' + feet(hi) + ') at the upper edge.' }),
      rows([['Lower edge', mmt(lo), feet(lo)], ['Upper edge', mmt(hi), feet(hi)], ['Tilt', Math.round(main.tiltDeg) + '\u00b0', 'facing ' + list([...new Set(u.res.ours.map((g) => LK.facesWord(g.facing) + ', ' + Math.round(g.facing) + '\u00b0'))])], ['Structure', RP.types.clientText(u.plan, u.S), ((m) => (m ? 'columns of ' + m[1] + ' ft in front and ' + m[2] + ' ft at the rear' : ''))(/(\d+) × (\d+) ft/.exec(RP.types.clientText(u.plan, u.S)))]]),
      free ? h('p', { class: 'fine', text: 'The person in the view is ' + feet(person) + ' tall.' }) : null);
  }
  /* The shade over the year in the one line the document, the message and the video say it (R.clientLine: the main line of the design, for its city; the thin line of the arrester
     named only when it counts), then what throws it and when */
  // (7.0.0: "Table 2" is a word of the team: no picture of this page carries the numbers)
  const nameOf = (o) => (/^Table \d/.test(o.name) ? 'Another table of panels' : o.name);
  function sunPart() {
    const S = u.S, y = u.year, sh = u.res.shade, line = y ? R.clientLine(u.plan, S, u.res, y) : null, hrs = R.hourText(S.checkFrom) + ' to ' + R.hourText(S.checkTo);
    const ok = line ? line.ok : !(sh && sh.decPanels), head = line ? line.short : ok ? 'No shade on the panels on 21 December, ' + hrs : sh.decPanels + ' of ' + u.res.count + ' panels in shade on 21 December, ' + hrs;
    /* 7.0.0: by what each takes, the first three with their hours and months, the others by name in a last line.
       (the third improvement round: the list ended at 3 pm, and at 3:45 pm the page itself showed two panels in the neighbour's shade): over the whole day (y.whole); a design sent before has the check hours only */
    const all = !y || ok ? [] : y.whole && y.whole.length ? y.whole : y.objects.filter((o) => !o.thin).map((o) => ({ o, w: o.panels * o.minutes * o.days })).sort((a, b) => b.w - a.w).map((x) => x.o);
    const first = all.filter((o, i) => i < 3 && (!o.bands || o.w >= 0.05)), rest = [...new Set(all.slice(first.length).map((o) => RP.plan.bareName(nameOf(o))))];
    const by = first.map((o) => nameOf(o) + ': ' + (o.bands ? R.wholeText(o, true) : R.spanText(o, y) + ', ' + (o.days >= 365 ? 'every day' : R.periodsText(o.periods, true).replace(/^./, (c) => c.toLowerCase()))));
    return part('sun', 'Sun and shade',
      h('p', { class: 'say ' + (ok ? 'ok' : 'some'), text: head + '.' }),
      u.d.told ? h('p', { class: 'fine', text: 'By the surroundings as described on the phone.' }) : null,
      by.length ? h('ul', { class: 'by' }, by.map((t) => h('li', { text: t })), rest.length ? h('li', { text: 'For short periods also: ' + list(rest.length > 4 ? rest.slice(0, 3).concat((rest.length - 3) + ' more') : rest) }) : null) : null,
      h('div', { class: 'sunbox', data: { sun: 'story' } }),
      // (what the year loses is said of the whole day, apart from the minutes above it)
      line && line.whole ? h('p', { class: 'fine', data: { whole: 1 }, text: line.whole + '.' + (u.res.units == null ? '' : ' Already counted in the units a year.') }) : ok || u.res.units == null ? null : h('p', { class: 'fine', text: 'Already counted in the units a year.' }));
  }
  function access() {
    const sh = u.res.shade, grad = ST.STOPS.map(([v, c]) => 'rgb(' + c.join(',') + ') ' + Math.round((v - 0.5) * 200) + '%').join(',');
    return part('access', 'Sunlight on the roof',
      h('p', { text: (sh ? 'The panels receive ' + Math.round(sh.score * 100) + '% of the sunlight of an open roof over the year. ' : '') + 'The colours show how much reaches each part of the roof, the shade of its surroundings included.' }),
      h('div', { class: 'legend' }, h('i', { style: { background: 'linear-gradient(90deg,' + grad + ')' } }), h('div', {}, ['50% or less', '75%', '100%'].map((t) => h('span', { text: t })))));
  }
  /* 7.0.0: whose units per kW they are: the state of the plan's city, or the city itself where the company added it. A city without a number (res.units null)
     has no units on the page and no part Generation (stage.js, parts) */
  function unitsOf() {
    const c = u.S.cityOf && RP.cities && RP.cities.get ? RP.cities.get(u.S.cityOf, u.S) : null;
    return U.num(u.S.unitsPerKwp) + ' units per kW a year in ' + (c ? c.state || c.name : (u.S.cityOf && u.plan.site.city) || 'Uttar Pradesh');
  }
  function generation() {
    const m = u.res.unitsMonth || [], mx = Math.max(...m, 1), dayOf = (i) => m[i] / DAYS[i], best = R.bestMonths(m), byDay = m.map((v, i) => v / DAYS[i]), d = m.length ? [Math.min(...byDay), Math.max(...byDay)] : u.res.unitsDay;
    const say = h('p', { class: 'mon', 'aria-live': 'polite' }), bars = [];
    const pick = (i) => {
      bars.forEach((b, k) => { b.classList.toggle('on', k === i); b.setAttribute('aria-pressed', k === i ? 'true' : 'false'); });
      say.replaceChildren(...(i == null ? [d ? 'From about ' + Math.round(d[0]) + ' units a day to ' + Math.round(d[1]) + '*.' : ''] : [h('b', { text: R.MONTHS[i] + ': ' }), 'about ' + units(m[i]) + ' units, ' + Math.round(dayOf(i)) + ' a day*']));
    };
    let cur = null;
    m.forEach((v, i) => bars.push(h('button', { class: 'bar', 'aria-label': R.MONTHS[i] + ', about ' + units(v) + ' units', 'aria-pressed': 'false', onclick: () => { cur = cur === i ? null : i; pick(cur); } }, h('i', { style: { '--v': Math.max(0.03, v / mx).toFixed(3) } }), h('span', { text: MON[i].charAt(0) }))));
    pick(null);
    return part('generation', 'Generation',
      h('p', { class: 'big' }, h('b', { text: units(u.res.units) + '*' }), ' units a year'),
      h('div', { class: 'bars', role: 'group', 'aria-label': 'Units by month' }, bars), say,
      h('p', { class: 'fine', text: '*Indicative estimate, not a guarantee: ' + unitsOf() + ', adjusted for the tilt, the direction and the shade of this roof.' + (best ? ' Highest in ' + list(best.best) + '.' : '') }));
  }
  function equipment() {
    // 7.0.0 (Bharat, 27 Dec): the panels by quantity, make and wattage, the structure's height in feet, how it is held on the roof; no sizes in mm
    const res = u.res, type = RP.types.ofPlan(u.plan, u.S), held = RP.types.anchoring(type), la = (res.la || []).filter((x) => !x.none).length, old = res.tables.filter((g) => !g.ours && g.surf && g.surf.own).reduce((a, g) => a + g.count, 0);
    return part('equipment', 'Equipment',
      rows([
        ['Solar panels', res.count + ' \u00d7 ' + panelText()],
        ['Structure', RP.types.clientText(u.plan, u.S)],
        held ? ['Anchoring', held] : null,
        la ? ['Lightning arrester', la === 1 ? 'Included' : la + ' included'] : null,
        old ? ['Existing panels', old + ' on this roof', 'Shown in the view'] : null,
      ]));
  }

  /* ---------- the sun by the finger ---------- */
  /* the day and the hour: a strip of the day with its shade marked on it, and the sun to move along it. In the page's part
     Sun and shade and in the full view. o: { compact } */
  const KEYS = [['12-21', '21 Dec', 'Shortest day'], ['3-21', '21 Mar', 'Equal day and night'], ['6-21', '21 Jun', 'Longest day'], ['today', 'Today', '']];
  const made = {};
  /* the panels in shade every 10 minutes of a day, by the engine's own count */
  function dayOf(key) {
    if (made[key]) return made[key];
    const d = ST.light(key), a = Math.ceil((d.rise + 0.25) * 6) / 6, b = Math.floor((d.set - 0.25) * 6) / 6, q = SH.dayShade(u.res.W, u.res.tables, u.S, key, a, b);
    return (made[key] = { rise: d.rise, set: d.set, a, b, steps: q.steps });
  }
  const controls = [];
  SY.sunControl = function (o) {
    const track = h('div', { class: 'day', role: 'slider', tabindex: '0', 'aria-label': 'Time of day', 'aria-valuemin': 0, 'aria-valuemax': 100 }), shade = h('div', { class: 'shades' }), knob = h('div', { class: 'knob' }), hrs = h('div', { class: 'hrs' });
    track.append(shade, knob);
    const chips = KEYS.map(([k, t, s]) => h('button', { class: 'chip', data: { day: k }, 'aria-pressed': 'false', title: s, onclick: () => { ST.play(0); ST.setDay(k); draw(); } }, t));
    const play = h('button', { class: 'pl', 'aria-label': 'Play the day', data: { act: 'day' }, onclick: () => { if (ST.playing()) ST.play(0); else { if (SY.holdSun) SY.holdSun(); ST.play(7, () => draw()); } draw(); } });
    const say = h('p', { class: 'now', 'aria-live': 'off' });
    const el = h('div', { class: 'sunctl' + (o && o.compact ? ' compact' : '') }, h('div', { class: 'top' }, say, play), track, hrs, h('div', { class: 'chips' }, chips));
    let D = null, key = '';
    const pos = (hh) => Math.max(0, Math.min(1, (hh - D.a) / (D.b - D.a)));
    function draw() {
      const k = ST.day();
      if (k !== key) {
        key = k; D = dayOf(k);
        shade.replaceChildren(); hrs.replaceChildren();
        // the times some panel is in shade: darker the more panels
        const n = u.res.count, st = D.steps;
        let i = 0;
        while (i < st.length) { if (!st[i].k) { i++; continue; } let j = i; while (j + 1 < st.length && st[j + 1].k) j++; const most = Math.max(...st.slice(i, j + 1).map((q) => q.k)), x0 = pos(st[i].h - 1 / 12), x1 = pos(st[j].h + 1 / 12); shade.append(h('i', { style: { left: x0 * 100 + '%', width: Math.max(0.8, (x1 - x0) * 100) + '%', opacity: 0.35 + 0.5 * (most / n) } })); i = j + 1; }
        for (let t = Math.ceil(D.a); t <= D.b; t++) if (t % 3 === 0) hrs.append(h('span', { text: R.hourText(t), style: { left: pos(t) * 100 + '%' } }));
      }
      for (const c of chips) { const on = c.dataset.day === k; c.classList.toggle('on', on); c.setAttribute('aria-pressed', on ? 'true' : 'false'); }
      play.replaceChildren(icon(ST.playing() ? 'pause' : 'play', 24)); play.setAttribute('aria-label', ST.playing() ? 'Stop' : 'Play the day');
      sun(ST.hour());
    }
    function sun(hh) {
      if (!D) return;
      knob.style.left = pos(hh) * 100 + '%';
      const s = D.steps.reduce((a, q) => (Math.abs(q.h - hh) < Math.abs(a.h - hh) ? q : a), D.steps[0]), t = R.hourText(Math.round(hh * 12) / 12);
      const by = s && s.k && s.by.length ? cap(R.shadeName(u.res.W, u.res.tables, s.by[0].id)) : '';
      const txt = !s ? '' : s.k ? s.k + ' of ' + u.res.count + (u.res.count === 1 ? ' panel in shade' : ' panels in shade') : 'No panel in shade';
      if (say.dataset.t !== t + txt) { say.dataset.t = t + txt; say.replaceChildren(h('b', { text: t }), h('span', { class: s && s.k ? 'sh' : '', text: txt }), by ? h('small', { text: by }) : ''); track.setAttribute('aria-valuenow', Math.round(pos(hh) * 100)); track.setAttribute('aria-valuetext', t + ', ' + txt); }
    }
    let held = false;
    const at = (e) => { const r = track.getBoundingClientRect(), k = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)); ST.setHour(D.a + (D.b - D.a) * k); };
    track.addEventListener('pointerdown', (e) => { held = true; if (SY.holdSun) SY.holdSun(); ST.play(0); try { track.setPointerCapture(e.pointerId); } catch (x) { /* gone */ } at(e); draw(); e.preventDefault(); });
    track.addEventListener('pointermove', (e) => { if (held) at(e); });
    for (const n of ['pointerup', 'pointercancel']) track.addEventListener(n, () => { held = false; });
    track.addEventListener('keydown', (e) => { const st = { ArrowRight: 1 / 6, ArrowUp: 1 / 6, ArrowLeft: -1 / 6, ArrowDown: -1 / 6, PageUp: 1, PageDown: -1 }[e.key]; if (!st) return; e.preventDefault(); ST.play(0); ST.setHour(Math.max(D.a, Math.min(D.b, ST.hour() + st))); });
    const c = { el, draw, sun };
    controls.push(c);
    return c;
  };
  SY.sunMoved = (hh, k) => { for (const c of controls) if (c.el.isConnected && c.el.offsetParent !== null) c.sun(hh, k); };
  SY.sunDraw = () => { for (const c of controls) c.draw(); };

  /* ---------- after the story: the steps, the approval, the foot ---------- */
  let line = null;   // the steps' list on the page, for the line that fills
  function next() {
    const s = LK.stepsOf(u.d);
    line = null;
    if (!s.length) return null;
    line = h('ol', { class: 'steps' }, s.map((x, i) => h('li', {}, i < s.length - 1 ? h('i', { class: 'way', 'aria-hidden': 'true' }) : null, h('span', { text: x.t }), x.d ? h('small', { text: x.d }) : null)));
    return h('section', { class: 'block', data: { part: 'next' }, 'aria-label': 'Next steps' }, h('h2', { text: 'Next steps' }), line);
  }
  /* 7.0.0 (the fourth improvement round): what he has to know before he approves (R.customerNotes), right above the approval */
  function notes() {
    const l = R.customerNotes(u.plan, u.S, u.res);
    return l.length ? h('section', { class: 'block', data: { part: 'notes' }, 'aria-label': 'Please note' }, h('h2', { text: 'Please note' }), h('ul', { class: 'by' }, l.map((t) => h('li', { text: t })))) : null;
  }
  /* 7.0.0: the line that joins the steps fills with the scroll, and a number lights when the line reaches it; back up, it goes back. y: the height of the
     screen (px) the line follows, a little under its middle. How far it is, in steps: 0 the first number, 1.5 half the way from the second to the third */
  SY.stepsTo = function (y) {
    if (!line || !line.isConnected) return null;
    const li = [...line.children], box = line.getBoundingClientRect();
    if (box.bottom < -200 || box.top > y + 900) return null;
    const mid = li.map((e) => e.getBoundingClientRect().top + 11.5);   // the middle of each number (design.css: 29 px, 3 px over the line of its words)
    let at = -1;
    for (let i = 0; i < mid.length; i++) if (y >= mid[i]) at = i + (i + 1 < mid.length ? Math.min(1, (y - mid[i]) / Math.max(1, mid[i + 1] - mid[i])) : 0);
    li.forEach((e, i) => { const on = at >= i - 0.02, w = e.querySelector('.way'); e.classList.toggle('on', on); if (w) w.style.setProperty('--f', Math.max(0, Math.min(1, at - i)).toFixed(3)); });
    return at;
  };
  function foot() {
    const c = u.d.company || {}, ph = String(c.phone || '').split(/[\u00b7,;\/|]/).map((t) => t.trim()).filter(Boolean), tol = u.d.tolerance;
    return h('footer', { class: 'foot' },
      h('img', { src: SY.logo(), alt: c.name || 'ST Green Energy', class: 'flogo' }),
      h('p', { class: 'fco' }, h('b', { text: c.name || 'ST Green Energy' }), ph.map((t) => h('a', { href: 'tel:' + t.replace(/[^\d+]/g, ''), text: t })), c.web ? h('a', { href: 'https://' + String(c.web).replace(/^https?:\/\//i, ''), target: '_blank', rel: 'noopener', text: String(c.web).replace(/^https?:\/\//i, '') }) : null),
      u.d.told ? h('p', { class: 'fine', data: { told: 1 }, text: 'Drawn to scale from the details given by phone.' }) : u.d.measured === 0 ? null : h('p', { class: 'fine', text: 'Drawn to scale from the measurements of this site' + (u.d.by ? ' by ' + u.d.by : '') + (tol ? ', tolerance \u00b1' + mmt(tol) : '') + '.' }),
      SY.live ? h('p', { class: 'fine', text: 'When this page is opened, and which parts are viewed, is shown to the ' + (c.name || 'ST Green Energy') + ' team that prepared it.' }) : null,
      // the one line of the developer, as on page 1 of the design PDF
      h('p', { class: 'dev' }, 'SuryaX Solar Roof Planner. Developed by ', h('b', { text: 'Shravan Chaudhary' })));
  }
  SY.logo = () => (u && u.d.company && u.d.company.logo) || SY.logoFile || 'img/stg-logo.svg';

  /* the whole page into its places: into (the parts beside the view), rest (what follows) */
  SY.build = function (x, into, rest, on) {
    u = x; main = ST.main(); controls.length = 0; for (const k of Object.keys(made)) delete made[k];
    const fn = { cover: () => cover(on), position, structure, sun: sunPart, access, generation, equipment };
    into.replaceChildren(...ST.parts.map((k) => fn[k]()));
    const box = into.querySelector('[data-sun]');
    if (box) { const c = SY.sunControl(); box.append(c.el); c.draw(); }
    rest.replaceChildren(...[next(), notes(), RP.answer.block(u), foot()].filter(Boolean));
  };
  SY.panelText = panelText;
})(typeof globalThis !== 'undefined' ? globalThis : this);

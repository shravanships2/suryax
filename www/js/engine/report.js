/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* Everything the screens show about a plan: the built site, the tables and whether they fit, the
   shade, the numbers, what still needs doing, and the message for the customer. */
(function (root) {
  const RP = root.RP || (root.RP = {});
  const G = RP.geo, PL = RP.plan, SO = RP.solar, SH = RP.shade, U = RP.units;

  /* 6.3.2: how a year's units fall over the months, from SolarSquare's month table for Delhi (5 kW:
     367, 478, 667.5, 732.5, 744, 652, 531, 538, 561.5, 561, 430, 387.5 units, 6,650 a year), the table
     of theirs nearest to Agra; their figure for a year in Uttar Pradesh is S.unitsPerKwp */
  const SSQ_DELHI = [367, 478, 667.5, 732.5, 744, 652, 531, 538, 561.5, 561, 430, 387.5];
  const GEN_SHARE = SSQ_DELHI.map((v) => v / 6650);
  /* 7.0.0: every function here that takes (plan, S) goes on with the settings of the plan's city: its sun, its units per kW, its months. S itself
     for a plan without a city and for the company's own place, so their numbers are those of before to the last digit (RP.cities.settings) */
  const own = (plan, S) => (RP.cities && RP.cities.settings ? RP.cities.settings(plan, S) : S);
  const DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  /* the best and the lowest months of a year of units: { best: ['March', 'April'], low: [...] } */
  function bestMonths(month) {
    if (!month) return null;
    const idx = month.map((v, i) => i), mx = Math.max(...month), mn = Math.min(...month);
    return { best: idx.filter((i) => month[i] >= mx * 0.97).map((i) => MONTHS[i]), low: idx.filter((i) => month[i] <= mn * 1.06).map((i) => MONTHS[i]) };
  }

  /* the quick part, done on every change: blocks stacked, tables shaped and checked */
  function evaluate(plan, S0) {
    const S = own(plan, S0), W = PL.world(plan, S);
    const tables = SO.build(plan, W, S);
    // 6.7: the lightning arrester where it stands, and its rods for the shade
    const la = RP.la ? RP.la.resolve(plan, W, tables) : [];
    W.rods = RP.la ? RP.la.rods(la) : [];
    // 6.11: the air vent pipe of a tank throws a thin shadow too (a rod, as the arrester's)
    for (const x of W.extra || []) if (x.kind === 'pipe') W.rods.push({ id: x.id, a: [x.c[0], x.c[1], x.z0], b: [x.c[0], x.c[1], x.z1], d: x.pipe.d });
    const ours = tables.filter((g) => g.ours);
    const count = ours.reduce((a, g) => a + g.count, 0);
    const res = { W, tables, ours, la, count, kwp: (count * (plan.solar.watt || 580)) / 1000, want: SO.panelsWanted(plan), shade: null, units: null, issues: [] };
    // 6.8: the electrical layout, laid by hand, when it is switched on for this plan (6.9: before the checks,
    // which take its own)
    res.elec = RP.elec ? RP.elec.resolve(plan, W, res, S) : null;
    res.issues = issues(plan, S, res);
    return res;
  }

  /* The units a year, by SolarSquare's formula (Bharat, 8 Dec: "keep solar square one for up"; 22 Dec, 6.16.0: "use the
     solar square generation formula all over everywhere"): the system's kW times what 1 kW makes in a year where it stands
     (S.unitsPerKwp, 1,310 in Uttar Pradesh), spread over the months by their table; then what this roof changes, month by
     month: the tilt and the facing of each table, and the shade found on its panels. The one place the app counts units:
     the Solar and the Sun tab, the PDF, the video, the message and Arka's summary all read it.
     sh: a shade count (RP.shade.panelsShade); marks: write each table's share on it. Gives { units, month, base (the
     formula alone), dir (with the tilt and the facing) }
     7.0.0: by the city of the plan. Where no units per kW are known for it (Hyderabad, Kolkata, Dehradun, until the CEO enters them) every one of the four is
     null, never 0: nothing on a screen, in the document or in a message may read as "no generation" */
  function unitsOf(plan, S0, res, sh, marks) {
    const S = own(plan, S0), known = Number(S.unitsPerKwp) > 0, gen = (S.location && S.location.gen) || GEN_SHARE;
    const yieldM = gen.map((f) => (known ? S.unitsPerKwp : 0) * f), month = new Array(12).fill(0);
    let base = 0, dir = 0;
    for (const g of res.ours) {
      const list = sh.panels.get(g.id) || [];
      const tilt = Math.round(g.tiltDeg * 10) / 10, fm = SH.directionMonths(tilt, g.facing, S.location);
      const kwp = (g.count * (plan.solar.watt || 580)) / 1000;
      let units = 0;
      for (let m = 0; m < 12; m++) {
        const lm = list.length ? list.reduce((a, p) => a + (p.lossM ? p.lossM[m] : p.loss), 0) / list.length : 0;
        const full = kwp * yieldM[m], turned = full * fm[m], u = turned * (1 - lm);
        base += full; dir += turned; month[m] += u; units += u;
      }
      if (marks) { g.units = known ? units : null; g.loss = list.length ? list.reduce((a, p) => a + p.loss, 0) / list.length : 0; g.factor = SH.directionFactor(tilt, g.facing, S.location); }
    }
    return known ? { units: month.reduce((a, v) => a + v, 0), month, base, dir } : { units: null, month: null, base: null, dir: null };
  }

  /* the slow part, done after a change settles: shade on every panel, the units a year */
  function shadeOf(plan, S0, res) {
    const S = own(plan, S0), sh = SH.panelsShade(res.W, res.tables, plan, S);
    // the doubt check: blocks whose height is not sure, a little taller
    const boost = (w) => {
      if (w.own) return 0;
      const how = w.b.how || (w.b.floors ? 'floors' : 'typed');
      return PL.HOW_ERR[how] || 0;
    };
    const dbl = SH.panelsShade(res.W, res.tables, plan, S, { decOnly: true, boost });
    for (const g of res.ours) {
      const list = sh.panels.get(g.id) || [], d = dbl.panels.get(g.id) || [];
      list.forEach((p, k) => { p.doubt = !p.decAt.length && d[k] && d[k].decAt.length > 0; });
    }
    /* 7.0.0: the panels the customer already has on this house: how many of them our tables put in shade on the check day that are clear of it without them */
    const old = res.tables.filter((g) => { const w = g.ours ? null : g.surf || res.W.by.get(g.on); return !!(w && w.own && g.panels && g.panels.length); });
    res.oldDark = null;
    if (old.length && res.ours.length) {
      const flip = old.map((g) => Object.assign({}, g, { ours: true })), rest = res.tables.filter((g) => !g.ours && !old.includes(g)), dark = (list) => { const x = SH.panelsShade(res.W, list, plan, S, { decOnly: true }); return new Set([].concat(...flip.map((g) => (x.panels.get(g.id) || []).filter((p) => p.decAt.length).map((p) => g.id + ':' + p.i)))); };
      const now = dark(rest.concat(res.ours.map((g) => Object.assign({}, g, { ours: false })), flip)), without = now.size ? dark(rest.concat(flip)) : now;
      res.oldDark = { n: [...now].filter((k) => !without.has(k)).length };
    }
    const u = unitsOf(plan, S, res, sh, true);
    res.shade = sh;
    res.units = u.units;
    res.unitsMonth = u.month;
    // 6.16.0: the working of the units, a line each: the formula alone, with the tilt and the facing, with the shade
    res.gen = u.units == null ? null : { kwp: res.kwp, per: S.unitsPerKwp, base: u.base, dir: u.dir, units: u.units };
    // units a day: the lowest month to the best month
    const day = u.month ? u.month.map((v, m) => v / DAYS[m]) : null;
    res.unitsDay = u.units > 0 ? [Math.min(...day), Math.max(...day)] : null;
    res.doubtPanels = [...sh.panels.values()].flat().filter((p) => p.doubt).length;
    res.range = undefined;
    // 7.0.0: the year of this result, worked out when it is first asked for (yearOf), or by the app between two frames
    res.year = undefined; res.pending = undefined;
    res.issues = issues(plan, S, res);
    return res;
  }

  /* 7.0.0: where the house stands, for a document: the address, with the plan's city after it where the address does not say it ("Indiranagar, Bengaluru"); the city alone where there is no address */
  function placeText(p) { const s = (p && p.site) || {}, a = String(s.address || '').trim().replace(/[,\s]+$/, ''), c = String(s.city || '').trim(); return !a ? c : !c || a.toLowerCase().includes(c.toLowerCase()) ? a : a + ', ' + c; }
  /* 7.0.0: where no roof of the house takes panels of ours (stone slab, metal sheet, clay tile), the one line that says so in the place of the number of panels; '' else */
  function roofText(plan, S, res) {
    const W = res.W;
    if (W.ours.some((w) => PL.takesPanels(w) && w.area > 3e6)) return '';
    const w = W.house && PL.roofLine(PL.roofOf(W.house.b)) ? W.house : W.ours.find((x) => x.k.solar && PL.roofLine(PL.roofOf(x.b)));
    return w ? PL.roofLine(PL.roofOf(w.b)) : '';
  }

  /* ---------- 7.0.0: the main result, over the whole year ----------
     The days of the year with a panel of ours in shade in the check hours, for the sun of the plan's city (RP.shade.yearCheck): kept on the result as res.year; null
     without panels. The screens, the document, the message, the video, the link and Arka's summary read this one place, in the words of mainLine. */
  function yearOf(plan, S0, res) {
    if (!res || !res.count) return null;
    if (res.year !== undefined) return res.year;
    return yearSet(plan, S0, res, SH.yearCheck(res.W, res.tables, own(plan, S0)));
  }
  // the year worked out somewhere else (the app, in slices) put on the result: the checks then say it too
  function yearSet(plan, S0, res, y) { res.year = y || null; if (res.shade) res.issues = issues(plan, own(plan, S0), res); return res.year; }
  /* when: '12 Nov to 30 Jan', '13 Mar to 19 May and 24 Jul to 29 Sep', 'on 61 days a year' (more than two periods), 'all year' */
  const daysText = (y) => (y.days >= 365 || (y.periods[0] && y.periods[0].all) ? 'all year' : y.periods.length <= 2 ? y.periods.map((r) => periodText(r)).join(' and ') : 'on ' + y.days + ' days a year');
  // 7.0.0: the days of the main number, and what is left for the others: '27 Aug to 14 Apr; 1 the rest of the year' (shade.js, yearRun: parts). of: with "of 6" beside each number ('27 Aug to 14 Apr; 1 of 6, the rest of the year')
  function whenText(y, of) {
    const P = y.parts && y.parts.length ? y.parts : [y], b = P[1];
    return daysText(P[0]) + (!b ? '' : (of ? '; ' + b.n + ' of ' + of + ',' : '; ' + b.n) + (b.rest ? ' the rest of the year' : b.periods.length <= 2 ? ' ' + b.periods.map((r) => periodText(r)).join(' and ') : ' on ' + b.days + ' other days'));
  }
  /* The main line of a plan. 7.0.0 (the second improvement round): with shade its text is how many at the most and what it takes of the year ("Up to 5 of 6 panels shaded, shading loss 10%"); its days, by whenText, stand where they
     are read (the Sun tab, the document, the checks): { state: 'wait' (the year is not worked out yet), 'ok', 'shade'; n (the panels, the most on any one day), days, text, short (without the
     hours), client (as the customer reads it: "Up to 3 of 9 panels partly shaded, 12 Nov to 30 Jan") }; null without panels or before the shade is counted. "3 panels shaded, 12 Nov to
     30 Jan": the most panels in shade on any one day, and the days with any. */
  function mainLine(plan, S0, res) {
    if (!res || !res.count || !res.shade) return null;
    const S = own(plan, S0), y = res.year, hrs = hourText(S.checkFrom) + ' to ' + hourText(S.checkTo);
    if (y === undefined) return { state: 'wait', n: 0, days: 0, text: '', short: '', client: '' };
    // (over the thin line of a lightning arrester "shadow-free" is not said to the customer: 6.19.0)
    if (!y || !y.days) return { state: 'ok', n: 0, days: 0, text: 'Shadow-free all year, ' + hrs, short: 'Shadow-free all year', client: ((res.W.rods || []).length ? 'No shade from buildings or trees all year, ' : 'Shadow-free all year, ') + hrs };
    const loss = lossOf(res), t = 'Up to ' + y.panels + ' of ' + res.count + ' panels shaded, ' + (loss == null ? whenText(y, res.count) : 'shading loss ' + (loss < 0.01 ? 'below 1' : Math.round(loss * 100)) + '%');
    return { state: 'shade', n: y.panels, days: y.days, text: t, short: t, when: whenText(y, res.count), client: 'Up to ' + y.panels + ' of ' + res.count + ' panels partly shaded, ' + whenText(y) };
  }
  /* the share of a year's units lost to shade, 0 to 1: the one number of the Sun tab, the Generation sheet, the document and the customer's line (they showed 7.2% and 7.3% of one plan). By the units, month
     by month, where they are known; else by the light. null before the shade is counted */
  const lossOf = (res) => (res.gen && res.gen.dir > 0 && res.gen.units != null ? Math.max(0, 1 - res.gen.units / res.gen.dir) : res.shade && res.shade.loss != null ? res.shade.loss : null);
  /* 7.0.0 (the third improvement round): when of the day the loss falls, as shares of it: { early (before the check hours), mid (in them), late, sky (light of the sky hidden by what stands around) }; null without a loss
     or of a design that was sent before. most: ", most of it after 3 pm", '' where none of the three is clearly more than half of it */
  const cutOf = (res) => { const c = res && res.shade && res.shade.cut, t = c ? c.reduce((a, v) => a + v, 0) : 0; return t > 1e-6 ? { early: c[0] / t, mid: c[1] / t, late: c[2] / t, sky: c[3] / t } : null; };
  // the same for the team, in % of the year: "9 am to 3 pm 0.1%, earlier and later 3.8%, sky 2.9%"
  function lossParts(res, S) {
    const c = cutOf(res), l = lossOf(res), f = (v) => (v * l * 100).toFixed(1) + '%';
    return c && l >= 0.0005 ? hourText(S.checkFrom) + ' to ' + hourText(S.checkTo) + ' ' + f(c.mid) + ', earlier and later ' + f(c.early + c.late) + ', sky hidden by surroundings ' + f(c.sky) : '';
  }
  const MOST = 0.55;   // ("most" is clearly more than half)
  function mostText(res, S) {
    const c = cutOf(res), a = 'before ' + hourText(S.checkFrom), b = 'after ' + hourText(S.checkTo);
    return !c ? '' : c.late >= MOST ? ', most of it ' + b : c.early >= MOST ? ', most of it ' + a : c.early + c.late >= MOST ? ', most of it ' + a + ' and ' + b : '';
  }
  /* the shade as whoever gets the design reads it, on the document, in the message, in the video: { ok, text, short (for one line), brief (without the hours), whole (what the year loses) }, the main line; null
     without panels. year (the annual analysis), when it is there: a wide thin line of the arrester alone is named, as since 6.7.
     7.0.0 (the first improvement round: "Up to 4 of 8 panels partly shaded, 26 Oct to 1 Mar and 18 Mar to 15 Sep" read as half the panels in shade for ten months; it was half an hour in the morning for most
     of that time, and 7% of the year): what shades them, at which hours and months, and what it takes of the year.
     (the third round: "Up to 2 of 7 panels partly shaded, 7% of the year's units" over "2:50 pm to 3 pm": the ten minutes take 0.1%, the rest falls before 9 and after 3 and from the sky the houses hide): the
     share of the year is said of the whole day, in a sentence of its own. "Up to 4 of 8 panels partly shaded by the right neighbour, before 10:40 am, late October to early March. Over the whole day shade takes 7% of
     the year's units, most of it before 9 am, already counted" */
  function clientLine(plan, S0, res, year) {
    if (!res || !res.count || !res.shade) return null;
    yearOf(plan, S0, res);
    const S = own(plan, S0), L = mainLine(plan, S0, res), yl = L.state === 'ok' && year ? yearLine(year, S, true) : null;
    // (nothing but the thin line of the arrester on an open roof: it is named, "shade" there sends the reader looking for a building)
    const loss = lossOf(res), rod = L.state !== 'shade' && year && year.whole && !year.whole.some((o) => o.w >= 0.02) && (res.W.rods || []).length;
    const takes = loss == null ? '' : (rod ? 'The thin shadow line of the lightning arrester takes ' : 'Over the whole day shade takes ') + (loss < 0.01 ? 'less than 1%' : Math.round(loss * 100) + '%') + (res.units == null ? ' of the year\'s sun' : ' of the year\'s units'), whole = takes && takes + (rod ? '' : mostText(res, S));
    if (L.state !== 'shade') { const text = yl && yl.line ? yl.text : L.client; return { ok: L.state === 'ok', text, short: text, brief: text, whole: loss >= 0.01 ? whole : '' }; }
    const head = 'Up to ' + L.n + ' of ' + res.count + ' panels partly shaded';
    // what throws it: the thing that takes the most (panels x minutes x days), and a second one that takes a third of that or more; a smaller rest is "mostly"
    const all = year && year.objects ? year.objects.filter((o) => !o.thin && o.name).map((o) => ({ o, w: o.panels * o.minutes * o.days })).sort((a, b) => b.w - a.w) : [], main = all.filter((x) => x.w >= all[0].w / 3).slice(0, 2).map((x) => x.o);
    const by = main.map((o) => PL.theName(o.name) + ', ' + spanText(o, year)).join(', and '), when = main.length === 1 ? (main[0].days >= 365 ? 'every day' : periodsText(main[0].periods, true).replace(/^./, (c) => c.toLowerCase())) : '';
    // (in a message no hours stand, so "over the whole day" says nothing there: the shortest true words)
    const how = all.length > main.length ? ', mostly by ' : ' by ', last = (s) => (s ? '. ' + s + (res.units == null ? '' : ', already counted') : '');
    return { ok: false, short: head + ', ' + hourText(S.checkFrom) + ' to ' + hourText(S.checkTo), whole, brief: head + (main.length ? how + main.map((o) => PL.theName(o.name)).join(' and ') : '') + last(takes.replace(/^Over the whole day shade/, 'Shade')),
      text: head + (main.length ? how + by + (when ? ', ' + when : '') : ', ' + whenText(res.year)) + last(whole) };
  }

  /* 6.16.0 (docs/archive/build-notes.md, 6.16.0: the margin said): the results with every height not measured as much taller, then
     as much lower, as it can be off (toMeasure's margins: a counted floor 500, a default height more): { access: [low,
     high], units: [low, high], n (heights not measured) }; null when every height is measured, or nothing would change.
     What stands on a building goes up and down with it. Kept on the result until the plan changes */
  function rangeOf(plan, S0, res) {
    if (!res || !res.shade || !res.count) return null;
    const S = own(plan, S0);
    if (res.range !== undefined) return res.range;
    const err = new Map();
    for (const x of toMeasure(plan, S, res)) if (x.id && x.margin && (x.what === 'height' || x.what === 'parapet')) err.set(x.what === 'height' ? x.id : 'p' + x.id, x.margin);
    const n = [...err.keys()].length;
    let out = null;
    if (n) {
      const up = (sign) => (w) => sign * (err.get(w.id) || (w.parent ? err.get(w.parent) : 0) || (w.root ? err.get(w.root) : 0) || (w.par ? err.get('p' + w.id) : 0) || 0);
      const lo = SH.panelsShade(res.W, res.tables, plan, S, { boost: up(1) }), hi = SH.panelsShade(res.W, res.tables, plan, S, { boost: up(-1) });
      const ul = unitsOf(plan, S, res, lo).units, uh = unitsOf(plan, S, res, hi).units;
      out = { access: [Math.min(lo.score, res.shade.score), Math.max(hi.score, res.shade.score)], units: res.units == null ? null : [Math.min(ul, res.units), Math.max(uh, res.units)], n };
      if (out.units ? out.units[1] - out.units[0] < res.units * 0.002 : out.access[1] - out.access[0] < 0.002) out = null;
    }
    return (res.range = out);
  }

  /* 6.16.0: What if a neighbour builds a floor (the look and accuracy paper, 4.6): the shade and the units with each
     neighbour one floor taller than it is now, then all of them: { now: { units, dec }, list: [{ id, label, floorH, units,
     dec }], all: { units, dec } | null }. Nothing in the plan changes.
     7.0.0: with the whole year (year: yearCheck's answer), so a building on the north or the east says what it takes too */
  // (7.0.0: and an upper floor of ours, which its owner is as likely to build on; what stands on it is lifted with it)
  const floorsUp = (list, fh) => (w) => { const r = list.find((x) => x.id === w.id || (x.own ? x.id === w.parent : x.id === w.root)); return r ? fh(r) : 0; };
  /* the design once the floor stands that is planned on an upper floor of ours (PL.planned): { label, access, units, dec, year } or null, kept with the result */
  function plannedOf(plan, S0, res) {
    if (!res || !res.shade || !res.count) return null;
    if (res.planned !== undefined) return res.planned;
    const l = res.W.list.filter(PL.planned);
    if (!l.length) return (res.planned = null);
    const S = own(plan, S0), boost = floorsUp(l, (w) => w.b.floorH || plan.floorH || S.floorH), sh = SH.panelsShade(res.W, res.tables, plan, S, { boost });
    return (res.planned = { label: l.length > 1 ? 'upper floors' : PL.low(l[0].label), access: sh.score, units: unitsOf(plan, S, res, sh).units, dec: sh.decPanels, year: SH.yearCheck(res.W, res.tables, S, { boost }) });
  }
  function whatIf(plan, S0, res) {
    if (!res || !res.shade || !res.count) return null;
    const S = own(plan, S0), W = res.W, ours = W.list.filter((w) => w.own && w.kind === 'part'), homes = W.roots.filter((w) => !w.own && w.kind === 'neighbour'), fh = (w) => w.b.floorH || plan.floorH || S.floorH;
    const run = (ids) => {
      const boost = floorsUp(ids, fh);
      const sh = SH.panelsShade(W, res.tables, plan, S, { boost });
      return { units: unitsOf(plan, S, res, sh).units, dec: sh.decPanels, access: sh.score, year: SH.yearCheck(W, res.tables, S, { boost }) };
    };
    const list = ours.concat(homes).map((w) => Object.assign({ id: w.id, label: w.own ? w.label + ' of the house' : w.label, own: !!w.own, floorH: fh(w), floors: w.b.floors || null }, run([w])));
    return { now: { units: res.units, dec: res.shade.decPanels, access: res.shade.score, year: yearOf(plan, S, res) }, list, all: homes.length > 1 ? run(homes) : null };
  }

  function issues(plan, S, res) {
    const out = [], W = res.W;
    // short: the same in a few words, for the mark on the 3D view and the head of the Share tab (toReview)
    const add = (level, text, ref, short) => out.push(short ? { level, text, ref, short } : { level, text, ref });
    if (plan.site.faces == null) add('stop', 'House facing not set. Required for the sun position and the shadow analysis.', { faces: 1 });
    for (const g of res.ours) {
      if (!g.fit.ok) add('stop', g.name + ' does not fit: ' + g.fit.why + '.', { table: g.id }, g.name + ' does not fit');
      else {
        for (const o of g.fit.out || []) add('warn', g.name + ': panels overhang ' + o.wall + ' of the house by ' + U.mm(o.mm) + ' mm.', { table: g.id });
        // 6.11: a civil block nearer a tank or its pipe than App settings keep: for the team, not the customer's PDF
        const nn = (g.fit.near || []).slice().sort((a, b) => a.d - b.d)[0];
        if (nn) add('warn', 'Civil block ' + nn.leg + ' of ' + g.name + ' is ' + U.mm(nn.d) + ' mm from ' + PL.theName(nn.label) + '; ' + U.mm(S.tankGap != null ? S.tankGap : 20) + ' mm clearance is required for casting.' + ((g.fit.near.length > 1) ? ' The same for ' + (g.fit.near.length - 1) + ' more block' + (g.fit.near.length > 2 ? 's' : '') + '.' : ''), { table: g.id, team: true }, 'Civil block too close to ' + PL.theName(nn.label));
        // 7.0.0: over the parapet where the next house adjoins: its owner has a say in that
        for (const o of (g.fit.walls || []).filter((q) => q.by)) add('warn', g.name + ' extends ' + U.mm(o.over) + ' mm over ' + o.wall + ', where ' + PL.theName(o.by.label) + ' adjoins. Confirm with the customer.', { table: g.id, team: true }, U.mm(o.over) + ' mm over ' + o.wall + ', shared with ' + PL.theName(o.by.label));
        // 7.0.0: and one so close to a wall or a thing that a tape being 20 mm off undoes the design: only where the table has no room to be shifted (by 100 mm at the most), or the crew does that on the day
        const rm = SO.roomOf(g, W, SO.TAPE - 0.5);
        if (rm && !SO.shiftable(plan, g, W, S, res.tables)) {
          const w = rm.to.wall, by = rm.to.label ? PL.theName(rm.to.label) : rm.to.end != null ? 'the ' + PL.endWord(plan) : w == null ? 'the edge of the roof' : (g.surf.par && g.surf.par.edges[w] && g.surf.par.edges[w].h > 0 ? 'the parapet of ' : 'the edge at ') + PL.theWall(g.surf, w);
          add('warn', (rm.leg === 'steel' ? 'The structure of ' : 'Civil block ' + rm.leg + ' of ') + g.name + ' has ' + U.mm(Math.round(rm.d)) + ' mm clearance to ' + by + ', and the table cannot be shifted. Measure that length again.', { table: g.id, team: true }, 'Clearance ' + U.mm(Math.round(rm.d)) + ' mm at ' + by);
        }
      }
    }
    /* 7.0.0: the customer's own solar equipment in the shade of our panels: his water heater (under a table, or in shade for 15% of the hours from 9 to 3 on the check day or more) and
       the panels he already has (res.oldDark: shadeOf). Never silent: he would notice it in his first winter */
    res.dark = [];
    for (const h of SO.heaters(W, S)) {
      const by = res.ours.map((g) => ({ g, d: SO.darkOf(h, g.panels) })).sort((a, b) => b.d.share - a.d.share), over = res.ours.find((g) => (g.fit.sunless || []).some((w) => w.id === h.w.id)), first = by[0], nm = PL.theName(h.w.label);
      if (over) { res.dark.push({ id: h.w.id, table: over.id, over: true }); add('warn', nm.charAt(0).toUpperCase() + nm.slice(1) + ' is under ' + over.name + ' and needs direct sun. Move the table or the heater.', { table: over.id, dark: h.w.id }, 'Solar water heater under ' + over.name); continue; }
      const share = by.reduce((a, x) => a + x.d.share, 0);
      if (!first || share < 0.15) continue;
      const day = (first.d.hours[0] || ['12-21'])[0], hrs = first.d.hours.filter((q) => q[0] === day).map((q) => q[1]);
      res.dark.push({ id: h.w.id, table: first.g.id, share });
      add('warn', first.g.name + ' shades ' + nm + ' on 21 ' + (day === '6-21' ? 'June' : 'December') + (hrs.length ? (hrs.length > 1 ? ', ' + hourText(hrs[0]) + ' to ' + hourText(hrs[hrs.length - 1]) : ' at ' + hourText(hrs[0])) : '') + '. A solar water heater needs direct sun.', { table: first.g.id, dark: h.w.id }, first.g.name + ' shades the solar water heater');
    }
    // 7.0.0 (the fourth improvement round): a dish antenna under a table, or behind it on its line to the satellites (SO.dishes; whose service it is nobody asks: one line of the five is enough)
    for (const d of SO.dishes(W, S)) {
      const by = res.ours.map((g) => ({ g, n: SO.darkOf(d, g.panels).hours.length })).filter((x) => x.n).sort((a, b) => b.n - a.n)[0];
      if (!by) continue;
      const under = G.inPoly(by.g.foot, d.w.c[0], d.w.c[1]), nm = PL.theName(d.w.label);
      add('warn', nm.charAt(0).toUpperCase() + nm.slice(1) + ' is ' + (under ? 'under ' : 'behind ') + by.g.name + ' and loses its signal. Move it before the installation.', { table: by.g.id, dish: d.w.id }, 'Dish antenna ' + (under ? 'under ' : 'behind ') + by.g.name + ', to be moved');
    }
    if (res.oldDark && res.oldDark.n) add('warn', (res.ours.length > 1 ? 'The new tables shade ' : res.ours[0].name + ' shades ') + res.oldDark.n + (res.oldDark.n === 1 ? ' existing panel' : ' existing panels') + ' on 21 December between ' + hourText(S.checkFrom) + ' and ' + hourText(S.checkTo) + '.', { dark: 'old', table: (res.ours[0] || {}).id }, res.oldDark.n + (res.oldDark.n === 1 ? ' existing panel' : ' existing panels') + ' shaded by the new ones');
    // 6.14.1: a thing that stands past the walls round the roof it is on (a plan made before, or a thing left there):
    // named with the wall and the mm, and red on the view. A thing stands inside the inside face of the parapet, a room
    // up to the walls below. (Before: only past the outer face by 30, "goes over the edge".)
    res.past = [];
    for (const w of W.list) {
      // a balcony or a chajja hangs outside the wall of its building on purpose
      if (!w.parent || w.shape === 'zone' || w.b.att) continue;
      const P = W.by.get(w.parent);
      if (P.shape === 'round' || P.shape === 'tree' || P.shape === 'tower') continue;
      const bad = RP.plan.misfit(W, w);
      if (!bad || !bad.wall) continue;
      res.past.push(w.id);
      const nm = RP.plan.theName(w.label), on = RP.plan.theName(P.label);
      add('warn', nm.charAt(0).toUpperCase() + nm.slice(1) + ' extends ' + (bad.i != null ? U.mm(bad.by) + (bad.below ? ' mm onto the sunshade of ' + PL.theWall(P, bad.i) + ' of ' + on + ', beyond the wall below it' : ' mm beyond ' + PL.theWall(P, bad.i) + ' of ' + on) : 'beyond the edge of ' + on) + '. Move it inside.', { block: w.id, past: 1 });
    }
    // 6.5: two solid things in the same space (a plan from before, a typed distance): named, and red on the view
    res.clash = res.past.slice();
    for (const [a, b] of RP.plan.overlaps(W)) {
      res.clash.push(a.id, b.id);
      const an = RP.plan.theName(a.label);
      add('warn', an.charAt(0).toUpperCase() + an.slice(1) + ' overlaps ' + RP.plan.theName(b.label) + '. Move it clear.', { block: a.id, clash: b.id });
    }
    // 6.10: the door of our mumty, where it opens out onto the roof: what stands in its swing
    for (const w of W.list) {
      if (!w.own || w.kind !== 'mumty') continue;
      const D = PL.doorOf(w, W), why = doorBlocks(W, res, w, D), byTable = (s) => res.tables.find((g) => new RegExp('\\b' + g.name + '\\b').test(s));
      if (why.length) add('warn', 'Door of ' + PL.theName(w.label) + ' cannot open fully: ' + why.slice(0, 2).join('; ') + (why.length > 2 ? '; and ' + (why.length - 2) + ' more' : '') + '. Move the door or the object.', ((g) => Object.assign({ block: w.id, door: 1 }, g ? { by: g.id } : {}))(byTable(why[0])), 'Door blocked by ' + ((byTable(why[0]) || {}).name || 'an object'));
    }
    // 6.5: placed against required, both ways (a table added or panels put on by hand)
    if (res.want !== Infinity && res.count !== res.want && res.count > 0) add('warn', res.count + ' panels placed; ' + res.want + ' needed for ' + targetText(plan) + '.', { count: 1 });
    if (!res.count) add('warn', 'No panels placed. Select the system size in Solar.');
    if (res.shade) {
      // 7.0.0: the whole year, once it is worked out; 21 December until then
      if (res.year && res.year.days) add('warn', ((L) => 'Up to ' + L.n + ' of ' + res.count + ' panels shaded, ' + L.when)(mainLine(plan, S, res)) + ', between ' + hourText(S.checkFrom) + ' and ' + hourText(S.checkTo) + '.', { shade: 'year' });
      else if (res.year === undefined && res.shade.decPanels) add('warn', res.shade.decPanels + (res.shade.decPanels === 1 ? ' panel' : ' panels') + ' shaded on 21 December between ' + hourText(S.checkFrom) + ' and ' + hourText(S.checkTo) + '.', { shade: 'dec' });
      if (res.doubtPanels) add('note', res.doubtPanels + (res.doubtPanels === 1 ? ' panel' : ' panels') + ' may be shaded if a neighbouring building is taller than entered. Measure that height.');
    }
    const house = W.house;
    if (house && house.b.pts) {
      const open = PL.wallsOpen(house);
      if (open) add('note', 'Not measured: ' + open.label.charAt(0).toLowerCase() + open.label.slice(1) + '.', { block: house.id });
    }
    const est = W.roots.filter((w) => !w.own && w.kind === 'neighbour' && (!w.b.how || w.b.how === 'floors'));
    if (est.length) add('note', est.length + (est.length === 1 ? ' neighbour height is' : ' neighbour heights are') + ' from counted floors.');
    if (!plan.site.customer) add('note', 'Customer name not entered.');
    // 6.9: the Electrical layout's own checks, when it is on (the sun on the inverter after the shade is counted)
    if (res.elec && RP.elec && RP.elec.checks) for (const q of RP.elec.checks(res.elec, plan, W, res, S, !!res.shade)) out.push(q);
    return out;
  }

  /* 7.0.0: the faults of a design that can be built all the same, but that the family would live with: a door that does not open, a solar water heater or the old panels in the shade of the new ones, a
     civil block that cannot be cast. They stood at the end of the Checklist only, and the Share tab said "Ready to send" (28 Dec 2026). Said once, in a few words (short), where everyone looks */
  // (the fourth improvement round: a table shut the only door to the roof, and it stood behind "1 more" after a shaded water heater: the door comes first, then what the customer has already)
  const toReview = (res) => { const at = (i) => (i.ref.door ? 0 : i.ref.dark || i.ref.dish ? 1 : 2); return ((res && res.issues) || []).filter((i) => i.level === 'warn' && i.short && i.ref && (i.ref.door || i.ref.dark || i.ref.dish || i.ref.team)).sort((a, b) => at(a) - at(b)); };
  /* 7.0.0 (the fourth improvement round: they asked for 8 kW and read 4.64 without a word why; their solar water heater stands in the shade of a table from noon to 2 in December, in the document and not on the page):
     what a customer has to know before he approves, in whole sentences: the size he asked for where the roof takes less, a floor that is planned, what of his own our panels shade or stand over. For the design page */
  function customerNotes(plan, S, res) {
    const out = [], free = res.W.list.filter((w) => w.own && w.kind === 'part' && w.poly && (PL.planned(w) || w.b.solar === false) && PL.ROOFS[PL.roofOf(w.b)].panels), names = free.map((w) => PL.theName(w.label)).join(' and ');
    if (res.want !== Infinity && res.count && res.count < res.want) out.push('For ' + targetText(plan) + ' ' + res.want + ' panels are needed. ' + res.count + (res.count === 1 ? ' fits' : ' fit') + ' on this roof' + (free.length ? ' with ' + names + ' kept free' : '') + ': ' + kwText(res.kwp) + 'p.');
    const F = plannedOf(plan, S, res), now = res.shade ? Math.round(res.shade.score * 100) : 0;
    if (F && Math.round(F.access * 100) < now) out.push('With the floor planned above the ' + F.label + ' the panels receive ' + Math.round(F.access * 100) + '% of the sunlight of an open roof, ' + now + '% until it is built.');
    for (const i of toReview(res)) {
      const g = res.ours.find((x) => x.id === i.ref.table), w = i.ref.dish ? res.W.by.get(i.ref.dish) : null;
      if (i.ref.dark) out.push(i.text.replace(/ Move the table or the heater\.$/, ''));
      else if (w && g) out.push('The ' + PL.low(w.label) + ' loses its signal behind the panels and has to be moved before the installation.');
    }
    return out;
  }
  /* 6.10: what stands where the door D of the mumty w sweeps when it opens out: the parapet or the edge of the roof,
     a column of a table, a table too low over the swing for the door, a thing on the roof, the pillar of a lightning
     arrester. Each as a short clause. */
  function doorBlocks(W, res, w, D) {
    if (!D || !D.out || !D.swing) return [];
    const P = w.parent ? W.by.get(w.parent) : null, top = w.z0 + D.h, sw = D.swing, out = [];
    if (P) {
      const lim = P.inner || P.poly, past = sw.filter((q) => !G.inPoly(lim, q[0], q[1]) && G.distToPoly(lim, q) > 20);
      if (past.length) {
        const on = PL.onWall(lim, past[0]);
        out.push(P.par && P.par.edges[on.i] && P.par.edges[on.i].h > 0 ? 'the parapet of ' + PL.theWall(P, on.i) + ' of ' + PL.theName(P.label) + ' obstructs it' : 'it opens past the edge of ' + PL.theName(P.label));
      }
    }
    for (const g of res.tables || []) {
      const y = SO.shuts(g, { w, D });
      if (y) out.push(y.leg ? 'column ' + (y.leg.name || '') + ' of ' + g.name + ' is in its swing area' : g.name + ' is ' + U.mm(Math.round(y.low - w.z0)) + ' mm above the roof in its swing area, the door ' + U.mm(D.h) + ' mm high');
    }
    for (const x of W.list) {
      if (x === w || x.parent !== w.parent || x.b.att || x.shape === 'zone' || x.shape === 'hole' || x.z0 >= top - 1) continue;
      if (G.overlap(x.poly, sw)) out.push(PL.theName(x.label) + ' is in its swing area');
    }
    for (const L of res.la || []) if (L.on === 'pillar' && !L.none && L.foot && L.s === w.parent && G.inPoly(sw, L.foot[0], L.foot[1])) out.push('the lightning arrester pillar is in its swing area');
    return out;
  }
  const hourText = (h) => { const t = Math.round(h * 60), hh = Math.floor(t / 60) % 24, mm = t % 60; const ap = hh >= 12 ? 'pm' : 'am', h12 = ((hh + 11) % 12) + 1; return h12 + (mm ? ':' + String(mm).padStart(2, '0') : '') + ' ' + ap; };
  /* 7.0.0 (the third improvement round: the customer read "2:50 pm to 3 pm" beside "7% of the year's units"): the hours of a thing's shade. The check ends at 3 pm, the shadow does not: where it reaches the first or
     the last of the check hours it is said until when, or from when. y: the year it is of */
  const spanText = (o, y) => { const a = !!y && o.from <= y.from + 1e-6, b = !!y && o.to >= y.to - 1e-6; return a && !b ? 'before ' + hourText(o.to) : b && !a ? 'after ' + hourText(o.from) : hourText(o.from) + ' to ' + hourText(o.to); };
  // the hours of what throws shade over the whole day (shade.js, whole: worked out from 7 am to 5 pm, and the sun is up before and after that)
  const bandsText = (o) => o.bands.map(([a, b]) => (a <= 7.5 ? (b > 16.99 ? 'all day' : 'before ' + hourText(b)) : b > 16.99 ? 'after ' + hourText(a) : hourText(a) + ' to ' + hourText(b))).join(' and ');
  /* that with its months, each hour beside the days it is true of (shade.js, spans): "before 9:40 am, early August to mid April; otherwise before 8:50 am" (otherwise: on all the other days). What holds for less than
     ten days beside a longer part is left out. A design sent before has its hours and its months apart (bands, periods) */
  const lowFirst = (t) => t.charAt(0).toLowerCase() + t.slice(1);
  function wholeText(o, rough) {
    const when = (x) => (x.days >= 350 ? 'all year' : lowFirst(periodsText(x.periods, rough))), l = o.spans || [];
    if (!l.length) return bandsText(o) + ', ' + when(o);
    const most = Math.max(...l.map((x) => x.days)), hours = (x) => (x.k === 'day' ? 'during the day' : x.k === 'am' ? 'before ' + hourText(x.to) : x.k === 'pm' ? 'after ' + hourText(x.from) : 'between ' + hourText(x.from) + ' and ' + hourText(x.to));
    return l.filter((x) => x.days >= Math.min(10, most)).map((x, i, q) => { const y = q[i - 1]; return y && y.k === x.k && y.days + x.days >= 350 ? 'otherwise ' + hours(x) : hours(x) + ', ' + when(x); }).join('; ');
  }

  /* ---------- 6.6: the annual shade analysis in words ---------- */
  const MON = MONTHS.map((m) => m.slice(0, 3));
  /* a day of the year (0 is 1 January): { m (0 to 11), d (1 to 31) } */
  const dateOf = (doy) => { let m = 0, d = doy; while (m < 11 && d >= DAYS[m]) { d -= DAYS[m]; m++; } return { m, d: d + 1 }; };
  const dayKey = (doy) => { const x = dateOf(doy); return x.m + 1 + '-' + x.d; };   // the Sun tab's day, '1-8'
  const dayText = (doy) => { const x = dateOf(doy); return x.d + ' ' + MON[x.m]; };   // 8 Jan
  /* early, mid or late in a month: the PDF gives periods so, as the heights carry a tolerance */
  const partText = (doy, short) => { const x = dateOf(doy); return (x.d <= 10 ? 'early ' : x.d <= 20 ? 'mid ' : 'late ') + (short ? MON : MONTHS)[x.m]; };
  const runDays = (r) => (r.all ? 365 : r.wrap ? 365 - r.a + r.b + 1 : r.b - r.a + 1);
  /* one period: '3 Nov to 8 Feb' (the app), 'early November to early February' (the PDF) */
  function periodText(r, rough, short) {
    if (r.all) return 'all year';
    if (!rough) return r.a === r.b ? dayText(r.a) : dayText(r.a) + ' to ' + dayText(r.b);
    const a = partText(r.a, short), b = partText(r.b, short), n = runDays(r);
    return a === b ? a + ' (' + n + (n === 1 ? ' day)' : ' days)') : a + ' to ' + b;
  }
  const cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
  const periodsText = (list, rough) => {
    const t = list.map((r) => periodText(r, rough));
    return cap(rough && t.length > 1 ? t.slice(0, -1).join(', ') + ' and ' + t[t.length - 1] : t.join(', '));
  };
  /* how long in a year: on 9 days, for about 3 weeks, for about 3.5 months, every day */
  function lengthText(days) {
    if (days >= 365) return 'every day of the year';
    if (days < 14) return 'on ' + days + (days === 1 ? ' day' : ' days') + ' a year';
    if (days < 45) return 'for about ' + Math.round(days / 7) + ' weeks a year';
    const m = Math.round((days / 30.4) * 2) / 2;
    return 'for about ' + (m % 1 ? m.toFixed(1) : m) + (m === 1 ? ' month' : ' months') + ' a year';
  }
  const minText = (min) => (min < 60 ? min + ' min' : Math.floor(min / 60) + ' h' + (min % 60 ? ' ' + (min % 60) + ' min' : ''));
  /* the name of what throws the shade, by its id: a block ('Mumty of Neighbour 2', 'Parapet of our house'),
     a chajja, a table of panels */
  function shadeName(W, tables, id) {
    if ((W.rods || []).some((r) => r.id === id)) return /~p$/.test(String(id)) ? 'Air vent pipe' : 'Lightning arrester';
    const w = W.by.get(id) || (W.extra || []).find((x) => x.id === id);
    if (w) {
      if (w.own && w.kind === 'house' && !w.parent) return 'Parapet of the house';
      const root = W.by.get(w.root) || w;
      return w === root || w.own ? w.label : w.label + ' of ' + PL.theName(root.label);
    }
    const g = (tables || []).find((x) => x.id === id);
    return g ? g.name : 'An object on the site';
  }
  /* the year in one statement and one line under it: { ok, head, sub }. rough: periods as early, mid or
     late in a month (the PDF, the video) */
  /* 6.7: the thin shadow line of the lightning arrester, in one sentence, apart from the shade of the things round
     the panels (the year's days and periods leave it out; its loss is in the units) */
  const thinWord = (o) => (o && /pipe/i.test(o.name || '') ? 'air vent pipe' : 'lightning arrester');
  function thinText(o, rough, y) {
    if (!o) return '';
    return 'The ' + thinWord(o) + '\'s thin shadow line crosses ' + (o.panels === 1 ? 'one panel' : 'up to ' + o.panels + ' panels') + ', ' + spanText(o, y) + (o.days >= 365 ? ', every day' : ': ' + periodsText(o.periods, rough)) + '.';
  }
  function yearText(y, S, rough) {
    if (!y) return null;
    const hrs = 'between ' + hourText(S.checkFrom) + ' and ' + hourText(S.checkTo);
    const thin = y.objects.find((o) => o.thin), solid = y.objects.filter((o) => !o.thin);
    if (!y.days) {
      // 6.7: only the thin line of the lightning arrester's shadow
      if (thin) return { ok: true, line: true, head: 'Only the thin shadow line of the ' + thinWord(thin) + ' ' + hrs + (thin.days >= 365 ? ', every day' : ', ' + lengthText(thin.days).replace(/^for /, '')), sub: thinText(thin, rough, y) + ' No other shading of the panels ' + hrs + ' on any day of the year.' };
      return { ok: true, head: 'No shade ' + hrs + ' on any day of the year', sub: 'Calculated for every day of the year, at 10-minute intervals.' };
    }
    const sub = (y.days >= 365
      ? solid.slice(0, 2).map((o) => o.name + ', ' + spanText(o, y)).join(' · ') + '.'
      : periodsText(y.periods, rough) + '. No shade for the rest of the year.') + (thin ? ' ' + thinText(thin, rough, y) : '');
    return { ok: false, head: 'Shade ' + hrs + ' ' + lengthText(y.days), sub };
  }
  /* 6.19.0 (Bharat, 24 Dec, 22:08: "in the text don't write about the la shadow if it's like very small shadow"): how much
     of the year the thin line of the arrester (or of a tank's air pipe) takes at the most: the panels it crosses, for how
     long, on how many days, each for a third of its output (a string of cells passed by). Under THIN_SMALL the customer's
     message and the video say nothing of it. Measured on the nine sample plans: the line takes 0.5 to 2.5% of a year */
  const THIN_SMALL = 0.05;
  function thinShare(y, S) {
    const mins = Math.max(1, (S.checkTo - S.checkFrom) * 60);
    return y.objects.filter((o) => o.thin).reduce((a, o) => a + ((o.panels / Math.max(1, y.n || o.panels)) * (o.minutes / mins) * (o.days / 365)) / 3, 0);
  }
  /* the year in one short line: the video's last card, the message for the customer. client: true, as those two say it: a
     very small line of the arrester is not named, and "No shade on the panels" is not said over it either */
  function yearLine(y, S, client) {
    if (!y) return null;
    const hrs = hourText(S.checkFrom) + ' to ' + hourText(S.checkTo);
    const thin = y.objects.find((o) => o.thin), solid = y.objects.filter((o) => !o.thin);
    if (!y.days && thin && client && thinShare(y, S) < THIN_SMALL) return { ok: true, text: 'No shade from buildings or trees, ' + hrs + ', all year' };
    if (!y.days) return thin ? { ok: true, line: true, text: 'Only the ' + thinWord(thin) + '\'s thin shadow line, ' + spanText(thin, y) } : { ok: true, text: 'No shade on the panels, ' + hrs + ', all year' };
    if (y.days >= 365) return { ok: false, text: 'Some shade every day: ' + solid.slice(0, 2).map((o) => spanText(o, y)).join(' and ') };
    if (y.periods.length === 1) return { ok: false, text: 'Some shade ' + hrs + ': ' + periodText(y.periods[0], true, true) };
    return { ok: false, text: 'Some shade ' + hrs + ', ' + lengthText(y.days).replace(/^for /, '') };
  }
  /* 7.0.0: the tilt and the directions of all our tables, for the one place that has room for a few words: "12.4° · 200° SSW", of two tables that look two ways "12.4° · ESE and WNW" (page 1 of the document named the
     first table's alone). short: without the degrees of the azimuth */
  /* 7.0.0 (the fifth improvement round): our tables look two ways, because one way leaves panels out or a person placed them so: what that asks of the inverter, in one line; '' where they look one way */
  function waysText(res) { const l = RP.layout.waysNow(res.ours); return l.length < 2 ? '' : l.map((x) => RP.sun.compass(x.deg) + ' ' + x.n + (x.n === 1 ? ' panel' : ' panels')).join(', ') + ': one MPPT input each'; }
  function facesText(res, short) {
    const g = res.ours || [], tilt = [...new Set(g.map((x) => Math.round(x.tiltDeg * 10) / 10))].sort((a, b) => a - b), az = [...new Map(g.map((x) => [Math.round(x.facing) % 360, RP.sun.compass(x.facing)])).entries()], c = [...new Set(az.map((x) => x[1]))];
    if (!g.length) return 'No panels';
    return (tilt.length > 1 ? tilt[0] + '° to ' + tilt[tilt.length - 1] + '°' : tilt[0] + '°') + ' · ' + (c.length > 2 ? c.length + ' directions' : c.length > 1 ? c.join(' and ') : (short || az.length > 1 ? '' : az[0][0] + '° ') + c[0]);
  }
  const targetText = (plan) => { const t = plan.solar.target; return !t ? 'all that fit' : t.panels ? t.panels + ' panels' : t.kw + ' kW'; };
  const kwText = (kw) => (Math.round(kw * 100) / 100).toFixed(2).replace(/\.?0+$/, '') + ' kW';

  function structureText(plan, g) {
    const st = g || plan.solar.structure;
    // 6.13.0: the structure type by its name (a plan made before by the type of its steel)
    if (st.kind === 'prefab') { const kit = plan.solar.kit || RP.kit.KIT; return 'prefab kit ' + RP.types.nowName(plan) + (g && g.size ? ', ' + RP.kit.setName(g.size) : ''); }
    // 6.18.0: a site-cut structure by its height in feet, as every structure
    return RP.types.siteName(st).toLowerCase() + ', ' + (st.rows || plan.solar.structure.rows) + (st.rows === 1 ? ' row' : ' rows');
  }

  /* what a message to the customer begins and ends with. A sample plan of Training carries its title where a customer's
     name stands */
  const ownName = (plan) => (/^sample plan\b/i.test(plan.site.customer || '') ? '' : (plan.site.customer || '').replace(/^(mr|mrs|ms|shri|smt)\.?\s+/i, '').trim());
  const greeting = (plan) => { const n = ownName(plan); return 'Hi' + (n ? ' ' + n + ' ji' : '') + ','; };
  /* whom to call: "Questions? Rajkumar Chahar (Project Coordinator): 9811100001" */
  function askLine(c, short) {
    const x = c || {}, phone = phoneText(x.phone), who = String(x.name || '').trim(), role = String(x.role || '').trim();
    return phone ? 'Questions? ' + (who ? who + (role && !short ? ' (' + role + ')' : '') + ': ' : role && !short ? role + ': ' : 'Call ') + phone : '';
  }
  const teamLine = (co) => 'Team ' + (String((co || {}).name || '').trim() || 'ST Green Energy');

  /* the figures as a message for the customer (Share, Message, and with the image of the view). 6.19.0 (Bharat, 24 Dec,
     22:08: "use proper emoji and text like. measurement like emoji bro be professional like i sent you text like exmpales
     texts"): in the form of the messages he pasted: a headline, each fact a line with its own sign and its name, whom to
     call, the team. No word of a draft (24 Dec, 03:28: "the design is made after the site measurement not before"): the
     Pre-share check tells the person who sends it, the design PDF carries its Draft mark.
     o: { contact, company } as shareText */
  function message(plan, S0, res, year, o) {
    o = o || {};
    const S = own(plan, S0);
    const L = [greeting(plan), '', 'Your rooftop solar design in brief: \uD83D\uDCD0', ''];
    L.push('\u26A1 System: ' + kwText(res.kwp) + ', ' + res.count + ' panels of ' + plan.solar.watt + ' W');
    const g0 = res.ours[0];
    if (g0) {
      L.push('\uD83C\uDFD7\uFE0F Structure: ' + RP.types.clientText(plan, S));
      L.push('\uD83D\uDCCF Panel height: ' + U.ft(g0.front) + ' to ' + U.ft(g0.back) + ' above the roof, tilt ' + Math.round(g0.tiltDeg) + '\u00B0');
    }
    const shade = shadeLine(plan, S, res, year);
    if (shade) L.push(shade.text);
    if (res.units != null) L.push('\uD83D\uDCA1 Generation: about ' + U.num(Math.round(res.units / 10) * 10) + ' units a year*');
    // 6.9: the Electrical layout, when it is on, in the design PDF and laid: where the inverter hangs, the cables
    const E = res.elec;
    if (E && E.show && E.laid) {
      const inv = E.parts.find((P) => P.kind === 'inverter' && P.at && !P.gone), m = inv && /^Wall (\d+) of (.+?), (outside|inside), ([^,]+)/.exec(inv.where || '');
      const w = inv && res.W.by.get(inv.at.on);
      if (m) L.push('\uD83D\uDD0C Inverter: ' + m[4] + ', ' + (w ? RP.plan.wallName(w, inv.at.wall) : 'wall ' + m[1]) + ' of ' + m[2] + ', ' + m[3]);
      const T0 = E.totals, bits = [['dc', 'DC'], ['ac', 'AC'], ['earth', 'earthing'], ['la', 'LA']].filter(([k]) => T0[k] && T0[k].order).map(([k, l]) => l + ' ' + T0[k].order + ' m');
      if (bits.length) L.push('\uD83D\uDCCF Cable lengths: ' + bits.join(', '));
    }
    if (plan.site.executive) L.push('\uD83D\uDC77 Site survey: ' + plan.site.executive);
    if (res.units != null) L.push('', '*Indicative estimate: ' + U.num(S.unitsPerKwp) + ' units per kW a year, adjusted for the tilt, direction and shade of this roof.');
    const ask = askLine(o.contact), web = webText((o.company || {}).web);
    if (ask) L.push('', ask);
    L.push('', teamLine(o.company));
    if (web) L.push(web);
    return L.join('\n');
  }

  /* 6.18.2, build 159 (Bharat, 24 Dec: "short sweet text and different for document only and video only and for both
     ... and if it's revised then the text is different and even shorter", in the style of the messages he pasted): the
     message that goes with the design PDF, with the video, or with both. A greeting, one headline, the shade in one
     line, whom to call, the team. Nothing of the numbers: they are in the document.
     6.19.0 (24 Dec, 22:08: "use proper emoji and text ... measurement like emoji ... like exmpales texts"): the sign of a
     design is the set square, each line of a fact or of a file has its own; the very small shadow of the arrester is not
     named; "Please review it and share your confirmation", as the quotation of his examples ends.
     o.kind: 'pdf' (the design document), 'both' (the document and the video) or 'video' (the video alone). The message
     never goes on the PDF itself (WhatsApp drops it there): `share.js`;
     o.revised: a design sent again after a change; o.contact { name, role, phone }; o.company { name, web }.
     The contact is the company's (App settings, Company, Design queries), not the person who shares.
     No dash before the team's name, as his examples have one: no dash anywhere is his rule. */
  function phoneText(t) {
    const first = String(t || '').split(/[·,;\/|]|\bor\b/)[0].trim(), d = first.replace(/\D/g, '');
    return d.length === 10 ? d : d.length === 12 && d.startsWith('91') ? d.slice(2) : first;
  }
  function webText(t) {
    const w = String(t || '').trim().replace(/^https?:\/\//i, '').replace(/\/+$/, '');
    return !w ? '' : /^www\./i.test(w) || w.split('.').length !== 2 ? w : 'www.' + w;
  }
  /* 6.19.0: a mobile number as WhatsApp's links take it: digits, the country code first ("98765 43210", "+91 98765 43210"
     and "098765 43210" are 919876543210; a number with a + in front is taken as it is). Of several, the first that is
     one. '' when none is */
  function waNumber(t) {
    for (const part of String(t || '').split(/[·,;\/|\n]|\bor\b/)) {
      const d = part.replace(/\D/g, ''), abroad = /^\s*(\+|00)/.test(part) ? d.replace(/^00/, '') : '';
      if (abroad && !abroad.startsWith('91')) { if (abroad.length >= 8 && abroad.length <= 15) return abroad; continue; }
      const own = (abroad || d).replace(/^0+/, '');
      if (own.length === 10 && /^[6-9]/.test(own)) return '91' + own;
      if (own.length === 12 && /^91[6-9]/.test(own)) return own;
    }
    return '';
  }
  /* the same number for the screen: 98765 43210, else + and its digits */
  const waShow = (n) => (/^91\d{10}$/.test(n) ? n.slice(2, 7) + ' ' + n.slice(7) : n ? '+' + n : '');
  /* the shade in one line, with the sun as its sign */
  function shadeLine(plan, S, res, year, withDoc, brief) {
    const c = clientLine(plan, S, res, year);
    return c && { ok: c.ok, text: (c.ok ? '\u2600\uFE0F ' : '\u26C5 ') + (brief ? c.brief : c.text) + (!c.ok && withDoc ? '. Details in the PDF.' : '') };
  }
  // a number that can change the shade or a fit is still missing: the message then says "Here is your design", not that it is ready
  const unready = (plan, S, res) => (res && res.pending ? res.pending.required.length > 0 : !!draftText(toMeasure(plan, S, res)));
  /* 6.20.0: the design link (o.kind 'link', o.url): one message that carries the whole design, so nothing else has to be
     sent. The address stands on a line of its own (WhatsApp makes it a card there). o.note: what changed, in a revised
     one; o.remind: the same link once more for a customer who has not opened it. With o.url on another kind (the PDF, the
     video), the link goes along as one line. */
  function linkText(plan, S, res, year, o) {
    const co = o.company || {}, rev = !!o.revised, web = webText(co.web), shade = shadeLine(plan, S, res, year, false, true);
    const L = [greeting(plan), ''], see = '\uD83C\uDFE0 See your roof in 3D: ' + o.url;
    if (o.remind) L.push('Your ' + (rev ? 'revised ' : 'rooftop ') + 'solar design is ready to view. \uD83D\uDCD0', '', see);
    else {
      L.push(rev ? 'Your revised solar design is ready! \uD83D\uDCD0' : unready(plan, S, res) ? 'Here is your rooftop solar design. \uD83D\uDCD0' : 'Your rooftop solar design is ready! \uD83D\uDCD0', '', see);
      const note = String(o.note || '').trim();
      if (rev && note) L.push('', '\u270F\uFE0F What changed: ' + note);
      if (shade && (!rev || !shade.ok)) L.push('', shade.text);
    }
    // (7.0.0: a design from a phone call is not approved: nobody has seen the roof)
    L.push('', plan.told ? 'Please review it. You can ask for a change on the same page.' : 'Please review it. You can approve it or ask for a change on the same page.');
    const ask = askLine(o.contact, rev);
    if (ask) L.push('', ask);
    L.push('', teamLine(co));
    if (web && !rev && !o.remind) L.push(web);
    return L.join('\n');
  }
  /* the words with the record of an approval signed at the visit (o.kind 'record'; o.approved { at }, o.rev, o.code, o.url) */
  function recordText(plan, o) {
    const d = new Date(o.approved.at), L = [greeting(plan), '', 'Thank you for approving your rooftop solar design. \u2705', ''];
    L.push('\uD83D\uDCC4 Design ' + o.rev + ', code ' + o.code + ', approved on ' + d.getDate() + ' ' + MONTHS[d.getMonth()] + ' ' + d.getFullYear());
    if (o.url) L.push('\uD83C\uDFE0 See it in 3D: ' + o.url);
    L.push('', teamLine(o.company || {}));
    return L.join('\n');
  }
  function shareText(plan, S, res, year, o) {
    o = o || {};
    if (o.kind === 'link') return linkText(plan, S, res, year, o);
    if (o.kind === 'record') return recordText(plan, o);
    const kind = o.kind || 'pdf', film = kind === 'video', co = o.company || {}, rev = !!o.revised;
    const shade = shadeLine(plan, S, res, year, !film, true);
    // (24 Dec, 03:28: "the design is made after the site measurement not before": the message says nothing of a
    // draft or of a measurement to come; a plan with measurements pending only does not say "ready")
    const draft = unready(plan, S, res);
    // what is sent with it, each with its sign
    const with1 = film ? [] : ['\uD83D\uDCC4 Design PDF attached'].concat(kind === 'both' ? ['\uD83C\uDFA5 3D video attached'] : []);
    const L = [greeting(plan), ''], more = [];
    if (rev) {
      L.push(film ? 'The 3D video of your revised solar design is ready! \uD83C\uDFA5' : 'Your revised solar design is ready! \uD83D\uDCD0');
      // a revision says its shade only when there is some, and what is attached only when there are two
      if (shade && !shade.ok) more.push(shade.text);
      if (kind === 'both') more.push(...with1);
    } else {
      L.push(film ? 'Your rooftop solar design in 3D is ready! \uD83C\uDFA5' : draft ? 'Here is your rooftop solar design. \uD83D\uDCD0' : 'Your rooftop solar design is ready! \uD83D\uDCD0');
      if (shade) more.push(shade.text);
      more.push(...with1);
    }
    if (o.url) more.push('\uD83C\uDFE0 See your roof in 3D: ' + o.url);
    if (more.length) L.push('', ...more);
    if (!rev && !film) L.push('', plan.told ? 'Please review it. You can ask for a change in this chat.' : o.url ? 'Please review it. You can approve it on that page.' : 'Please review it and share your confirmation.');
    const ask = askLine(o.contact, rev), web = webText(co.web);
    if (ask) L.push('', ask);
    L.push('', teamLine(co));
    if (web && !rev) L.push(web);
    return L.join('\n');
  }

  /* the check list for the visit */
  function checks(plan, S, res) {
    const W = res.W, house = W.house;
    const walls = !!(house && house.b.pts) && !PL.wallsOpen(house);
    // (6.18.2: a rainwater outlet has no height to measure; a power line is measured by where it runs)
    const heights = W.ours.filter((w) => w.kind !== 'house' && w.shape !== 'zone' && w.shape !== 'hole' && w.kind !== 'outlet').every((w) => w.b.m && w.b.m.h);
    const around = W.roots.filter((w) => !w.own).every((w) => (w.kind === 'powerline' ? !!(w.b.m && w.b.m.pos) : w.b.how && w.b.how !== 'floors' && w.b.how !== 'finger'));
    return [
      { key: 'walls', ok: walls, text: 'Walls of the house measured' },
      { key: 'heights', ok: heights, text: 'Heights of rooftop objects measured' },
      { key: 'around', ok: around, text: 'Neighbour and tree heights measured' },
      { key: 'faces', ok: plan.site.faces != null, text: 'House facing set' },
      { key: 'fit', ok: res.count > 0 && res.ours.every((g) => g.fit.ok), text: 'Panels placed within the roof' },
      // 6.14.1: nothing of ours past a wall of the roof it stands on, no two things in one place
      { key: 'inside', ok: !W.ours.some((w) => { const bad = RP.plan.misfit(W, w); return bad && (bad.wall || bad.block); }), text: 'All rooftop objects within the roof outline' },
    ];
  }

  /* ---------- 6.15.1: the quiet guide (the sixth paper, 3.3, G3 to G8; the seventh, 3.1 and P2 to P4) ----------
     What is still not measured, the six steps of a plan, and the plan's state. Nothing here changes a plan. */

  /* how far a number that was not measured can be off, mm (the facing from a chip, degrees). The ways a height was
     taken keep their own (PL.HOW_ERR). Claude's numbers (open point 335): a thing left where Add put it can be a
     metre off; a default size or height of a thing on the roof 300 and 500; a tank by its litres 150. */
  const MARGIN = { pos: 1000, size: 300, height: 500, tank: 150, parapet: 150, around: 2000, aroundH: 1500, tree: 5000, chip: 22.5 };
  // (7.0.0, the fifth improvement round: a tree nobody measured is put down at the usual height of its kind, and stood there as if that were right to 1,500 mm: a neem is 5 to 15 m high)
  const RISE = new Set(['mumty', 'room', 'part', 'floor', 'wall', 'tank', 'stand', 'ac', 'heater', 'dish', 'shed', 'tattar', 'pots', 'box', 'duct',
    'cooler', 'vent', 'mast', 'piperun', 'outlet', 'stub',   // 6.18.2
    'slope']);   // 7.0.0
  const HOW_WORD = { floors: 'counted floors', phone: 'by phone', finger: 'placed manually', traced: 'traced on the image' };
  /* every number of the plan that is a default, counted or traced, each with where to type it:
     [{ key, id, what ('facing', 'walls', 'parapet', 'size', 'height', 'pos', 'open'), label, how, n (numbers),
        margin, shade (it can change the shade on the panels), fit (it can change whether a table fits), at }]
     in the order of a walk round the roof: the facing, the walls, the roof edge, what stands on the roof, around it */
  function toMeasure(plan, S, res) {
    // 7.0.0: of a plan from a phone call nothing is measured
    if (plan.told) { const q = PL.untold(PL.clone(plan)); return toMeasure(q, S, Object.assign({}, res, { W: PL.world(q, S) })); }
    const W = res.W, out = [], q = plan.q || 0;   // plan.q: made from 6.15.1 on (a parapet typed is marked there)
    const add = (o) => out.push(Object.assign({ n: 1, shade: false, fit: false }, o));
    const nm = (w) => PL.theName(w.label);
    const f = plan.site.faces;
    if (f == null) add({ key: 'faces', what: 'facing', label: 'House facing', how: 'not set', margin: null, shade: true, at: { faces: 1 } });
    else if (plan.site.facesHow === 'chip') add({ key: 'faces', what: 'facing', label: 'House facing', how: 'approximate direction, within ' + MARGIN.chip + '°', margin: MARGIN.chip, shade: true, at: { faces: 1 } });
    const H = W.house;
    if (H && H.b.pts) {
      const open = PL.wallsOpen(H);
      if (open) add({ key: 'walls', id: H.id, what: 'walls', label: open.label, how: H.b.how === 'traced' ? HOW_WORD.traced : 'not measured', n: open.n, margin: H.b.how === 'traced' ? PL.HOW_ERR.traced : MARGIN.size, fit: true, at: { block: H.id, cell: 'size' } });
      if (q && H.b.par && !(H.b.m && H.b.m.par)) add({ key: 'parapet:' + H.id, id: H.id, what: 'parapet', label: 'Parapet of the house', how: 'not measured', margin: MARGIN.parapet, shade: true, fit: true, at: { block: H.id, cell: 'edge' } });
    }
    // 7.0.0: nothing stands on this roof and nobody has gone through that step (plan.made, adding.js): the checklist said "6 of 6 done" of a roof whose headroom was forgotten
    if (H && plan.made && plan.made.r && !plan.made.o && !W.ours.some((w) => w !== H && !w.virtual && !w.b.att) && !(plan.tables || []).some((x) => x.ours === false)) add({ key: 'bare', what: 'bare', label: 'Objects on the roof', how: 'not entered', n: 0, shade: true, fit: true, margin: null, at: { step: 1 } });
    for (const w of W.list) {
      // (7.0.0: how deep an area of stone or brick slab is decides where the columns stand)
      if (w.own && w.k.slab && w.b.pts && !((w.b.m || {}).e0 && w.b.m.e1)) add({ key: 'size:' + w.id, id: w.id, what: 'size', label: 'Size of ' + nm(w), how: 'not measured', margin: MARGIN.size, fit: true, at: { block: w.id, cell: 'size' } });
      if (!w.own || w === H || w.virtual || w.b.att || !RISE.has(w.kind)) continue;
      const m = w.b.m || {}, round = w.shape === 'round', usual = !!w.b.usual, tank = w.kind === 'tank' || w.kind === 'stand';
      // 6.18.2: a rainwater outlet is flush with the roof: only where it is counts, and only for the fit
      if (w.kind === 'outlet') { if (!m.pos) add({ key: 'pos:' + w.id, id: w.id, what: 'pos', label: 'Position of ' + nm(w), how: 'not measured', n: 2, margin: MARGIN.pos, fit: true, at: { block: w.id, cell: 'pos' } }); continue; }
      const sizeMiss = round ? (m.d || usual || (tank && w.b.litresPicked) ? 0 : 1) : w.b.pts ? (m.e0 ? 0 : 1) + (m.e1 ? 0 : 1) : 0;
      if (sizeMiss) add({ key: 'size:' + w.id, id: w.id, what: 'size', label: 'Size of ' + nm(w), how: tank ? 'standard for its capacity' : 'not measured', n: sizeMiss, margin: tank ? MARGIN.tank : MARGIN.size, fit: true, at: { block: w.id, cell: 'size' } });
      if (w.shape !== 'hole' && !(m.h || usual || (tank && w.b.litresPicked))) add({ key: 'height:' + w.id, id: w.id, what: 'height', label: 'Height of ' + nm(w), how: tank ? 'standard for its capacity' : 'not measured', margin: tank ? MARGIN.tank : MARGIN.height, shade: true, fit: true, at: { block: w.id, cell: 'height' } });
      // (7.0.0: the ridge of a sloping roof over its walls)
      if (w.kind === 'slope' && !(w.b.pitch && w.b.pitch.rise && !w.b.pitch.said)) add({ key: 'rise:' + w.id, id: w.id, what: 'rise', label: 'Ridge height of ' + nm(w), how: 'not measured', margin: MARGIN.height, shade: true, fit: true, at: { block: w.id, cell: 'height' } });
      // (7.0.0: half known: one of its two distances is typed, or it stands against one wall)
      if (!m.pos && w.parent) add({ key: 'pos:' + w.id, id: w.id, what: 'pos', label: 'Position of ' + nm(w), how: (m.at || []).length ? 'one distance not measured' : 'not measured', n: (m.at || []).length ? 1 : 2, margin: MARGIN.pos, shade: true, fit: true, at: { block: w.id, cell: 'pos' } });
      if (q && w.b.par && !(m.par)) add({ key: 'parapet:' + w.id, id: w.id, what: 'parapet', label: 'Parapet of ' + nm(w), how: 'not measured', margin: MARGIN.parapet, shade: true, fit: true, at: { block: w.id, cell: 'edge' } });
    }
    const around = W.roots.filter((w) => !w.own && w.shape !== 'zone');
    for (const w of around) {
      const m = w.b.m || {}, how = w.b.how || (w.b.floors ? 'floors' : m.h ? 'typed' : null);
      // 6.18.2: a power line throws no shade: where its conductors run decides a fit (their height is for the drawing)
      if (w.kind === 'powerline') {
        if (!m.pos) add({ key: 'pos:' + w.id, id: w.id, what: 'pos', label: PL.farName(w.label), how: 'not measured', margin: MARGIN.around, fit: true, at: { block: w.id, cell: 'pos' } });
        continue;
      }
      if (w.kind === 'neighbour' || w.kind === 'nmumty') {
        if (how === 'floors' || how === 'phone' || how === 'finger' || how === 'traced' || !how) add({ key: 'height:' + w.id, id: w.id, what: 'height', label: 'Height of ' + nm(w), how: HOW_WORD[how] || 'not measured', margin: PL.HOW_ERR[how] || MARGIN.height, shade: true, at: { block: w.id, cell: 'height' } });
        // 7.0.0: a building set at a side of the house adjoins it, and the model says so ("Adjoining") as the side is answered: that is seen, not guessed. It is also the most shade it can
        // throw: with a gap nobody entered there is less
        if (!m.pos && !(q >= 2 && w.b.side && !w.b.side.gap)) add({ key: 'pos:' + w.id, id: w.id, what: 'pos', label: 'Gap, ' + PL.bareName(w.label) + ' to the house', how: 'not measured', margin: MARGIN.pos, shade: true, at: { block: w.id, cell: 'pos' } });
      } else {
        if (!m.h && how !== 'tape' && how !== 'laser' && how !== 'typed') add({ key: 'height:' + w.id, id: w.id, what: 'height', label: 'Height of ' + nm(w), how: HOW_WORD[how] || 'not measured', margin: PL.HOW_ERR[how] || (q >= 2 && (w.kind === 'tree' || w.kind === 'palm') ? MARGIN.tree : MARGIN.aroundH), shade: true, at: { block: w.id, cell: 'height' } });
        if (!m.pos) add({ key: 'pos:' + w.id, id: w.id, what: 'pos', label: m.fd ? PL.dirName(w.label) : m.fb ? PL.farName(w.label) : 'Distance and direction of ' + nm(w), how: 'not measured', n: m.fd || m.fb ? 1 : 2, margin: MARGIN.around, shade: true, at: { block: w.id, cell: 'pos' } });
      }
    }
    // 7.0.0: what stands on a building around the house (its headroom, its tank, a tower): seen from our roof, seldom measured
    if (q >= 2) for (const w of W.list) {
      if (w.own || !w.parent || w.virtual || w.b.att || (w.shape !== 'tower' && !RISE.has(w.kind))) continue;
      const m = w.b.m || {}, how = w.b.how, name = nm(w) + ' on ' + PL.theName(W.by.get(w.root).label);
      if (!m.h && how !== 'tape' && how !== 'laser' && how !== 'typed') add({ key: 'height:' + w.id, id: w.id, what: 'height', label: 'Height of ' + name, how: HOW_WORD[how] || 'not measured', margin: PL.HOW_ERR[how] || (w.shape === 'tower' ? MARGIN.aroundH : MARGIN.height), shade: true, at: { block: w.id, cell: 'height' } });
      if (!m.pos) add({ key: 'pos:' + w.id, id: w.id, what: 'pos', label: 'Position of ' + name, how: 'not measured', n: 2, margin: MARGIN.pos, shade: true, at: { block: w.id, cell: 'pos' } });
    }
    // (a power line is not what the question about the surroundings asks: buildings, trees and towers that shade)
    if (!around.some((w) => w.kind !== 'powerline') && !plan.site.open) add({ key: 'open', what: 'open', label: 'Surroundings', how: 'not entered', n: 0, margin: null, shade: true, at: { around: 1 } });
    return out;
  }
  /* ---------- 7.0.0: which of the numbers not measured can change the result ----------
     Bharat, 27 Dec 2026: "Split them in two. 'Required': its possible error can change the shade in any season, or whether the table fits. 'Standard value used': everything
     else, folded into one line. The engine decides this for each plan."
     Each number of toMeasure is put on the site at its worst: as much taller, as much larger and as much nearer as it can be off (its margin), with what stands on it.
     Then, for the sun of the plan's city, every 10 minutes of the check hours of every day of the year: does the shadow of that thing touch a panel of ours? And: does
     every table that fits still fit? Yes to the first or no to the second: Required. A thing whose shadow lies on a panel already is Required too: its number decides how
     long. What stays below the low edge of the panels at its worst can never shade them.
     Always required: the facing (every shadow turns with it), the walls of the roof, the surroundings not entered.
     Gives { required: [items of toMeasure with why: 'always', 'shade' or 'fit'], standard: [the rest], n (the numbers in required) }, in the order of the walk. The one place
     that decides; every screen reads it. Kept on the result (res.pending) */
  /* 7.0.0: which wall of a headroom its door is in was taken from a rule (PL.doorOf: the longest one that looks onto the roof) and never asked. It matters where a table of ours would keep the door from
     opening in one of the walls it can be in: then the wall is asked, else nothing is said. doorWalls: those walls, each with the table in its way */
  function doorWalls(res, w) {
    const W = res.W, P = w.parent ? W.by.get(w.parent) : null, lim = P && (P.inner || P.poly), out = [];
    PL.wallsOf(w).forEach((_, i, q) => {
      if (G.edge(q, i).len < 1000) return;
      const D = PL.doorOf(Object.assign({}, w, { b: Object.assign({}, w.b, { door: Object.assign({}, w.b.door, { wall: i, at: null, out: true }) }) }), W);
      // (not in a wall that has the parapet or the edge of the roof before it)
      if (!D || !D.swing || (lim && D.swing.some((v) => !G.inPoly(lim, v[0], v[1]) && G.distToPoly(lim, v) > 20))) return;
      const by = res.ours.find((g) => SO.shuts(g, { w, D }));
      out.push({ i, D, side: PL.sideOfWay(W, D.e.n), by: by ? by.name : null });
    });
    return out;
  }
  function doorsToAsk(res) {
    return res.W.list.filter((w) => w.own && w.kind === 'mumty' && w.b && !(w.b.door && w.b.door.wall != null)).filter((w) => { const l = doorWalls(res, w); return l.length > 1 && l.some((x) => x.by); })
      .map((w) => ({ key: 'door:' + w.id, id: w.id, what: 'door', label: 'Door of ' + PL.theName(w.label), how: 'not confirmed', n: 1, why: 'fit' }));
  }
  /* 7.0.0 (the second improvement round: "Up to 650 V" stood on a line as if somebody had chosen it, and beside 33 kV the clearance is 2,000 mm in place of 1,200): the voltage is asked where the steel
     stands nearer to the line than the clearance of the highest voltage. A plan of an earlier version keeps what it has */
  function linesToAsk(plan, res) {
    const most = Math.max(...PL.LINE_KEYS.map((k) => PL.LINES[k].h));
    return (plan.q || 0) < 2 ? [] : res.W.list.filter((w) => w.kind === 'powerline' && !PL.lineOf(w.b).known && res.ours.some((g) => G.polyDist(g.steelFoot || g.foot, w.poly) < most))
      .map((w) => ({ key: 'kv:' + w.id, id: w.id, what: 'kv', label: 'Voltage of ' + PL.theName(w.label), how: 'not selected', n: 1, why: 'fit' }));
  }
  /* 7.0.0 (the fifth improvement round): what is one number of several copies of a thing is asked once: their size and their height (x.all: whose), and of a row the place of its far end, the others standing evenly
     between (x.row) */
  function together(plan, res, out) {
    const at = (id) => plan.blocks.find((x) => x.id === id), both = () => out.required.concat(out.standard), nameOf = (id) => ((res.W.by.get(id) || {}).label || '').replace(/ \d+$/, ''), of = (ids) => 'the ' + ids.length + ' ' + PL.low(nameOf(ids[0])) + 's';
    const leave = (x, gone) => { if (!out.required.includes(x)) { const i = out.required.findIndex((y) => gone.includes(y)); out.required.splice(i, 0, x); } out.required = out.required.filter((y) => y === x || !gone.includes(y)); out.standard = out.standard.filter((y) => y !== x && !gone.includes(y)); };
    for (const x of out.required.slice()) {
      if (!out.required.includes(x) || !x.id || !(x.what === 'size' || x.what === 'height')) continue;
      const b = at(x.id), l = b ? PL.likesOf(plan, b).map((y) => y.id) : [], same = both().filter((y) => y.what === x.what && y.n === x.n && l.includes(y.id));
      if (same.length < 2) continue;
      x.all = same.map((y) => y.id); x.label = (x.what === 'size' ? 'Size of ' : 'Height of ') + of(x.all);
      leave(x, same);
    }
    for (const x of out.required.slice()) {
      if (!out.required.includes(x) || !x.id || x.what !== 'pos') continue;
      const b = at(x.id), r = b && b.on ? PL.rowOf(plan, b) : null, items = r ? both().filter((y) => y.what === 'pos' && r.ids.includes(y.id)) : [], last = r && items.find((y) => y.id === r.ids[r.ids.length - 1]);
      if (!last || items.length < 2 || !r.ids.includes(x.id)) continue;
      last.row = r.ids; last.why = last.why || x.why; last.label = 'Position of ' + PL.theName(res.W.by.get(last.id).label) + ', the last of the row';
      leave(last, items);
    }
    out.n = out.required.reduce((a, x) => a + (x.n || 1), 0);
  }
  function pendingRun(plan, S0, res) {
    const kept = res;
    if (plan.told) { plan = PL.untold(PL.clone(plan)); res = Object.assign({}, res, { W: PL.world(plan, own(plan, S0)) }); }
    const S = own(plan, S0), list = toMeasure(plan, S, res), out = { required: [], standard: [], n: 0 }, fits = res.ours.filter((g) => g.fit && g.fit.ok).map((g) => g.id), H = res.W.house;
    const why = new Map();                       // number of the list: 'always', 'shade' or 'fit'
    // the wall of our house a building beside it faces: however wrong its gap is, it never stands in our house
    const faced = (w) => { if (w.parent || !H || w === H || w.shape !== 'prism') return null; for (let i = 0; i < H.poly.length; i++) { const e = G.edge(H.poly, i); if (w.poly.every((v) => (v[0] - e.a[0]) * e.n[0] + (v[1] - e.a[1]) * e.n[1] > -60)) return e; } return null; };
    const taller = (b, w, e) => { const h = (b.floors || PL.fromOurs(b) ? w.h : b.h || w.h) + e; delete b.floors; delete b.above; delete b.over; b.h = h; };
    const edge = (b, e) => { if (!b.par) return; b.par = Object.assign({}, b.par, { h: (b.par.h || 0) + e }); if (Array.isArray(b.par.hs)) b.par.hs = b.par.hs.map((v) => (v > 0 ? v + e : v)); };
    // the room a thing on the roof can take, for the fit: its outline out by e on every side
    const wide = (b, e) => { if (!b.pts) { b.d = (b.d || 1000) + 2 * e; return; } const g = G.inset(G.ccw(b.pts), -e); if (g && g.length >= 3) b.pts = G.ccw(g); };
    const thin = (x) => { const w = res.W.by.get(x.id); return !!w && (w.kind === 'powerline' || w.kind === 'outlet'); };
    /* the plan with these numbers at their worst: whether their things then throw a shadow on a panel, or a table that fits does not fit any more.
       Heights are put up in the plan itself, so what stands on a thing goes up with it. A place or a size that can be off by e: the shadow of everything within e of where the
       thing stands (each of its solids out by e on all sides, RP.shade.touches), with what stands on it taken along; e of a thing and of what carries it add up.
       dxy: a power line moved aside */
    const bad = (items, dxy) => {
      const q = PL.clone(plan), ids = new Set(items.map((x) => x.id)), fit = items.some((x) => x.fit), out = new Map(), of = (p, id) => p.blocks.find((y) => y.id === id);
      for (const x of items) {
        const b = of(q, x.id), w = res.W.by.get(x.id);
        if (!b || !w) continue;
        if (x.what === 'height' || x.what === 'rise') taller(b, w, x.margin);
        else if (x.what === 'parapet') edge(b, x.margin);
        else if (dxy) { b.pts = b.pts.map((v) => [v[0] + dxy[0], v[1] + dxy[1]]); }
        else for (const id of [x.id].concat(PL.descendants(q, x.id))) out.set(id, (out.get(id) || 0) + x.margin);
      }
      let r;
      // (what stands beside the house moves no table of ours: the site alone is stacked again, a tenth of the work)
      try {
        if (fit) {
          const p2 = out.size ? PL.clone(q) : q;
          for (const [id, e] of out) { const b = of(p2, id); if (b) wide(b, e); }
          const f = evaluate(p2, S);
          if (fits.some((id) => { const g = f.ours.find((y) => y.id === id); return !(g && g.fit && g.fit.ok); })) return 'fit';
          r = { W: out.size ? PL.world(q, S) : f.W, tables: f.tables };
        } else r = { W: PL.world(q, S), tables: res.tables };
      } catch (e) { return 'fit'; }
      // (a size moves a shadow too: a headroom 300 longer than typed reaches a panel. A power line and an outlet throw none that counts)
      if (items.every(thin)) return null;
      let more = true;
      while (more) { more = false; for (const y of r.W.list) if (y.parent && ids.has(y.parent) && !ids.has(y.id)) { ids.add(y.id); more = true; } }
      const cut = new Map();
      for (const id of out.keys()) { const w = r.W.by.get(id), root = w && r.W.by.get(w.root), e = root && faced(root); if (e) cut.set(id, e); }
      return SH.touches(r.W, r.tables, S, ids, { out, cut }) ? 'shade' : null;
    };
    const todo = [];
    list.forEach((x, i) => {
      if (x.what === 'facing' || x.what === 'walls' || x.what === 'open' || x.what === 'bare') { why.set(i, 'always'); return; }
      const w = x.id ? res.W.by.get(x.id) : null;
      // without a table of ours nothing can be shaded and nothing can stop fitting
      if (!res.count || !w || !x.margin) return;
      todo.push(() => {
        // a power line as wide as it is, a step aside in eight directions
        const steps = x.what === 'pos' && w.kind === 'powerline' ? [0, 1, 2, 3, 4, 5, 6, 7].map((k) => [Math.cos((k * Math.PI) / 4) * x.margin, Math.sin((k * Math.PI) / 4) * x.margin]) : [null];
        for (const d of steps) { const y = bad([x], d); if (y) { why.set(i, y); break; } }
      });
    });
    /* The errors of one thing and of what it stands on add up (a headroom 500 taller and its tank 150 taller); those of things that stand apart do not. So each stack is
       tried once more with all its standard values at their worst together; where that is too much, the one that can be off the most is required, and so on until it holds */
    const stacks = new Map();
    list.forEach((x, i) => { if (x.id && x.margin) { let w = res.W.by.get(x.id); while (w && w.parent && w.parent !== (H && H.id)) w = res.W.by.get(w.parent); if (w) { if (!stacks.has(w.id)) stacks.set(w.id, []); stacks.get(w.id).push(i); } } });
    for (const l of stacks.values()) if (l.length > 1 && res.count) todo.push(() => {
      for (;;) {
        const rest = l.filter((i) => !why.has(i));
        if (rest.length < 2) return;
        const y = bad(rest.map((i) => list[i]));
        if (!y) return;
        why.set(rest.reduce((a, i) => (list[i].margin > list[a].margin ? i : a), rest[0]), y);
      }
    });
    let at = 0;
    return { left: () => at < todo.length, one: () => todo[at++](), end: () => {
      list.forEach((x, i) => { if (why.has(i)) { out.required.push(Object.assign({}, x, { why: why.get(i) })); out.n += x.n || 1; } else out.standard.push(x); });
      for (const x of doorsToAsk(res).concat(linesToAsk(plan, res))) { out.required.push(x); out.n += 1; }
      // (a door that is in nobody's way whichever wall it is in is still a guess, and is listed as one. A plan of an earlier version keeps its list)
      if ((plan.q || 0) >= 2) for (const w of res.W.list) if (w.own && w.kind === 'mumty' && !(w.b.door && w.b.door.wall != null) && !out.required.some((x) => x.key === 'door:' + w.id)) { const D = PL.doorOf(w, res.W); if (D) out.standard.push({ key: 'door:' + w.id, id: w.id, what: 'door', label: 'Door of ' + PL.theName(w.label), how: 'assumed at ' + PL.theWall(w, D.wall), n: 1, at: { block: w.id, cell: 'door' } }); }
      together(plan, res, out);
      return (kept.pending = out);
    } };
  }
  function pending(plan, S, res) {
    if (!res) return { required: [], standard: [], n: 0 };
    if (res.pending) return res.pending;
    const r = pendingRun(plan, S, res);
    while (r.left()) r.one();
    return r.end();
  }
  /* the same between the frames of a phone, one number at a time */
  async function pendingLater(plan, S, res, o) {
    if (!res) return null;
    if (res.pending) return res.pending;
    const r = pendingRun(plan, S, res);
    let tick = Date.now();
    while (r.left()) { r.one(); if (o && o.pause && Date.now() - tick > 12) { await o.pause(); if (o.cancelled && o.cancelled()) return undefined; tick = Date.now(); } }
    return r.end();
  }

  /* the numbers still to measure, in one: 'Draft: 4 numbers not measured' (the PDF's page 1, the message); null when none */
  function draftText(list) {
    if (!list || !list.length) return null;
    const n = list.reduce((a, x) => a + (x.n || 0), 0), bits = [];
    if (n) bits.push(n + (n === 1 ? ' number' : ' numbers') + ' not measured');
    if (list.some((x) => x.what === 'bare')) bits.push('objects on the roof not entered');
    if (list.some((x) => x.what === 'open')) bits.push('surroundings not entered');
    if (list.some((x) => x.what === 'facing' && x.margin == null)) bits.push('house facing not set');
    return bits.length ? 'Draft: ' + bits.join(', ') : null;
  }
  /* 6.15.1: how much each number can move the shade on the panels on 21 December (G3: the weight of To measure): the
     check run again with that one thing as much taller as its height can be off, or as much nearer as its distance can
     be (a nearer thing throws its shadow as a taller one would: the margin times the tangent of the sun at 10 am on
     21 December, about 0.55 at Agra). Run when To measure opens: one shade check of 21 December a number, a few
     hundred ms on a usual plan. { key: extra panels in shade } */
  function weigh(plan, S, res, list) {
    const out = {};
    if (!res.shade) return out;
    const base = res.shade.decPanels || 0;
    for (const x of list || []) {
      if (!x.shade || !x.id || x.what === 'size' || x.what === 'walls') continue;
      const up = x.what === 'height' || x.what === 'parapet' ? x.margin : x.what === 'pos' ? Math.round(x.margin * 0.55) : 0;
      if (!up) continue;
      const it = res.W.by.get(x.id);
      // the parapet alone; a building around with what stands on it; a thing of ours with what stands on it
      const boost = x.what === 'parapet' ? (w) => (w.id === x.id ? up : 0) : it && !it.own ? (w) => (w.id === x.id || w.root === x.id ? up : 0) : (w) => (w.id === x.id || w.parent === x.id ? up : 0);
      try {
        const sh = SH.panelsShade(res.W, res.tables, plan, S, { decOnly: true, boost });
        out[x.key] = Math.max(0, (sh.decPanels || 0) - base);
      } catch (e) { /* a plan the check cannot read: no weight */ }
    }
    return out;
  }
  /* the list in the order to measure it (G3): a facing not set; what can put panels in shade on 21 December, the most
     first; the surroundings; then what can change the shading (on other days too), then what can change a fit; then
     the rest, in the order of the walk. Each with what it can change, in words. */
  function measureOrder(list, wt) {
    const w = wt || {};
    const score = (x) => (x.what === 'facing' && x.margin == null ? 1e6 : 0) + (w[x.key] || 0) * 100 + (x.what === 'open' || x.what === 'bare' ? 50 : 0) + (x.shade ? 2 : 0) + (x.fit ? 1 : 0);
    const can = (x) => (w[x.key] ? 'may shade ' + w[x.key] + (w[x.key] === 1 ? ' panel' : ' panels') + ' on 21 December'
      : x.what === 'open' ? 'buildings, trees and towers around the house determine the shade' : x.what === 'facing' ? 'changes every shadow'
        : x.shade && x.fit ? 'can change the shade and the fit' : x.fit ? 'can change the fit' : x.shade ? 'can change the shade' : '');
    return list.map((x, i) => Object.assign({}, x, { i, can: can(x) })).sort((a, b) => score(b) - score(a) || a.i - b.i);
  }

  /* 7.0.0 (the second improvement round: "Drawn to scale from the measurements of this site" stood under a design of which nobody had taped a wall): may a design say to its customer that it was measured? Only
     where nothing is open that can change its shade or its fit, the walls and the facing first of all */
  function surveyed(plan, S0, res) {
    const P = res && res.pending;
    return P ? !P.required.length : !toMeasure(plan, own(plan, S0), res).some((x) => /^(facing|walls|bare|open)$/.test(x.what));
  }

  /* G1, G2: the six steps of a plan, each 'ok', 'todo' or 'bad', with its lines and where a tap goes; faults first.
     t: the To measure list (toMeasure). Step 'share' is ok (ready) when every step before it is. */
  const STEPS = [['roof', 'Roof'], ['on', 'On the roof'], ['around', 'Surroundings'], ['panels', 'Panels'], ['check', 'Check'], ['share', 'Share']];
  function next(plan, S, res, t) {
    const list = t || toMeasure(plan, S, res), iss = res.issues || [];
    const step = (key) => ({ key, name: STEPS.find((s) => s[0] === key)[1], state: 'ok', lines: [], go: null });
    const st = Object.fromEntries(STEPS.map(([k]) => [k, step(k)]));
    const put = (s, state, line, go) => { const x = st[s]; if (state === 'bad' || (state === 'todo' && x.state === 'ok')) x.state = state; x.lines.push(line); if (!x.go || state === 'bad') x.go = go || x.go; };
    const W = res.W, H = W.house;
    for (const x of list) {
      const s = x.what === 'facing' || x.what === 'walls' || (x.what === 'parapet' && x.id === (H && H.id)) ? 'roof' : x.what === 'open' ? 'around' : W.by.get(x.id) && !W.by.get(x.id).own ? 'around' : 'on';
      put(s, x.what === 'facing' && x.margin == null ? 'bad' : 'todo', x.label + ': ' + x.how, x.at);
    }
    for (const i of iss) {
      if (i.level !== 'stop' && !(i.ref && (i.ref.past || i.ref.clash))) continue;
      const s = i.ref && i.ref.table ? 'panels' : i.ref && i.ref.block ? 'on' : 'roof';
      put(s, 'bad', i.short || i.text, i.ref ? { block: i.ref.block, table: i.ref.table } : null);
    }
    for (const i of toReview(res)) put('check', 'todo', i.short, i.ref.door ? { block: i.ref.block } : i.ref.dish ? { block: i.ref.dish } : { table: i.ref.table });
    if (!res.count) put('panels', 'todo', 'No panels placed: select the system size in Solar', { tab: 'solar' });
    else if (res.want !== Infinity && res.count < res.want) put('panels', 'todo', res.count + ' of ' + res.want + ' panels placed', { tab: 'solar' });
    if (!res.shade) put('check', 'todo', 'Shadow analysis in progress', null);
    else {
      // 7.0.0: the main result, over the whole year
      const L = mainLine(plan, S, res);
      if (L ? L.state === 'shade' : res.shade.decPanels) put('check', 'todo', L ? L.text : res.shade.decPanels + (res.shade.decPanels === 1 ? ' panel' : ' panels') + ' shaded on 21 December', { tab: 'sun' });
      if (res.doubtPanels && !res.pending) put('check', 'todo', res.doubtPanels + (res.doubtPanels === 1 ? ' panel' : ' panels') + ' may be shaded: a height is not measured', { tab: 'sun' });
    }
    const before = STEPS.slice(0, 5).map(([k]) => st[k]);
    if (before.every((x) => x.state === 'ok')) st.share.lines.push('Ready to share'); else st.share.state = 'todo';
    const order = STEPS.map(([k]) => st[k]);
    const first = order.find((x) => x.state === 'bad') || order.find((x) => x.state === 'todo');
    const left = list.reduce((a, x) => a + (x.n || 0), 0);
    // the Next line (G1): a fault in red, else the next thing to do in gold, else ready in green
    const line = !first || first.key === 'share' ? { state: 'ok', text: 'Ready to share', go: { tab: 'share' } }
      : first.state === 'bad' ? { state: 'bad', text: 'Fix: ' + first.lines.find(Boolean), go: first.go }
        : { state: 'todo', text: 'Next: ' + first.lines[0].replace(/:.*$/, '').replace(/^./, (c) => c.toLowerCase()) + (left > 1 ? ' · ' + left + ' to measure' : ''), go: first.go };
    return { steps: order, line, left };
  }
  /* G8: the plan's state. Approved and Changed after approval come with the approval (6.16.1): plan.approved holds
     the design's key when it was approved. */
  function stateOf(plan, S, res, t, keyNow) {
    const list = t || toMeasure(plan, S, res);
    if (plan.approved && plan.approved.key) return keyNow && keyNow !== plan.approved.key ? { key: 'changed', text: 'Changed after approval' } : { key: 'approved', text: 'Approved' };
    return list.length ? { key: 'draft', text: 'Draft', sub: draftText(list) } : { key: 'measured', text: 'Measured' };
  }

  RP.report = { waysText, surveyed, doorWalls, customerNotes, toReview, placeText, roofText, evaluate, shadeOf, yearOf, yearSet, mainLine, clientLine, lossOf, cutOf, lossParts, mostText, whenText, unitsOf, rangeOf, whatIf, plannedOf, issues, message, shareText, phoneText, webText, waNumber, waShow, thinShare, checks, hourText, spanText, bandsText, wholeText, facesText, targetText, kwText, structureText, GEN_SHARE, DAYS, MONTHS, bestMonths, dateOf, dayKey, dayText, partText, periodText, periodsText, lengthText, minText, shadeName, thinText, yearText, yearLine, runDays, toMeasure, pending, pendingLater, draftText, weigh, measureOrder, next, stateOf, STEPS, MARGIN };
  if (typeof module !== 'undefined' && module.exports) module.exports = RP.report;
})(typeof globalThis !== 'undefined' ? globalThis : this);

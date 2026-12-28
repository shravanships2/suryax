/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* 6.20.0: the design as the customer's page gets it (the design link).
   The page is drawn by the app's own engine and 3D code, so what travels is the plan itself, without anything private,
   and the results the phone has worked out already: the shade of every panel, the year, the units, the roof's solar
   access. The page works nothing slow out again and shows the numbers the design PDF shows.
   Left out, always: the mobile number, the address (the city stays), the lead and its code, the project details, the
   notes, the map picture, who verified it (Bharat's points of 18 Dec; the seventh paper, section 7).
   `pack` runs in the app, `unpack` on the page; both run in node, for the checks. */
(function (root) {
  const RP = root.RP || (root.RP = {});
  const PL = RP.plan, R = RP.report, K = RP.kit;
  const L = (RP.link = {});
  L.V = 1;

  /* ---------- the link ---------- */
  // ten letters and digits without 0, 1, I, L and O, made by Arka's database
  const CODE = /^[2-9A-HJKMNP-Z]{10}$/;
  L.isCode = (c) => CODE.test(String(c || '').toUpperCase());
  /* as it is written for a person to read or type: K7M2-P9QX-4T */
  L.codeText = (c) => { const t = String(c || '').toUpperCase(); return CODE.test(t) ? t.slice(0, 4) + '-' + t.slice(4, 8) + '-' + t.slice(8) : t; };
  L.codeOf = (t) => { const c = String(t || '').toUpperCase().replace(/[^2-9A-Z]/g, ''); return CODE.test(c) ? c : ''; };
  L.url = (host, code) => 'https://' + String(host || '').trim().replace(/^https?:\/\//i, '').replace(/\/+$/, '') + '/d/' + code;

  /* What comes after the approval, on the page under Next steps: Company settings, Design link. 7.0.0 (Bharat, 27 Dec:
     "remove step 5. Step 4 says only Switch-on"): four steps, no days */
  L.STEPS = [
    { t: 'Booking and documents', d: '' },
    { t: 'Portal registration and DISCOM approval', d: '' },
    { t: 'Installation of the structure and panels', d: '' },
    { t: 'Switch-on', d: '' },
  ];
  /* the two steps as 6.20 and 6.21 had them, in a phone's settings and in links already sent: the last goes, the one before says only Switch-on. Words a
     person wrote himself stay */
  const OLD4 = 'Net meter and switch-on', OLD5 = 'Subsidy in your account';
  const stepsNow = (list) => list.filter((x) => x && String(x.t || '').trim()).map((x) => ({ t: String(x.t).trim(), d: String(x.d || '').trim() })).filter((x) => x.t !== OLD5).map((x) => (x.t === OLD4 ? { t: 'Switch-on', d: '' } : x));
  L.steps = (S) => stepsNow(Array.isArray(S && S.linkSteps) ? S.linkSteps : L.STEPS);
  L.stepsOf = (d) => stepsNow(Array.isArray(d && d.steps) ? d.steps : []);

  /* The words the customer agrees to, and what they leave out. A design carries the number of its words, so what was
     approved can be read in the words it was approved in. Changed words are a new entry here: an entry is never edited */
  L.TERMS = [null, {
    yes: 'I have reviewed this design: the position of the panels, their height and the structure. The work will be carried out as shown here.',
    not: 'Price, payment and subsidy are in the quotation. They are not part of this approval.',
  }];
  L.terms = (d) => L.TERMS[(d && d.terms) || 1] || L.TERMS[1];

  /* ---------- small numbers, small text ---------- */
  const b64 = (u8) => { let s = ''; for (let i = 0; i < u8.length; i += 8192) s += String.fromCharCode.apply(null, u8.subarray(i, i + 8192)); return root.btoa ? root.btoa(s) : Buffer.from(u8).toString('base64'); };
  const unb64 = (t) => { if (!root.atob) return new Uint8Array(Buffer.from(t, 'base64')); const s = root.atob(t), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; };
  const r3 = (v) => Math.round(v * 1000) / 1000;

  /* the settings the engine reads when it builds the site again: the rules of the plan's own phone, so nothing is
     checked or placed by another rule there */
  const RULES = ['floorH', 'parapetH', 'parapetT', 'wallGap', 'itemGap', 'clearance', 'steelClear', 'walkway', 'emptyAt', 'roomClear', 'checkFrom', 'checkTo', 'location', 'unitsPerKwp', 'tankGap', 'colExt', 'siteCut'];

  /* the plan without what is private or only the phone's */
  L.planFor = function (plan) {
    const p = PL.clone(plan), s = p.site || {};
    // (7.0.0: rules: the values the plan keeps are in the settings that go with it)
    for (const k of ['lead', 'doc', 'verify', 'sent', 'shared', 'summary', 'picture', 'undo', 'redo', 'elec', 'created', 'updated', 'rules', 'own', 'told']) delete p[k];
    p.site = { customer: s.customer || '', city: s.city || '', faces: s.faces == null ? null : s.faces, mobile: '', address: '', executive: '', notes: '' };
    if (s.cityId) p.site.cityId = s.cityId;   // 7.0.0: the plan's city, for its sun
    if (s.open) p.site.open = s.open;
    // the walls with a road: it is drawn, and the family knows its house by it
    const roads = (Array.isArray(s.sides) ? s.sides : []).filter((x) => x && x.kind === 'road').map((x) => ({ wall: x.wall, kind: 'road' }));
    if (roads.length) p.site.sides = roads;
    p.view = { day: '12-21', time: 11 };
    return p;
  };

  /* ---------- the same design, or a changed one ---------- */
  /* the same text for the same thing whatever the order of its keys; a short hash of it (as arka.js has them) */
  function stable(v) {
    if (Array.isArray(v)) return '[' + v.map(stable).join(',') + ']';
    if (v && typeof v === 'object') return '{' + Object.keys(v).filter((k) => v[k] !== undefined && typeof v[k] !== 'function').sort().map((k) => JSON.stringify(k) + ':' + stable(v[k])).join(',') + '}';
    const t = JSON.stringify(v);
    return t === undefined ? 'null' : t;
  }
  function hashText(s) { let x = 2166136261; for (let i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 16777619); } return (x >>> 0).toString(36) + '.' + s.length.toString(36); }
  /* The fingerprint of a design as the page draws it: a changed one is the next design (Design 2), the same one keeps
     its link. Not in it: what only the working screen knows (a table's lock, the size asked, which sizes were allowed)
     and all that is left out of the page */
  // 7.0.0: the rules a design is worked out by are those of the plan's city: its sun and its units go with it (S itself for a plan without a city, so
  // the marks of the designs sent before stay)
  const ofCity = (plan, S) => (S && RP.cities && RP.cities.settings ? RP.cities.settings(plan, S) : S);
  L.mark = function (plan, S0) {
    const S = ofCity(plan, S0), p = L.planFor(plan);
    if (!S || !S.cityOf) delete p.site.cityId;     // (the company's own place written into an older plan changes nothing of the design)
    for (const k of ['id', 'v', 'view', 'q', 'inside', 'scope', 'use']) delete p[k];
    for (const b of p.blocks || []) for (const k of ['dir', 'side', 'set']) delete b[k];      // (7.0.0: how a thing was placed, not what is drawn)
    // (7.0.0: nor what was measured and how: a number confirmed as it stood made "Design 2" of a design nobody changed. Of a plan of an earlier version it stays in, so the marks of the designs sent before stay)
    if ((plan.q || 0) >= 2) for (const b of p.blocks || []) for (const k of ['m', 'how', 'usual', 'litresPicked']) delete b[k];
    for (const b of p.blocks || []) if (b.name === 'Concrete tank') b.name = 'Masonry tank';    // (7.0.0: the word the app gave it before: a new word makes no new design)
    for (const t of p.tables || []) delete t.locked;
    if (p.solar) for (const k of ['target', 'sets', 'mode']) delete p.solar[k];
    return hashText(stable([p, S ? RULES.filter((k) => k !== 'siteCut' && k !== 'colExt').map((k) => S[k]) : null]));
  };

  /* how near the site measurements are, mm: this plan's own (7.0.0: Plan settings), else the company's; 0: not said */
  L.toleranceOf = (plan, S) => { const own = plan && plan.own; return (own && own.tolerance != null ? own.tolerance : S.tolerance) || 0; };

  /* a direction in words */
  const facesWord = (deg) => ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'][Math.round((((deg % 360) + 360) % 360) / 45) % 8];
  L.facesWord = facesWord;

  /* the design for the page.
     o: { year (the annual shade analysis), map (roofs of RP.sunmap.roofOf), poster (a picture, data URL), company { name,
     logo, phone, web, ask { name, role, phone } }, steps [{ t, d }], note (what changed), app (version) } */
  L.pack = function (plan, S0, res, o) {
    const S = ofCity(plan, S0);
    o = o || {};
    const sl = plan.solar, set = {}, sh = res.shade;
    for (const k of RULES) if (S[k] !== undefined) set[k] = PL.clone(S[k]);
    if (S.cityOf) set.cityOf = S.cityOf;      // whose sun and units these are: the page looks nothing up
    const model = K.panelById(S.panels || [], sl.panel);
    const d = { v: L.V, app: o.app || '', at: o.at || new Date().toISOString(), mark: L.mark(plan, S), plan: L.planFor(plan), set, panel: model ? PL.clone(model) : null, terms: L.TERMS.length - 1 };
    // how near the site measurements are, as the design PDF prints it (Company settings, Design PDF and video)
    const tol = L.toleranceOf(plan, S);
    if (tol) d.tolerance = tol;
    // 7.0.0: 0, the page does not say that the design was drawn from measurements (report.js, surveyed); the word of a design sent before stays
    d.measured = R.surveyed(plan, S0, res) ? 1 : 0;
    // from a phone call: the page has no approval, says what it was drawn from, and rounds its lengths
    if (plan.told) d.told = 1;
    d.by = (plan.site && plan.site.executive) || '';
    d.company = Object.assign({ name: 'ST Green Energy' }, o.company || {});
    d.steps = (o.steps || []).filter((x) => x && x.t);
    if (o.note) d.note = String(o.note).trim().slice(0, 400);
    // (7.0.0: what is not measured yet is the team's matter and does not leave with the design; to 6.21.0 it went as d.todo)
    // (7.0.0: a city without units per kW has none of the three: null, so the page leaves the units and the part Generation out)
    d.sum = { units: res.units == null ? null : res.units, month: res.unitsMonth ? res.unitsMonth.map((v) => Math.round(v * 10) / 10) : null, day: res.unitsDay ? res.unitsDay.map((v) => Math.round(v * 10) / 10) : null, gen: res.gen || null };
    if (sh) d.shade = { score: r3(sh.score), dec: sh.decPanels, thin: sh.decThin || 0, cut: sh.cut ? sh.cut.map((v) => Math.round(v * 1e4) / 1e4) : null, panels: [...sh.panels.entries()].map(([id, list]) => [id, list.map((q) => [q.i, r3(q.score), q.decAt.length ? 1 : 0])]) };
    // 7.0.0: how many of his old panels ours shade (R.customerNotes)
    if (res.oldDark && res.oldDark.n) d.old = { n: res.oldDark.n };
    if (o.year) { const y = o.year; d.year = { n: y.n, from: y.from, to: y.to, days: y.days, periods: y.periods, minutes: y.minutes, panels: y.panels, objects: y.objects.map((q) => ({ id: q.id, name: q.name, thin: q.thin, days: q.days, periods: q.periods, from: r3(q.from), to: r3(q.to), panels: q.panels, minutes: q.minutes })),
      // 7.0.0: and over the whole day, what takes a fiftieth of it or more (report.js, wholeText)
      whole: (y.whole || []).filter((q) => q.w >= 0.02).slice(0, 8).map((q) => ({ id: q.id, name: q.name, w: r3(q.w), days: q.days, periods: q.periods, bands: q.bands.map((b) => b.map(r3)), spans: (q.spans || []).map((x) => ({ k: x.k, from: r3(x.from), to: r3(x.to), days: x.days, periods: x.periods })) })) }; }
    if (o.map && o.map.length) d.map = o.map.map((m) => { const q = new Uint8Array(m.sun.length); for (let i = 0; i < q.length; i++) q[i] = m.sun[i] > 0 ? Math.max(1, Math.min(255, Math.round(m.sun[i] * 255))) : 0; return { id: m.id, z: m.z, bb: m.bb, step: m.step, nx: m.nx, ny: m.ny, poly: m.poly, holes: m.holes || [], max: r3(m.max), min: r3(m.min), q: b64(q) }; });
    if (o.poster) d.poster = o.poster;
    return d;
  };

  /* The design on the page: the plan, the rules, and the site built from them, with the results the phone sent put where
     the engine keeps its own. { plan, S, res, year, map, d } or null for a design this page cannot read */
  L.unpack = function (d) {
    if (!d || typeof d !== 'object' || !(d.v >= 1) || d.v > L.V || !d.plan) return null;
    const S = PL.mergeDeep(PL.SETTINGS, d.set || {});
    if (d.panel) S.panels = [d.panel].concat(S.panels || []);
    const plan = PL.clone(d.plan);
    PL.normalise(plan, S);
    const res = R.evaluate(plan, S), sum = d.sum || {};
    if (d.shade) res.shade = { score: d.shade.score, decPanels: d.shade.dec, decThin: d.shade.thin || 0, cut: d.shade.cut || null, panels: new Map((d.shade.panels || []).map(([id, list]) => [id, list.map(([i, score, dec]) => ({ i, score, decAt: dec ? [12] : [], lossM: null, loss: 1 - score }))])) };
    if (d.old && d.old.n > 0) { res.oldDark = { n: d.old.n }; res.issues = R.issues(plan, S, res); }
    res.units = sum.units == null ? null : sum.units; res.unitsMonth = sum.month && sum.month.length ? sum.month : null; res.unitsDay = sum.day || null; res.gen = sum.gen || null;
    // 7.0.0: the year the phone sent, so the page says the design's main line (R.clientLine) without working it out again. What shades is named in today's words, also in a design that was sent
    // with those of its day ("Mumty 3"): by the thing itself, else by its old name
    const named = (q) => { const t = R.shadeName(res.W, res.tables, q.id); return res.W.by.get(q.id) || (res.W.extra || []).some((x) => x.id === q.id) || (res.W.rods || []).some((x) => x.id === q.id) ? t : PL.nameNow(q.name); };
    const year = d.year ? Object.assign({}, d.year, { objects: (d.year.objects || []).map((q) => Object.assign({}, q, { name: named(q) })) }, d.year.whole ? { whole: d.year.whole.map((q) => Object.assign({}, q, { name: named(q) })) } : {}) : null;
    if (year) res.year = year;
    const map = (d.map || []).map((m) => { const q = unb64(m.q), sun = new Float32Array(q.length); for (let i = 0; i < q.length; i++) sun[i] = q[i] / 255; return Object.assign({}, m, { sun, q: null }); });
    return { plan, S, res, year, map, d };
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);

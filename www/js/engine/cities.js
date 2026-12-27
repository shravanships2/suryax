/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* 7.0.0: the cities of the plans (RP.cities): where the sun is, what 1 kW makes in a year and how the year falls over the months.
   Bharat, 27 Dec 2026: "Nothing should be fixed to Agra ... Each plan has its own city, taken from the lead when possible. The city sets the
   sun, the units per kW and which objects are shown first. It never changes the words in the app."

   A plan holds its city: site.cityId, with site.city (the name printed), site.lat and site.lon. A plan without cityId (every plan before 7.0.0)
   is worked out with the settings of the phone, exactly as before; so is a plan of the company's own place (S.location, Agra), so the numbers of
   Agra stay to the last digit.
   Every engine function that takes (plan, S) asks settings(plan, S) first and goes on with what it gives: the same settings with the city's
   location and units in them. */
(function (root) {
  const RP = root.RP || (root.RP = {});

  /* Units a year of 1 kW, by state, as SolarSquare publishes them on the page the app's 1,310 comes from (its state-wise benchmark of solar generation,
     read on 27 Dec 2026): Uttar Pradesh 1,310, Delhi 1,330, Rajasthan 1,560, Gujarat 1,514, Maharashtra 1,440, Karnataka 1,430, Tamil Nadu 1,410,
     Madhya Pradesh 1,430. Telangana, West Bengal and Uttarakhand are not on it: Hyderabad, Kolkata and Dehradun have none (null). A plan there shows
     no units a year anywhere until the CEO enters the number: never a guessed one. The places: the middle of each city, to 0.01 degrees. */
  const LIST = [
    { id: 'agra', name: 'Agra', state: 'Uttar Pradesh', lat: 27.18, lon: 78.01, units: 1310 },
    { id: 'noida', name: 'Noida', state: 'Uttar Pradesh', lat: 28.57, lon: 77.32, units: 1310, also: ['greater noida', 'gautam buddha nagar', 'gautam budh nagar'] },
    { id: 'dehradun', name: 'Dehradun', state: 'Uttarakhand', lat: 30.32, lon: 78.03, units: null, also: ['dehra dun', 'doon'] },
    { id: 'delhi', name: 'Delhi', state: 'Delhi', lat: 28.61, lon: 77.21, units: 1330, also: ['new delhi', 'dilli', 'delhi ncr'] },
    { id: 'mumbai', name: 'Mumbai', state: 'Maharashtra', lat: 19.08, lon: 72.88, units: 1440, also: ['bombay', 'navi mumbai'] },
    { id: 'bengaluru', name: 'Bengaluru', state: 'Karnataka', lat: 12.97, lon: 77.59, units: 1430, also: ['bangalore', 'bengalooru'] },
    { id: 'hyderabad', name: 'Hyderabad', state: 'Telangana', lat: 17.39, lon: 78.49, units: null, also: ['secunderabad'] },
    { id: 'chennai', name: 'Chennai', state: 'Tamil Nadu', lat: 13.08, lon: 80.27, units: 1410, also: ['madras'] },
    { id: 'kolkata', name: 'Kolkata', state: 'West Bengal', lat: 22.57, lon: 88.36, units: null, also: ['calcutta'] },
    { id: 'ahmedabad', name: 'Ahmedabad', state: 'Gujarat', lat: 23.02, lon: 72.57, units: 1514, also: ['amdavad'] },
    { id: 'pune', name: 'Pune', state: 'Maharashtra', lat: 18.52, lon: 73.86, units: 1440, also: ['poona', 'pimpri', 'chinchwad'] },
    { id: 'surat', name: 'Surat', state: 'Gujarat', lat: 21.17, lon: 72.83, units: 1514 },
    { id: 'jaipur', name: 'Jaipur', state: 'Rajasthan', lat: 26.91, lon: 75.79, units: 1560 },
    { id: 'lucknow', name: 'Lucknow', state: 'Uttar Pradesh', lat: 26.85, lon: 80.95, units: 1310 },
    { id: 'kanpur', name: 'Kanpur', state: 'Uttar Pradesh', lat: 26.45, lon: 80.33, units: 1310, also: ['cawnpore'] },
    { id: 'nagpur', name: 'Nagpur', state: 'Maharashtra', lat: 21.15, lon: 79.09, units: 1440 },
    { id: 'indore', name: 'Indore', state: 'Madhya Pradesh', lat: 22.72, lon: 75.86, units: 1430 },
    { id: 'bhopal', name: 'Bhopal', state: 'Madhya Pradesh', lat: 23.26, lon: 77.41, units: 1430 },
  ];

  /* How a year falls over the months: the same page gives the units month by month for six cities, each for a system of its own size. A city takes the
     table of the nearest of the six (worked out by distance, also for a city the CEO adds). Only the shares count: the year is the city's units.
     beam: the share of each month's light that comes straight from the sun, which decides how much a shadow costs in that month. For Delhi's table it is
     the app's own of Agra (shade.js, BEAM_SHARE). For the other five it follows from their months: a month that makes much of what a clear sky would
     give has much direct sun; the line through Agra's twelve months of both (0.10 + 0.79 x the month against a clear sky, off by 0.05 on average) read at
     theirs. An assumption (open point), of the second order: it moves the cost of a shadow, not the shadow. */
  const TABLES = {
    delhi: { name: 'Delhi', lat: 28.61, lon: 77.21, months: [367, 478, 667.5, 732.5, 744, 652, 531, 538, 561.5, 561, 430, 387.5] },
    mumbai: { name: 'Mumbai', lat: 19.08, lon: 72.88, months: [121.7, 126.2, 153.9, 154, 153.1, 105.2, 81.9, 92.5, 102.3, 121.8, 115.1, 112.4], beam: [0.54, 0.55, 0.56, 0.56, 0.55, 0.42, 0.34, 0.37, 0.41, 0.48, 0.52, 0.52] },
    jodhpur: { name: 'Jodhpur', lat: 26.24, lon: 73.02, months: [219.6, 237.6, 300.4, 316.6, 323.8, 289.4, 243, 237.6, 256.6, 267.2, 216.8, 211.4], beam: [0.56, 0.57, 0.57, 0.57, 0.55, 0.52, 0.44, 0.44, 0.5, 0.55, 0.54, 0.57] },
    gandhinagar: { name: 'Gandhinagar', lat: 23.22, lon: 72.65, months: [347.7, 370.8, 465.6, 483.3, 493.8, 396, 286.5, 282.6, 335.4, 407.4, 342.9, 328.2], beam: [0.56, 0.57, 0.57, 0.58, 0.57, 0.49, 0.37, 0.37, 0.44, 0.54, 0.54, 0.55] },
    bangalore: { name: 'Bengaluru', lat: 12.97, lon: 77.59, months: [524.4, 535.2, 594.4, 550, 508, 431.6, 400, 412.8, 441.6, 462.4, 411.6, 450.8], beam: [0.53, 0.55, 0.54, 0.52, 0.49, 0.46, 0.42, 0.41, 0.43, 0.45, 0.44, 0.48] },
    chennai: { name: 'Chennai', lat: 13.08, lon: 80.27, months: [1231, 1277, 1482, 1410, 1281, 1093, 1056, 1077, 1087, 1110, 952, 1045], beam: [0.51, 0.53, 0.53, 0.53, 0.5, 0.46, 0.43, 0.42, 0.43, 0.43, 0.42, 0.46] },
  };

  const rad = (d) => (d * Math.PI) / 180;
  /* km between two places, along the earth */
  function km(a, b) {
    const p = rad(a.lat), q = rad(b.lat), h = Math.sin((q - p) / 2) ** 2 + Math.cos(p) * Math.cos(q) * Math.sin(rad(b.lon - a.lon) / 2) ** 2;
    return 12742 * Math.asin(Math.min(1, Math.sqrt(h)));
  }
  const nearestOf = (list, at) => list.reduce((b, x) => { const d = km(x, at); return !b || d < b.km ? { x, km: d } : b; }, null);
  /* the month table a place takes: its key in TABLES */
  const tableOf = (lat, lon) => { const keys = Object.keys(TABLES), t = nearestOf(keys.map((k) => ({ k, lat: TABLES[k].lat, lon: TABLES[k].lon })), { lat, lon }); return t.x.k; };

  /* The cities: those above, with the company's changes and additions (S.cities: [{ id, name, state, lat, lon, units or null, months: twelve numbers or none, off:
     true to leave one out }]; an id of the list changes that city, another one adds a city). Each as { id, name, state, lat, lon, units (a year of 1 kW, or null),
     months (null: by the nearest table), table, own (the company's entry) } */
  function list(S) {
    const out = LIST.map((c) => Object.assign({ months: null }, c)), extra = Array.isArray(S && S.cities) ? S.cities : [];
    for (const e of extra) {
      if (!e || !e.id) continue;
      const at = out.findIndex((c) => c.id === e.id), base = at >= 0 ? out[at] : { months: null, units: null };
      if (e.off) { if (at >= 0) out.splice(at, 1); continue; }
      const c = Object.assign({}, base, e, { own: true });
      if (!c.name || !isFinite(c.lat) || !isFinite(c.lon) || c.lat == null || c.lon == null) continue;
      c.units = Number(c.units) > 0 ? Number(c.units) : null;
      if (!(Array.isArray(c.months) && c.months.length === 12 && c.months.every((v) => Number(v) >= 0) && c.months.some((v) => Number(v) > 0))) c.months = null;
      if (at >= 0) out[at] = c; else out.push(c);
    }
    for (const c of out) c.table = tableOf(c.lat, c.lon);
    return out;
  }
  const get = (id, S) => (id ? list(S).find((c) => c.id === id) || null : null);
  /* the city of a plan, or null for a plan that has none (before 7.0.0). A city the company has taken off its list since keeps its place and its name from
     the plan; its units are not known any more */
  function of(plan, S) {
    const s = plan && plan.site;
    if (!s || !s.cityId) return null;
    const c = get(s.cityId, S), own = s.cityOwn || null;
    // a city the company added or changed comes with the plan: a phone that does not have it works the plan out with the same numbers
    if (c && (c.own || !own)) return c;
    const base = c || { id: s.cityId, name: s.city || '', state: '', units: null, months: null, gone: true }, lat = own ? s.lat : base.lat != null ? base.lat : s.lat, lon = own ? s.lon : base.lon != null ? base.lon : s.lon;
    return lat != null && lon != null ? Object.assign({}, base, { lat, lon, table: tableOf(lat, lon) }, own ? { units: Number(own.units) > 0 ? Number(own.units) : null, months: own.months || null, own: true } : {}) : null;
  }
  /* the city of the list nearest to a place: { city, km } */
  function nearest(lat, lon, S) { const n = lat == null || lon == null || !isFinite(lat) || !isFinite(lon) ? null : nearestOf(list(S), { lat: Number(lat), lon: Number(lon) }); return n ? { city: n.x, km: n.km } : null; }

  /* The city a text names (the city, the area or the address of a lead): the name that stands last, as an address ends in its city ("Delhi Gate, Agra" is Agra, "Agra
     Road, Jaipur" is Jaipur), by whole words, old and other names with it. null when no city of the list is named. Several texts: the first that names one. */
  const plain = (t) => ' ' + String(t == null ? '' : t).toLowerCase().replace(/[^a-z0-9\u0080-\uffff]+/g, ' ').trim() + ' ';
  function match(text, S) {
    for (const one of Array.isArray(text) ? text : [text]) {
      const t = plain(one);
      let best = null;
      for (const c of list(S)) for (const n of [c.name].concat(c.also || [])) {
        const w = plain(n), i = t.lastIndexOf(w);
        if (w.trim() && i >= 0) { const end = i + w.length; if (!best || end > best.end || (end === best.end && w.length > best.len)) best = { c, end, len: w.length }; }
      }
      if (best) return best.c;
    }
    return null;
  }

  /* 7.0.0: the cities a typed text means, for a list that is searched: the city it names or whose name begins with it, then an older name that begins with it ("Bomb" is Mumbai), then the
     state. Every city for no text */
  function find(text, S) {
    const t = plain(text).trimEnd(), all = list(S), named = t.trim() ? match(text, S) : null;
    if (!t.trim()) return all;
    const rank = (c) => ((named && c.id === named.id) || plain(c.name).startsWith(t) ? 0 : (c.also || []).some((n) => plain(n).startsWith(t)) ? 1 : plain(c.state).startsWith(t) ? 2 : 9);
    return all.map((c) => ({ c, r: rank(c) })).filter((x) => x.r < 9).sort((a, b) => a.r - b.r).map((x) => x.c);
  }

  /* the company's own place (S.location): the city of the list it is, or null */
  function home(S) {
    const l = S && S.location;
    if (!l) return null;
    return list(S).find((c) => plain(c.name) === plain(l.name) && km(c, l) < 30) || null;
  }
  /* the plan's city written down in it; null takes it away (the plan is then worked out by the phone's settings, as before 7.0.0). The units per kW a year it kept were
     those of the city before (plan.rules, below) */
  function put(plan, city) {
    const s = plan.site || (plan.site = {});
    if (plan.rules && (s.cityId || '') !== (city ? city.id : '')) { delete plan.rules.unitsPerKwp; delete plan.rules.city; }
    if (!city) { delete s.cityId; delete s.cityOwn; return plan; }
    s.cityId = city.id; s.city = city.name; s.lat = city.lat; s.lon = city.lon;
    if (city.own) s.cityOwn = Object.assign({ units: city.units || null }, city.months ? { months: city.months.slice() } : {}); else delete s.cityOwn;
    return plan;
  }

  /* The settings a plan is worked out with: S itself for a plan without a city, and for the company's own place while its entry is not changed; else S with the
     city's place, months and units in it (S.cityOf: whose they are, so asking twice changes nothing). unitsPerKwp is null where no number is known. */
  const places = new Map();
  function placeOf(c) {
    const key = JSON.stringify([c.id, c.name, c.lat, c.lon, c.months]);
    if (places.has(key)) return places.get(key);
    const T = TABLES[c.table || tableOf(c.lat, c.lon)], l = { name: c.name, lat: c.lat, lon: c.lon, tz: 5.5 };
    // Delhi's table with the app's own share of direct sun is what every plan had before: nothing to write down then
    if (c.months || c.table !== 'delhi') {
      const m = (c.months || T.months).map(Number), sum = m.reduce((a, v) => a + v, 0);
      l.gen = m.map((v) => v / sum); l.kwh = m.slice();
      if (T.beam) l.beam = T.beam.slice();
      l.climate = c.months ? c.months.join('/') : c.table;
    }
    places.set(key, l);
    return l;
  }
  /* 7.0.0: a plan is worked out by the rules it was made with (plan.rules: the company's clearances, check hours and units per kW a year of that day, RP.plan.RULES), so a company
     setting that is changed later changes no plan that is there. A plan from before 7.0.0 has none: it goes by those its phone had on the day of the update (S.before); where there are
     none either, by the settings of today. S.ruled: they are in S already, so asking twice changes nothing */
  function kept(plan, S) {
    if (S.ruled || S.cityOf) return S;
    const r = plan.rules || S.before;
    if (!r) return S;
    const out = Object.assign({}, S, { ruled: 1 });
    for (const k of RP.plan.RULES) if (r[k] !== undefined) out[k] = r[k];
    if (!plan.rules && r.unitsPerKwp != null) out.unitsPerKwp = r.unitsPerKwp;
    return out;
  }
  function settings(plan, S0) {
    if (!S0 || !plan || !plan.site) return S0;
    const id = plan.site.cityId;
    if (id && S0.cityOf === id) return S0;
    const S = kept(plan, S0), r = plan.rules, per = !S0.ruled && r && r.unitsPerKwp != null && (r.city || '') === (id || '') ? r.unitsPerKwp : undefined;
    const c = id ? of(plan, S0) : null, h = c ? home(S0) : null;
    if (!c || (h && h.id === c.id && !c.own)) return per !== undefined && per !== S.unitsPerKwp ? Object.assign({}, S, { unitsPerKwp: per }) : S;
    // (its place as it was when the plan took the city: put, above)
    const s = plan.site, at = r && s.lat != null && s.lon != null && (s.lat !== c.lat || s.lon !== c.lon) ? Object.assign({}, c, { lat: s.lat, lon: s.lon, table: tableOf(s.lat, s.lon) }) : c;
    return Object.assign({}, S, { location: placeOf(at), unitsPerKwp: per !== undefined ? per : c.units, cityOf: c.id });
  }
  /* the cities whose noon sun stands in the north on some days of the year: south of the tropic */
  const TROPIC = 23.44, south = (loc) => !!loc && loc.lat < TROPIC;

  RP.cities = { LIST, TABLES, TROPIC, list, get, of, nearest, match, find, home, put, placeOf, settings, south, tableOf, km };
  if (typeof module !== 'undefined' && module.exports) module.exports = RP.cities;
})(typeof globalThis !== 'undefined' ? globalThis : this);

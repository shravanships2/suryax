/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* 7.0.0: the company's settings, the same on every phone (RP.company). Bharat, 27 Dec 2026: "Only he can change Company settings ... For everyone else these are visible but locked ...
   Keep the settings in Arka, so every phone gets the same ones. The last copy works without a network. The lock must be on the server too, not only hidden in the app."

   Arka keeps them as one body with a version (its migration 20261227160000_suryax_company_settings.sql): suryax_me says whether this login may change them (manage, the Owner's right)
   and which version is the newest (settings_version), suryax_settings_get gives the newest, suryax_settings_set keeps the next one, refused without the right (not_allowed) and when it
   was made from an older version (stale_version). THE LOCK IS THERE. What this file and the screens do is for the person: nothing here would hold somebody who wants to get past it.

   On the phone they stand where they always stood, in A.S, among the phone's own: every screen and the engine read them from there. This file moves them:
   - every phone    the newest is read at the login, at the start and when the network is back, only when it is newer than the copy here. The last copy stays for days without a network.
   - the Owner's    a change is saved by itself: a run of changes is one version (the last one 6 s ago, or the settings closed, or the phone put away). Without a network it waits. A newer
                    version of someone else is never written over: both are shown, he decides.
   - the first time (no version in Arka) the Owner's phone offers its settings once: "Use the settings of this phone for the company". Nothing is written without that tap.
   A plan is not changed by a new version: it keeps the rules it was made with (plan.rules, engine/plan.js). */
(function (root) {
  const RP = root.RP || (root.RP = {});
  const C = (RP.company = {});
  const PL = () => RP.plan, A = () => RP.app, X = () => RP.arka;
  const clone = (v) => (v === undefined ? undefined : JSON.parse(JSON.stringify(v)));
  /* the same text for the same thing whatever the order of its keys: Arka's database keeps them in an order of its own */
  const stable = (v) => { if (Array.isArray(v)) return '[' + v.map(stable).join(',') + ']'; if (v && typeof v === 'object') return '{' + Object.keys(v).filter((k) => v[k] !== undefined).sort().map((k) => JSON.stringify(k) + ':' + stable(v[k])).join(',') + '}'; const t = JSON.stringify(v); return t === undefined ? 'null' : t; };
  C.same = (a, b) => stable(a) === stable(b);

  /* ---------- what is the company's ---------- */
  /* the parts of Company settings with what each of them holds: a name of A.S, or company.<name> for the details. The screen, the comparison of two versions and the body sent to Arka
     go by this list and by nothing else: a setting that is not in it is the phone's own and never leaves it */
  C.PARTS = [
    ['company', 'Company', ['company.name', 'company.phone', 'company.web', 'company.logo', 'company.askName', 'company.askRole', 'company.askPhone']],
    ['designpage', 'Design link', ['linkSteps']],
    ['pdf', 'Design PDF and video', ['company.points', 'approval', 'pdfYear', 'pdfGen', 'tolerance', 'videoTrack', 'videoPath']],
    ['structures', 'Structure types', ['types', 'siteCut', 'colExt', 'spacingOk']],
    ['panels', 'Panel models', ['panels']],
    ['cities', 'Cities', ['cities', 'unitsPerKwp']],
    ['defaults', 'Defaults for new plans', ['structure', 'typeId', 'panel', 'floorH', 'parapetH', 'parapetT', 'elecNew']],
    ['inverters', 'Inverters', ['inverter']],
    ['place', 'Clearances', ['wallGap', 'itemGap', 'clearance', 'steelClear', 'tankGap', 'emptyAt']],
    ['sun', 'Sun and generation', ['checkFrom', 'checkTo']],
    ['elec', 'Electrical layout', ['cableRule']],
  ];
  const PATHS = [].concat(...C.PARTS.map((p) => p[2]));
  const read = (S, path) => { const [a, b] = path.split('.'); return b ? (S[a] || {})[b] : S[a]; };
  const write = (S, path, v) => { const [a, b] = path.split('.'); if (b) { S[a] = Object.assign({}, S[a]); if (v === undefined) delete S[a][b]; else S[a][b] = v; } else if (v === undefined) delete S[a]; else S[a] = v; };

  /* the company's settings out of a phone's, as the body Arka keeps: { v: how it is written, settings: the version of SETTINGS its values are of, set: { path: value } } */
  C.body = function (S) {
    const set = {};
    for (const p of PATHS) { const v = read(S, p); if (v !== undefined) set[p] = clone(v); }
    return { v: 1, settings: PL().SETTINGS.version, set };
  };
  /* a body put into a phone's settings: every company value is that of the body; one the body does not have (written by an older app) is the app's own default. up: the steps of
     app.js that bring values of an older version to today's */
  C.put = function (S, body, up) {
    const set = (body && body.set) || {}, now = {}, base = PL().SETTINGS;
    for (const p of PATHS) write(now, p, set[p] !== undefined ? clone(set[p]) : clone(read(base, p)));
    if (up && (body.settings | 0) < base.version) { now.version = body.settings | 0; up(now); delete now.version; }
    for (const p of PATHS) write(S, p, read(now, p));
    return S;
  };
  /* the parts in which two phones' settings differ: their keys */
  C.differs = (a, b) => C.PARTS.filter((p) => p[2].some((q) => !C.same(read(a, q) === undefined ? null : read(a, q), read(b, q) === undefined ? null : read(b, q)))).map((p) => p[0]);

  /* ---------- who may ---------- */
  /* without Arka (a computer) there is one person: everything is open. With it the login says so; a login kept from before 7.0.0 does not know yet: closed until Arka has answered */
  C.may = () => !X() || !X().configured || !!(X().me() || {}).manage;

  /* ---------- the copy on this phone ----------
     { v: the version it is of, at, by (when and by whom it was made), body, wait: changes of the Owner not in Arka yet, offered: the first question was asked } */
  let kept = null, timer = 0, lastAt = 0, busy = false, state = 'idle', clash = null, seen = '';
  const store = () => RP.store.set('company', kept ? clone(kept) : null);
  C.init = async function () { kept = (await RP.store.get('company')) || { v: 0 }; seen = stable(C.body(A().S)); };
  C.kept = () => kept;
  /* for the screen: { v, at, by, state: 'none' (nothing in Arka yet), 'saved', 'saving', 'wait' (no network), 'clash', 'error' } */
  C.status = () => ({ v: kept ? kept.v : 0, at: kept && kept.at, by: kept && kept.by, state: !kept || !kept.v ? 'none' : clash ? 'clash' : state === 'saving' ? 'saving' : state === 'error' ? 'error' : kept.wait ? 'wait' : 'saved' });

  /* A.S as it is written to the phone passes here (app.js, saveSettings): on a phone that may not change them the company's values go back to the last copy, whatever a screen did */
  C.guard = function (S) {
    if (C.may()) return;
    if (kept && kept.v && kept.body) C.put(S, kept.body, A().upgrade); else if (seen) C.put(S, { v: 1, settings: PL().SETTINGS.version, set: JSON.parse(seen).set });
  };
  /* after the settings were saved on this phone: is there something for Arka in it */
  C.touched = function () {
    if (!kept || !X() || !X().configured || !X().on() || !C.may()) return;
    const now = stable(C.body(A().S));
    if (now === seen) return;
    seen = now; lastAt = Date.now();
    if (!kept.v) return;                 // nothing of the company's in Arka: not before his tap
    kept.wait = !C.same(C.body(A().S), kept.body); store();
    if (kept.wait) later(6000);
  };
  const later = (ms) => { clearTimeout(timer); timer = setTimeout(() => { if (RP.ui && RP.ui.sheetOpen() && Date.now() - lastAt < 40000) return later(1500); C.flush(); }, ms); };
  /* what waits goes now: the settings are closed, the phone is put away, the network is back */
  C.flush = async function () {
    clearTimeout(timer);
    if (!kept || !kept.wait || !kept.v || busy || clash || !X().on() || !C.may() || !root.navigator.onLine) return false;
    return send(kept.v);
  };
  async function send(base) {
    busy = true; state = 'saving'; told();
    const body = C.body(A().S);
    try {
      const r = await X().rpc('suryax_settings_set', { p_body: body, p_base: base, p_app: X().appName ? X().appName() : 'SuryaX' });
      kept = Object.assign({}, kept, { v: r.version, at: r.changed_at, by: r.changed_by, body, wait: !C.same(C.body(A().S), body), offered: true });
      state = 'idle'; clash = null;
      await store();
      if (kept.wait) later(3000);
      return true;
    } catch (e) {
      if (e.code === 'stale_version') { state = 'idle'; await newer(true); }
      else if (e.code === 'not_allowed') { state = 'idle'; X().mayNot(); if (kept.v && kept.body) take(kept, true); }   // the right was taken away since
      else if (e.code === 'network' || e.code === 'server' || e.code === 'busy' || e.code === 'ended') { state = 'idle'; kept.wait = kept.v > 0; await store(); }
      else { state = 'error'; console.log('ROOFAPP error company settings ' + e.code); if (e.code === 'too_big' && RP.ui) RP.ui.toast('Company settings too large: use a smaller logo.'); }
      return false;
    } finally { busy = false; told(); }
  }

  /* ---------- the newest from Arka ---------- */
  /* me: what suryax_me answered. An Arka from before the company's settings says nothing of a version: nothing is done */
  C.meet = async function (me) {
    if (!me || me.settings_version == null) return;
    if (!kept) await C.init();
    // (this login may not change them, and there is something here the company does not have: a change of the Owner's on this phone that never reached Arka)
    if (!C.may() && kept.body && kept.v && !C.same(C.body(A().S), C.body(C.put({}, kept.body, A().upgrade)))) take(kept, true);
    if (me.settings_version > (kept.v || 0) || (me.settings_version && !kept.body)) await newer(false);
    else if (kept.wait && C.may()) C.flush();
    told();
  };
  async function newer(mine) {
    let r = null;
    try { r = await X().rpc('suryax_settings_get', { p_have: (kept.body && kept.v) || 0 }); } catch (e) { return; }
    if (!r || !r.version || !r.body) return;
    // the Owner has changes here that Arka does not have, or a phone full of settings that never were the company's: both are shown, he decides
    const own = C.may() && X().on() && X().me().manage, here = C.body(A().S), base = PL().SETTINGS, first = !kept.v && C.differs(A().S, base).length > 0;
    if (own && (mine || kept.wait || first) && C.differs(A().S, C.put({}, r.body, A().upgrade)).length) { clash = r; kept.offered = true; await store(); told(); return; }
    // what this phone had before the company's first copy is kept beside, once
    if (!kept.v && !kept.was) kept.was = here;
    take(r);
  }
  function take(r, quiet) {
    const S = A().S;
    C.put(S, r.body, A().upgrade);
    kept = Object.assign({}, kept, { v: r.version || r.v, at: r.changed_at || r.at, by: r.changed_by || r.by, body: clone(r.body), wait: false });
    clash = null; state = 'idle'; seen = stable(C.body(S));
    store(); A().writeSettings();
    if (!quiet) told(true);
  }
  C.clash = () => clash;
  /* his answer: this phone's settings go on top of the newer version, or the newer version is taken */
  C.settle = async function (mine) {
    const r = clash; if (!r) return;
    clash = null;
    if (!mine) { take(r); return; }
    kept = Object.assign({}, kept, { v: r.version, body: clone(r.body), at: r.changed_at, by: r.changed_by, wait: true }); await store();
    await send(r.version);
  };
  /* the first version, by his tap */
  C.first = async function () { if (!C.may() || !kept) return false; kept.offered = true; return send(0); };
  C.offerDue = () => !!(kept && !kept.v && !kept.offered && X() && X().on() && (X().me() || {}).manage && X().me().settings_version === 0);
  C.offered = () => { if (kept) { kept.offered = true; store(); } };
  // the screens that show the state are drawn again; news: other values than before stand in the settings now
  const told = (news) => { if (C.onChange) C.onChange(!!news); };
  if (typeof module !== 'undefined' && module.exports) module.exports = C;
})(typeof globalThis !== 'undefined' ? globalThis : this);

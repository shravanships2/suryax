/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* State and flow: the plans on the phone, opening and saving, every change with undo, the site
   worked out again after each change, the panels placed in the background, the shade counted once
   the screen is still. */
(function (root) {
  const RP = root.RP;
  const { h, icon, ic, sheet, toast, confirm, pick } = RP.ui;
  const U = RP.units, PL = RP.plan, R = RP.report, SC = RP.scene, CAM = RP.cam, SH = RP.shade;
  const A = (RP.app = {});
  /* 7.0.0: modes of the 3D view that live in files of their own: RP.modes.<name> = { tap(hit, f), grab(hit, f) true when this finger drags something of
     the mode, then drag(f), drop(f), abort(f); labels(label, scr) true: no handles; marks(); tray(t) true: the mode has the tray; stop() for Back }.
     A.setMode('<name>') starts one, A.setMode(null) ends it (edit.js, renderTray, A.back) */
  RP.modes = {};
  const state = (A.state = { screen: 'home', plan: null, res: null, sel: null, tab: 'build', undo: [], redo: [], mode: null, moveAll: false, score: false, zone: false, play: false, busy: false, job: 0, shadeBusy: false, gainJob: 0, gain: null, options: null, sizes: null });
  A.S = PL.mergeDeep(PL.SETTINGS, {});
  const $ = (id) => document.getElementById(id);

  /* ---------- settings ---------- */
  // the additional notes drafted for 5.4, as saved by its Additional notes sheet
  const OLD_POINTS = [
    'Additional charges are added to the project cost and are paid with the design approval payment.',
    'The inverter is planned on the ground floor. An inverter on the terrace is charged \u20b9 ____ extra.',
    'For each floor above G+2, ____ m of cable and conduit is added to the budget.',
    'A convenience fee of \u20b9 ____ is charged for EMI through a bank.',
    'The shortest cable route is assumed. Extra cable for a route the customer asks for is charged separately.',
  ].join('\n');
  A.loadSettings = async function () {
    const s = await RP.store.get('settings5'), was = s ? s.version | 0 : 0;
    A.upgrade(s);
    A.S = PL.mergeDeep(PL.SETTINGS, s || {});
    // 17 (7.0.0): the company's settings come from Arka from now on. The rules this phone worked with until today stay those of the plans made before (RP.cities.settings, S.before);
    // on a new phone they are the app's own, which is what 6.21.0 took there for a plan from Arka
    if (was < 17) { A.S.before = PL.rulesOf(A.S); A.S.version = PL.SETTINGS.version; A.writeSettings(); }
    RP.ui.lastUnit = A.S.unit || 'mm';
  };
  /* settings of an older version brought to today's, step by step: those kept on this phone, and (7.0.0) those of the company, written by a phone with an older app */
  A.upgrade = function (s) {
    // settings kept from before the kit: the structure of a new plan becomes the kit, the rest stays
    if (s && (s.version | 0) < 6) { delete s.structure; s.version = 6; }
    // 5.4: an empty place goes in the middle of the front row (Bharat, 6 Dec); the line beside the
    // company's name is no longer printed; the standard notes become the numbered points of page 2
    if (s && (s.version | 0) < 7) {
      if (!s.emptyAt || s.emptyAt === 'back') s.emptyAt = 'front';
      if (s.company) { delete s.company.tag; if (s.company.notes && String(s.company.notes).trim() && s.company.points == null) s.company.points = s.company.notes; delete s.company.notes; }
      s.version = 7;
    }
    // 5.5: the five points drafted for 5.4 give way to SolarSquare's points 1, 3 and 5 (Bharat, 7 Dec):
    // a list still exactly as drafted is dropped so the new default shows; a list he changed stays
    if (s && (s.version | 0) < 8) {
      if (s.company && s.company.points === OLD_POINTS) delete s.company.points;
      s.version = 8;
    }
    // 6.3.2: units a year as SolarSquare counts them for Uttar Pradesh, 1,310 a kW (Bharat, 8 Dec); a
    // figure someone typed stays
    if (s && (s.version | 0) < 9) {
      if (s.unitsPerKwp == null || s.unitsPerKwp === 1500) s.unitsPerKwp = 1310;
      s.version = 9;
    }
    // 6.6.2: the ZAM kit has the 4 kW set as the hot dip kit has (Bharat, 9 Dec: "where is the 4k.w set");
    // settings saved before keep the list of that day, so the set is put into it
    if (s && (s.version | 0) < 10) {
      const z = s.kit && s.kit.sets && s.kit.sets.zam;
      if (z && Array.isArray(z.sizes) && !z.sizes.includes('2x4') && (!s.kit.sizes || s.kit.sizes['2x4'])) { const i = z.sizes.indexOf('2x5'); z.sizes.splice(i < 0 ? z.sizes.length : i, 0, '2x4'); }
      s.version = 10;
    }
    // 6.13.0: the one kit of the settings becomes his two structure types, ASK 150 Hot dip and ASK 160 ZAM, with
    // every number changed in it before; the default structure of new plans the type of its steel
    if (s && (s.version | 0) < 11) {
      s.types = RP.types.fromKit(s.kit);
      s.typeId = s.structure && s.structure.set === 'zam' ? 'ask-160-zam' : 'ask-150-hdg';
      delete s.kit;
      s.version = 11;
    }
    // 6.13.0 (Bharat, 22:40): the civil block of new plans 240 × 200 × 130; a size someone typed stays
    if (s && (s.version | 0) < 12) {
      const c = s.structure && s.structure.civil;
      if (c && c.l === 300 && c.w === 300 && c.h === 300) s.structure.civil = { l: 240, w: 200, h: 130 };
      s.version = 12;
    }
    // 6.14.1 (Bharat, 16 Dec: "the new dimensions of our civil is l and b = 250mm and height will be 140mm"): the civil
    // block of new plans; a size someone typed stays, and a plan keeps its own
    if (s && (s.version | 0) < 13) {
      const c = s.structure && s.structure.civil;
      if (c && c.l === 240 && c.w === 200 && c.h === 130) s.structure.civil = { l: 250, w: 250, h: 140 };
      s.version = 13;
    }
    // 6.14.2 (Bharat, 11 Dec: "switch it on we can install 4 panels plant too"; "2.yes" to the 4-panel table in ZAM): his
    // two types offer the 4-panel table, not on trial; each number of theirs says where it comes from. A type of his
    // own or a copy keeps what it has
    if (s && (s.version | 0) < 14) { RP.types.upgrade14(s.types); s.version = 14; }
    // 15 (6.16.0): the four sets of his two types offered, and joined into tables of up to 20 panels
    if (s && (s.version | 0) < 15) { RP.types.upgrade15(s.types); s.version = 15; }
    // 16 (6.18.0): the site-cut sizes are Not offered, but the one that is the structure of new plans on this phone
    if (s && (s.version | 0) < 16) {
      const st = s.structure;
      if (st && st.kind && st.kind !== 'prefab') { const k = RP.solar.STRUCTURES.find((x) => Math.abs(x.front - st.front) < 30 && Math.abs(x.back - st.back) < 30); if (k) s.siteCut = Object.assign({}, s.siteCut, { [k.key]: 'stock' }); }
      s.version = 16;
    }
    if (s && (s.version | 0) < 17) s.version = 17;
    // 18 (7.0.0): the notes on where a number of a structure type is from, without names of persons
    if (s && (s.version | 0) < 18) { RP.types.upgrade18(s.types); s.version = 18; }
    return s;
  };
  A.writeSettings = function () { A.S.unit = RP.ui.lastUnit; RP.store.set('settings5', JSON.parse(JSON.stringify(A.S))); };
  // 7.0.0: the company's values stay as the company has them on a phone that may not change them, and go to Arka from the Owner's (company.js)
  A.saveSettings = function () { RP.company.guard(A.S); A.writeSettings(); RP.company.touched(); };
  // 7.0.0: the head of Home and of the login has the name of the app; the logo of the company stands on what the customer gets. In SuryaX Test the word is beside the name
  A.nameTag = () => (RP.testapp && RP.testapp.on ? h('span', { class: 'nm-t', text: 'Test' }) : null);
  // the foot of the login and of the settings: the test app by its name, the version, the developer
  A.about = () => { const v = state.version; return (RP.testapp && RP.testapp.on ? RP.testapp.name + '. ' : '') + (v && v.version ? 'Version ' + v.version + (v.build ? ', build ' + v.build : '') + '. ' : '') + 'Developed by Shravan Chaudhary.'; };

  /* 7.0.0: the screen of the phone stays on while a plan is open (Phone settings, Keep the screen on): with the tape in both hands it locked between two numbers. After ten minutes
     without a touch (an assumption: longer than a walk down and up again) it sleeps as the phone is set. want: a tool that needs it for itself, the camera or a video being made */
  A.awake = (function () {
    const AWAKE = 10 * 60000, wants = new Set();
    let last = Date.now(), on = false, timer = 0;
    const set = (v) => { if (v === on) return; on = v; try { if (root.RoofNative && RoofNative.keepAwake) RoofNative.keepAwake(v); } catch (e) { /* a browser */ } };
    const tick = () => {
      clearTimeout(timer);
      const rest = AWAKE - (Date.now() - last), plan = !!A.S && A.S.awake !== false && state.screen === 'edit' && !document.hidden && rest > 0;
      set(plan || wants.size > 0);
      if (plan) timer = setTimeout(tick, rest + 400);
    };
    return { tick, want: (name, v) => { if (v) wants.add(name); else wants.delete(name); tick(); }, touched: () => { last = Date.now(); if (!on) tick(); }, on: () => on };
  })();

  /* a length for a card: mm, with the feet under it when there is room for them */
  A.len = function (mm, o) {
    if (mm == null || !isFinite(mm)) return h('span', { class: 'ln' }, h('b', { text: '?' }));
    const ft = A.S.feet !== 'pad' && !(o && o.noFeet);
    return h('span', { class: 'ln' }, h('b', { class: 'num', text: U.mm(mm) }), ft ? h('small', { class: 'num', text: U.ft(mm) }) : null);
  };
  A.lenText = (mm) => U.mm(mm) + ' mm' + (A.S.feet !== 'pad' ? ' (' + U.ft(mm) + ')' : '');
  /* 6.3.2: the floor height of the plan open now (its own; a plan made before 6.3.2 takes Company settings),
     and of one of its buildings (its own, else the plan's) */
  A.floorH = () => (state.plan && state.plan.floorH) || A.S.floorH;
  A.fhOf = (b) => (b && b.floorH) || A.floorH();

  /* ---------- the list of plans ---------- */
  A.showHome = async function () {
    stopPlay();
    RP.full.leave();
    if (state.plan) await A.save(true);
    state.plan = null; state.res = null; state.sel = null; state.temp = null;
    state.job++; state.busy = false;     // (7.0.0: a layout that was still being worked out for the plan left ended in a fault of the page)
    RP.store.set('open.plan', null);
    A.edges();
    // 6.0: with Arka's address in the build, nobody gets past the login screen without an Arka login
    if (RP.arka.gate()) return RP.arka.showLogin();
    const from = state.screen;
    state.screen = 'home';
    A.awake.tick();
    $('home').hidden = false; $('edit').hidden = true; $('login').hidden = true;
    await A.drawHome();
    if (from !== 'home' && state.screen === 'home') RP.motion.enter($('homeBody'));
    // the plan just left goes to Arka now, not in a minute
    RP.arka.flush();
    // 6.2: the SuryaX folder of the phone is brought up to date; the first time, it is asked for
    RP.backup.home();
    // 7.0.0: what the Owner has to decide about the company's settings
    setTimeout(RP.settings.ask, 600);
  };
  /* 6.18.1: Home is drawn by home.js (RP.home): the greeting, the sun today, today's site visits, the plans as one
     list with a search and filters. To 6.17.5 this function drew the list: Site visits today, Plans by lead, Plans
     not linked to a lead */
  A.drawHome = function () { return RP.home.draw(); };
  /* 6.17.5: a plan's status on Home, from its last save: { key, cls, text, sub } or null (a plan saved before 6.15.1).
     Draft while measurements are required (with their count), also when a draft was shared; Ready when measured;
     Shared when its design PDF went out as the plan stands, with that day. */
  const dayOf = (t) => new Date(t).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  function planStatus(r) {
    // 6.20.0: what the customer did with the design link comes first: approved, a change requested, opened
    const byLink = RP.linkui && RP.linkui.tagOf(r);
    if (byLink) return byLink;
    const sm = r.summary || {};
    if (sm.state === 'approved') return { key: 'approved', cls: 'ok', text: 'Approved' };
    if (sm.state === 'changed') return { key: 'changed', cls: 'late', text: 'Changed after approval' };
    if (sm.state === 'draft') return { key: 'draft', cls: 'wait', text: 'Draft', sub: sm.to_measure ? sm.to_measure + ' required' : null };
    if (sm.state === 'measured') return r.shared ? { key: 'shared', cls: 'ok', text: 'Shared', sub: dayOf(r.shared) } : { key: 'ready', cls: 'mint', text: 'Ready' };
    return null;
  }
  A.planStatus = planStatus;
  /* 6.17.5: Site visits today, first on Home. The list kept on the phone is shown at once; Arka's answer takes its
     place when it comes. A row: the time, the name, the lead's code and place, and Start plan (no plan of this lead
     on the phone: as New plan, Select lead, this lead) or Open plan (the newest plan of the lead, with its status).
     No visit today: the group is not shown. Arka not reached and the list kept from an earlier day: said so. */
  let visitSeq = 0, visitsGot = { at: 0, by: null, r: null };
  async function drawVisits(el, plans) {
    const my = ++visitSeq, X = RP.arka;
    const stamp = (t) => new Date(t).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
    // quiet: the list kept, drawn while Arka is being asked: it does not say Offline
    const draw = (r, quiet) => {
      if (my !== visitSeq || state.screen !== 'home' || !el.isConnected) return;
      // 6.19.1: not under the parts of Home that are still on their way in
      if (RP.motion.opening.moving()) { setTimeout(() => draw(r, quiet), 150); return; }
      const was = el.hidden ? 0 : el.offsetHeight;
      el.innerHTML = '';
      el.hidden = !(r.list.length || (r.stale && !quiet));
      // the greeting says the next site visit (6.19.1); the group's head is Today, with the count
      RP.home.visits(r.list.map((v) => v.at));
      if (el.hidden) { RP.motion.slide(el, was); return; }
      el.appendChild(h('div', { class: 'lbl hv-h' }, h('span', { text: 'Today' }), h('span', { class: 'hv-d', text: r.list.length + (r.list.length === 1 ? ' site visit' : ' site visits') })));
      if (r.list.length) el.appendChild(h('div', { class: 'g ii', data: { list: 'visits' } }, r.list.map((v) => {
        const l = v.lead, mine = plans.filter((q) => q.leadId === l.id), newest = mine[0] || null, st = newest ? planStatus(newest) : null;
        const tm = new Date(v.at).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' }), m = /^(\d+[:.]\d+)\s*(.*)$/.exec(tm);
        return h('div', { class: 'c hv-c', data: { visit: l.code || '' } },
          h('div', { class: 'hv-t num' }, h('b', { text: m ? m[1] : tm }), h('small', { text: m ? m[2] : '' })),
          h('div', { class: 'm' }, h('div', { class: 't', text: l.name || 'No name' }),
            h('div', { class: 's', text: [l.code, l.area || l.address, v.survey ? 'Survey' : null, st ? st.text : null].filter(Boolean).join(' · ') })),
          newest ? h('button', { class: 'hv-b open', data: { act: 'openplan' }, text: 'Open plan', onclick: () => A.openPlan(newest.id) })
            : h('button', { class: 'hv-b', data: { act: 'startplan' }, text: 'Start plan', onclick: () => X.startFor(l) }));
      })));
      if (r.offline && r.at && !quiet) el.appendChild(h('p', { class: 'cap', data: { visits: r.stale ? 'stale' : 'kept' }, text: 'Offline. Site visits as of ' + stamp(r.at) + '.' }));
      RP.motion.slide(el, was);
    };
    // Home is drawn again with every sync: Arka is asked for the visits once a minute at most
    const me = X.me() && X.me().staff_id;
    if (visitsGot.r && visitsGot.by === me && Date.now() - visitsGot.at < 60000 && navigator.onLine) return draw(visitsGot.r);
    try { draw(await X.visitsToday(true), navigator.onLine); } catch (e) { /* nothing kept */ }
    if (!navigator.onLine) { if (my === visitSeq) RP.home.noVisits(); return; }
    try { const r = await X.visitsToday(false); if (!r.offline) visitsGot = { at: Date.now(), by: me, r }; draw(r); } catch (e) { /* Arka did not answer: the kept list stays */ if (my === visitSeq && state.screen === 'home') RP.home.noVisits(); }
  }
  A.drawVisits = (el, plans) => drawVisits(el, plans);
  A.planRowMenu = (r) => planRowMenu(r);
  function planRowMenu(r) {
    const on = RP.arka.on(), why = RP.arka.rowErr(r.id);
    pick({ title: r.customer || 'This plan', sub: why ? 'Sync failed: ' + why + '.' : null, options: [
      on && !r.lead ? { label: 'Link to lead', icon: 'lead', value: 'link' } : null,
      on && why ? { label: 'Retry sync', icon: 'sync', value: 'retry' } : null,
      { label: 'Duplicate', icon: 'copy', value: 'copy' },
      { label: 'Share the plan file', icon: 'fileout', value: 'file' },
      { label: 'Delete', icon: 'trash', value: 'del', danger: true },
    ].filter(Boolean), onPick: async (v) => {
      if (v === 'open') A.openPlan(r.id);
      if (v === 'link') { await A.openPlan(r.id); RP.arka.pickLead({ title: 'Select lead', onPick: (l) => RP.arka.link(l) }); }
      if (v === 'retry') RP.arka.retry(r.id);
      // 6.11: a copy is another plan of the same customer (and lead), named Plan N
      if (v === 'copy') { const p = await RP.store.loadPlan(r.id); const mates = (await RP.store.listPlans()).filter((x) => (r.leadId ? x.leadId === r.leadId : !x.leadId && x.customer === r.customer)); p.id = PL.newPlan(A.S).id; p.site.title = 'Plan ' + (mates.length + 1); delete p.site.no; await A.numberPlan(p); p.created = p.updated = new Date().toISOString(); await RP.store.savePlan(p); await RP.arka.saved(p); A.showHome(); }
      if (v === 'file') { const p = await RP.store.loadPlan(r.id); RP.share.planFile(p); }
      if (v === 'del') {
        const text = (await RP.arka.deleteText(r.id)) || (r.customer || 'This plan') + ' will be removed from this phone. Share its plan file first if a copy is needed.';
        if (await confirm({ title: 'Delete this plan?', text, yes: 'Delete', danger: true })) { await RP.share.dropPlan(r.id); A.showHome(); }
      }
    } });
  }

  /* ---------- a new plan ---------- */
  /* New plan. With the Arka login the lead comes first (o.lead: picked; o.free: started without a lead). 7.0.0 (the lead's word: "the first tap after New plan must already be useful"):
     with a lead the plan opens at once, on its first step; without one the customer's name and the city are asked, nothing else (adding.js, start). To 6.21.0 a form with a size, floors
     and a facing nobody had measured yet, and four ways to begin */
  A.newPlanSheet = function (o) {
    o = o && typeof o === 'object' && !(typeof Event !== 'undefined' && o instanceof Event) ? o : {};
    if (RP.arka.on() && !o.lead && !o.free) return RP.arka.newPlan();
    return RP.adding.start(o);
  };
  A.newPlan = async function (f, o) {
    const p = PL.newPlan(A.S, { customer: f.customer, mobile: f.mobile, address: f.address, l: f.l, w: f.w, floors: f.floors, measured: !!f.m, faces: f.faces, target: f.kw ? { kw: f.kw } : undefined, city: f.city || undefined });
    // 6.15.1: a facing from the chips of New plan stays to measure
    if (f.faces != null) p.site.facesHow = f.facesHow || 'chip';
    // Prepared by: the person logged in (6.0), else User name of Phone settings
    const me = RP.arka.me();
    p.site.executive = (me && me.name) || A.S.executive || '';
    if (o && o.lead) RP.arka.apply(p, o.lead);
    if (o && o.told) p.told = 1;   // 7.0.0: what the customer said on the phone (PL.untold)
    // 6.9: Company settings, Defaults for new plans, Electrical layout
    if (A.S.elecNew && RP.elec) p.elec = RP.elec.make();
    // 7.0.0: the three steps lead a new plan. Its roof has the usual parapet from the start, grey until it is typed (before, it had none and nothing said so); a high building or a shared
    // terrace has a part of its roof selected
    if (!f.m) {
      p.made = {};
      p.blocks[0].par = { h: A.S.parapetH, t: A.S.parapetT };
      p.used = PL.scopeFor({ floors: f.floors }).scope === 'roof' ? 'part' : 'whole';
      if (p.used === 'part') p.scope = 'roof';
    }
    // 7.0.0: the company's rules of today are written down in the plan: a change in Company settings later is for the plans made after it
    PL.pin(p, A.S, true);
    await A.numberPlan(p);
    await RP.store.savePlan(p);
    await A.openPlan(p.id);
  };
  /* 7.0.0 (the second improvement round): a plan of a lead has its number from the day it is made: one more than the highest there is among those on this phone */
  A.numberPlan = async function (p) {
    if (!p.lead || !(p.lead.id || p.lead.code) || p.site.no) return;
    try {
      const l = (await RP.store.listPlans()).filter((r) => r.id !== p.id && (p.lead.id ? r.leadId === p.lead.id : r.lead === p.lead.code)).sort((a, b) => (a.created < b.created ? -1 : 1));
      p.site.no = Math.max(0, l.length, ...l.map((r) => r.no || 0)) + 1;
    } catch (e) { /* without a number it is counted by its day */ }
  };

  /* ---------- one plan ---------- */
  /* the 3D drawing, started once: when the first plan opens, or (6.18.1) on Home when a plan's picture is to be made */
  /* the loader goes when the 3D view has drawn the plan (two frames), or after 4 s where nothing is drawn */
  A.shown = function (wait) {
    const n0 = SC.ok ? SC.frames() : 0, t0 = Date.now();
    const look = () => { if (!SC.ok || SC.frames() >= n0 + 2 || Date.now() - t0 > 4000) { wait.gone(); return; } SC.request(); requestAnimationFrame(look); };
    requestAnimationFrame(look);
  };
  A.sceneStart = function () {
    if (SC.ok) return true;
    SC.init($('view'));
    if (!SC.ok) return false;
    SC.quality(A.S.quality);
    CAM.init();
    RP.edit.init($('view'));
    return true;
  };
  A.openPlan = async function (id, o) {
    let p = await RP.store.loadPlan(id);
    if (!p) { toast('Plan not found on this phone.'); return A.showHome(); }
    state.temp = null;
    return show(p, o);
  };
  /* 6.3.2: a plan opened without being saved (6.17.3: a sample plan of Training): not in the list of plans, not
     synced, not copied to the SuryaX folder. info: { kind: 'training', id, title, from, back, done } where from is
     the plan that was open, back is what Back returns to (Training at the plan's level) and done holds the exercises
     opened in this session. Its menu and its brief keep a copy as a plan (Duplicate as a new plan). */
  A.openTemp = async function (p, info) {
    if (state.plan && !state.temp) await A.save(true);
    let n = 0;
    while (n++ < 12 && RP.ui.back());   // the sheets of Training
    state.temp = Object.assign({ kind: 'training' }, info || {});
    PL.pin(p, A.S, true);   // (a sample goes by the settings of today, not by those kept for the older plans of this phone)
    return show(p, {});
  };
  A.isTemp = () => !!state.temp;
  /* leaving the plan: a sample plan goes back to where it was opened from */
  A.leave = async function () {
    const t = state.temp;
    if (!t) return A.showHome();
    // nothing of it is saved on the way out (Home saves the plan it leaves)
    stopPlay();
    RP.full.leave();
    clearTimeout(state.saveTimer);
    state.plan = null; state.res = null; state.sel = null;
    state.temp = null;
    state.job++; state.busy = false;
    if (t.from) { await A.openPlan(t.from); if (state.screen !== 'edit') return; }
    else await A.showHome();
    if (t.back) t.back();
  };
  /* the sample plan on the screen kept as a plan of its own */
  A.saveTemp = async function () {
    const t = state.temp, p0 = state.plan;
    if (!t || !p0) return;
    const p = JSON.parse(JSON.stringify(p0));
    p.id = PL.newPlan(A.S).id;
    p.created = p.updated = new Date().toISOString();
    // prepared by the person logged in, as a new plan is
    const me = RP.arka.on() ? RP.arka.me() : null;
    if (!p.site.executive) p.site.executive = (me && me.name) || A.S.executive || '';
    await RP.store.savePlan(p);
    state.temp = null;
    await A.openPlan(p.id);
    toast('Saved as a new plan in the plan list.');
  };
  /* 6.3.2, once after the update: the examples and sample sites the app saved before (each Open the sample
     site made another copy) leave the list, unless one was linked to a lead (Bharat, 8 Dec: "yes") */
  A.cleanOnce = async function () {
    if (await RP.store.get('clean.632')) return;
    try {
      for (const r of await RP.store.listPlans()) {
        if (r.lead) continue;
        const p = await RP.store.loadPlan(r.id);
        if (!p || p.lead) continue;
        const sample = p.site && p.site.customer === 'Divesh Gupta' && p.site.mobile === '98765 43210';
        if (r.id !== 'demo' && !/^example-/.test(r.id) && !sample) continue;
        await RP.share.dropPlan(r.id);
      }
    } catch (e) { console.log('ROOFAPP error clean ' + (e && e.message)); }
    await RP.store.set('clean.632', true);
  };
  async function show(p, o) {
    if (SC.doorsShut) SC.doorsShut();   // 6.21.0: blocks have the same ids in every plan
    // a plan from the app before the blocks (version 4): read into blocks, the old one kept
    if (p.v !== 5) {
      if (!RP.v4 || !p.roof) { toast('Plan format not supported by this version.'); return A.showHome(); }
      try { const q = await RP.v4.convert(p, A.S); q.id = p.id; p = q; } catch (e) { toast('The plan file could not be read.'); return A.showHome(); }
    }
    PL.normalise(p, A.S);
    state.plan = p; state.undo = []; state.redo = []; state.sel = null; state.mode = null; state.tab = 'build'; state.score = false; state.zone = false; state.map = false; state.path = false; state.bestNote = null; state.gain = null; state.options = null; state.sizes = null; state.layoutNote = null; RP.sunmap.reset(); state.seeHouse = false; state.el = null; state.inside = null;
    RP.full.leave();
    state.screen = 'edit'; state.backAt = 0;
    A.awake.touched(); A.awake.tick();
    // (the fourth improvement round: a plan opened while the one before it was still being optimised stayed "being optimised": that work ends with its plan)
    state.layDue = false; clearTimeout(layT); clearTimeout(betT); betJob++; state.better = false; RP.adding.begin(p);
    // 6.17.4: a plan opens with its tray raised, whatever the position was on the plan before it
    state.trayLow = false; trayIs = null; trayDraw();
    // 6.3: the plan open now, so that it opens again if the phone closes the app while it is behind another
    if (!state.temp) RP.store.set('open.plan', p.id);
    // asked for while Home is still on its way in (a lead opened from Arka): the opening ends there
    if (RP.motion.opening.moving()) RP.motion.opening.end();
    $('home').hidden = true; $('edit').hidden = false; $('login').hidden = true;
    // 6.19.1: the loader over the view until the model is drawn. It is on the screen before the work that follows, which
    // holds the page: the 3D drawing started, the site built, the result worked out
    const wait = RP.motion.calm() ? null : RP.motion.screen($('view'), state.temp ? 'Opening sample plan' : 'Opening plan', 'open');
    if (wait) {
      $('ttName').textContent = p.site.customer || p.title || 'Plan'; $('ttSub').textContent = ''; $('ttSub')._key = null;
      $('tray').replaceChildren(RP.motion.cards());
      await RP.motion.painted();
      if (state.plan !== p || state.screen !== 'edit') { wait.gone(true); return; }
    }
    A.sceneStart();
    A.evaluate({ fit: true });
    if (wait) A.shown(wait);
    // a phone that is slow to lay out the screen the first time: draw again once it has
    setTimeout(() => { if (state.screen === 'edit') { SC.resize(); SC.request(); A.edges(); } }, 400);
    RP.picture.load(p);
    // (7.0.0: a roof nobody has entered yet has no tables: they are laid out when its first step is done)
    if (p.made && !p.made.r) { /* the first step */ }
    else if (!p.tables.some((t) => t.ours) && p.solar.target !== undefined) A.placePanels({ quiet: true, noUndo: true });
    else A.gainLater();
    if (A.pendingPic) A.offerPicture(A.pendingPic);
    // 6.17.1: the pictures of the kinds of object, made in the background once the plan is on the screen
    setTimeout(() => { if (state.screen === 'edit' && RP.thumbs) RP.thumbs.warm(); }, 3000);
  };

  /* every change goes through here: a copy for undo, the site worked out again, saved */
  A.change = function (fn, o) {
    o = o || {};
    if (!state.plan) return;
    // 7.0.0: a plan from before it writes down the rules it was made with (this phone's of that day) with its first change, so that it stays the same on every phone
    if (!state.plan.rules) PL.pin(state.plan, A.S);
    const before = JSON.stringify(state.plan), leaning = PL.leaning(state.plan, A.S);
    fn(state.plan);
    // 7.0.0: what is measured from the wall of a headroom, a room or an upper floor goes along when that gets its true size or place
    if (leaning) PL.lean(state.plan, A.S, leaning);
    // 7.0.0: a building at a wall of the house goes with that wall; its floors from the ground stand beside its height over the roof
    PL.keepSides(state.plan, A.S, before); PL.syncAbove(state.plan, A.S);
    // 6.17.0: the mode kept in the plan is a copy of what its tables say (a table of ours locked: 'hand')
    RP.solar.syncMode(state.plan);
    const after = JSON.stringify(state.plan);
    if (before === after) { A.redraw(); return; }
    state.undo.push(before);
    if (state.undo.length > 60) state.undo.shift();
    state.redo = [];
    state.plan.updated = new Date().toISOString();
    state.bestNote = null;
    // 6.17.0: the layout is automatic. Laid out again: the tables that are not locked; a locked table stays
    if (o.placeAgain) { A.evaluate(); A.placePanels({ noUndo: true }); }
    else {
      A.evaluate();
      // tables the app placed that no longer fit are laid out again, round the locked ones
      if (!o.keepPanels && state.res.ours.some((g) => !g.fit.ok && !g.t.locked)) A.placePanels({ quiet: true, noUndo: true, had: state.res.count, note: o.note });
      // 7.0.0: while a new plan is built up the tables are laid out behind it, once the numbers of a thing are in
      else if (o.keepPanels && RP.adding.first1() && state.plan.made.r && layoutKey(state.plan) !== state.laidKey) laySoon();
      else if (!o.keepPanels) betterSoon();
    }
    A.save();
    A.gainLater();
  };
  let layT = 0;
  /* 7.0.0: work in the background stands back while a finger is on the view or a number is being entered: a slice of it begins only between them */
  const hands = () => RP.edit.touching() || RP.ui.typing();
  const between = (off) => new Promise((ok) => { const go = () => (!(off && off()) && hands() ? setTimeout(go, 60) : ok()); setTimeout(go, 0); });
  function laySoon() {
    clearTimeout(layT); state.layDue = true;
    layT = setTimeout(() => {
      if (!state.plan || !state.layDue || state.screen !== 'edit') return;
      if (RP.ui.sheetOpen() || state.mode || RP.edit.dragging() || hands()) { laySoon(); return; }
      A.layNow();
    }, 500);
  }
  /* the tables that are due, now: also when a tab that shows them is opened */
  A.layNow = function () { if (!state.layDue) return; clearTimeout(layT); state.layDue = false; A.placePanels({ quiet: true, noUndo: true }); };
  /* 7.0.0 (the first improvement round: a width typed 4,400 took two panels away, typed back to 4,300 they did not come back, and "Auto, optimised" stood beside it): after a change of the roof, of what stands on
     it or round it, the automatic layout is worked out again behind the plan and taken where it is better: more panels of the size that is asked, or half a percent more units a year (the layout's own NEAR). Not
     where a table is locked: that one is the person's. A plan that is only opened stays as it was sent */
  let betT = 0, betJob = 0;
  // the plan as far as a layout depends on it: without what is only seen or said of a block (its colours and windows, its name, what of it was measured)
  const SAID = ['m', 'look', 'open', 'openings', 'wall', 'finish', 'name', 'how', 'usual', 'dir'];
  const roofKey = (p) => layoutKey(Object.assign({}, p, { blocks: p.blocks.map((b) => { const x = Object.assign({}, b); for (const k of SAID) delete x[k]; return x; }) }));
  const autoNow = (p) => !!p && p.solar.mode !== 'hand' && !p.tables.some((t) => t.ours !== false && t.locked);
  function betterSoon() {
    clearTimeout(betT); betJob++; state.better = false;
    if (!autoNow(state.plan) || !state.plan.tables.some((t) => t.ours !== false) || roofKey(state.plan) === state.laidRoof) return;
    state.better = true;
    betT = setTimeout(() => {
      if (!state.plan || !state.better) return;
      if (state.screen !== 'edit' || state.busy || RP.ui.sheetOpen() || state.mode || RP.edit.dragging() || hands()) { betterSoon(); return; }
      betterNow();
    }, 700);
  }
  async function betterNow() {
    const job = ++betJob, key = roofKey(state.plan), p = PL.clone(state.plan), off = () => job !== betJob || !state.plan || roofKey(state.plan) !== key;
    const count = (q) => { const r = R.evaluate(q, A.S); R.shadeOf(q, A.S, r); return r; };
    let r = null, now = null, next = null;
    try { r = await RP.layout.place(p, A.S, { pause: () => between(off), cancelled: off }); if (r && !off()) { now = count(PL.clone(state.plan)); next = count(p); } } catch (e) { console.log('ROOFAPP error layout ' + (e && e.stack)); r = null; }
    if (job !== betJob || !state.plan) return;
    // the plan went on meanwhile (the numbers of a thing that was just put down) or is being laid out: looked at again. (On a quick phone the work began between two numbers, was given up with the second, and
    // the plan stayed "being optimised" for good)
    if (state.busy || roofKey(state.plan) !== key) { betterSoon(); return; }
    // nothing changes under an open sheet or a finger
    if (r && (RP.ui.sheetOpen() || state.mode || RP.edit.dragging() || hands())) { betterSoon(); return; }
    state.better = false;
    if (!r) return;
    state.laidRoof = key;
    const made = (x) => (x.units != null ? x.units : x.shade ? x.shade.score * x.count : x.count), more = next.count - now.count;
    if (!(next.ours.every((g) => g.fit.ok) && (more > 0 || (more === 0 && made(next) > made(now) * (1 + RP.layout.NEAR))))) return;
    state.plan.tables = state.plan.tables.filter((t) => t.ours === false).concat(p.tables.filter((t) => t.ours !== false));
    took(r); RP.solar.syncMode(state.plan); state.plan.updated = new Date().toISOString();
    if (state.sel && state.sel.kind === 'table' && !state.plan.tables.some((t) => t.id === state.sel.id)) state.sel = null;
    A.evaluate(); A.save(); A.redraw(); A.gainLater();
    const more2 = more <= 0 && next.units != null && now.units != null ? Math.round((next.units - now.units) / 10) * 10 : 0;
    if (more > 0) toast('Layout updated: ' + next.count + ' panels, ' + more + ' more.'); else if (more2 > 0) toast('Layout updated: ' + U.num(more2) + ' units a year more.');
  }
  // what a layout says of itself: the options it weighed, what it could not do, how many panels stand along the wall nearest the south
  function took(r) {
    const p = state.plan;
    if (r.options && !p.solar.sets && autoNow(p)) { state.options = { key: sizeKey(p), list: r.options, done: false }; if (RP.solarui.optionsLater) RP.solarui.optionsLater(); }
    state.turned = r.turned ? { key: sizeKey(p), first: r.turned.first, want: r.want } : null;
    if (Array.isArray(p.la)) { const first = p.tables.find((t) => t.ours !== false); for (const L of p.la) if (L.on !== 'pillar' && first && !p.tables.some((t) => t.id === L.t)) L.t = first.id; }
  }
  A.undo = function () {
    if (!state.undo.length) return;
    state.redo.push(JSON.stringify(state.plan));
    state.plan = JSON.parse(state.undo.pop());
    state.job++; state.busy = false;
    A.evaluate(); A.save();
    A.gainLater();
  };
  A.redo = function () {
    if (!state.redo.length) return;
    state.undo.push(JSON.stringify(state.plan));
    state.plan = JSON.parse(state.redo.pop());
    A.evaluate(); A.save();
    A.gainLater();
  };
  A.save = function (now) {
    clearTimeout(state.saveTimer);
    const p = state.plan;
    if (!p || state.temp) return Promise.resolve();
    // the summary for the list of plans and for Arka goes with the saved copy, not into the plan being
    // worked on; a plan on a lead then goes into the outbox for Arka
    const go = () => {
      const r = state.res;
      let sm = null;
      if (r) { try { sm = RP.doc.summary(p, r); } catch (e) { sm = { kwp: Math.round(r.kwp * 100) / 100, panels: r.count }; } }
      const copy = sm ? Object.assign({}, p, { summary: sm }) : p;
      // 6.2: a copy also goes to the SuryaX folder of the phone, which stays when the app is removed
      return RP.store.savePlan(copy).then(() => { RP.backup.saved(copy); return RP.arka.saved(copy); });
    };
    if (now) return go();
    state.saveTimer = setTimeout(go, 700);
    return Promise.resolve();
  };

  /* ---------- the panels placed by themselves ---------- */
  /* what the placing depends on: the blocks, the direction, the solar settings, existing panels */
  /* 6.17.0: siteKey: the roof and the system without its size and its tables (what Size comparison depends on);
     sizeKey: with the size (the options of Layout options); layoutKey: with the chosen sets and the locked tables */
  // (7.0.0: and the plan's city, the part of the roof in use, the rules it is worked out by)
  const rulesKey = (p) => { const S = RP.cities.settings(p, A.S); return PL.RULES.map((k) => S[k]); };
  const siteKey = (p) => JSON.stringify([p.site.cityId || 0, rulesKey(p), p.scope || 0, p.use || 0, p.blocks, p.site.faces, p.solar.watt, p.solar.L, p.solar.W, p.solar.gap, p.solar.structure, p.solar.kit || null, p.solar.facing, p.solar.wallGap, p.solar.itemGap == null ? 0 : p.solar.itemGap, p.tables.filter((t) => t.ours === false)]);
  const sizeKey = (p) => siteKey(p) + JSON.stringify(p.solar.target === undefined ? 0 : p.solar.target);
  const layoutKey = (p) => sizeKey(p) + JSON.stringify([p.solar.sets || null, p.tables.filter((t) => t.ours !== false && t.locked)]);
  A.siteKey = () => (state.plan ? siteKey(state.plan) : '');
  A.sizeKey = () => (state.plan ? sizeKey(state.plan) : '');
  A.placePanels = async function (o) {
    o = o || {};
    const job = ++state.job;
    state.busy = true;
    A.redraw();
    await new Promise((r) => setTimeout(r, 30));
    if (job !== state.job) return;
    const before = JSON.stringify(state.plan), key = layoutKey(state.plan);
    const p = JSON.parse(before);
    let r;
    try { r = await RP.layout.place(p, A.S, { pause: () => between(() => job !== state.job), cancelled: () => job !== state.job }); } catch (e) { console.log('ROOFAPP error layout ' + (e && e.stack)); r = null; }
    if (job !== state.job) return;
    state.busy = false;
    if (!r) { A.redraw(); return; }
    // the site changed while the panels were being placed: place them again for the site as it is now
    if (layoutKey(state.plan) !== key) { A.placePanels(o); return; }
    if (!o.noUndo) { state.undo.push(before); state.redo = []; }
    // 6.17.0: the card of a table stays open when its table is laid out again (a new size on its card): the new table
    // of the same size, else the one in its place in the list
    const selT = state.sel && state.sel.kind === 'table' ? state.plan.tables.find((t) => t.id === state.sel.id) : null, selAt = selT ? state.plan.tables.filter((t) => t.ours !== false).indexOf(selT) : -1;
    state.plan.tables = state.plan.tables.filter((t) => t.ours === false).concat(p.tables.filter((t) => t.ours !== false));
    state.laidKey = key; state.laidRoof = roofKey(state.plan);
    if (selT && selT.ours !== false && !state.plan.tables.some((t) => t.id === selT.id)) { const ours = state.plan.tables.filter((t) => t.ours !== false), nt = ours.find((t) => t.size && t.size === selT.size) || ours[selAt] || null; state.sel = nt ? { kind: 'table', id: nt.id } : null; }
    RP.solar.syncMode(state.plan);
    state.plan.updated = new Date().toISOString();
    // 6.17.0: the options the layout weighed, for Layout options (kept for this roof and size). 6.7: an LA on a table that is gone goes to the first table, at the same purlin end
    took(r);
    if (state.sel && state.sel.kind === 'table' && !state.plan.tables.some((t) => t.id === state.sel.id)) state.sel = null;
    A.evaluate(); A.save();
    // 6.17.0: what the layout could not do is said in the Layout cell of the Solar tab, not in a message that leaves
    state.layoutNote = r.why ? { ver: state.plan.updated, text: r.why } : null;
    if (r.why && !o.quiet && state.tab !== 'solar') toast(r.why);
    else if (o.had && state.res.count < o.had) toast('Layout updated: ' + state.res.count + (state.res.want !== Infinity ? ' of ' + state.res.want : '') + ' panels, ' + (o.note || (o.had - state.res.count) + ' fewer') + '.');
    A.redraw();
    A.gainLater();
  };

  /* 6.17.0 (the eighth paper, A3): what Optimise would gain, worked out in the background whenever a table of ours is
     locked or does not fit: the locked tables at their optimised positions (RP.layout.best on a copy), counted with the
     shade. state.gain = { ver, ids, tables, units (a year, more), dec (fewer panels shaded on 21 December), fit (a table
     that does not fit would) }. Nothing on the pill of the view; a change to the plan ends it. */
  A.gainLater = function () {
    clearTimeout(state.gainTimer);
    const run = ++state.gainJob;
    if (!state.plan || !state.res) { state.gain = null; return; }
    const ids = state.res.ours.filter((g) => g.t.locked || !g.fit.ok).map((g) => g.id);
    if (!ids.length) { state.gain = null; return; }
    if (state.gain && state.gain.ver === state.plan.updated) return;
    state.gain = null;
    state.gainTimer = setTimeout(async () => {
      if (run !== state.gainJob || !state.plan || state.busy || RP.edit.dragging()) { if (run === state.gainJob && state.plan) A.gainLater(); return; }
      const ver = state.plan.updated, plan = PL.clone(state.plan), stop = () => run !== state.gainJob || !state.plan || state.plan.updated !== ver;
      state.gainBusy = true;
      let g = null;
      try {
        const r = await RP.layout.best(plan, A.S, { ids, pause: () => between(stop), cancelled: stop });
        if (r && !stop()) {
          const r0 = R.evaluate(plan, A.S); R.shadeOf(plan, A.S, r0);
          for (const x of r.tables) { const t = plan.tables.find((y) => y.id === x.id); if (t) Object.assign(t, { on: x.on, cx: x.cx, cy: x.cy, az: x.az, skip: x.skip }, x.size ? { size: x.size } : {}); }
          const r1 = R.evaluate(plan, A.S); R.shadeOf(plan, A.S, r1);
          const bad0 = r0.ours.filter((q) => !q.fit.ok).length, bad1 = r1.ours.filter((q) => !q.fit.ok).length;
          g = { ver, ids, tables: r.moved ? r.tables : [], units: r.moved ? Math.round(r1.units - r0.units) : 0, dec: r.moved ? r0.shade.decPanels - r1.shade.decPanels : 0, fit: r.moved ? bad0 > bad1 : false, bad: bad0, why: r.why || '' };
        }
      } catch (e) { console.log('ROOFAPP error gain ' + (e && e.stack)); }
      if (run !== state.gainJob) return;
      state.gainBusy = false;
      if (stop()) return;
      state.gain = g;
      A.redraw();
    }, 500);
  };
  /* is there a gain worth a command (the eighth paper, A3; open point 367: 10 units a year) */
  A.gainOf = function () {
    const g = state.gain;
    if (!g || !state.plan || g.ver !== state.plan.updated || !g.tables.length) return null;
    return g.fit || g.units >= 10 || g.dec > 0 ? g : null;
  };

  /* 6.16.0: a search on a copy of the plan (Best position, a new table), with what it does on the pill of the view; null
     when the plan changed meanwhile or another began. fn({ plan, pause, cancelled }) */
  A.job = async function (text, fn) {
    const job = ++state.job, keyOf = () => layoutKey(state.plan) + JSON.stringify(state.plan.tables), key = keyOf();
    state.busy = text || true;
    A.redraw();
    await new Promise((r) => setTimeout(r, 30));
    if (job !== state.job) return null;
    let r = null;
    try { r = await fn({ plan: PL.clone(state.plan), pause: () => new Promise((ok) => setTimeout(ok, 0)), cancelled: () => job !== state.job }); } catch (e) { console.log('ROOFAPP error search ' + (e && e.stack)); }
    if (job !== state.job) return null;
    state.busy = false;
    if (!state.plan || keyOf() !== key) { A.redraw(); return null; }
    A.redraw();
    return r;
  };

  /* ---------- working out and drawing ---------- */
  const SCORE = (s) => (s >= 0.95 ? '#43A047' : s >= 0.85 ? '#F2B530' : s >= 0.75 ? '#EF8D2F' : '#E5484D');
  A.scoreColor = SCORE;
  function tint(g, p) {
    if (!g.ours) return null;
    if (!g.fit.ok) return '#E5484D';
    if (!state.score || !state.res || !state.res.shade) return null;
    const list = state.res.shade.panels.get(g.id) || [];
    const x = list.find((q) => q.i === p.i);
    return x ? SCORE(x.score) : null;
  }
  /* how the 3D view is drawn now: see-through panels, colours by sun, empty places, the shade zone;
     in the Steel view a worker stands under the panels for scale */
  function sceneOpts(res) {
    // 6.5: Add or remove panels shows the empty places of all our tables (a panel goes from one to another)
    // 6.9: Inside view (a storey cut open), the cable picked (bold, the others faint)
    const elec = !!(res && res.elec), elSel = elec && state.sel && state.sel.kind === 'cable' ? state.sel.id : null;
    return { see: state.steel || state.map, map: state.map, path: state.path, elec, elSel, inside: elec && state.inside ? state.inside : null, floorH: A.floorH(), seeHouse: !!(state.seeHouse && res && res.elec), tint, showEmpty: state.mode === 'panels' && state.sel && state.sel.kind === 'table' ? RP.edit.panelTables() : null, zone: state.zone ? { extra: 3000 } : null, person: state.steel && res ? RP.views.personSpot(res, 'under') : null };
  }
  /* 7.0.0: the settings of the plan that is open: those of the phone with the sun and the units of its city (RP.cities) */
  A.PS = () => (state.plan ? RP.cities.settings(state.plan, A.S) : A.S);
  /* 7.0.0: the site as it is drawn: without the tables while the roof is built up under them (RP.adding.hide). sceneSync: drawn again when that has changed */
  function draw(res) {
    const bare = RP.adding.hide();
    state.noTables = bare;
    // panels that stand there already are part of the roof
    SC.build(bare ? Object.assign({}, res, { tables: res.tables.filter((g) => !g.ours), ours: [], la: [] }) : res, state.plan, sceneOpts(res));
  }
  A.sceneSync = function () { if (state.res && !!state.noTables !== RP.adding.hide()) { draw(state.res); A.sunNow(); if (RP.sunmap) RP.sunmap.update(); } };
  A.evaluate = function (o) {
    o = o || {};
    if (!state.plan) return;
    let res;
    try { res = R.evaluate(state.plan, A.S); } catch (e) { console.log('ROOFAPP error evaluate ' + (e && e.stack)); return; }
    // the shade from before stays on show until it is counted again, if nothing moved
    const was = state.res && state.resOf && state.resOf.id === state.plan.id && !o.fit ? state.res : null;
    state.res = res; state.resOf = state.plan;
    if (state.sel && ((state.sel.kind === 'block' && !res.W.by.has(state.sel.id)) || (state.sel.kind === 'table' && !res.tables.some((g) => g.id === state.sel.id)) || (state.sel.kind === 'la' && !(res.la || []).some((L) => L.id === state.sel.id && !L.none)) || (state.sel.kind === 'part' && !(res.elec && res.elec.parts.some((P) => P.id === state.sel.id && P.at && !P.gone))) || (state.sel.kind === 'cable' && !(res.elec && res.elec.cables.some((c) => c.id === state.sel.id))))) { state.sel = null; if (state.mode !== 'elec') state.mode = null; }
    // 6.8: the Electrical layout switched off (Undo, the plan's menu) ends its placing or laying
    if (state.mode === 'elec' && !res.elec) { state.mode = null; state.el = null; }
    CAM.setWorld(res.W);
    draw(res);
    A.sunNow();
    // 7.0.0: a thing that was just added rises in its place (scene.js, SC.rise); a layout made anew does not
    if (was) { const new1 = (a, b) => { const had = new Set(a.map((x) => x.id)), l = b.filter((x) => !had.has(x.id)); return b.length === a.length + l.length ? l : []; }, B1 = new1(was.W.list, res.W.list), T1 = new1(was.tables, res.tables); if (B1.length + T1.length && B1.length < 7 && T1.length < 2 && !B1.includes(res.W.house)) SC.rise(B1.map((w) => 'b:' + w.id).concat(T1.map((g) => 't:' + g.id))); }
    if (o.fit) RP.views.go({ now: true });
    A.redraw();
    A.scheduleShade();
    if (RP.sunmap) RP.sunmap.update();
  };
  /* our house and what is close to it. o.around: that much ground all round the house, whatever stands
     there. The flat plan (Top, Trace) needs it: a 3D view shows the ground past the box by itself, a
     plan straight down shows only the box. */
  function fitBox(W, o) {
    const H = W.house;
    if (!H) return W.bb;
    const b = H.bb.slice(), ring = o && o.around;
    if (ring) return [b[0] - ring, b[1] - ring, b[2] + ring, b[3] + ring];
    const pad = 3500;
    return [Math.max(W.bb[0], b[0] - pad), Math.max(W.bb[1], b[1] - pad), Math.min(W.bb[2], b[2] + pad), Math.min(W.bb[3], b[3] + pad)];
  }
  A.fitBox = (o) => (state.res ? fitBox(state.res.W, o) : null);
  // the flat plan of the Top button and of a link with view=top
  A.topBox = () => A.fitBox({ around: 3500 });
  A.scheduleShade = function () {
    clearTimeout(state.shadeTimer);
    // 7.0.0: while a new plan is built up there are no tables to shade: counted when they are laid out (setTab)
    if (RP.adding.first1() && state.tab === 'build') { state.shadeDue = false; return; }
    state.shadeDue = true;
    state.shadeTimer = setTimeout(A.shadeNow, 260);
  };
  A.shadeNow = function () {
    const res = state.res;
    if (!res || !state.plan || RP.edit.dragging() || RP.ui.typing()) { if (res) A.scheduleShade(); else state.shadeDue = false; return; }
    clearTimeout(state.shadeTimer);
    state.shadeDue = false;
    try { R.shadeOf(state.plan, A.S, res); } catch (e) { console.log('ROOFAPP error shade ' + (e && e.stack)); return; }
    if (state.score) draw(res);
    A.redraw();
    settle(res);
    // the units a year and the solar access are in the summary Arka keeps
    if (state.plan.lead) A.save();
  };
  A.rebuild = function () { if (state.res) draw(state.res); RP.edit.refresh(); };

  /* 7.0.0: after the shade of 21 December the whole year (the main line, RP.report.mainLine), then the numbers that have to be measured (RP.report.pending), in slices between the
     frames: nothing of it runs while a finger is on the view. A change of the plan ends it: it begins again with the new result */
  let settleJob = 0;
  function settle(res) {
    const job = ++settleJob, p = state.plan, off = () => job !== settleJob || state.res !== res || state.plan !== p;
    const pause = () => between(off);
    (async () => {
      await pause();
      if (off()) return;
      if (res.year === undefined) { const y = res.count ? await SH.yearCheckLater(res.W, res.tables, A.PS(), { pause, cancelled: off }) : null; if (off()) return; R.yearSet(p, A.S, res, y); if (!state.busy) A.redraw(); }
      // 7.0.0: and what a floor planned on an upper floor of ours will take
      if (res.planned === undefined && res.W.list.some(PL.planned)) { await pause(); if (off()) return; R.plannedOf(p, A.S, res); if (!state.busy) A.redraw(); }
      if (!res.pending) { await R.pendingLater(p, A.S, res, { pause, cancelled: off }); if (off()) return; A.redraw(); }
      // the main line and the numbers to measure are in the summary kept with the plan (Home, Arka): written once more now that they are known
      A.save();
    })().catch((e) => console.log('ROOFAPP error settle ' + (e && e.stack)));
  }
  // the year of the plan as it is, at once where something needs it (Send, a picture)
  A.mainLine = (now) => { if (!state.plan || !state.res) return null; if (now && state.res.shade) R.yearOf(state.plan, A.S, state.res); return R.mainLine(state.plan, A.S, state.res); };

  /* ---------- 6.6: the annual shade analysis ---------- */
  /* Every day of the year, every 10 minutes (RP.shade.yearShade), for the plan as it is: worked out in
     short slices so the phone stays usable, and kept until the site or the panels change. Then the things
     whose height is not sure (counted floors, by phone, traced) are made taller by what they may be off
     by: what would shade the panels only then is listed as possible shade (y.may), to be measured. */
  const yearKey = (p) => { const S = RP.cities.settings(p, A.S); return JSON.stringify([p.blocks, p.tables, p.site.faces, p.solar, p.floorH || 0, A.S.floorH, S.checkFrom, S.checkTo, S.location, p.scope || 0, p.use || 0, p.la === undefined ? 'la' : p.la]); };
  A.year = function () {
    const p = state.plan, res = state.res;
    // (7.0.0: only with the result of this plan: for two frames while a plan opens the one on hand is still that of the plan before)
    if (!p || !res || state.busy || state.resOf !== p) return Promise.resolve(null);
    const key = yearKey(p);
    if (state.year && state.year.key === key) return state.year.promise;
    const job = { key, data: null };
    state.year = job;
    const cancelled = () => state.year !== job, pause = () => between(cancelled);
    job.promise = (async () => {
      await pause();
      if (cancelled()) return null;
      try {
        const y = await SH.yearShade(res.W, res.tables, A.PS(), { pause, cancelled });
        if (!y || cancelled()) return null;
        const name = (id) => R.shadeName(res.W, res.tables, id);
        for (const o of y.objects.concat(y.whole)) o.name = name(o.id);
        const up = (w) => (w.own ? 0 : PL.HOW_ERR[w.b.how || (w.b.floors ? 'floors' : 'typed')] || 0);
        const unsure = res.W.list.filter((w) => up(w) >= 300);
        y.may = [];
        if (unsure.length) {
          const z = await SH.yearShade(res.W, res.tables, A.PS(), { pause, cancelled, boost: up, only: unsure.map((w) => w.id) });
          if (cancelled()) return null;
          const seen = new Set(y.objects.map((o) => o.id));
          for (const o of (z && z.objects) || []) if (!seen.has(o.id)) { const w = res.W.by.get(o.id); o.name = name(o.id); o.up = w ? up(w) : 0; y.may.push(o); }
        }
        job.data = y;
        return y;
      } catch (e) { console.log('ROOFAPP error year ' + (e && e.stack)); return null; }
    })();
    return job.promise;
  };
  /* the analysis of the plan as it is now, if it is already worked out (else null) */
  A.yearNow = () => (state.year && state.plan && state.year.data && state.year.key === yearKey(state.plan) ? state.year.data : null);

  /* the sun at the plan's day and time */
  A.sunNow = function () {
    if (!state.plan || !state.res) return;
    // 7.0.0: while a new plan is built up (no table stands yet) the roof is lit by the sun of 21 March, 11 am: at 10 am in December the parapet's shadow lay over the places where the
    // things go. The plan's own day and time are untouched, and are back with the tables
    const v = state.noTables && RP.adding.first1() ? { day: '3-21', time: 11 } : state.plan.view;
    SC.setSun(SH.sunAt(A.PS().location, state.res.W.faces, v.day, v.time));
    if (RP.sunmap) RP.sunmap.sun();
  };
  A.setTime = function (hours) { state.plan.view.time = hours; A.sunNow(); A.redraw('sun'); A.save(); };
  A.setDay = function (key) { state.plan.view.day = key; const d = SH.daylight(A.PS().location, key); state.plan.view.time = Math.max(d.rise + 0.25, Math.min(d.set - 0.25, state.plan.view.time)); A.sunNow(); A.redraw(); A.save(); };
  function stopPlay() { if (state.play) { state.play = false; cancelAnimationFrame(state.playRaf); } }
  A.play = function (on) {
    stopPlay();
    if (!on || !state.plan) { A.redraw('sun'); return; }
    state.play = true;
    // the day is watched from the best angle, a little higher, whatever the screen showed before
    // 6.16.0: with the sun's path on, from where the arc is seen
    if (state.path && RP.sunmap.path()) RP.sunmap.pathView(); else RP.views.go({ play: true });
    const d = SH.daylight(A.PS().location, state.plan.view.day);
    if (state.plan.view.time >= d.set - 0.3) state.plan.view.time = d.rise + 0.1;
    let last = performance.now();
    const tick = (now) => {
      if (!state.play) return;
      const dt = (now - last) / 1000; last = now;
      let t = state.plan.view.time + dt * 1.1;
      if (t >= d.set - 0.1) { t = d.set - 0.1; state.plan.view.time = t; A.sunNow(); stopPlay(); A.redraw('sun'); return; }
      state.plan.view.time = t;
      A.sunNow(); A.redraw('sun');
      state.playRaf = requestAnimationFrame(tick);
    };
    state.playRaf = requestAnimationFrame(tick);
    A.redraw('sun');
  };

  /* ---------- picking ---------- */
  A.select = function (sel, o) {
    if (state.mode === 'trace') return;
    const same = (a, b) => a && b && a.kind === b.kind && a.id === b.id;
    if (!same(sel, state.sel) && state.mode && state.mode !== 'trace') { const was = state.mode; state.mode = null; if (was === 'add') RP.adding.modeOff(); if (was === 'panels') A.rebuild(); }
    // 7.0.0: a thing just placed has the objects under it, not its card, until it is picked again
    state.bare = sel && o && o.bare ? sel.id : null;
    // 6.14.2: a refusal said in a card is for the thing picked then
    if (!same(sel, state.sel)) state.note = null;
    // 6.9: a cable picked is drawn bold and the others faint: the scene again when that changes
    const cab = (x) => (x && x.kind === 'cable' ? x.id : null), again = cab(sel) !== cab(state.sel);
    state.sel = sel || null;
    // 6.21.0: the door of the stair room or the gate that is picked stands open while it is, as the plan has it
    if (SC.doorsOf) SC.doorsOf(sel && sel.kind === 'block' ? sel.id : null);
    if (sel && !(o && o.view)) RP.full.leave();
    // 6.17.4: selected from a list, a pill or a step: its card is what was asked for, so a lowered tray is raised.
    // Selected on the model (o.view): the tray stays where the person put it
    if (sel && state.trayLow && !(o && o.view)) trayTo(false, true);
    if (again) A.rebuild(); else A.sceneSync();
    A.redraw();
    // 6.16.0: the best position on the Sun map is that of the table picked
    if (state.map) RP.sunmap.update(true);
  };
  A.block = (id) => state.res && state.res.W.by.get(id);
  A.table = (id) => state.res && state.res.tables.find((g) => g.id === id);
  // 6.7: the lightning arrester, where it stands
  A.la = (id) => state.res && (state.res.la || []).find((L) => L.id === id && !L.none);
  A.setTab = function (t) {
    RP.full.leave();
    // 6.17.4: a tab asked for shows its tray: a lowered tray is raised
    if (state.trayLow) trayTo(false, true);
    state.tab = t;
    if (state.sel && t !== 'build' && state.sel.kind === 'block') state.sel = null;
    if (state.sel && t === 'build' && (state.sel.kind === 'table' || state.sel.kind === 'la')) state.sel = null;
    // 6.8: the parts and cables of the Electrical layout are picked in its own tab
    if (state.sel && t !== 'elec' && (state.sel.kind === 'part' || state.sel.kind === 'cable')) { const cab = state.sel.kind === 'cable'; state.sel = null; if (cab) A.rebuild(); }
    // 6.9: Inside view belongs to the Electrical tab: the roof and the panels come back on any other
    if (t !== 'elec' && state.inside) { state.inside = null; A.rebuild(); }
    if (state.mode === 'elec' && t !== 'elec') state.el = null;
    state.mode = state.mode === 'trace' ? 'trace' : null;
    if (state.add) RP.adding.modeOff();
    state.bare = null;
    if (t !== 'build') A.layNow();
    if (t !== 'build' && state.res && !state.res.shade && !state.shadeDue) A.scheduleShade();
    A.sceneSync();
    A.redraw();
  };
  A.setMode = function (m) { const was = state.mode; state.mode = m; if (m) RP.full.leave(); if (m && state.trayLow) trayTo(false, true); if (was === 'add' && m !== 'add') RP.adding.modeOff(); if (was === 'panels' || m === 'panels') A.rebuild(); else A.sceneSync(); A.redraw(); };

  /* ---------- 6.17.4: the tray's two positions (the eighth paper, 5 C; board 5) ----------
     The tray has a handle. Raised, it is the tray of the tab or the card of what is selected, as before, and the 3D
     view keeps the height it had. Lowered, it is one line, the results (panels, kWp, units a year*, solar access),
     the same in every tab, and the view has the rest of the screen. A tap on the handle or a drag of it changes the
     position. Raised by: a tab, a mode that works in the tray (Trace, Draw), a card asked for from a list, a pill or
     a step, and the number pad (it stands where the tray and the tabs are, so the view is the window it leaves).
     Not by a tap on the model: board 5, a table is selected and moved with the whole roof in view. It never moves
     while a finger is on the roof. The camera eases to the new window after the tray has moved. */
  function trayTo(low, quiet) {
    low = !!low;
    if (!!state.trayLow === low) return;
    const on = state.screen === 'edit', s0 = SC.size(), a0 = s0[1] > 1 ? s0[0] / s0[1] : 0, from = on ? $('trayHandle').getBoundingClientRect().top : 0, line = low ? null : $('trayStrip').firstChild;
    state.trayLow = low;
    // 6.19.0: a new window begins with the view's bar folded and nothing opened over it
    clearTimeout(barT); barOpen = false; pillUntil = 0;
    trayDraw(); barDraw(); pillDraw();
    if (!on) return;
    // 7.0.0: the tray goes there (motion.js). The window of the view is the new one from the first moment, for a tap and for the camera; while the tray comes up the drawing reaches under it
    const way = RP.motion.tray(from, line, () => SC.over(0));
    if (way < 0) SC.over(-way); else SC.resize();
    CAM.window(a0, s0[1]);
    A.edges();
    if (!quiet) { RP.edit.refresh(); }
  }
  function trayDraw() {
    const low = !!state.trayLow, el = $('edit'), hd = $('trayHandle'), strip = $('trayStrip');
    el.classList.toggle('low', low);
    hd.setAttribute('aria-label', low ? 'Expand' : 'Collapse');
    strip.hidden = !low;
    strip.innerHTML = '';
    if (low && state.res) strip.appendChild(RP.solarui.strip());
    // "*Estimate" on the handle's line while the results stand right under it: lowered, or on the Solar tab itself
    $('trayNote').hidden = !(state.res && state.res.count && !RP.solarui.noUnits(state.res) && (low || (state.tab === 'solar' && !state.sel && !state.mode)));
  }
  A.trayLow = (v) => (v == null ? !!state.trayLow : trayTo(v));

  /* ---------- 6.19.0: more of the 3D view (Bharat, 24 Dec, 22:08) ----------
     "when in full view mode can we have option like the sidebar can be pushed to side into a small bar and we can also
     extend it by default it pushes down to side": the view's bar (3D, Plan, Structure, Irradiance) is a tab at the edge
     of the screen; the tab opens it. 7.0.0 (27 Dec: "While building, controls fold away when not needed"): so with the
     tray raised too. A choice folds it a moment later, a finger that moves the view at once. */
  let barOpen = false, barT = 0;
  function barTo(open) { clearTimeout(barT); if (barOpen === open) return; barOpen = open; barDraw(); RP.edit.refresh(); }
  const barDone = () => { clearTimeout(barT); barT = setTimeout(() => barTo(false), 900); };
  function barDraw() {
    $('viewBar').classList.toggle('folded', !barOpen);
    $('viewBar').setAttribute('aria-hidden', barOpen ? 'false' : 'true');
    $('barTab').hidden = barOpen;
    // a layer that is on is told on the tab
    $('barTab').classList.toggle('on', !barOpen && !!(state.steel || state.map));
  }
  A.viewBar = (v) => (v == null ? barOpen : barTo(!!v));
  /* "when building and doing solar i wanna see that shadeow free line but when needed coz i want the view more while
     building and all in half mode": with the tray raised the line at the foot of the view (shadow-free, 2 panels shaded,
     a table that does not fit) is a round mark: a green tick, an amber sign with the number of panels shaded, a red
     sign. A tap opens the line, a tap on the line goes where it went before; it folds by itself after 4 s, or when a
     finger moves the view. It opens by itself for 3.5 s when a change turns the result (shadow-free to shaded, a table
     that no longer fits). With the tray lowered there is room: the line stands. */
  let pillUntil = 0, pillTimer = 0, pillWas = { id: null, kind: '' };
  function pillOpen(ms) { pillUntil = Date.now() + ms; clearTimeout(pillTimer); pillTimer = setTimeout(() => { if (state.screen === 'edit') pillDraw(); }, ms + 30); }
  function pillDraw() {
    const p = state.plan, res = state.res, pill = $('statePill');
    if (!p) return;
    // the shade being counted again after a change: the mark stays, paler, for that moment
    if (!state.busy && res && res.count && (!res.shade ? state.shadeDue : res.year === undefined) && pillWas.id === p.id && pill.classList.contains('mini') && !res.issues.some((i) => i.level === 'stop' && i.ref && i.ref.table)) { pill.classList.add('wait'); return; }
    pill.innerHTML = '';
    pill.className = 'pill';
    pill.removeAttribute('data-busy');
    pill.onclick = null;
    let kind = '', icon1 = '', text = '', go = null, n = '';
    // work in progress: its small loader, panels changing places for a layout, a table looking for its place for a position
    if (state.busy) { pill.className = 'pill sum'; pill.dataset.busy = '1'; pill.append(RP.motion.mark(/position/.test(state.busy) ? 'seek' : 'roof', typeof state.busy === 'string' ? state.busy : 'Calculating layout')); }
    else if (res) {
      const stop = res.issues.find((i) => i.level === 'stop' && i.ref && i.ref.table), rev = RP.adding.hide() ? [] : R.toReview(res);
      // 7.0.0: a fault of the design comes before its shade, which the numbers of the Solar tab say as well
      if (!stop && rev.length && res.count) { const i = rev[0]; kind = 'need'; icon1 = 'alert'; text = i.short + (rev.length > 1 ? ' · ' + (rev.length - 1) + ' more' : ''); go = () => (rev.length > 1 ? RP.share.checks() : A.select(i.ref.door || i.ref.dish ? { kind: 'block', id: i.ref.door ? i.ref.block : i.ref.dish } : { kind: 'table', id: i.ref.table })); }
      else if (stop) { kind = 'warn'; icon1 = 'alert'; text = stop.short || stop.text; go = () => A.select({ kind: 'table', id: stop.ref.table }); }
      else if (res.shade && res.count) {
        // 7.0.0: the whole year for the plan's city (RP.report.mainLine): the most panels in shade on any one day, and the days with any
        const L = A.mainLine();
        if (L && L.state === 'wait') { /* a moment: the days of the year are being gone through */ }
        // 6.15.1 (the seventh paper, P3): with nothing entered round the house, a clear result says nothing yet
        else if (L && L.state === 'ok' && A.aroundOpen()) { kind = 'open'; icon1 = 'info'; text = 'Surroundings not entered'; go = () => RP.build.aroundAsk(); }
        else if (L) { const d = L.n; kind = d ? 'need' : 'ok'; icon1 = d ? 'alert' : 'done'; n = d ? d + '/' + res.count : ''; text = L.text; go = () => A.setTab('sun'); }
      }
    }
    if (kind) {
      // a change that turned the result opens the line for a moment (a plan just opened: only a fault does)
      const was = pillWas.id === p.id ? pillWas.kind : null;
      if (!state.trayLow && kind !== was && (was || kind === 'warn')) pillOpen(3500);
      pillWas = { id: p.id, kind };
      const mini = !state.trayLow && Date.now() >= pillUntil;
      pill.className = 'pill ' + (kind === 'open' ? 'need' : kind) + (mini ? ' mini' : '');
      pill.setAttribute('aria-label', text);
      // (7.0.0, the third improvement round: the sign of a warning with a 2 beside it read as two warnings: folded, the panels in shade are a panel and "2/7")
      pill.append(ic(mini && n ? 'panel' : icon1, mini ? 21 : 17, null, true));
      if (mini) { if (n) pill.append(h('b', { class: 'num', text: n })); }
      else pill.append(h('span', { text }));
      pill.onclick = mini ? () => { pillOpen(4000); pillDraw(); } : () => { pillUntil = 0; go(); };
    } else pill.removeAttribute('aria-label');
    // 6.3: with nothing to say (the shade still being counted, no panels yet) the pill is not shown: an
    // empty white pill read as a button that does nothing
    pill.hidden = !pill.childNodes.length;
  }
  /* a finger moves the view: what was opened over it folds */
  function viewMoved() {
    if (state.screen !== 'edit') return;
    if (barOpen) barTo(false);
    if (!state.trayLow && Date.now() < pillUntil) { pillUntil = 0; pillDraw(); }
  }

  /* the line under the name in the top bar: with the address where the whole of it has room, without it on a narrow phone (to 6.21.0 it ended in dots) */
  function subLine(text, more) {
    const el = $('ttSub'), key = text + more + '|' + root.innerWidth;
    if (el._key === key && el.clientWidth) return;
    el.textContent = text + more; el._key = key;
    if (more && el.scrollWidth > el.clientWidth + 1) el.textContent = text;
  }
  /* ---------- the screen ---------- */
  A.redraw = function (part) {
    if (state.screen !== 'edit' || !state.plan) return;
    const p = state.plan, res = state.res;
    // 6.3.2: a plan that is not saved says so (6.17.3: a sample plan of Training, named by its title)
    const t = state.temp;
    $('ttName').textContent = t ? t.title || 'Sample plan' : p.site.customer || 'New plan';
    // 7.0.0: while a new plan is built up no table is in sight and none is counted: the system asked for and its city
    const first = RP.adding.first1() && state.tab === 'build';
    subLine(t ? 'Sample plan · Not saved' : first ? [p.solar.target && p.solar.target.kw ? p.solar.target.kw + ' kW' : '', p.site.city || '', p.told ? 'By phone' : ''].filter(Boolean).join(' · ') : res ? (res.count ? R.kwText(res.kwp) + ' · ' + res.count + ' panels' : 'No panels') + (p.told ? ' · By phone' : '') : '', !t && !first && res && !p.told && p.site.address ? ' · ' + p.site.address : '');
    $('ttSub').classList.toggle('temp', !!t);
    // 6.15.1, Guide mode (Phone settings; off by default): the Next line under the name and the six steps at the
    // foot of the bar (the sixth paper's G1 and G2). Off, nothing about done and missing is on the working screen.
    guideBar(res && !t && A.S.guideMode ? A.guideNow() : null);
    $('btnUndo').disabled = !state.undo.length;
    $('btnRedo').disabled = !state.redo.length;
    // the sun's time on the view
    const v = p.view, D = SH.dayOf(v.day);
    $('sunChip').textContent = R.hourText(Math.round(v.time * 12) / 12) + ' · ' + (D.key === 'today' ? 'today' : D.d + ' ' + ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][D.m - 1]);
    northArrow();
    if (part === 'sun') { if (state.tab === 'sun' && !state.sel) RP.sunui.slider(); if (state.trayLow) trayDraw(); return; }
    // the line at the foot of the view: what matters now
    pillDraw();
    // 6.14.2 (P7 of the seventh paper): Add stays while a thing is picked, beside its Done
    // 7.0.0: no Add button: the objects are in the tray (adding.js). While a place is asked for, the view is clear of everything that is no answer
    $('btnAdd').hidden = true;
    $('edit').classList.toggle('asking', RP.adding.asking());
    $('edit').classList.toggle('first', state.tab === 'build' && RP.adding.first1());
    $('btnSteel').hidden = !(res && res.tables.some((g) => g.kg));
    $('btnSteel').classList.toggle('on', !!state.steel);
    $('btnMap').classList.toggle('on', !!state.map);
    viewBar(); barDraw();
    // 6.8: the Electrical tab only when the plan's Electrical layout is on
    const elecOn = !!(res && res.elec);
    if (state.tab === 'elec' && !elecOn) state.tab = 'share';
    for (const b of $('tabs').querySelectorAll('button')) { b.classList.toggle('on', b.dataset.tab === state.tab); if (b.dataset.tab === 'elec') b.hidden = !elecOn; }
    // 6.15.1: a count on the Share tab while numbers are not measured or a fault is open (red with a fault); none when ready
    const sb = $('tabs').querySelector('[data-tab="share"]'), cnt = res && !t && !RP.adding.first1() ? A.measureCount() : { n: 0 };
    let bd = sb.querySelector('.bdg');
    // 7.0.0: one small count: on the Build tab it stands at the three steps (adding.js), so the tab then only tells of a fault
    if (cnt.n && (cnt.bad || state.tab !== 'build')) { if (!bd) { bd = h('span', { class: 'bdg' }); sb.appendChild(bd); } bd.textContent = cnt.n > 99 ? '99+' : String(cnt.n); bd.classList.toggle('bad', !!cnt.bad); } else if (bd) bd.remove();
    $('edit').dataset.at = state.tab;
    renderTray();
    trayDraw();
    RP.full.draw();
    RP.edit.refresh();
  };
  /* ---------- 6.15.1: the quiet guide ---------- */
  // the measurements that are required and the six steps of the plan on the screen, worked out once a result (and again when its shade and the split come)
  let gCache = { res: null };
  /* 7.0.0: what is not measured, in two: required (its possible error can change the shade in any season, or a fit) and standard values used (everything else): RP.report.pending, worked
     out between the frames (settle); null until it is there. n: how many are required */
  A.needs = () => (state.res && state.plan && state.res.pending) || null;
  A.measureNow = function () {
    if (!state.res || !state.plan) return [];
    const P = A.needs();
    if (gCache.res !== state.res || gCache.shade !== !!state.res.shade || gCache.plan !== state.plan.updated || gCache.P !== P) gCache = { res: state.res, shade: !!state.res.shade, plan: state.plan.updated, P, list: P ? P.required : [], next: null };
    return gCache.list;
  };
  A.guideNow = function () { const list = A.measureNow(); if (!state.res) return null; if (!gCache.next) gCache.next = R.next(state.plan, A.S, state.res, list); return gCache.next; };
  // nothing round the house entered, and "Nothing taller around" not said
  A.aroundOpen = () => !!(state.res && state.plan && !state.plan.site.open && !state.res.W.roots.some((w) => !w.own && w.shape !== 'zone' && w.kind !== 'powerline'));
  /* 7.0.0: why nothing can be sent of a plan without panels: its roof takes none, or none are placed; '' where there are panels (or they are being laid out) */
  A.noPanels = () => { const res = state.res; return !state.plan || !res || res.count || state.busy || state.layDue ? '' : R.roofText(state.plan, A.S, res) || 'No panels on this plan. Solar: select the system size.'; };
  /* what must be put right before a design is sent: a table that does not fit, two buildings in one place, a thing past the roof. (The facing of the house is a measurement: it is counted with
     those that are required, not a second time here.) */
  A.faults = () => (state.res.issues || []).filter((i) => (i.level === 'stop' || (i.ref && (i.ref.past || i.ref.clash))) && !(i.ref && i.ref.faces));
  /* 7.0.0 (the third improvement round): a table that does not fit cannot be built. While there is one nothing of the design goes to a customer: not the link, the document, the video or the message. The
     other faults (a thing past the roof, two buildings in one place) may be sent with "Send anyway" */
  A.unfit = () => ((state.res && state.res.issues) || []).find((i) => i.level === 'stop' && i.ref && i.ref.table) || null;
  /* the document, the message and the video: only of a plan with panels, each table in its place; else one line says why */
  A.canSend = function () {
    const u = A.unfit();
    if (state.res && state.res.count && !u) return true;
    toast(A.noPanels() || (u ? u.text.replace(/\.$/, '') + '. To be resolved before sending.' : 'Layout in progress.'), 4600); return false;
  };
  // the count on the Share tab: the measurements that are required and the faults (bad: a fault among them); without panels there is nothing a measurement could change
  A.measureCount = function () {
    if (R.roofText(state.plan, A.S, state.res)) return { n: 0, bad: false };
    const P = state.res.count ? A.needs() : null, faults = A.faults().length;
    // (7.0.0: what the line on the tab says, one after the other: 3 stood beside "1 issue to resolve")
    return { n: faults || (P ? P.n : 0), bad: faults > 0 };
  };
  /* where a line of To measure, a step or a fault goes: its tab, the thing, and the cell of its number */
  A.goTo = function (at) {
    if (!at) return;
    if (at.faces) { state.sel = null; A.setTab('build'); return RP.build.direction(); }
    if (at.around) { state.sel = null; A.setTab('build'); return RP.build.aroundAsk(); }
    if (at.step != null) { state.sel = null; A.setTab('build'); return RP.adding.go(at.step); }
    if (at.tab && !at.block && !at.table) return A.setTab(at.tab);
    if (at.table) { A.setTab('solar'); return A.select({ kind: 'table', id: at.table }); }
    if (at.block) {
      A.setTab('build'); A.select({ kind: 'block', id: at.block });
      if (at.cell) setTimeout(() => { const el = cellOf(at.cell); if (el) el.click(); }, 160);
    }
  };
  function cellOf(key) {
    const tr = $('tray');
    if (key === 'edge') return tr.querySelector('[data-row="edge"]');
    if (key === 'door') return tr.querySelector('[data-cell="door"]');
    const row = tr.querySelector('.tri[data-row="' + (key === 'height' ? 'size' : key) + '"]') || (key === 'height' ? tr.querySelector('.cards') : null);
    if (!row) return null;
    const cds = [...row.querySelectorAll('.cd')], lbl = (c) => ((c.querySelector('small') || {}).textContent || '');
    if (key === 'height') return cds.find((c) => /height/i.test(lbl(c))) || null;
    return cds.find((c) => c.classList.contains('ask')) || cds[0] || null;
  }
  A.cellOf = cellOf;
  /* Guide mode: the Next line in gold (red for a fault, green when ready) under the name; the six steps as a thin line
     at the foot of the bar. A tap on the title opens the Checklist. */
  function guideBar(nx) {
    const bar = document.querySelector('#edit .topbar'), sub = $('ttSub');
    let segs = $('ttSteps');
    sub.classList.remove('gd-todo', 'gd-bad', 'gd-ok');
    if (!nx) { if (segs) segs.remove(); return; }
    sub.textContent = nx.line.text; sub._key = null;
    sub.classList.add('gd-' + nx.line.state);
    if (!segs) { segs = h('div', { class: 'gsteps', id: 'ttSteps' }); bar.appendChild(segs); }
    segs.innerHTML = '';
    for (const x of nx.steps) segs.appendChild(h('span', { class: x.state, title: x.name }));
  }
  function northArrow() {
    const n = $('north');
    if (!n || !state.res) return;
    n.style.transform = 'rotate(' + CAM.northAngle(state.res.W.faces) + 'deg)';
    n.classList.toggle('unset', state.plan.site.faces == null);
  }
  A.northArrow = northArrow;
  /* 6.17.1: which of the two views the bar shows as selected: Plan while the camera looks straight down, else 3D */
  function viewBar() {
    const flat = !!(SC.isFlat && SC.isFlat());
    $('btnTop').classList.toggle('on', flat);
    $('btnFit').classList.toggle('on', !flat);
  }
  /* the tray keeps its place while it shows the same thing. 7.0.0: another card, mode or tab begins at its head, and a tab left for a card is found where it was left: a table added from the foot
     of the Solar tab opened its card in the middle, its name above the edge */
  let trayAt = '', trayTab = null, trayIs = null;
  // what the tray shows, for its movement (motion.js, M.content): the tab, its step, the card or the tool that has it. While a place is asked for (add) the objects stay as they are
  const trayWhat = () => { const s = state.sel && state.bare !== state.sel.id ? state.sel : null, tool = state.mode && state.mode !== 'add'; return { plan: state.plan ? state.plan.id : '', tab: state.tab, step: state.tab === 'build' ? state.step | 0 : 0, card: tool ? 'mode ' + state.mode : s ? s.kind + ' ' + s.id : '' }; };
  function trayTop(top) {
    const sel = state.sel && state.bare !== state.sel.id ? state.sel : null, g = sel && sel.kind === 'table' && A.table(sel.id);
    const card = !!(state.mode || sel), at = [state.plan ? state.plan.id : '', state.tab, state.mode || '', sel ? sel.kind + ' ' + (g ? g.name : sel.id) : ''].join('|');
    if (at === trayAt) return top;
    const was = trayTab;
    if (!card) trayTab = null; else if (!was) trayTab = { at: trayAt, top };
    trayAt = at;
    return !card && was && was.at === at ? was.top : 0;
  }
  function renderTray() {
    const t = $('tray'), is = trayWhat(), was = trayIs, other = !!was && !state.trayLow && was.plan === is.plan && (was.tab !== is.tab || was.step !== is.step || was.card !== is.card), box = other ? t.getBoundingClientRect() : null;
    trayIs = is;
    const keep = trayTop(t.scrollTop);
    t.innerHTML = '';
    const sel = state.sel;
    if (state.mode === 'trace') RP.picture.traceTray(t);
    else if (RP.modes[state.mode] && RP.modes[state.mode].tray && RP.modes[state.mode].tray(t)) { /* the mode has the tray */ }
    else if (sel && sel.kind === 'block' && A.block(sel.id) && state.bare !== sel.id) RP.build.card(t, A.block(sel.id));
    else if (sel && sel.kind === 'table' && A.table(sel.id) && state.bare !== sel.id) RP.solarui.card(t, A.table(sel.id));
    else if (sel && sel.kind === 'la' && A.la(sel.id)) RP.solarui.laCard(t, A.la(sel.id));
    else if (sel && sel.kind === 'part') RP.elecui.partCard(t, sel.id);
    else if (sel && sel.kind === 'cable') RP.elecui.cableCard(t, sel.id);
    else if (state.tab === 'build') RP.build.tray(t);
    else if (state.tab === 'elec') RP.elecui.tray(t);
    else if (state.tab === 'solar') RP.solarui.tray(t);
    else if (state.tab === 'sun') RP.sunui.tray(t);
    else RP.share.tray(t);
    t.scrollTop = keep;
    if (other) RP.motion.content(t, was, is, box);
  }

  /* 6.3: the middle of the left and right edges of the 3D view are kept from the phone's Back gesture
     (Android 10 and later allow 200 dp an edge), so a finger moving the view from the edge moves it */
  A.edges = function () {
    const n = root.RoofNative;
    if (!n || !n.gestureEdges) return;
    try {
      if (state.screen !== 'edit') { n.gestureEdges(0, 0); return; }
      const r = $('view').getBoundingClientRect();
      n.gestureEdges(r.top, r.bottom);
    } catch (e) { /* an older shell */ }
  };
  root.addEventListener('resize', () => setTimeout(A.edges, 120));

  /* the phone's Back button: a sheet, a tool, a mode, the picked thing, then the plan (pressed twice) */
  A.back = function () {
    if (RP.video.stop()) return true;
    if (RP.ui.back()) return true;
    if (RP.linkui.back()) return true;
    // 6.20.0: the design document closes with Back too (before, Back asked to close the plan under it)
    if (RP.doc.back()) return true;
    if (RP.tools && RP.tools.back()) return true;
    if (state.screen === 'edit') {
      if (RP.full.on()) { RP.full.to(false); return true; }
      if (state.mode) { if (state.mode === 'trace') RP.picture.endTrace(); else if (state.mode === 'draw') RP.draw.stop(); else if (state.mode === 'elec') RP.elecui.stop(); else if (RP.modes[state.mode] && RP.modes[state.mode].stop) RP.modes[state.mode].stop(); else A.setMode(null); return true; }
      if (state.sel) { A.select(null); return true; }
      // 6.3: the plan is left on the second Back only. The phone's Back gesture is a swipe in from the edge
      // of the screen, easily made by mistake while the view is moved with a finger.
      const now = Date.now();
      if (now - (state.backAt || 0) > 2500) { state.backAt = now; toast(state.temp ? 'Press Back again to close the sample plan.' : 'Press Back again to close the plan.'); return true; }
      state.backAt = 0;
      A.leave();
      return true;
    }
    return false;
  };

  A.init = function () {
    $('newPlan').append(ic('plus', 22), 'New plan');
    $('newPlan').onclick = () => A.newPlanSheet();
    const tag = A.nameTag(); if (tag) $('homeLogo').after(tag);
    $('homeMenu').innerHTML = icon('more', 22);
    $('homeMenu').onclick = () => RP.share.homeMenu();
    $('btnBack').innerHTML = icon('back', 24);
    $('btnBack').onclick = () => A.leave();
    $('btnUndo').innerHTML = icon('undo', 22);
    $('btnUndo').onclick = A.undo;
    $('btnRedo').innerHTML = icon('redo', 22);
    $('btnRedo').onclick = A.redo;
    $('btnMore').innerHTML = icon('more', 22);
    $('btnMore').onclick = () => RP.share.planMenu();
    // 6.17.3: on a sample plan of Training the name opens its brief
    $('btnTitle').onclick = () => (state.temp ? RP.trainui.brief() : A.S.guideMode && state.res ? RP.share.checks() : RP.share.customer());
    // 6.17.1: the view's tools as one bar, each with its name (the ninth paper, 4): 3D and Plan are the two views,
    // Structure and Irradiance are layers of the view
    $('btnFit').append(ic('cube', 22), h('span', { text: '3D' }));
    $('btnFit').onclick = () => { RP.views.go(); barDone(); };
    $('btnTop').append(ic('plan', 22), h('span', { text: 'Plan' }));
    $('btnTop').onclick = () => { CAM.top(A.topBox()); barDone(); };
    // Steel view: the glass see-through, so the columns, rafters and civil blocks show
    $('btnSteel').append(ic('structure', 22), h('span', { text: 'Structure' }));
    $('btnSteel').onclick = () => { state.steel = !state.steel; A.rebuild(); A.redraw(); barDone(); };
    // 6.16.0: the Sun map (Bharat, 22 Dec: "only when the button is toggles")
    $('btnMap').append(ic('irradiance', 22), h('span', { text: 'Irradiance' }));
    $('btnMap').onclick = () => { RP.sunmap.toggle(); barDone(); };
    // 6.19.0: the bar folds to a tab at the edge of the view
    $('barTab').append(ic('chev', 20));
    $('barTab').onclick = () => barTo(true);
    $('north').onclick = () => RP.build.direction();
    RP.full.init();
    $('turnPad').innerHTML = icon('orbit', 24);
    CAM.bindPad($('turnPad'));
    $('btnAdd').append(ic('plus', 20), 'Add');
    $('btnAdd').onclick = () => RP.build.addSheet();
    $('sunChip').onclick = () => A.setTab('sun');
    // 6.17.4: the tray's handle: a tap changes the position, a drag down lowers it, a drag up raises it
    const hd = $('trayHandle');
    let hy = null;
    hd.addEventListener('pointerdown', (e) => { hy = e.clientY; try { hd.setPointerCapture(e.pointerId); } catch (x) { /* old WebView */ } });
    hd.addEventListener('pointerup', (e) => {
      if (hy == null) return;
      const dy = e.clientY - hy;
      hy = null;
      if (state.mode) return;
      trayTo(Math.abs(dy) < 10 ? !state.trayLow : dy > 0);
    });
    hd.addEventListener('pointercancel', () => { hy = null; });
    hd.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (!state.mode) trayTo(!state.trayLow); } });
    CAM.onMove = () => { northArrow(); viewBar(); };
    CAM.onTouch = viewMoved;
    SC.onRestore = () => { if (state.res) A.rebuild(); };
    const tabs = $('tabs');
    // 6.18.0 (the eleventh paper, section 7, style D): a tab's icon two-tone, an outline with a light fill of the same
    // colour: one drawing, grey while the tab is off and green while it is on (6.17.1 to 6.17.5: the family's outline,
    // filled when selected)
    for (const [key, label] of [['build', 'Build'], ['solar', 'Solar'], ['sun', 'Sun'], ['elec', 'Electrical'], ['share', 'Share']]) {
      tabs.appendChild(h('button', { data: { tab: key }, onclick: () => A.setTab(key) }, h('span', { class: 'i', html: RP.ui.tabIcon(key, 26) }), label));
    }
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);

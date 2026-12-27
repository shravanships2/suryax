/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* Start of the app, and what the phone itself calls: the Back button, leaving the app, a picture
   shared to it from another app. */
(function (root) {
  const RP = root.RP, A = RP.app;

  async function takeShared() {
    if (!(root.RoofNative && RoofNative.takeSharedImage)) return;
    const url = RoofNative.takeSharedImage();
    if (!url) return;
    try {
      const blob = await (await fetch(url)).blob();
      if (A.state.screen === 'edit' && A.state.plan) A.offerPicture(blob);
      else { A.pendingPic = blob; RP.ui.toast('Image received. Open or create a plan to place it under the site.', 6000); }
    } catch (e) { RP.ui.toast('The shared image could not be opened.'); }
  }
  A.offerPicture = async function (blob) {
    A.pendingPic = null;
    if (await RP.ui.confirm({ title: 'Use the shared image for this site?', text: 'Placed under the site as a base for tracing the buildings.', yes: 'Use' })) RP.picture.add(blob);
  };

  root.RoofApp = {
    back: () => A.back(),
    // leaving the app: the plan saved, and what waits for Arka sent while the network is there
    pause: () => { if (A.state.play) A.play(false); RP.company.flush(); A.save(true).then(() => { RP.backup.flush(); return RP.arka.flush(); }); },
    resume: () => { if (RP.scene.ok) RP.scene.request(); RP.arka.resume(); RP.company.flush(); A.awake.touched(); RP.linkui.resume(); RP.linkui.flush(); RP.backup.resume(); },
    sharedImage: () => { takeShared(); },
    // 6.1: Arka opened a lead or a plan here (suryax://lead/<id>, suryax://plan/<id>)
    openLink: () => { takeLink(); },
    // 6.18.2, build 159: back from the app a shared file went to (its package name): the video follows the PDF
    shareDone: (pkg) => RP.share.shareDone(pkg),
  };
  function takeLink() {
    const n = root.RoofNative;
    let url = '';
    try { url = n && n.takeLink ? n.takeLink() : ''; } catch (e) { url = ''; }
    if (url) RP.arka.open(url);
  }
  root.addEventListener('visibilitychange', () => { A.awake.tick(); if (document.hidden) root.RoofApp.pause(); });
  // 7.0.0: the phone's screen stays on while a plan is worked on (app.js, awake)
  root.addEventListener('pointerdown', () => A.awake.touched(), { capture: true, passive: true });
  // the network back: the outbox goes to Arka; lost: Home says what waits
  root.addEventListener('online', () => { RP.arka.check(); RP.company.flush(); RP.arka.flush(); RP.arka.changed(); RP.linkui.flush(); RP.linkui.refreshMine(true); });
  root.addEventListener('offline', () => RP.arka.changed());

  /* for checks and pictures of the screens:
     index.html?demo=1&tab=solar&sel=t:1&view=top&time=15&sheet=add&shape=1&panels=1&score=1&zone=1&map=1&path=1 */
  async function demo(q) {
    // example=tight: a plan of the checks (engine/examples.js) in place of the sample site; kw=6: its system size
    const p = RP.plan.pin((q.get('example') && RP.examples.build(q.get('example'), A.S)) || RP.plan.samplePlan(A.S), A.S, true);
    p.id = 'demo';
    if (q.get('kw')) p.solar.target = { kw: Number(q.get('kw')) };
    await RP.store.savePlan(p);
    await A.openPlan('demo');
    // 6.17.0: a layout weighs up to six options; on the emulator a big roof takes a minute
    for (let i = 0; i < 2400 && (A.state.busy || !A.state.plan.tables.some((t) => t.ours)); i++) await new Promise((r) => setTimeout(r, 50));
    A.shadeNow();
    if (q.get('time')) A.setTime(Number(q.get('time')));
    if (q.get('day')) A.setDay(q.get('day'));
    if (q.get('tab')) A.setTab(q.get('tab'));
    if (q.get('score')) { A.state.score = true; A.rebuild(); }
    if (q.get('zone')) { A.state.zone = true; A.rebuild(); }
    if (q.get('steel')) { A.state.steel = true; A.rebuild(); }
    // 6.17.2: road=1 or road=1,2: the walls of the house with a road alongside; wall=peach: the wall colour
    if (q.get('road') || q.get('wall')) A.change((p) => { for (const n of String(q.get('road') || '').split(',').filter(Boolean)) RP.plan.setSide(p, Number(n) - 1, 'road'); if (q.get('wall') && p.blocks[0]) p.blocks[0].wall = q.get('wall'); }, { keepPanels: true });
    // 6.18.2: objects=1: the sample site with the objects of the eleventh paper: a desert cooler, a vent pipe, an antenna
    // mast, a rainwater outlet, a column stub and a pipe run on the roof, a dish on the parapet, an AC unit on the
    // front wall's face, a power line along the front
    if (q.get('objects') && A.state.res && A.state.res.W.house) {
      const B = RP.build, H = A.state.res.W.house, last = () => A.state.res.W.by.get(A.state.sel.id);
      const put = (k, at) => { B.add(k, { at, on: H.id }); RP.ui.back(); return last(); };
      put('cooler', [1300, 10800]); put('vent', [7300, 6200]); put('mast', [700, 7200]); put('outlet', [7400, 5000]); put('stub', [700, 5600]); put('piperun', [4000, 6400]);
      B.mountTo(put('dish', [600, 3000]), 'par');
      B.mountTo(put('ac', [2200, 900]), 'wall');
      B.add('powerline');
      A.select(null);
    }
    // 6.18.2, build 158: thumbprobe=1: what a clear leaves of an object's picture on this phone, said to the log
    if (q.get('thumbprobe')) RP.thumbs.probe();
    // 6.19.0: chatprobe=1 (the emulator's check, a phone without WhatsApp): the phone app's side of the customer's chat
    // answers, and opens nothing where WhatsApp is not
    if (q.get('chatprobe')) RP.share.probe();
    // 6.16.0: the Sun map (map=1), once it is worked out, and the sun's path (path=1)
    if (q.get('map')) { RP.sunmap.toggle(true); for (let i = 0; i < 300 && !RP.sunmap.ready(); i++) await new Promise((r) => setTimeout(r, 100)); }
    // 6.17.4: tray=low, the tray lowered to the line of the results (after the tab is set: a tab raises it)
    if (q.get('tray') === 'low') A.trayLow(true);
    if (q.get('path')) RP.sunmap.togglePath(true);
    const sel = q.get('sel');
    if (sel) {
      const [k, v] = sel.split(':');
      const W = A.state.res.W;
      if (k === 'b') { const w = W.list.find((x) => x.kind === v || x.id === v); if (w) A.select({ kind: 'block', id: w.id }); }
      if (k === 't') { const g = A.state.res.tables.filter((x) => x.ours)[Number(v) - 1 || 0]; if (g) A.select({ kind: 'table', id: g.id }); }
    }
    if (q.get('shape')) A.setMode('shape');
    if (q.get('panels')) A.setMode('panels');
    if (q.get('view') === 'top') RP.cam.top(A.topBox());
    if (q.get('view') === 'near') { const s = RP.scene.size(); RP.cam.closer(s[0] / 2, s[1] / 2); }
    // 6.17.2: from the street at the front left of the house, a little above head height (the road, the trees, the pole)
    if (q.get('view') === 'street' && A.state.res.W.house) RP.cam.go(RP.cam.frame(null, { points: RP.look.frame.points(A.state.res, { walls: Infinity }), yaw: -0.62, pitch: 0.1, margin: 0.12 }), { now: true });
    // 6.15.1: under the first table of ours, looking up at the backs of its panels (the emulator's picture of them)
    if (q.get('view') === 'under') {
      const g = A.state.res.tables.find((x) => x.ours);
      if (g && g.v && g.foot) {
        // behind the high edge and below it, looking forward and up at the backs of the panels
        const xs = g.foot.map((p) => p[0] * g.v[0] + p[1] * g.v[1]), half = (Math.max(...xs) - Math.min(...xs)) / 2;
        const c = [g.t.cx, g.t.cy], at = (k, z) => RP.scene.V(c[0] + g.v[0] * k, c[1] + g.v[1] * k, g.base + z);
        const E = at(half + 1200, 1200), Tg = at(-500, 1900), d = Tg.clone().sub(E).normalize();
        RP.cam.setState({ yaw: Math.atan2(-d.x, -d.z), pitch: Math.asin(-d.y), pos: E.toArray() });
        // (6.21.0: from close by, with the wider lens of before)
        RP.scene.camera.fov = RP.look.frame.OLD; RP.scene.camera.updateProjectionMatrix(); RP.scene.request();
      }
    }
    A.redraw();
    const sh = q.get('sheet');
    // 6.17.1: the Add sheet, its pictures asked for at once (the emulator's picture shows them); the list of licences
    if (sh === 'add') { RP.thumbs.warm(); RP.build.addSheet(); }
    // 7.0.0: a screen of js/appear.js or js/adding.js opens by a name of its own
    for (const m of [RP.appear, RP.adding]) if (sh && m && m.demo) m.demo(sh, q);
    if (sh === 'licences') RP.share.licences();
    // build 161: the rendered files on this phone (App settings, Device, Videos and design PDFs)
    if (sh === 'rendered') RP.share.rendered();
    // 6.17.2: the wall colours of the house; the walls with a road alongside
    if (sh === 'wallcolour') RP.build.wallColour();
    if (sh === 'road') RP.build.road();
    if (sh === 'checks') RP.share.checks();
    // 6.15.1: To measure (once the shade is counted, for its weights)
    if (sh === 'tomeasure') { for (let i = 0; i < 200 && (A.state.busy || A.state.shadeDue); i++) await new Promise((r) => setTimeout(r, 100)); RP.share.toMeasure(); }
    // 6.17.4: the measurement run started (sheet=run: the pad of its first number, the dimension on the model)
    // (7.0.0: the run of the app: what is required, once the engine has worked it out)
    if (sh === 'run') { for (let i = 0; i < 400 && !A.needs(); i++) await new Promise((r) => setTimeout(r, 100)); RP.adding.measure(); }
    if (sh && sh.startsWith('settings')) RP.share.settings(sh.split('-')[1]);
    if (sh === 'direction') RP.build.direction();
    if (sh === 'fits') RP.solarui.fitsHere();
    if (sh === 'doc') RP.doc.open();
    if (sh === 'details') RP.doc.details();
    // 6.17.3: Training (sheet=training; training-guides its guides; training-advanced a level), a sample plan with
    // its brief (train-b1, the brief once the shade is counted), a guide (howto-first, measure, facing, layout, shade, view)
    if (sh === 'training' || (sh && sh.indexOf('training-') === 0)) RP.trainui.open(sh === 'training' ? 'plans' : sh.slice(9));
    if (sh && sh.indexOf('train-') === 0) { const b = await RP.trainui.plan(sh.slice(6)); for (let i = 0; i < 300 && (A.state.busy || A.state.shadeDue || !(A.state.res && A.state.res.shade)); i++) await new Promise((r) => setTimeout(r, 100)); if (b && b.isOpen()) b.refresh();
      // 6.18.0: brief=0 shows the sample plan itself, the brief closed (the emulator's pictures of the existing panels)
      if (q.get('brief') === '0' && b && b.isOpen()) { b.close(); if (q.get('view') === 'top') setTimeout(() => RP.cam.top(A.topBox()), 400); } }
    if (sh && sh.indexOf('howto-') === 0) RP.trainui.guide(sh.slice(6));
    if (sh === 'kit' || sh === 'structures') RP.structui.list();
    // 6.13.0: a structure type's page (sheet=type, the default; type-<id>), a part of it (part-<part>)
    if (sh === 'type' || (sh && sh.indexOf('type-') === 0)) RP.structui.type(sh === 'type' ? RP.types.defaultType(A.S).id : sh.slice(5));
    if (sh && sh.indexOf('part-') === 0) RP.structui.part(RP.types.defaultType(A.S).id, sh.slice(5));
    if (sh && sh.indexOf('sx-') === 0) { const t = RP.types.defaultType(A.S).id, k = sh.slice(3); if (k.indexOf('set-') === 0) RP.structui.set(t, k.slice(4)); else if (RP.structui[k]) RP.structui[k](t); }
    // 6.3.2: the plan's menu, Home's menu, and Generation (once the shade is counted)
    if (sh === 'menu') RP.share.planMenu();
    if (sh === 'homemenu') RP.share.homeMenu();
    // 6.14.2: the parts list of the plan (Solar, a table's card)
    if (sh === 'partslist') RP.solarui.partsList();
    // 6.20.0: the design link: its sheet, the page on this phone (sheet=design), the steps it lists
    if (sh === 'link') RP.linkui.open();
    if (sh === 'design') { for (let i = 0; i < 200 && (A.state.busy || A.state.shadeDue); i++) await new Promise((r) => setTimeout(r, 100)); RP.linkui.preview(); }
    if (sh === 'linksteps') RP.linkui.stepsSheet();
    if (sh === 'generation') { for (let i = 0; i < 200 && (A.state.busy || A.state.shadeDue); i++) await new Promise((r) => setTimeout(r, 100)); RP.solarui.generation(); }
    // 6.16.0: What if a neighbour builds a floor; the best position of the tables taken (best=1)
    if (sh === 'whatif') RP.sunui.whatIf();
    if (q.get('best')) await RP.solarui.best();
    if (sh === 'panels') RP.kitui.panels();
    // 6.17.0: the cells of the Solar tab (panel, structure); Layout options (options; sets as before 6.17.0), Size
    // comparison (compare); lock=1: the first table moved 1.6 m to the rear by hand, for the picture of the manual state
    if (sh === 'structure' || sh === 'panel') { const c = document.querySelector('#tray .sv-cell[data-cell="' + sh + '"]'); if (c) c.click(); }
    // (the layout of a size asked in the link runs first)
    if (sh === 'options' || sh === 'sets' || sh === 'compare' || q.get('lock')) for (let i = 0; i < 600 && (A.state.busy || !A.state.res || !A.state.res.ours.length); i++) await new Promise((r) => setTimeout(r, 100));
    if (sh === 'options' || sh === 'sets') RP.solarui.layoutOptions();
    if (sh === 'compare') RP.solarui.sizeComparison();
    if (q.get('lock') && A.state.res && A.state.res.ours[0]) { const id = A.state.res.ours[0].id; A.change((pl) => { const t = pl.tables.find((x) => x.id === id); t.cy += 1600; RP.solar.lock(pl, t, 'pos'); }, { keepPanels: true }); }
    if (q.get('draw') && A.state.sel && A.state.sel.kind === 'block') RP.draw.start(A.block(A.state.sel.id));
    // the Height cell of the picked block (6.3.2: by its label; the house's third cell is its Width)
    if (sh === 'height') { const c = [...document.querySelectorAll('.cards .cd')].find((x) => x.querySelector('small') && /^Height/.test(x.querySelector('small').textContent)) || document.querySelector('.cards .cd:nth-child(3)'); if (c) c.click(); }
    if (q.get('tool') === 'height') RP.tools.height({ kind: 'on', title: 'Height of the tank', onDone: () => {} });
    if (q.get('tool') === 'compass') RP.tools.compass({ onDone: () => {} });
    // 6.16.0: the facing from a shadow, at 11 am of 21 December (so the picture is the same at any hour)
    if (q.get('tool') === 'sun') RP.tools.sunFacing({ poly: A.state.res.W.house.poly, faces: A.state.plan.site.faces, location: A.PS().location, now: Date.UTC(2026, 11, 21, 5, 30), onDone: () => {} });
    if (q.get('trace')) RP.picture.startTrace();
    // 7.0.0: Full view (here, at the end: a thing selected or a tab asked for by the link ends it)
    if (q.get('full')) RP.full.to(true);
    // video=quick: a few frames of each shot through the phone's encoder (the emulator check); video=1: the whole video
    if (q.get('video')) {
      for (let i = 0; i < 200 && (A.state.busy || A.state.shadeDue); i++) await new Promise((r) => setTimeout(r, 100));
      const v = await RP.video.make({ quick: q.get('video') === 'quick', quiet: true });
      await A.save(true);
      await RP.backup.sweep();
      console.log('ROOFAPP videocheck ' + JSON.stringify({ made: !!v, video: v, folder: RP.backup.state(), plans: RP.backup.list('Plans').length, videos: RP.backup.list('Videos').map((f) => f.name + ' ' + f.size) }));
    }
  }

  async function boot() {
    await RP.store.ready();
    await A.loadSettings();
    A.init();
    // the opening, on a cold start: begun by open.js with the page's first frame, or not at all (a page opened for a
    // check, Reduce motion on); from here on motion.js has it. The company's own logo, when App settings have one, is
    // kept for the next start, where it stands in place of the ST Green words
    RP.motion.opening.start({ logo: (A.S.company && A.S.company.logo) || null });
    try { A.state.version = await (await fetch('version.json')).json(); } catch (e) { /* opened as a plain file */ }
    // 6.0: the Arka login kept on this phone, if any (Home shows the login screen without one)
    await RP.arka.init();
    // 7.0.0: the last copy of the company's settings, and which version it is
    await RP.company.init();
    RP.settings.contrast();
    // 6.20.0: what Arka last said of the design links
    await RP.linkui.init();
    // 6.3.2, once: examples and sample sites saved by older versions leave the list
    await A.cleanOnce();
    const q = new URLSearchParams(location.search);
    // a demo link opens the sample site only; Home and the plans on the phone still need the login
    if (q.get('demo')) await demo(q);
    else {
      // 6.3: the phone closed the app while a plan was open (low on memory, or behind another app for a
      // while): it opens again at that plan, not at the list of plans
      const last = root.RoofNative && !q.get('newplan') && !RP.arka.gate() ? await RP.store.get('open.plan') : null;
      if (last && (await RP.store.loadPlan(last))) await A.openPlan(last);
      else { await A.showHome(); if (q.get('newplan') && A.state.screen === 'home') A.newPlanSheet(); }
    }
    RP.motion.opening.reveal();
    RP.arka.start();
    takeLink();
    takeShared();
    // build 161: the second step of a share (the message or the video after the design PDF) stands again when the
    // phone closed the app while the person was in the other app
    if (!q.get('demo')) RP.share.restoreNext().catch(() => {});
    console.log('ROOFAPP ready ' + JSON.stringify(A.state.version || {}));
    // "drawn": the screen is up (for a plan, the 3D view has drawn a few times and nothing is being worked
    // out any more, for half a second); the emulator check waits for it before it takes a picture
    let tries = 0, calm = 0;
    const said = () => requestAnimationFrame(() => requestAnimationFrame(() => console.log('ROOFAPP drawn')));
    const drawn = () => {
      const st = A.state;
      if (st.screen !== 'edit' || !RP.scene.ok || ++tries > 200) { said(); return; }
      // (6.21.0: and the first count of the sky's light is through: a phone closed in the middle of it goes without it from then on)
      calm = RP.scene.frames() >= 3 && !st.busy && !st.shadeDue && !(RP.look.bake && RP.look.bake.unsure()) ? calm + 1 : 0;
      if (calm >= 4) { said(); return; }
      RP.scene.request();
      setTimeout(drawn, 150);
    };
    setTimeout(drawn, 300);
    // on a check run, what the app is doing, once a second, so a picture can be matched to it
    if (q.get('demo')) {
      let n = 0;
      const tell = () => {
        const st = A.state, p = st.plan;
        console.log('ROOFAPP state ' + JSON.stringify({ t: n, busy: st.busy, shade: st.shadeDue, tab: st.tab, sel: st.sel ? st.sel.kind : null, ours: p ? p.tables.filter((t) => t.ours).length : null, frames: RP.scene.frames ? RP.scene.frames() : null, hidden: document.hidden }));
        if (++n < 40) setTimeout(tell, 1000);
      };
      tell();
    }
  }
  boot().catch((e) => console.log('ROOFAPP failed ' + (e && e.stack || e)));
  root.addEventListener('error', (e) => console.log('ROOFAPP error ' + e.message + ' ' + (e.filename || '') + ':' + (e.lineno || '')));
  root.addEventListener('unhandledrejection', (e) => console.log('ROOFAPP rejection ' + (e.reason && e.reason.stack || e.reason)));
})(typeof globalThis !== 'undefined' ? globalThis : this);

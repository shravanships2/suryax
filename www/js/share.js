/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* The Share tab and the sheets around a plan: the customer, the check list for the visit, the
   picture of the view, the numbers as a message, the plan file, the settings, a problem report. */
(function (root) {
  const RP = root.RP, A = RP.app, SC = RP.scene, PL = RP.plan, U = RP.units, R = RP.report, K = RP.kit;
  const { h, icon, ic, sheet, toast, pick, pad, confirm } = RP.ui;
  const H = (RP.share = {});
  const native = () => root.RoofNative;
  const logs = [];
  const orig = console.log.bind(console);
  console.log = function () { try { logs.push(new Date().toISOString().slice(11, 19) + ' ' + Array.from(arguments).join(' ').slice(0, 300)); if (logs.length > 80) logs.shift(); } catch (e) { /* a log that cannot be text */ } orig.apply(null, arguments); };

  /* hand a file to WhatsApp or any app; in a browser it is downloaded */
  function shareFile(name, mime, data, text) {
    const b64 = typeof data === 'string' && data.startsWith('data:') ? data.split(',')[1] : btoa(unescape(encodeURIComponent(data)));
    const N = native();
    // build 161: a document never travels with a text. WhatsApp keeps the text of a share on a picture or a video and
    // drops it on a document (his test of build 160), and in other versions it kept the text and dropped the document
    if (/pdf$/i.test(mime || '')) text = '';
    if (N && N.shareFile) { try { if (N.shareFile(name, mime, b64, text || '')) return; } catch (e) { /* the browser way below */ } }
    const a = document.createElement('a');
    a.href = 'data:' + mime + ';base64,' + b64; a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    toast('Saved as ' + name);
  }
  H.file = shareFile;
  /* several files in one message (6.2: the design PDF and the video): [{ name, mime, data (base64) }];
     a file with no data is one the phone app already holds (the video). Only the phone app can. */
  H.files = function (list, text) {
    const N = native();
    try { return !!(N && N.shareFiles && N.shareFiles(JSON.stringify(list), text || '')); } catch (e) { return false; }
  };
  /* 6.18.2, build 159: the message that goes with the design PDF, the video or both (R.shareText), and what it needs.
     The contact of the message is the company's: App settings, Company, Design queries (name, role, phone; his
     words, 24 Dec: "call this (role) raj: phone number or office number"); without a contact phone, the first of the
     company's phone numbers. Not the person who shares (24 Dec, 03:28: "don't let the employee set company settings
     and all"). */
  H.contact = function () {
    const co = RP.doc.company();
    return { name: String(co.askName || '').trim(), role: String(co.askRole || '').trim(), phone: R.phoneText(String(co.askPhone || '').trim() || co.phone) };
  };
  /* the switch Send message of the two share sheets (the design PDF's and the video's): on each time a sheet opens
     (Bharat, 24 Dec, 03:28: "while sharing we have switch to send message. by default it's on"); off, the files go
     without a text */
  H.msg = true;
  H.words = (kind) => (H.msg === false ? '' : H.caption(kind));
  H.msgRow = function () {
    const sw = h('span', { class: 'sw' + (H.msg ? ' on' : '') });
    const bt = h('button', { class: 'c', role: 'switch', 'aria-checked': H.msg ? 'true' : 'false', data: { act: 'sendmsg' }, onclick: () => { H.msg = !H.msg; sw.classList.toggle('on', H.msg); bt.setAttribute('aria-checked', H.msg ? 'true' : 'false'); } },
      h('span', { class: 'it soft', html: icon('wa', 18) }), h('div', { class: 'm' }, h('div', { class: 't', text: 'Send message' }), h('div', { class: 's', text: 'Sent with the design' })), sw);
    return bt;
  };
  /* which design of this plan the client is about to get: 1 the first, more a revised one. p.sent: how many designs
     went, and the plan's own stamp when the last went (kept on the phone, as p.shared: no change of the plan) */
  H.revision = function (p) {
    const s = p.sent || (p.shared ? { n: 1, of: p.shared.of } : null);
    return s ? (s.of === p.updated ? s.n : s.n + 1) : 1;
  };
  H.sent = function (p) { p.sent = { n: H.revision(p), of: p.updated, at: new Date().toISOString() }; };
  H.caption = function (kind) {
    const st = A.state;
    // 6.20.0: with a design link of this design, the message names it too
    return R.shareText(st.plan, A.S, st.res, A.yearNow(), { kind, revised: H.revision(st.plan) > 1, url: RP.linkui.url(), contact: H.contact(), company: RP.doc.company() });
  };
  /* Build 161 (Bharat, 24 Dec, 10:41: "when we delete plan it gets deleted from the phone please with it's video and
     pdf"): a plan deleted on this phone takes its files with it: the video and the design PDF the app holds for
     sharing, the kept pages of its design document, and their copies in the SuryaX folder. A file a plan that stays
     goes by too is left (two plans of one customer share a file name). */
  H.dropPlan = async function (id) {
    let rows = [];
    try { rows = await RP.store.listPlans(); } catch (e) { rows = []; }
    const mine = rows.find((r) => r.id === id) || null, others = rows.filter((r) => r.id !== id);
    await RP.store.deletePlan(id); await RP.arka.forget(id); await RP.backup.forget(id); RP.linkui.forget(id);
    try { await RP.video.forget(id, mine, others); await RP.doc.forget(id, mine, others); } catch (e) { console.log('ROOFAPP error drop files ' + (e && e.message)); }
  };
  /* Build 161 ("in settings to purge the videos and pdfs from phone only the plan stays"): the rendered files on this
     phone: the videos and design PDFs the app holds for sharing, their copies in the SuryaX folder, and the kept
     pages of the design documents. App settings, Device, Videos and design PDFs: what there is, and one button that
     deletes it all. Plans stay; a file is rendered again when it is next opened or shared. */
  const mbText = (b) => (b >= 1048576 ? (b / 1048576).toFixed(b >= 104857600 ? 0 : 1) + ' MB' : b > 0 ? Math.max(1, Math.round(b / 1024)) + ' KB' : '0 KB');
  H.renderedState = async function () {
    const N = native();
    let files = [];
    try { files = N && N.sharedList ? JSON.parse(N.sharedList() || '[]') : []; } catch (e) { files = []; }
    const is = (re) => (f) => re.test(f.name || ''), size = (l) => l.reduce((a, f) => a + (Number(f.size) || 0), 0);
    const app = files.filter(is(/\.(mp4|pdf)$/i)), on = RP.backup.on();
    const fv = on ? RP.backup.list('Videos').filter(is(/\.mp4$/i)) : [], fp = on ? RP.backup.list('PDF').filter(is(/\.pdf$/i)) : [];
    const words = (v, d) => [v ? v + (v === 1 ? ' video' : ' videos') : '', d ? d + (d === 1 ? ' design PDF' : ' design PDFs') : ''].filter(Boolean).join(', ');
    const av = app.filter(is(/\.mp4$/i)).length, ad = app.length - av, docs = await RP.doc.keptCount();
    return { app, fv, fp, docs, n: app.length + fv.length + fp.length, bytes: size(app) + size(fv) + size(fp),
      // (the count under the name, the size at the right: one line each on a phone of 360 px)
      appWords: app.length ? words(av, ad) : 'None', appSize: app.length ? mbText(size(app)) : '', folderWords: fv.length + fp.length ? words(fv.length, fp.length) : 'None', folderSize: fv.length + fp.length ? mbText(size(fv) + size(fp)) : '' };
  };
  H.purge = async function () {
    const N = native(), st = await H.renderedState();
    for (const f of st.app) { try { if (N && N.sharedDelete) N.sharedDelete(f.name); } catch (e) { /* the next one */ } }
    for (const f of st.fv) RP.backup.remove('Videos', f.name);
    for (const f of st.fp) RP.backup.remove('PDF', f.name);
    let rows = [];
    try { rows = await RP.store.listPlans(); } catch (e) { rows = []; }
    for (const r of rows) { await RP.store.set('video.' + r.id, null); await RP.store.set('pdf.' + r.id, null); }
    await RP.doc.forgetAll();
    return st;
  };
  H.rendered = async function () {
    const st = await H.renderedState(), any = st.n > 0 || st.docs > 0;
    const kv = (k, small, v) => h('div', { class: 'kv' }, h('span', { class: 'k' }, k, small ? h('small', { text: small }) : null), h('span', { class: 'vv', text: v }));
    let api = null;
    api = sheet({ title: 'Videos and design PDFs', sub: 'Rendered files on this phone. Plans are not deleted with them.', content: () => [
      h('div', { class: 'g', data: { rendered: String(st.n) } },
        kv('Shared files', st.appWords, st.appSize),
        RP.backup.on() ? kv('Backup folder', RP.backup.path() + ' · ' + st.folderWords, st.folderSize) : null,
        kv('Design documents', 'Pages kept for reopening', st.docs ? st.docs + (st.docs === 1 ? ' plan' : ' plans') : 'None')),
      h('div', { class: 'acts pad', style: { marginTop: '14px' } }, h('button', { class: 'bt bl rf', disabled: !any, data: { act: 'purge' }, onclick: async () => {
        if (!(await confirm({ title: 'Delete videos and design PDFs?', text: (st.n ? st.n + (st.n === 1 ? ' file, ' : ' files, ') + mbText(st.bytes) + '. ' : '') + 'Plans are not deleted. A video or a design document is rendered again when next opened or shared.', yes: 'Delete', danger: true }))) return;
        await H.purge();
        if (api) api.close();
        toast(st.n ? 'Deleted · ' + mbText(st.bytes) + ' freed' : 'Deleted');
      } }, ic('trash', 18), 'Delete videos and design PDFs')),
    ] });
  };
  /* Build 161 (his test of build 160, 24 Dec, 10:41: "it not sending text with the pdf ... it work fine when sending
     video only it shares the video with the text"): WhatsApp keeps the text of a share on a video and drops it on a
     document; several files in one share go only without a text (his report of 02:28). So the message never goes
     with the PDF, it goes as a second share:
       the design PDF alone: the PDF, then the message as a text;
       the PDF and the video: the PDF, then the video with the message on it.
     The second share starts by itself when the person is back in the app (RoofApp.shareDone, called by the phone app
     with the package of the app the PDF went to, or '' when the phone did not say which): straight to that app when
     it is known, else through the share sheet. This sheet stands meanwhile, its button for when that does not
     happen. The step is kept (share.next) for 15 minutes: it stands again when the phone closed the app meanwhile. */
  let nextStep = null;
  const NEXT_MS = 900000;
  const STEP = {
    video: { title: 'Share video', sub: 'Step 2 of 2. The video is sent after the design PDF.', label: 'Share video', icon: 'video', fail: 'The video could not be shared. Render it again.' },
    text: { title: 'Send message', sub: 'Step 2 of 2. The message is sent after the design PDF.', label: 'Send message', icon: 'wa', fail: 'The message could not be sent.' },
  };
  H.onPhone = () => { const N = native(); return !!(N && N.shareFile); };
  function showNext() {
    const k = STEP[nextStep.kind] || STEP.video;
    sheet({ title: k.title, sub: k.sub, content: (api) => {
      nextStep.close = api.close;
      return [h('div', { class: 'acts pad' }, h('button', { class: 'bt f bl', data: { act: 'sharenext' }, onclick: () => H.nextGo() }, ic(k.icon, 18), k.label))];
    }, onClose: () => { nextStep = null; RP.store.set('share.next', null); } });
  }
  // step: { kind: 'video', files, text } or { kind: 'text', text }
  H.next = function (step) {
    nextStep = Object.assign({ kind: 'video', at: Date.now() }, step);
    RP.store.set('share.next', { kind: nextStep.kind, at: nextStep.at, files: nextStep.files || null, text: nextStep.text || '' });
    showNext();
  };
  H.nextGo = function (pkg) {
    const s = nextStep, N = native();
    if (!s) return false;
    nextStep = null;
    if (s.close) s.close();
    RP.store.set('share.next', null);
    const k = STEP[s.kind] || STEP.video, to = pkg && pkg !== '?' && pkg !== 'android' ? pkg : '';
    let ok = false;
    try {
      if (s.kind === 'text') { if (to && N && N.shareTextTo) ok = !!N.shareTextTo(s.text, to); else { shareText(s.text); ok = true; } }
      else ok = to && N && N.shareFilesTo ? !!N.shareFilesTo(JSON.stringify(s.files), s.text || '', to) : H.files(s.files, s.text);
    } catch (e) { ok = false; }
    if (!ok) toast(k.fail);
    return ok;
  };
  H.nextDue = () => (nextStep ? nextStep.kind : '');
  // the phone app: the person is back from the app the PDF went to (its package name; '' when the phone did not say)
  H.shareDone = (pkg) => (run ? runOn() : nextStep && Date.now() - nextStep.at < NEXT_MS ? H.nextGo(pkg) : false);
  // at the start of the app: a second step the phone closed the app on stands again
  H.restoreNext = async function () {
    if (nextStep || run || !H.onPhone()) return false;
    const c = await RP.store.get('share.run');
    if (c && c.at && c.steps && c.i < c.steps.length && Date.now() - c.at < NEXT_MS) { run = Object.assign({}, c); runSheet(); return true; }
    if (c) RP.store.set('share.run', null);
    const s = await RP.store.get('share.next');
    if (!s || !s.at || Date.now() - s.at > NEXT_MS) { if (s) RP.store.set('share.next', null); return false; }
    nextStep = s;
    showNext();
    return true;
  };

  /* ---------- 6.19.0: straight to the customer's own chat ----------
     Bharat, 24 Dec, 22:08: "it opens the chat of whatever phone number is put ... it's not opening the chat of the number
     put in for the plan". With a mobile number in the plan and WhatsApp on the phone, everything of the Share tab goes to
     the WhatsApp chat of that number: no contact to look for, once a share.
     The message goes first, by WhatsApp's own link (wa.me/<number>?text=...), which opens the chat of any number, one that
     is not among the contacts too, with the text in its box. The files follow, each as a share of its own (WhatsApp drops
     a text on a document, and mixed files with one), with the number in an entry that WhatsApp reads but does not document
     ("jid"): it opens the chat of a number it knows, and asks for the contact for one it does not. The message sent first
     makes the chat, so the customer is then known, or stands first among its recent chats.
     A step begins when the person is back in the app (shareDone). Sample plans have no customer: the share sheet. */
  const APPS = { 'com.whatsapp': 'WhatsApp', 'com.whatsapp.w4b': 'WhatsApp Business' };
  const local = {
    get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* not kept */ } },
  };
  H.apps = function () { const N = native(); try { return N && N.chatApps ? String(N.chatApps() || '').split(',').filter((x) => APPS[x]) : []; } catch (e) { return []; } };
  // the plan the person sends elsewhere (the share sheet) though it has a number: until another plan is opened
  let elsewhere = null;
  /* where a share of the plan goes: { num, pkg } the chat, or null: the phone's share sheet */
  H.to = function () {
    const p = A.state.plan, num = p && !A.state.temp ? R.waNumber(p.site.mobile) : '', apps = num ? H.apps() : [];
    if (!num || !apps.length || elsewhere === p.id) return null;
    const last = local.get('suryax.chatapp');
    return { num, pkg: apps.includes(last) ? last : apps[0] };
  };
  // the numbers a message was opened for from this phone: their chat is there, so a video goes with its message on it
  const MET = 'suryax.chats';
  const met = (num) => (local.get(MET) || '').split(',').includes(num);
  const meet = (num) => { const l = (local.get(MET) || '').split(',').filter((x) => x && x !== num); l.unshift(num); local.set(MET, l.slice(0, 300).join(',')); };
  /* the row that says where a design goes: on the Share tab and on both share sheets. again: draws its place again */
  H.toRow = function (again) {
    const p = A.state.plan;
    if (!p || A.state.temp || !H.onPhone()) return null;
    const to = H.to(), num = R.waNumber(p.site.mobile), apps = H.apps();
    const t = to ? 'Send to ' + (p.site.customer || R.waShow(to.num)) : !num ? (p.site.mobile ? 'Mobile number not valid' : 'Mobile number not entered') : !apps.length ? 'Send from the share sheet' : 'Send to another contact';
    const sub = to ? APPS[to.pkg] + ' \u00b7 ' + R.waShow(to.num) : !num ? 'Required for the WhatsApp chat' : !apps.length ? 'WhatsApp is not installed on this phone' : 'Share sheet of this phone';
    return h('button', { class: 'c', data: { act: 'sendto', to: to ? to.num : '' }, onclick: () => (num ? toPick(again) : numberSheet(again)) },
      h('span', { class: 'it ' + (to ? 'gn' : num ? 'soft' : 'yl'), html: icon(to ? 'wa' : num ? 'share' : 'phone', 18) }),
      h('div', { class: 'm' }, h('div', { class: 't', text: t }), h('div', { class: 's' + (num ? '' : ' att'), text: sub })),
      h('span', { class: 'chv', html: icon('chev', 16) }));
  };
  function toPick(again) {
    const p = A.state.plan, num = R.waNumber(p.site.mobile), to = H.to(), apps = H.apps();
    pick({ title: 'Send to', sub: 'Customer\'s mobile: ' + R.waShow(num), options: apps.map((a) => ({ label: APPS[a], sub: 'Chat with ' + R.waShow(num), value: a, icon: 'wa', on: !!to && to.pkg === a }))
      .concat([{ label: 'Another contact', sub: 'Share sheet of this phone: any contact, email, Drive', value: '', icon: 'share', on: !to }, { label: 'Change mobile number', sub: 'Saved in this plan, under Customer', value: 'edit', icon: 'pencil' }]),
    onPick: (v) => {
      if (v === 'edit') { setTimeout(() => numberSheet(again), 200); return; }
      if (v) { elsewhere = null; local.set('suryax.chatapp', v); } else elsewhere = p.id;
      if (again) again();
    } });
  }
  function numberSheet(again) {
    const p = A.state.plan;
    let val = p.site.mobile || '';
    sheet({ title: 'Customer\'s mobile', sub: 'WhatsApp number of the customer. Saved in this plan.', content: (api) => {
      const note = h('p', { class: 'hint', data: { note: 'mobile' }, text: 'Format: 98765 43210. Outside India: + and the country code first.' });
      const save = () => {
        if (!R.waNumber(val)) { note.className = 'hint red'; note.textContent = 'Not a mobile number. Format: 98765 43210.'; return; }
        api.close(); elsewhere = null;
        // (another number: that customer has had no design yet, so the next message is a first one, not a revised one)
        A.change((pp) => { if (R.waNumber(pp.site.mobile) !== R.waNumber(val)) pp.sent = { n: 0, of: '' }; pp.site.mobile = val.trim(); }, { keepPanels: true });
        if (again) setTimeout(again, 0);
      };
      return [h('div', { class: 'g' }, h('div', { class: 'field', style: { margin: '10px 12px' } }, h('label', { text: 'Mobile (WhatsApp)' }),
        h('input', { class: 'inp', type: 'tel', data: { field: 'mobile' }, value: val, placeholder: '98765 43210', autocomplete: 'off', oninput: (e) => { val = e.target.value; }, onkeydown: (e) => { if (e.key === 'Enter') save(); } }), note)),
      h('div', { class: 'acts pad', style: { marginTop: '12px' } }, h('button', { class: 'bt f bl', data: { act: 'savemobile' }, text: 'Save', onclick: save }))];
    } });
  }

  /* the steps to a chat, one opening of WhatsApp each: { kind: 'text', text } or { kind: 'pdf' | 'video' | 'image', name,
     mime, text (on a video or an image only) }. The sheet lists them; the next one begins GO_MS after the person is back,
     so that there is time to close the sheet, which ends the run. A person back within AWAY_MS sent nothing (a wrong
     number, a second thought): the next one then waits for its button. Kept for 15 minutes across a restart of the app. */
  const STEPS = { text: ['Message', 'wa', 'Send message'], pdf: ['Design PDF', 'file', 'Send design PDF'], video: ['3D video', 'video', 'Send video'], image: ['Image of the view', 'image', 'Send image'] };
  const GO_MS = 900, AWAY_MS = 2500;
  let run = null;
  const runKept = () => RP.store.set('share.run', run ? { to: run.to, name: run.name, steps: run.steps, i: run.i, at: run.at } : null);
  H.chat = function (steps, to) {
    const p = A.state.plan;
    endRun();
    run = { to, name: (p && p.site.customer) || '', steps: steps.filter(Boolean), i: 0, at: Date.now() };
    return fire();
  };
  function endRun() { const r = run; run = null; if (r) { clearTimeout(r.timer); if (r.sheet) r.sheet.close(); runKept(); } }
  /* opens WhatsApp for the step that is due */
  function fire() {
    const r = run, N = native(), st = r && r.steps[r.i];
    if (!st) { endRun(); return false; }
    clearTimeout(r.timer); r.going = false;
    let ok = false;
    try { ok = st.kind === 'text' ? !!N.chatText(r.to.pkg, r.to.num, st.text) : !!N.chatFile(r.to.pkg, r.to.num, st.name, st.mime, st.text || ''); } catch (e) { ok = false; }
    if (!ok) { endRun(); toast(st.kind === 'text' ? 'WhatsApp did not open.' : st.kind === 'video' ? 'The video could not be shared. Render it again.' : 'The file could not be shared.'); return false; }
    if (st.kind === 'text' || st.text) meet(r.to.num);
    r.i++; r.at = Date.now();
    if (r.i >= r.steps.length) { endRun(); return true; }
    runKept();
    if (r.sheet && r.sheet.isOpen()) r.sheet.refresh(); else runSheet();
    return true;
  }
  function runSheet() {
    const r = run;
    r.sheet = sheet({ title: 'Send to ' + (r.name || R.waShow(r.to.num)), sub: APPS[r.to.pkg] + ' \u00b7 ' + R.waShow(r.to.num), content: () => {
      const due = r.steps[r.i] || r.steps[r.steps.length - 1], k = STEPS[due.kind];
      return [
        h('div', { class: 'g ii', data: { run: String(r.i) + ' of ' + r.steps.length } }, r.steps.map((x, i) => h('div', { class: 'c step ' + (i < r.i ? 'ok' : '') },
          h('span', { class: 'ck' + (i < r.i ? ' on' : ''), html: i < r.i ? icon('check', 14, 3.2) : '' }),
          h('div', { class: 'm' }, h('div', { class: 't', text: STEPS[x.kind][0] })),
          h('span', { class: 'v ' + (i === r.i ? 'gn' : 'k'), text: i < r.i ? 'Opened in WhatsApp' : i === r.i ? 'Next' : '' })))),
        h('div', { class: 'acts pad', style: { marginTop: '14px' } }, h('button', { class: 'bt f bl', data: { act: 'runnext' }, onclick: () => fire() }, r.going ? RP.motion.mark('chat', 'Opening WhatsApp', 20, true) : [ic(k[1], 18), k[2]])),
        h('p', { class: 'cap', text: 'Press Send in WhatsApp, then return to this screen for the next item. If WhatsApp asks for a contact, select the customer under Recent chats.' }),
      ];
    }, onClose: () => { if (run === r) { r.sheet = null; endRun(); } } });
  }
  /* the person is back from WhatsApp: the next step, after a moment */
  function runOn() {
    const r = run;
    if (!r || Date.now() - r.at > NEXT_MS) return false;
    r.going = Date.now() - r.at > AWAY_MS;
    if (r.sheet && r.sheet.isOpen()) r.sheet.refresh(); else runSheet();
    clearTimeout(r.timer);
    if (r.going) r.timer = setTimeout(() => { if (run === r) fire(); }, GO_MS);
    return true;
  }
  /* for the checks (chatprobe=1 on the link): the phone app's functions of the chat, asked on a phone without WhatsApp */
  H.probe = function () {
    const N = native();
    let r = null;
    try { r = { apps: N.chatApps(), write: N.sharedWrite('probe.txt', btoa('probe')) }; if (!r.apps) { r.text = N.chatText('com.whatsapp', '919876543210', 'probe'); r.file = N.chatFile('com.whatsapp', '919876543210', 'probe.txt', 'text/plain', ''); } N.sharedDelete('probe.txt'); } catch (e) { r = { failed: String(e && e.message) }; }
    console.log('ROOFAPP chatprobe ' + JSON.stringify(r));
  };
  H.running = () => (run ? { i: run.i, n: run.steps.length, kind: (run.steps[run.i] || {}).kind, going: !!run.going } : null);
  /* The design to the customer: the PDF (its bytes as base64), with the video or alone. To the chat: the message, the PDF,
     the video. By the share sheet, as in build 161: the PDF, then the video with the message on it, or the message. */
  H.design = function (pdf, film) {
    const N = native(), to = H.to(), kind = film ? 'both' : 'pdf', words = H.words(kind);
    if (to && N.sharedWrite && N.sharedWrite(pdf.name, pdf.data)) {
      H.chat([words ? { kind: 'text', text: words } : null, { kind: 'pdf', name: pdf.name, mime: 'application/pdf' }, film ? { kind: 'video', name: film.name, mime: 'video/mp4' } : null], to);
      return;
    }
    shareFile(pdf.name, 'application/pdf', 'data:application/pdf;base64,' + pdf.data);
    if (!H.onPhone()) return;
    if (film) H.next({ kind: 'video', files: [{ name: film.name, mime: 'video/mp4' }], text: words });
    else if (words) H.next({ kind: 'text', text: words });
  };
  /* the video alone: to a chat that is there with its message on it, to a new one after the message; true when it went */
  H.film = function (v) {
    const to = H.to(), words = H.words('video'), it = { kind: 'video', name: v.name, mime: 'video/mp4' };
    if (!to) return H.files([{ name: v.name, mime: 'video/mp4' }], words);
    return H.chat(!words ? [it] : met(to.num) ? [Object.assign(it, { text: words })] : [{ kind: 'text', text: words }, it], to);
  };

  function shareText(text) {
    const N = native();
    if (N && N.shareText) { N.shareText(text); return; }
    sheet({ title: 'Message', sub: 'Copy and paste into WhatsApp.', content: () => [h('div', { class: 'card' }, h('pre', { class: 'msg', text: text })), h('div', { class: 'acts pad', style: { marginTop: '12px' } }, h('button', { class: 'bt f bl', text: 'Copy', onclick: () => { try { navigator.clipboard.writeText(text); toast('Copied'); } catch (e) { toast('Select the text and copy it'); } } }))] });
  }
  H.text = shareText;
  const fileName = (p, ext) => ((p.site.customer || 'plan').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'plan') + '-roof' + ext;

  H.picture = function () {
    const p = A.state.plan, N = native(), to = H.to();
    const url = SC.snapshot(), name = fileName(p, '.png'), words = A.state.res.count ? figures(A.yearNow()) : ''; // 7.0.0: no figures of a plan without panels
    // 6.19.0: to the customer's chat
    if (to && N.sharedWrite && N.sharedWrite(name, url.split(',')[1])) {
      const it = { kind: 'image', name, mime: 'image/png' };
      H.chat(met(to.num) || !words ? [Object.assign(it, { text: words })] : [{ kind: 'text', text: words }, it], to);
      return;
    }
    shareFile(name, 'image/png', url, words);
  };
  const figures = (year) => R.message(A.state.plan, A.S, A.state.res, year, { contact: H.contact(), company: RP.doc.company() });
  H.message = async function () {
    const st = A.state;
    if (!A.canSend()) return;
    if (!st.res.shade) R.shadeOf(st.plan, A.S, st.res);
    // 6.6: the shade over the year, worked out first if it is not yet
    let y = A.yearNow();
    if (!y) y = await RP.motion.during(A.year(), 'Calculating annual shade', 'sun');
    if (!st.plan || !st.res) return;
    const words = figures(y), to = H.to();
    if (to) H.chat([{ kind: 'text', text: words }], to); else shareText(words);
  };
  H.planFile = function (p) {
    const plan = p || A.state.plan;
    shareFile(fileName(plan, '.json'), 'application/json', JSON.stringify(plan), 'Roof plan of ' + (plan.site.customer || 'a customer') + '. Open it in SuryaX.');
  };

  /* 6.15.1 (the seventh paper, 3.1 and P10): the Share tab opens with the plan's state in one card, Before you share:
     green when every number is measured, gold with what is not, red with a fault; nothing is blocked. Then the outputs
     in three groups: Send, This plan, Other. */
  H.tray = function (t) {
    const st = A.state, p = st.plan;
    t.appendChild(beforeShare());
    const tile = (ico, label, sub, fn) => h('button', { class: 'tile wide', onclick: fn }, ic(ico, 24), h('span', { text: label }), h('small', { text: sub }));
    const kv = (label, sub, val, fn, key) => h('button', { class: 'kv', data: key ? { row: key } : {}, onclick: fn }, h('span', { class: 'k' }, label, sub ? h('small', { text: sub }) : null), val == null ? h('span', { class: 'vv', html: icon('chev', 18) }) : h('span', { class: 'vv', text: val }));
    // 6.19.0: where it goes, the WhatsApp chat of the customer's number, in place of the head of the group: the four
    // outputs stay in sight under it on a small phone
    const row = H.toRow(() => A.redraw());
    // 6.20.0: under it the design link, the one thing to send; the files are for whoever asks for them
    // (while the line above has its two choices, the Send of the row below is one of them)
    t.appendChild(h('div', { class: 'g sendto' + (t.querySelector('[data-before]') ? ' asked' : '') }, row, RP.linkui.row()));
    t.appendChild(h('div', { class: 'row send' },
      tile('file', 'Design PDF', 'all views', () => RP.doc.open()),
      tile('video', 'Video', 'for the customer', () => RP.video.open()),
      tile('wa', 'Message', 'with the figures', H.message),
      tile('image', 'Image', 'of this view', H.picture)));
    t.appendChild(h('div', { class: 'tlbl', text: 'This plan' }));
    const nx = A.guideNow();
    t.appendChild(h('div', { class: 'g' },
      kv('Customer', [p.site.mobile, p.site.address].filter(Boolean).join(' · ') || 'Name, mobile, address', p.site.customer || 'Add', H.customer, 'customer'),
      kv('Project details', 'This customer: ST Green ID, inverter, payment, charges, cable lengths, notes', null, () => RP.doc.details(), 'details'),
      kv('Checklist', 'Six steps of the plan, with pending items', nx ? nx.steps.filter((x) => x.state === 'ok').length + ' of 6 done' : '', H.checks, 'checks')));
    t.appendChild(h('div', { class: 'tlbl', text: 'Other' }));
    t.appendChild(h('div', { class: 'g' },
      kv('Plan file', 'To keep or send to another phone', null, () => H.planFile(), 'file'),
      kv('Report a problem', 'Sends the plan and the activity log to the office', null, H.report, 'report')));
  };
  /* the plan's state at the head of the Share tab. 7.0.0 (Bharat, 27 Dec: "Before Send, show one line with two choices: Measure now, or Send anyway. No pop-ups, no long lists, no repeated
     warnings. The customer never sees any of this."): a fault in red; else how many measurements are required, with the two choices, once for the plan as it is; else ready */
  const sentAnyway = () => { const st = A.state; return !!st.plan && st.sendOk === st.plan.id + st.plan.updated; };
  function sendNow() {
    const k = RP.linkui.status().key;
    if (['none', 'off', 'made', 'changed', 'stale'].includes(k)) RP.linkui.send(); else RP.doc.open();
  }
  function beforeShare() {
    const st = A.state, res = st.res, P = A.needs(), faults = (res.issues || []).filter((i) => i.level === 'stop' || (i.ref && (i.ref.past || i.ref.clash)));
    // no panels: nothing to send, and why
    const none = A.noPanels();
    if (none && (!faults.length || R.roofText(st.plan, A.S, res))) return h('button', { class: 'bshare todo', data: { state: 'none' }, onclick: () => A.setTab('solar') }, h('span', { class: 'it', html: icon('info', 18) }), h('span', { class: 'm' }, h('b', { text: 'No panels on this plan' }), h('span', { class: 's', text: none.replace(/^No panels on this plan\. /, '') })), h('span', { class: 'chv', html: icon('chev', 18) }));
    const state = faults.length ? 'bad' : !P ? 'wait' : P.n ? 'todo' : 'ok', std = P ? P.standard.length : 0;
    if (state === 'wait') return h('div', { class: 'bshare wait', data: { state } }, RP.motion.row('sun', 'Checking the measurements'));
    const stdText = std ? 'Standard value used for ' + std + (std === 1 ? ' other' : ' others') : '';
    const head = faults.length ? faults.length + (faults.length === 1 ? ' issue to resolve' : ' issues to resolve') : P.n ? P.n + (P.n === 1 ? ' measurement required' : ' measurements required') : 'Ready to send';
    const sub = faults.length ? faults[0].text : P.n ? stdText : std ? stdText.replace(/ others?$/, std === 1 ? ' measurement' : ' measurements') : 'All measurements complete';
    const line = h('button', { class: 'bshare ' + state, data: { state }, onclick: () => (faults.length ? H.checks() : std ? H.toMeasure() : H.checks()) },
      h('span', { class: 'it', html: icon(state === 'ok' ? 'check' : state === 'todo' ? 'ruler' : 'alert', 18, state === 'ok' ? 3 : 2) }),
      h('span', { class: 'm' }, h('b', { text: head }), sub ? h('span', { class: 's', text: sub }) : null),
      h('span', { class: 'chv', html: icon('chev', 18) }));
    if (state !== 'todo' || sentAnyway() || st.temp) return line;
    return h('div', { class: 'bs2', data: { before: 'send' } }, line, h('div', { class: 'two' },
      h('button', { class: 'bt f', data: { act: 'measure' }, text: 'Measure now', onclick: () => RP.adding.measure() }),
      h('button', { class: 'bt gy', data: { act: 'sendanyway' }, text: 'Send anyway', onclick: () => { st.sendOk = st.plan.id + st.plan.updated; A.redraw(); sendNow(); } })));
  }
  /* the measurements the plan does without: each has a standard value whose usual error changes neither the shade in any season nor a fit (the engine decides, for this plan). For who
     wants to measure one all the same: a tap opens it */
  H.toMeasure = function () {
    const st = A.state;
    if (!st.res.shade) R.shadeOf(st.plan, A.S, st.res);
    const P = R.pending(st.plan, A.S, st.res), o = P.standard;
    sheet({ title: 'Standard values used', sub: o.length ? 'Not measured. Their usual error changes neither the shading nor the fit of this plan.' : 'All measurements of this plan are complete.', tall: true, content: (api) => [
      P.n ? h('div', { class: 'acts pad', style: { marginBottom: '12px' } }, h('button', { class: 'bt f bl', data: { act: 'run' }, onclick: () => { api.close(); RP.adding.measure(); } }, ic('ruler', 18), 'Measure now · ' + P.n + ' required')) : null,
      o.length ? h('div', { class: 'g' }, o.map((x) => h('button', { class: 'c', data: { measure: x.key }, onclick: () => { api.close(); A.goTo(x.at); } },
        h('span', { class: 'it soft', html: icon(x.what === 'height' ? 'height' : 'ruler', 18) }),
        h('div', { class: 'm' }, h('div', { class: 't', text: x.label }), h('div', { class: 's', text: x.how + (x.margin ? ' · ±' + U.mm(x.margin) + ' mm' : '') })),
        h('span', { class: 'chv', html: icon('chev', 16) })))) : null,
    ] });
  };
  H.tray.before = beforeShare;

  H.customer = function () {
    const p = A.state.plan, f = Object.assign({}, p.site);
    sheet({ title: 'Customer', tall: true, content: (api) => {
      const inp = (key, label, type) => h('div', { class: 'field' }, h('label', { text: label }), h('input', { class: 'inp', type: type || 'text', value: f[key] || '', oninput: (e) => { f[key] = e.target.value; } }));
      // 6.11: Plan name, for a lead with several plans ("Option 2: 5 kW on the main roof")
      return [inp('customer', 'Name'), inp('mobile', 'Mobile', 'tel'), inp('address', 'Address or area'), inp('title', 'Plan name (optional, for several plans of one customer)'), inp('executive', 'Measured by'), inp('notes', 'Notes'),
        h('div', { class: 'acts pad' }, h('button', { class: 'bt f bl', text: 'Save', onclick: () => { api.close(); A.change((pp) => { for (const k of ['customer', 'mobile', 'address', 'title', 'executive', 'notes']) pp.site[k] = (f[k] || '').trim(); if (!pp.site.title) delete pp.site.title; }, { keepPanels: true }); if (f.executive && !A.S.executive) { A.S.executive = f.executive.trim(); A.saveSettings(); } } }))];
    } });
  };

  /* 6.15.1 (G2): the Checklist is the six steps of the plan (Roof, On the roof, Around, Panels, Check, Share), each done,
     to do or with a fault, with what it still needs; a tap goes there. Then the design checks and Mark as verified. */
  H.checks = function () {
    const st = A.state, p = st.plan;
    if (!st.res.shade) R.shadeOf(p, A.S, st.res);
    const nx = A.guideNow(), ready = nx.line.state === 'ok';
    sheet({ title: 'Checklist', sub: ready ? 'All steps complete. Ready to share.' : 'Six steps of the plan. Tap a step to open its pending item.', tall: true, content: (api) => [
      h('div', { class: 'g' }, nx.steps.map((x) => h('button', { class: 'c step ' + x.state, data: { step: x.key, state: x.state }, onclick: () => { if (!x.go) return; api.close(); A.goTo(x.go); } },
        h('span', { class: 'ck' + (x.state === 'ok' ? ' on' : x.state === 'bad' ? ' bad' : ''), html: x.state === 'ok' ? icon('check', 14, 3.2) : x.state === 'bad' ? icon('x', 12, 3) : '' }),
        h('div', { class: 'm' }, h('div', { class: 't', text: x.name }), x.lines.length ? h('div', { class: 's', text: x.lines.slice(0, 3).join(' · ') + (x.lines.length > 3 ? ' · and ' + (x.lines.length - 3) + ' more' : '') }) : null),
        x.go ? h('span', { class: 'chv', html: icon('chev', 16) }) : null))),
      nx.left ? h('div', { class: 'acts pad', style: { marginTop: '12px' } }, h('button', { class: 'bt tn bl', data: { act: 'tomeasure' }, onclick: () => { api.close(); RP.adding.measure(); } }, ic('ruler', 18), 'Measure now · ' + nx.left + ' required')) : null,
      st.res.issues.length ? h('div', { class: 'lbl', text: 'To review' }) : null,
      st.res.issues.length ? h('div', { class: 'g' }, st.res.issues.map((i) => h('div', { class: 'issue', onclick: () => { if (!i.ref) return; api.close(); if (i.ref.elec) { A.setTab('elec'); A.select(i.ref.part ? { kind: 'part', id: i.ref.part } : i.ref.cable ? { kind: 'cable', id: i.ref.cable } : null); } else if (i.ref.table || i.ref.block) A.select(i.ref.table ? { kind: 'table', id: i.ref.table } : { kind: 'block', id: i.ref.block }); } }, h('span', { class: 'it ' + (i.level === 'stop' ? 'rd' : i.level === 'warn' ? 'yl' : 'gr'), html: icon(i.level === 'note' ? 'info' : 'alert', 16) }), h('p', { text: i.text })))) : null,
      h('div', { class: 'acts pad', style: { marginTop: '14px' } },
        p.verify && p.verify.done ? h('div', { class: 'nt mint' }, 'Verified by ' + (p.verify.by || 'the executive') + ' on ' + new Date(p.verify.at).toLocaleDateString('en-IN')) :
          h('button', { class: 'bt ' + (ready ? 'f' : 'gy') + ' bl', text: ready ? 'Mark as verified' : 'Mark as verified anyway', onclick: () => { api.close(); A.change((pp) => { pp.verify = { done: true, at: new Date().toISOString(), by: pp.site.executive || A.S.executive || '' }; }, { keepPanels: true }); toast('Marked as verified'); } })),
    ] });
  };

  const EMPTY = { front: 'Middle of the front row', back: 'Middle of the rear row', end: 'End with lower solar access' };
  /* App settings, on Home only: one set for every plan on this phone, never part of a customer's
     plan (Bharat, 7 Dec 2026: "keep the app settings separate from the plan settings"). A plan's own
     details are its Project details. Your name, then the settings in parts, in the order of the work.
     Each part opens on a sheet of its own over the list, so no part is mixed with another.
     6.13.0 (Bharat, 10 Dec: "work on the app settings properly categorized and it's ui/ux"): the parts in four
     groups, each row saying in one line what is set now. Panels and structure is gone: Panel models,
     Structures and Inverters are rows of Equipment. */
  // 6.14.2 (fifth paper, 3.9): App settings in five groups; the defaults of a new plan on one page (they were on five)
  const PARTS = [
    ['structures', 'Structure types', 'Prefabricated kits, part by part, with their parts lists'],
    // 6.16.0 (Bharat, 22 Dec: "in settings i can change them easily and with picture in settings to pu the values")
    ['spacing', 'Column spacing', 'Frame span, bay spacing and diagonal, on a drawing'],
    ['panels', 'Panel models', 'Makes, wattages and sizes'],
    ['inverters', 'Inverters', 'On-grid and hybrid models with their sizes'],
    ['defaults', 'Defaults for new plans', 'Structure, civil block, panel, inverter, floor height, parapet, electrical layout'],
    ['place', 'Clearances', 'Empty slots on a table, parapet clearance, clearances'],
    ['sun', 'Sun and generation', 'Units per kW per year, the shade check hours'],
    ['elec', 'Electrical layout', 'The cable to order, the inverters'],
    // 7.0.0 (Bharat, 27 Dec: the CEO can add more cities in Company settings)
    ['cities', 'Cities', 'Units per kW a year and position of each city'],
    ['company', 'Company', 'Logo, name, phone numbers, website, contact for design queries'],
    ['pdf', 'Design PDF and video', 'Additional notes, the approval page, generation, tolerance, video music'],
    // 6.15.1 (Bharat, 17 Dec, 22:46: "just let me put the domain from settings")
    ['designpage', 'Design link', 'The address of the customer\'s design page and the steps it lists'],
    ['phone', 'Device', 'User name, feet with mm, eye height, 3D quality, guide mode, backup folder, device check'],
  ];
  const GROUPS = [
    ['Equipment', [['structures', 'box3', 'gn'], ['spacing', 'width', 'tl'], ['panels', 'sun', 'yl'], ['inverters', 'bolt', 'or']]],
    ['Defaults', [['defaults', 'plus', 'bl']]],
    ['Company settings', [['company', 'image', 'gn'], ['cities', 'compass', 'bl']]],
    ['Design rules', [['place', 'target', 'tl'], ['sun', 'calendar', 'yl'], ['elec', 'bolt', 'pu']]],
    ['Documents', [['pdf', 'file', 'bl'], ['designpage', 'link', 'tl']]],
    ['Device', [['phone', 'phone', 'gr']]],
  ];
  /* what each part has set now, in one line */
  function partNow(key) {
    const S = A.S, D = RP.doc;
    try {
      switch (key) {
        case 'company': return ((S.company && S.company.name) || 'ST Green Energy') + ' · logo, phone numbers, website';
        case 'pdf': return D.pointsOf().length + ' points · ' + (({ last: 'approval page last', separate: 'approval page apart', none: 'no approval page' })[D.approval()] || '') + ' · ' + (RP.video.musicKey() === 'none' ? 'no music' : 'music on');
        case 'panels': return (S.panels || []).length + ' models';
        case 'structures': { const n = RP.types.list(S).length; return 'Prefabricated kits · ' + n + (n > 1 ? ' types' : ' type'); }
        case 'spacing': { const t = RP.types.defaultType(S), js = [...new Set([].concat(...RP.types.sortSets(t).map((k) => t.sets[k].J)))].sort((a, b) => a - b); return 'Frame span ' + U.mm(t.frame.A) + ' · bays ' + U.mm(js[0]) + (js.length > 1 ? ' to ' + U.mm(js[js.length - 1]) : ''); }
        case 'defaults': return (S.structure.kind === 'prefab' ? RP.types.nameOf(RP.types.defaultType(S)) : RP.types.siteName(S.structure)) + ' · ' + S.panel.watt + ' W · floor ' + U.mm(S.floorH);
        case 'inverters': return (RP.equip.INVERTERS || []).length + ' models';
        case 'place': return (EMPTY[S.emptyAt] || EMPTY.front) + ' · parapet clearance ' + U.mm(S.wallGap);
        case 'build': return 'Floor ' + U.mm(S.floorH) + ' · parapet ' + U.mm(S.parapetH) + ' × ' + U.mm(S.parapetT) + ' · house ' + (S.lockHouse !== false ? 'locked' : 'can be moved');
        case 'sun': return U.num(S.unitsPerKwp) + ' units per kW a year · checked ' + R.hourText(S.checkFrom) + ' to ' + R.hourText(S.checkTo);
        case 'cities': { const l = RP.cities.list(S), n = l.filter((c) => unitsOfCity(c) == null).length; return l.length + ' cities' + (n ? ' · ' + n + ' without units per kW' : ''); }
        case 'elec': { const t = RP.elec.ruleText(RP.elec.ruleOf(S)); return 'Cable to order: ' + t; }
        case 'designpage': return (S.designPage || 'Address not set') + ' · ' + RP.linkui.stepsText();
        case 'phone': return (RP.arka.me() ? RP.arka.me().name || '' : S.executive || 'User name') + ' · ' + (S.feet === 'pad' ? 'feet on the pad only' : 'feet beside mm') + ' · 3D ' + (({ auto: 'normal', sharp: 'sharp', fast: 'fast' })[S.quality] || 'normal') + (S.guideMode ? ' · guide mode on' : '');
      }
    } catch (e) { /* a part not ready yet says nothing */ }
    return '';
  }
  /* 7.0.0: the units per kW of a city; the company's own place has them under Sun and generation */
  const homeCity = (c) => { const m = RP.cities.home(A.S); return !!m && m.id === c.id && !c.own; };
  const unitsOfCity = (c) => (homeCity(c) ? A.S.unitsPerKwp : c.units);
  const mayCities = () => !RP.arka.configured || !!(RP.arka.me() || {}).settings;
  function saveCity(id, patch) {
    const S = A.S, l = Array.isArray(S.cities) ? S.cities.slice() : [], i = l.findIndex((x) => x.id === id);
    if (patch === null) { if (i >= 0) l.splice(i, 1); } else if (i >= 0) l[i] = Object.assign({}, l[i], patch); else l.push(Object.assign({ id }, patch));
    S.cities = l; A.saveSettings();
    // the plan that is open is worked out with the city as it is now
    const p = A.state.plan, c = p && p.site.cityId === id ? RP.cities.get(id, S) : null;
    if (p && A.state.screen === 'edit') { if (c) A.change((q) => RP.cities.put(q, c), { keepPanels: true }); A.evaluate(); }
  }
  function cityEdit(c, done) {
    const listed = RP.cities.LIST.some((x) => x.id === c.id), may = mayCities(), v = { name: c.name || '', state: c.state || '' }, fresh = !c.id;
    const kv = (label, sub, value, fn, key) => h('button', { class: 'kv', data: { row: key }, disabled: may ? null : true, onclick: may ? fn : null }, h('span', { class: 'k' }, label, sub ? h('small', { text: sub }) : null), h('span', { class: 'vv' + (may ? '' : ' dark'), text: value }));
    const set = (patch, api) => { Object.assign(c, patch); if (!fresh) { if (homeCity(c) && 'units' in patch && Object.keys(patch).length === 1) { A.S.unitsPerKwp = patch.units; A.saveSettings(); if (A.state.screen === 'edit') A.evaluate(); } else saveCity(c.id, listed ? Object.assign({ name: c.name, state: c.state, lat: c.lat, lon: c.lon }, patch) : patch); } api.refresh(); };
    const text = (key, label, ph) => h('div', { class: 'field', style: { margin: '10px 12px' } }, h('label', { text: label }), h('input', { class: 'inp', type: 'text', value: v[key], placeholder: ph, data: { f: key }, oninput: (e) => { v[key] = e.target.value; } }));
    const s = sheet({ title: fresh ? 'Add city' : c.name, sub: fresh ? 'Its position gives the sun. Units per kW a year give the generation*.' : [c.state, c.own && !listed ? 'added by the company' : ''].filter(Boolean).join(' · '), onClose: done, content: (api) => {
      const near = c.lat != null && c.lon != null ? RP.cities.TABLES[RP.cities.tableOf(c.lat, c.lon)].name : null, u = fresh ? c.units : unitsOfCity(c);
      return [
        fresh ? h('div', { class: 'g' }, text('name', 'City', 'Name'), text('state', 'State', 'State')) : null,
        h('div', { class: 'g', style: { marginTop: '10px' } },
          kv('Units per kW a year', 'As published for the state or measured by the company', u == null ? 'Not set' : U.num(u), () => pad({ back: api, kind: 'int', unit: 'units', title: 'Units per kW a year', sub: 'Before tilt, orientation and shading. Not set: no generation is shown for this city.', value: u, min: 500, max: 2500, allowEmpty: !homeCity(c), onDone: (x) => set({ units: x }, api) }), 'units'),
          kv('Latitude', 'Degrees north, for example from Google Maps', c.lat == null ? 'Not set' : c.lat + '\u00b0', () => pad({ back: api, kind: 'num', unit: '\u00b0', title: 'Latitude', value: c.lat, min: 6, max: 37.5, onDone: (x) => set({ lat: Math.round(x * 1e4) / 1e4 }, api) }), 'lat'),
          kv('Longitude', 'Degrees east', c.lon == null ? 'Not set' : c.lon + '\u00b0', () => pad({ back: api, kind: 'num', unit: '\u00b0', title: 'Longitude', value: c.lon, min: 68, max: 97.5, onDone: (x) => set({ lon: Math.round(x * 1e4) / 1e4 }, api) }), 'lon'),
          near ? h('div', { class: 'kv', data: { row: 'table' } }, h('span', { class: 'k' }, 'Monthly distribution', h('small', { text: 'Table of the nearest published city' })), h('span', { class: 'vv dark', text: c.months ? 'Own values' : near })) : null),
        !may ? h('p', { class: 'cap', text: 'Changed by the CEO only.' }) : fresh ? h('div', { class: 'acts pad' }, h('button', { class: 'bt f bl', data: { act: 'addcity' }, text: 'Add', onclick: () => {
          const name = v.name.trim();
          if (!name || c.lat == null || c.lon == null) { toast(!name ? 'Enter the name of the city.' : 'Enter the latitude and longitude.'); return; }
          if (RP.cities.match(name, A.S)) { toast(name + ' is in the list.'); return; }
          const id = 'c-' + name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '-' + Date.now().toString(36);
          saveCity(id, { name, state: v.state.trim(), lat: c.lat, lon: c.lon, units: c.units || null }); s.close();
        } })) : c.own ? h('div', { class: 'acts pad' }, h('button', { class: 'bt ' + (listed ? 'gy' : 'rf') + ' bl', data: { act: 'dropcity' }, text: listed ? 'Restore the standard values' : 'Delete this city', onclick: () => { saveCity(c.id, null); s.close(); } })) : null,
      ];
    } });
    return s;
  }
  const aboutText = () => { const v = A.state.version; return 'Version ' + ((v && v.version) || '') + (v && v.build ? ', build ' + v.build : '') + '. Developed by Shravan Chaudhary.'; };
  /* the person on this phone: with the Arka login (6.0) the name comes from Arka and Log out is here;
     without it, Your name as typed */
  function who() {
    const S = A.S, X = RP.arka, me = X.me();
    if (X.configured) return h('div', { class: 'g' }, h('div', { class: 'c', data: { part: 'account' } }, h('span', { class: 'it soft', html: icon('user', 18) }),
      h('div', { class: 'm' }, h('div', { class: 't', text: me ? me.name || me.phone : 'Not logged in' }), h('div', { class: 's', text: me ? 'Logged in as ' + me.phone + '. Shown as Prepared by on new plans.' : '' })),
      me ? h('button', { class: 'bt sm gy', text: 'Log out', onclick: async () => {
        if (await confirm({ title: 'Log out?', text: 'Plans remain on this phone. Unsynced changes sync at the next login.', yes: 'Log out' })) X.logout();
      } }) : null));
    return h('div', { class: 'g' }, h('div', { class: 'field', style: { margin: '10px 12px' } },
      h('label', { text: 'User name' }),
      h('input', { class: 'inp', value: S.executive || '', placeholder: 'Name', oninput: (e) => { S.executive = e.target.value; A.saveSettings(); } }),
      h('p', { class: 'hint', text: 'Printed as Prepared by on the design PDF of new plans.' })));
  }
  /* 6.17.5 (the eighth paper, 5 E; board 7): what is not set yet, first on App settings. Column spacing: the default
     structure type still carries its supplier's values and nobody has confirmed them for the company. Design page
     address: not set. [[part, line]] */
  const spacingOfSupplier = () => {
    const TY = RP.types, t = TY.defaultType(A.S), d = (TY.DEFAULTS || []).find((x) => x.id === t.id);
    if (!d || d.frame.A !== t.frame.A) return false;
    return TY.sortSets(t).every((k) => !d.sets[k] || JSON.stringify([d.sets[k].J, d.sets[k].purlin, d.sets[k].rear]) === JSON.stringify([t.sets[k].J, t.sets[k].purlin, t.sets[k].rear]));
  };
  H.pendingSetup = function () {
    const S = A.S, out = [];
    try { if (S.structure.kind === 'prefab' && !S.spacingOk && spacingOfSupplier()) out.push(['spacing', 'Supplier values in use. Company values not confirmed.']); } catch (e) { /* types not ready */ }
    if (!S.designPage) out.push(['designpage', 'Address not set. Required for the design link.']);
    return out;
  };
  H.settings = function (part) {
    if (typeof part === 'string' && part) return settingsPart(part);
    sheet({ title: 'App settings', sub: 'Applies to every plan on this phone. Customer details are in each plan, under Project details.', tall: true, content: () => [
      (() => {
        const pend = H.pendingSetup();
        if (!pend.length) return null;
        return [h('div', { class: 'lbl hv-h', data: { group: 'pending' } }, h('span', { text: 'Pending setup' }), h('span', { class: 'hv-d att', text: pend.length === 1 ? '1 item' : pend.length + ' items' })),
          h('div', { class: 'g ii', data: { list: 'pending' } }, pend.map(([key, line]) => {
            const part = PARTS.find((q) => q[0] === key), row = [].concat(...GROUPS.map((g) => g[1])).find((q) => q[0] === key);
            return h('button', { class: 'c', data: { pending: key }, onclick: () => settingsPart(key) }, h('span', { class: 'it yl', html: icon(row[1], 18) }),
              h('div', { class: 'm' }, h('div', { class: 't', text: part[1] }), h('div', { class: 's att', text: line })), h('span', { class: 'chv', html: icon('chev', 18) }));
          }))];
      })(),
      GROUPS.map(([name, rows]) => [h('div', { class: 'lbl', text: name }), h('div', { class: 'g ii' }, rows.map(([key, ico, col]) => {
        const part = PARTS.find((q) => q[0] === key);
        return h('button', { class: 'c', data: { part: key }, onclick: () => settingsPart(key) }, h('span', { class: 'it ' + col, html: icon(ico, 18) }),
          h('div', { class: 'm' }, h('div', { class: 't', text: part[1] }), h('div', { class: 's', text: partNow(key) || part[2] })), h('span', { class: 'chv', html: icon('chev', 18) }));
      }))]),
      h('p', { class: 'cap', text: aboutText() }),
      h('div', { class: 'pad', style: { marginTop: '6px' } }, h('button', { class: 'bt tx', data: { act: 'licences' }, text: 'Open-source licences', onclick: () => H.licences() })),
    ] });
  };
  /* 6.17.1: the software of others that the app carries, each with its licence. The icons are Material Symbols
     (Apache License 2.0), whose text goes with every copy of the app; the 3D library's notice likewise. The typeface
     carries its licence in its own files. */
  const LICENCES = [
    { name: 'Material Symbols', use: 'Icons', by: 'Google', licence: 'Apache License 2.0', file: 'apache-2.0.txt' },
    { name: 'three.js', use: '3D view', by: 'three.js authors', licence: 'MIT License', file: 'mit-three.txt' },
    { name: 'Inter', use: 'Typeface', by: 'The Inter Project Authors', licence: 'SIL Open Font License 1.1' },
    { name: 'Marcellus', use: 'Typeface of the greeting', by: 'Brian J. Bonislawsky, Astigmatic', licence: 'SIL Open Font License 1.1', file: 'ofl-marcellus.txt' },
  ];
  H.licences = function () {
    sheet({ title: 'Open-source licences', sub: 'Third-party software included in this app.', tall: true, content: (api) => [
      h('div', { class: 'g' }, LICENCES.map((x) => h('button', { class: 'kv', data: { lic: x.name }, onclick: x.file ? () => licenceText(x, api) : null },
        h('span', { class: 'k' }, x.name, h('small', { text: x.use + ' · ' + x.by })), h('span', { class: 'vv' + (x.file ? '' : ' dark'), text: x.licence })))),
      h('p', { class: 'cap', text: 'Inter: licence text at openfontlicense.org; the notice is in the font files.' }),
    ] });
  };
  async function licenceText(x, back) {
    let text = '';
    try { const r = await fetch('licences/' + x.file); if (r.ok) text = await r.text(); } catch (e) { /* opened as a plain file */ }
    // the text as paragraphs: its lines are broken at 80 letters, wider than a phone
    text = text.replace(/\r/g, '').split(/\n\s*\n/).map((q) => q.replace(/\s*\n\s*/g, ' ').trim()).filter(Boolean).join('\n\n');
    sheet({ title: x.name, sub: x.licence, tall: true, content: () => [h('div', { class: 'card' }, h('pre', { class: 'msg lic', text: text || 'Licence text not available.' }))] });
  }
  function settingsPart(key) {
    // 6.13.0: the old part Panels and structure opens Structures; 6.14.2: Buildings is in Defaults for new plans
    if (key === 'equip') key = 'structures';
    if (key === 'build') key = 'defaults';
    const S = A.S, part = PARTS.find((q) => q[0] === key);
    if (!part) return;
    if (key === 'company') return RP.doc.companySheet();
    if (key === 'panels') return RP.kitui.panels();
    if (key === 'structures') return RP.structui.list();
    if (key === 'spacing') return RP.structui.spacing();
    if (key === 'inverters') return RP.kitui.inverters();
    const row = (label, sub, value, fn, key) => h('button', { class: 'kv', data: key ? { row: key } : {}, onclick: fn }, h('span', { class: 'k' }, label, sub ? h('small', { text: sub }) : null), h('span', { class: 'vv', text: value }));
    const lenRow = (k, label, sub, min, max) => row(label, sub, A.lenText(S[k]), () => pad({ title: label, sub, value: S[k], min, max, onDone: (v) => { S[k] = v; A.saveSettings(); reopen(); A.evaluate(); } }));
    let api = null;
    const reopen = () => { if (api) api.close(); setTimeout(() => settingsPart(key), 220); };
    const D = RP.doc, V = () => RP.video;
    const parts = {
      pdf: () => [
        h('div', { class: 'g' },
          row('Additional notes', 'Numbered points on page 2 of every PDF', D.pointsOf().length + ' points', () => D.pointsSheet(reopen)),
          row('Notes and approval page', 'The notes of the plan and the two boxes to sign', D.APPROVAL[D.approval()], () => pick({ title: 'Notes and approval page', sub: 'The notes of the plan, what the customer will arrange, and the boxes Design done by and Client signature.', options: [
            ['last', 'In the PDF, as its last page'], ['separate', 'A separate PDF, for printing and signature'], ['none', 'Not in the PDF. Notes are printed on page 2.']].map(([v, sub]) => ({ label: D.APPROVAL[v], sub, value: v, on: D.approval() === v })), onPick: (v) => { S.approval = v; A.saveSettings(); reopen(); } })),
          // 6.6: the shade of every day of the year (Bharat, 8 Dec: "on which days it's getting the shade"); 6.6.1: on a
          // page of its own after the shade page ("lets not squeeze the shade photo page")
          row('Annual shade analysis', 'Shading for every day of the year, by month, hour and obstruction', S.pdfYear === false ? 'Not shown' : 'Shown', () => pick({ title: 'Annual shade analysis', sub: 'A separate page of the design PDF, after Sun and shade. Always available on screen: Sun, Annual shade analysis.', options: [[true, 'Shown', 'Statement, chart and table by obstruction, on the page after Sun and shade'], [false, 'Not shown', 'Shading on 21 December only']].map(([v, l, sub]) => ({ label: l, sub, value: v, on: (S.pdfYear !== false) === v })), onPick: (v) => { S.pdfYear = v; A.saveSettings(); reopen(); } })),
          // 6.3.2: the units month by month (Bharat, 8 Dec: "keep it optional")
          row('Monthly generation', 'Bars for the 12 months in the design PDF, with units a day', S.pdfGen === false ? 'Not shown' : 'Shown', () => pick({ title: 'Monthly generation', sub: 'Units a year are always printed.', options: [[true, 'Shown', 'Bars for the 12 months, units a day, peak and minimum months'], [false, 'Not shown', 'Units a year only, in the sun and shade table']].map(([v, l, sub]) => ({ label: l, sub, value: v, on: (S.pdfGen !== false) === v })), onPick: (v) => { S.pdfGen = v; A.saveSettings(); reopen(); } })),
          // 6.3.2: how near the site measurements are, printed under the roof dimensions on page 5
          row('Measurement tolerance', 'Printed on page 5, under the roof dimensions', S.tolerance ? '±' + U.mm(S.tolerance) + ' mm' : 'Not printed', () => pick({ title: 'Measurement tolerance', sub: 'Page 5: "All dimensions are from the site survey (tolerance ±300 mm)."', options: [200, 300, 400, 500, 0].map((v) => ({ label: v ? '±' + U.mm(v) + ' mm' : 'Not printed', value: v, on: (S.tolerance || 0) === v })), onPick: (v) => { S.tolerance = v; A.saveSettings(); reopen(); } })),
          // the music under the video of every plan (6.4; 6.19.2: a piece of our own, and a button to listen to each)
          row('Video music', 'On the video of every plan. The track ends on the final card', V().musicKey() === 'none' ? 'No music' : V().MUSIC[V().musicKey()].name, () => V().musicSheet(reopen)),
          // 6.16.0 (Bharat, 15 Dec: "put option to show the sun path too while playing the day")
          row('Sun path in the video', 'Arc of the sun over the roof during the day sequence', S.videoPath === false ? 'Not shown' : 'Shown', () => pick({ title: 'Sun path in the video', sub: 'The 21 December sequence of the video.', options: [[true, 'Shown', 'Arc of the day with hour marks and the sun'], [false, 'Not shown', 'Closer view of the roof, shadows only']].map(([v, l, sub]) => ({ label: l, sub, value: v, on: (S.videoPath !== false) === v })), onPick: (v) => { S.videoPath = v; A.saveSettings(); reopen(); } }), 'videopath')),
      ],
      // 6.9: the Electrical layout of new plans and the rule for the cable to order (Bharat, 10 Dec: "do it by your
      // assumptions you took"; his own rule changes these two numbers)
      elec: () => {
        const r = RP.elec.ruleOf(S), save = (fn) => { S.cableRule = Object.assign({}, r); fn(S.cableRule); A.saveSettings(); reopen(); A.evaluate(); };
        return [
          h('div', { class: 'g' },
            row('Cable to order: extra', 'Added to the route for the bends and the sag of each run', r.slack + '%', () => pad({ kind: 'int', unit: '%', title: 'Extra on the route', sub: 'The cable to order is the route as laid, plus this share, plus a length at each end, for each run.', value: r.slack, min: 0, max: 50, presets: [5, 10, 15, 20].map((v) => ({ label: v + '%', value: v, on: r.slack === v })), onDone: (v) => save((x) => { x.slack = v; }) })),
            row('Cable to order: at each end', 'For the termination in the board, the inverter, the pit', U.num(r.ends * 1000) + ' mm', () => pad({ title: 'At each end', sub: 'Added at both ends of each run.', value: Math.round(r.ends * 1000), min: 0, max: 5000, presets: [500, 1000, 1500, 2000].map((v) => ({ label: U.num(v), value: v, on: Math.round(r.ends * 1000) === v })), onDone: (v) => save((x) => { x.ends = Math.round(v / 100) / 10; }) })),
            row('Inverters', 'On-grid and hybrid models with their sizes. The default of each kind', RP.kitui.inverterText(), () => RP.kitui.inverters(reopen))),
          h('p', { class: 'hint', style: { margin: '10px 16px' }, text: 'Now: ' + RP.elec.ruleText(r) + ', for each run. Conduit: the DC and AC routes off the structure, plus the extra.' }),
        ];
      },
      defaults: (me) => {
        const TY = RP.types, all = TY.list(S), def = TY.defaultType(S), civ = S.structure.civil, back = me;
        const panelNow = K.panelById(S.panels, S.panel.id);
        return [
          h('div', { class: 'lbl', text: 'Structure' }),
          h('div', { class: 'g' },
            // 6.18.0: the types that are offered (In stock, To order), and the site-cut sizes that are
            row('Structure', 'Default structure type', S.structure.kind === 'prefab' ? TY.nameOf(def) : TY.siteName(S.structure), () => pick({ back, title: 'Structure of new plans', sub: 'Complete types that are offered. Availability: App settings, Structure types.',
              options: all.filter((t) => TY.ready(t, S) && (TY.stockOf(t) !== 'none' || (S.structure.kind === 'prefab' && def.id === t.id))).map((t) => ({ label: TY.nameOf(t), sub: 'Prefabricated kit · ' + TY.setText(t) + (TY.stockOf(t) === 'order' ? ' · to order' : ''), value: t.id, on: S.structure.kind === 'prefab' && def.id === t.id }))
                .concat(RP.solar.STRUCTURES.filter((k) => TY.siteStock(S, k.key) !== 'none' || (S.structure.kind !== 'prefab' && Math.abs(k.front - S.structure.front) < 30 && Math.abs(k.back - S.structure.back) < 30)).map((k) => ({ label: k.label, sub: 'Cut on site · ' + TY.columnsText(k.front, k.back).toLowerCase(), value: 'cut:' + k.key, on: S.structure.kind !== 'prefab' && Math.abs(k.front - S.structure.front) < 30 && Math.abs(k.back - S.structure.back) < 30 }))),
              onPick: (v) => { if (String(v).startsWith('cut:')) { const k = RP.solar.STRUCTURES.find((x) => 'cut:' + x.key === v); S.structure.kind = k.kind; S.structure.front = k.front; S.structure.back = k.back; } else { const t = TY.byId(S, v); S.typeId = v; S.structure.kind = 'prefab'; S.structure.set = t.coat; } A.saveSettings(); } }), 'default'),
            row('Civil block', 'Cast around the foot of each column, or below its base plate on a pedestal', U.mm(civ.l) + ' × ' + U.mm(civ.w) + ' × ' + U.mm(civ.h), () => pick({ back, title: 'Civil block of new plans', options: [['l', 'Length', 'Along the table'], ['w', 'Width', 'Front to rear, along the frame'], ['h', 'Height', 'On the roof']].map(([k, l, sub]) => ({ label: l + ' ' + U.mm(civ[k]) + ' mm', sub, value: k })), onPick: (k) => pad({ back, title: 'Civil block: ' + ({ l: 'length', w: 'width', h: 'height' })[k], sub: ({ l: 'Along the table', w: 'Front to back, along the frame', h: 'Height on the roof' })[k], value: civ[k], min: k === 'h' ? 0 : 200, max: 1200, presets: (k === 'h' ? [130, 140, 150, 300, 450] : [200, 240, 250, 300, 400]).map((v) => ({ label: U.mm(v), value: v })), onDone: (v) => { civ[k] = v; A.saveSettings(); } }) }), 'civil'),
            row('Column extension', 'Both columns longer than the kit\'s, or shorter with a minus value. Set per plan: Solar, Structure', RP.kitui.adjustText(S.structure.extra), () => RP.kitui.columnPad({ back, sub: 'For new plans. None: the columns of the kit, ' + U.mm(def.frame.colFront) + ' and ' + U.mm(def.frame.colBack) + ' mm.', value: S.structure.extra || 0, onDone: (v) => { S.structure.extra = v; A.saveSettings(); } }), 'extra')),
          h('div', { class: 'lbl', text: 'Panel and inverter' }),
          h('div', { class: 'g' },
            row('Panel', 'Default panel model and wattage', (panelNow ? panelNow.make + ' ' + panelNow.name + ', ' : '') + S.panel.watt + ' W', () => pick({ back, title: 'Panel of new plans', options: [].concat(...(S.panels || K.PANELS).map((x) => (x.watts || []).map((w) => ({ label: x.make + ' ' + x.name + ', ' + w + ' W', sub: U.mm(x.L) + ' × ' + U.mm(x.W) + ' mm', value: x.id + '|' + w, on: S.panel.id === x.id && S.panel.watt === w })))),
              onPick: (v) => { const [pid, w] = v.split('|'), x = (S.panels || K.PANELS).find((q) => q.id === pid); if (!x) return; S.panel = { id: x.id, watt: +w, L: x.L, W: x.W, T: x.T || 35, gap: S.panel.gap || 20 }; A.saveSettings(); } }), 'panel'),
            row('Inverters', 'Default on-grid and hybrid inverters', RP.kitui.inverterText(), () => RP.kitui.inverters(() => back.refresh()), 'inverter')),
          h('div', { class: 'lbl', text: 'Buildings' }),
          h('div', { class: 'g' },
            lenRow('floorH', 'Floor height', 'Set per plan: Build, Floor height', 2000, 6000),
            lenRow('parapetH', 'Parapet height', 'When a parapet is added', 100, 3000),
            lenRow('parapetT', 'Parapet thickness', null, 50, 600),
            row('House position', 'Locked: a drag on the house moves the view', S.lockHouse !== false ? 'Locked' : 'Can be moved', () => pick({ back, title: 'House position', sub: 'Every distance on the plan is measured from the house.', options: [
              { label: 'Locked', sub: 'A drag on the house moves the view. Its size and height can be edited.', value: 'locked', on: S.lockHouse !== false },
              { label: 'Can be moved', sub: 'Press and hold the house to move it.', value: 'free', on: S.lockHouse === false },
            ], onPick: (v) => { S.lockHouse = v === 'locked'; A.saveSettings(); A.redraw(); } }), 'house')),
          h('div', { class: 'lbl', text: 'Electrical layout' }),
          h('div', { class: 'g' },
            row('On new plans', 'The plan\'s menu, This plan, switches it on or off for each plan', S.elecNew ? 'On' : 'Off', () => pick({ back, title: 'Electrical layout on new plans', options: [
              { label: 'Off', sub: 'Switched on in a plan when needed: its menu, This plan, Electrical layout.', value: false, on: !S.elecNew },
              { label: 'On', sub: 'Every new plan has the Electrical tab and its page in the design PDF.', value: true, on: !!S.elecNew },
            ], onPick: (v) => { S.elecNew = v; A.saveSettings(); } }), 'elec')),
          h('p', { class: 'cap', text: 'Existing plans keep their settings.' }),
        ];
      },
      place: () => [
        h('div', { class: 'g' },
          row('Empty slots on a table', 'When a table has more slots than panels. A slot shaded in winter is left empty first.', EMPTY[S.emptyAt] || EMPTY.front, () => pick({ title: 'Empty slots on a table', options: Object.keys(EMPTY).map((v) => ({ label: EMPTY[v], value: v, on: (S.emptyAt || 'front') === v })), onPick: (v) => { S.emptyAt = v; A.saveSettings(); reopen(); if (A.state.plan && A.state.plan.solar.mode === 'auto') A.placePanels({ quiet: true }); } })),
          lenRow('wallGap', 'Parapet clearance', 'Inside face of the wall to the panels', 0, 3000),
          lenRow('itemGap', 'Clearance around objects, low structure', null, 0, 3000),
          lenRow('clearance', 'Clearance above objects and walls', 'Minimum gap between the steel and any object below it', 0, 2000),
          lenRow('steelClear', 'Side clearance of the steel', 'Minimum gap beside columns and bracing', 0, 1000),
          // 6.11 (Bharat, 10 Dec: "take it like 15-20mm gap from the tank.(then give warning till 0)")
          lenRow('tankGap', 'Civil block to a tank or pipe', 'Clearance for casting the block. Kept by the automatic layout; a manual position inside it shows a warning', 0, 600)),
      ],
      // 7.0.0: the cities with their units per kW a year; the CEO changes them and adds more
      cities: () => [
        h('div', { class: 'g', data: { list: 'cityset' } }, RP.cities.list(S).map((c) => { const u = unitsOfCity(c); return h('button', { class: 'kv', data: { city: c.id }, onclick: () => cityEdit(Object.assign({}, c), reopen) }, h('span', { class: 'k' }, c.name, h('small', { text: c.state || '' })), h('span', { class: 'vv' + (u == null ? ' gold' : ' dark'), text: u == null ? 'Not set' : U.num(u) })); })),
        mayCities() ? h('div', { class: 'acts pad' }, h('button', { class: 'bt tn bl', data: { act: 'newcity' }, onclick: () => cityEdit({ units: null, lat: null, lon: null }, reopen) }, ic('plus', 18), 'Add city')) : null,
        h('p', { class: 'cap', text: 'Units per kW a year, before tilt, orientation and shading. A plan in a city without this number shows no generation.' }),
      ],
      sun: () => [
        h('div', { class: 'g' },
          row('Units per kW per year', ((RP.cities.home(S) || {}).name || 'Company location') + '. Other cities: Company settings, Cities', U.num(S.unitsPerKwp), () => pad({ kind: 'int', unit: 'units', title: 'Units per kW per year', sub: 'Uttar Pradesh average: 1,310 units per kW a year, distributed over the months, then adjusted for the tilt, orientation and shading of each roof.', value: S.unitsPerKwp, min: 600, max: 2500, presets: [{ label: 'Uttar Pradesh · 1,310', value: 1310, on: S.unitsPerKwp === 1310 }], onDone: (v) => { S.unitsPerKwp = v; A.saveSettings(); reopen(); A.evaluate(); } })),
          row('Shade check, 21 December', 'Time window', R.hourText(S.checkFrom) + ' to ' + R.hourText(S.checkTo), () => pick({ title: 'Shade check hours', options: [[9, 15], [9.5, 15], [10, 15], [9, 16], [8.5, 15.5]].map(([a, b]) => ({ label: R.hourText(a) + ' to ' + R.hourText(b), value: [a, b], on: S.checkFrom === a && S.checkTo === b })), onPick: (v) => { S.checkFrom = v[0]; S.checkTo = v[1]; A.saveSettings(); reopen(); A.evaluate(); } }))),
      ],
      // 6.15.1: the address of the customer's design page (branch web-static, on Cloudflare). He types it; the app checks
      // it is a web address and opens it to see the setup check. 6.20.0: each design's link is made on it, and typed by
      // whoever may change Arka's Settings it is on every phone of the team (linkui.js); the others see it.
      designpage: () => {
        let val = S.designPage || '';
        const X = RP.arka, team = S.designPage && S.designPageFrom === 'team', may = !X.configured || !!(X.me() || {}).settings;
        const note = h('p', { class: 'hint', data: { note: 'designpage' }, text: 'The address assigned by the host after deployment, for example suryax-design.example.workers.dev, or a custom domain pointing to it.' });
        const save = async () => {
          const host = H.designHost(val);
          if (host === null) { note.className = 'hint red'; note.textContent = 'Not a web address. Format: suryax-design.example.workers.dev or design.stgreenenergy.in.'; return; }
          await RP.linkui.setHost(host); reopen();
        };
        return [
          team && !may ? h('div', { class: 'g' }, h('div', { class: 'kv', data: { row: 'teampage' } }, h('span', { class: 'k' }, 'Address', h('small', { text: 'Set by Shravan for every phone of the team' })), h('span', { class: 'vv dark', style: { wordBreak: 'break-all' }, text: S.designPage }))) : h('div', { class: 'g' }, h('div', { class: 'field', style: { margin: '10px 12px' } },
            h('label', { text: 'Address' }),
            h('input', { class: 'inp', data: { field: 'designpage' }, value: val, placeholder: 'design.stgreenenergy.in', inputmode: 'url', autocapitalize: 'off', autocomplete: 'off', spellcheck: 'false', oninput: (e) => { val = e.target.value; }, onkeydown: (e) => { if (e.key === 'Enter') save(); } }),
            note)),
          team && !may ? null : h('div', { class: 'acts pad' }, h('button', { class: 'bt f bl', data: { act: 'savepage' }, text: X.on() && may ? 'Save for the team' : 'Save', onclick: save })),
          S.designPage ? h('div', { class: 'g', style: { marginTop: '6px' } },
            h('button', { class: 'kv', data: { act: 'openpage' }, onclick: () => H.openLink('https://' + S.designPage + '/setup') }, h('span', { class: 'k' }, 'Open the address', h('small', { text: 'Setup check: every row green when the page is ready' })), h('span', { class: 'vv', html: icon('chev', 18) }))) : null,
          h('div', { class: 'g', style: { marginTop: '10px' } }, row('Next steps', 'Listed on the page after the equipment', RP.linkui.stepsText(), () => RP.linkui.stepsSheet(reopen), 'steps')),
          h('p', { class: 'cap', text: S.designPage ? 'Each customer\'s design link uses this address: https://' + S.designPage + '/d/ and the design\'s code.' : 'Each customer\'s design link uses this address, with the design code.' }),
        ];
      },
      phone: () => [
        who(),
        h('div', { class: 'g', style: { marginTop: '12px' } },
          RP.backup.can() ? h('button', { class: 'kv', data: { part: 'backup' }, onclick: () => { if (api) api.close(); RP.backup.sheet(); } }, h('span', { class: 'k' }, 'Backup folder', h('small', { text: 'Copies of plans, design PDFs and videos in ' + RP.backup.path() + '. Retained after an uninstall.' })), h('span', { class: 'vv', text: RP.backup.rowText() })) : null,
          // build 161: the rendered files on this phone, and one button to delete them all
          H.onPhone() ? h('button', { class: 'kv', data: { part: 'rendered' }, onclick: () => { if (api) api.close(); H.rendered(); } }, h('span', { class: 'k' }, 'Videos and design PDFs', h('small', { text: 'Rendered files on this phone, and their deletion' })), h('span', { class: 'vv', html: icon('chev', 18) })) : null,
          row('Show feet with mm', 'On cards and the number pad, or the pad only', S.feet === 'pad' ? 'Pad only' : 'Cards and pad', () => { S.feet = S.feet === 'pad' ? 'cards' : 'pad'; A.saveSettings(); reopen(); A.redraw(); }),
          // 6.15.1 (the seventh paper, 3.1, 4): for a new executive's first plans; off, the working screen says nothing of done and missing
          row('Guide mode', 'For a new executive: the next step under the customer\'s name, the six steps of the plan under the top bar', S.guideMode ? 'On' : 'Off', () => pick({ title: 'Guide mode', sub: 'The Pre-share check and the count on the Share tab are always shown.', options: [
            { label: 'Off', sub: 'Progress is shown in Share and the Checklist only', value: false, on: !S.guideMode },
            { label: 'On', sub: 'The next step and the six steps under the top bar, for training a new executive', value: true, on: !!S.guideMode },
          ], onPick: (v) => { S.guideMode = v; A.saveSettings(); reopen(); A.redraw(); } }), 'guide'),
          lenRow('eyeH', 'Eye height', 'Used when measuring with the phone', 1000, 2200),
          row('3D quality', 'Fast: for older phones', ({ auto: 'Normal', sharp: 'Sharp', fast: 'Fast' })[S.quality] || 'Normal', () => pick({ title: '3D quality', options: [['auto', 'Normal'], ['sharp', 'Sharp'], ['fast', 'Fast']].map(([v, l]) => ({ label: l, value: v, on: S.quality === v })), onPick: (v) => { S.quality = v; A.saveSettings(); SC.quality(v); if (A.state.res) A.rebuild(); if (RP.thumbs) { RP.thumbs.reset(); if (A.state.res) RP.thumbs.warm(); } if (RP.trainui) RP.trainui.picsReset(); reopen(); } })),
          // 6.3.2: moved here from Home's menu
          h('button', { class: 'kv', data: { part: 'selftest' }, onclick: () => { location.href = 'selftest.html'; } }, h('span', { class: 'k' }, 'Device check', h('small', { text: 'The 3D view, the camera and the compass, for a report' })), h('span', { class: 'vv', html: icon('chev', 18) }))),
      ],
    };
    api = sheet({ title: part[1], sub: part[2], tall: true, content: parts[key] });
  }
  H.settingsPart = settingsPart;
  /* 6.15.1: the host of an address as typed ("https://Design.stgreenenergy.in/", "suryax-design.pages.dev"):
     "design.stgreenenergy.in"; '' to clear it; null when it is not a web address */
  H.designHost = function (v) {
    let t = String(v || '').trim().toLowerCase();
    if (!t) return '';
    t = t.replace(/^[a-z]+:\/\//, '').replace(/[/?#].*$/, '').replace(/\.$/, '');
    return /^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?(\.[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?)+$/.test(t) && /\.[a-z]{2,}$/.test(t) ? t : null;
  };
  /* a web page in the phone's browser (the app's own link opener), or a new tab on a computer */
  H.openLink = function (url) {
    const n = native();
    try { if (n && n.openUrl) n.openUrl(url); else root.open(url, '_blank', 'noopener'); } catch (e) { toast('Could not open ' + url); }
  };

  H.report = function () {
    const st = A.state;
    const data = { app: st.version || null, ua: navigator.userAgent, screen: [innerWidth, innerHeight, devicePixelRatio], when: new Date().toISOString(), camera: RP.cam.state(), log: logs.slice(-60), plan: st.plan };
    shareFile('suryax-problem-' + Date.now() + '.json', 'application/json', JSON.stringify(data), 'SuryaX problem report. Describe the problem in one line.');
  };

  /* ---------- the menus (6.3.2) ----------
     A row of a menu: an icon, a name, one line saying what it is or where it stands, and its state. */
  const mrow = (ico, t, sub, val, fn, o) => {
    o = o || {};
    return h('button', { class: 'c', data: { m: o.key || t }, onclick: fn },
      h('span', { class: 'it soft' + (o.red ? ' rds' : ''), html: icon(ico, 18) }),
      h('div', { class: 'm' }, h('div', { class: 't' + (o.red ? ' red' : ''), text: t }), sub ? h('div', { class: 's', text: sub }) : null),
      val ? h('span', { class: 'v' + (o.vc ? ' ' + o.vc : ''), text: val }) : null,
      o.chev === false ? null : h('span', { class: 'chv', html: icon('chev', 16) }));
  };
  /* the outputs of a plan in one tap, from any tab */
  const quick = (list) => h('div', { class: 'qa' }, list.filter(Boolean).map(([ico, label, fn]) => h('button', { data: { q: label }, onclick: fn }, h('span', { class: 'it soft', html: icon(ico, 22) }), h('span', { text: label }))));

  /* The plan's menu (the dots in the top bar): the lead and its sync at the top, the outputs as tiles,
     the plan's own rows with where each stands, then Duplicate, Start over, Training, and Delete apart. */
  H.planMenu = async function () {
    const st = A.state, p = st.plan;
    if (!p) return;
    if (st.temp) return tempMenu();
    const on = RP.arka.on(), L = p.lead, sync = on && L ? await RP.arka.state(p.id) : null;
    const res = st.res, nx = res ? A.guideNow() : null, checks = nx ? nx.steps.filter((x) => x.state === 'ok').length : 0, left = RP.doc.detailsLeft(p);
    const line = [p.site.title, res && res.count ? R.kwText(res.kwp) + ' · ' + res.count + ' panels' : null, p.site.address].filter(Boolean).join(' · ');
    sheet({ title: p.site.customer || 'This plan', sub: line || null, content: (api) => {
      const go = (fn) => () => { api.close(); fn(); };
      return [
        on ? h('div', { class: 'mhead' },
          L ? h('span', { class: 'tg mint', text: L.code }) : h('span', { class: 'tg wait', text: 'Not linked' }),
          sync ? h('span', { class: 'tg ' + (sync.kind === 'ok' ? 'ok' : sync.kind === 'err' ? 'late' : 'wait'), text: sync.kind === 'ok' ? 'Synced' : sync.kind === 'err' ? 'Sync failed' : 'Sync pending' }) : null) : h('div', { class: 'gap' }),
        quick([['file', 'Design PDF', go(() => RP.doc.open())], RP.video.can() ? ['video', 'Video', go(() => RP.video.open())] : null, ['image', 'Image', go(H.picture)], ['download', 'Plan file', go(() => H.planFile())]]),
        h('div', { class: 'lbl', text: 'This plan' }),
        h('div', { class: 'g ii' },
          mrow('user', 'Customer', [p.site.mobile, p.site.address].filter(Boolean).join(' · ') || 'Name, mobile, address', null, go(H.customer)),
          mrow('pencil', 'Project details', 'ST Green ID, payment, charges', left ? left + ' empty' : 'Complete', go(() => RP.doc.details()), { vc: 'k' }),
          on ? mrow('link', L ? 'Linked lead' : 'Link to lead', L ? (sync ? sync.text : '') : 'Saved on this phone only', L ? L.code : null, go(() => RP.arka.leadSheet()), { vc: sync && sync.kind === 'err' ? 'r' : 'gn' }) : null,
          res ? mrow('list', 'Checklist', 'The six steps of the plan', checks + ' of 6 done', go(H.checks), { vc: 'k' }) : null,
          // 6.8: the Electrical layout, laid by hand: optional on a plan, off by default (Bharat, 9 Dec: "keep this optional")
          mrow('bolt', 'Electrical layout', RP.elecui.on() ? 'Inverter, meter board, earthing, cables, placed manually' : 'Off: no tab, no page in the PDF', RP.elecui.on() ? 'On' : 'Off', go(() => RP.elecui.toggle()), { vc: RP.elecui.on() ? 'gn' : 'k', key: 'elec' })),
        h('div', { class: 'gap' }),
        h('div', { class: 'g ii' },
          mrow('copy', 'Duplicate', 'Another option for the same customer', null, go(H.copyPlan)),
          // 6.11 (Bharat, 10 Dec: "if we wanna start over everything is gone")
          mrow('undo', 'Start over', 'Redraw the house, clear the roof, or clear the whole site', null, go(H.startOver), { key: 'over' }),
          mrow('training', 'Training', 'Sample plans and guides', null, go(() => RP.trainui.open()))),
        h('div', { class: 'gap' }),
        h('div', { class: 'g ii' }, mrow('trash', 'Delete this plan', null, null, go(H.deletePlan), { red: true, chev: false, key: 'delete' })),
        h('div', { class: 'gap' }),
      ];
    } });
  };
  /* 6.17.3: a sample plan of Training (not saved): keep a copy as a plan, its brief again, back to Training */
  function tempMenu() {
    const t = A.state.temp;
    sheet({ title: 'Sample plan', sub: (t.title ? t.title + '. ' : '') + 'Changes are not saved.', content: (api) => {
      const go = (fn) => () => { api.close(); fn(); };
      return [
        h('div', { class: 'msave' }, h('button', { class: 'bt f bl', data: { m: 'save' }, onclick: go(() => A.saveTemp()) }, ic('copy', 18), 'Duplicate as a new plan'),
          h('div', { class: 'cap', text: 'Saves a copy to the plans on this phone. The sample plan is unchanged.' })),
        h('div', { class: 'lbl', text: 'This sample plan' }),
        h('div', { class: 'g ii' },
          mrow('list', 'Brief', 'Site, design and exercises', null, go(() => RP.trainui.brief()), { key: 'brief' }),
          mrow('training', 'Training', 'Sample plans and guides', null, go(() => RP.trainui.open()), { key: 'training' })),
        h('div', { class: 'lbl', text: 'Outputs' }),
        quick([['file', 'Design PDF', go(() => RP.doc.open())], RP.video.can() ? ['video', 'Video', go(() => RP.video.open())] : null, ['image', 'Image', go(H.picture)], ['wa', 'Message', go(H.message)]]),
        h('div', { class: 'gap' }),
      ];
    } });
  }
  /* 6.11: start over: one change each, so Undo brings it back; the customer, the lead and Project details stay */
  H.startOver = function () {
    const p = A.state.plan;
    if (!p) return;
    const clear = (what) => {
      const W0 = A.state.res && A.state.res.W, H0 = W0 && W0.house, floors = H0 && H0.b.floors ? H0.b.floors : 2;
      let sel = null;
      A.change((pp) => {
        PL.clearPlan(pp, what);
        if (what === 'site') {
          const b = PL.makeBlock(pp, 'house', [4500, 6000], { l: 9000, w: 12000, floors });
          b.pts = [[0, 0], [9000, 0], [9000, 12000], [0, 12000]];
          b.par = { h: A.S.parapetH, t: A.S.parapetT };
          pp.blocks.push(b);
          sel = b.id;
          // 7.0.0: the plan begins again with the first of its three steps
          pp.made = {}; delete pp.used; delete pp.scope; delete pp.use;
        }
      });
      if (sel) { A.setTab('build'); A.select(null); RP.adding.begin(A.state.plan); A.sceneSync(); A.redraw(); }
      toast(what === 'roof' ? 'Roof cleared. The house, its floors and roof edge are kept. Undo to restore.' : 'Site cleared. Undo to restore.', 5000);
    };
    sheet({ title: 'Start over', sub: 'Each is a single change: Undo to restore. Customer, lead and Project details are kept.', content: (api) => {
      const go = (fn) => () => { api.close(); fn(); };
      return [
        h('div', { class: 'g ii' },
          mrow('ruler', 'Redraw the house outline', 'Wall by wall, from corner 1. Rooftop objects keep their distances from the walls', null, go(() => {
            const H0 = A.state.res && A.state.res.W.house;
            if (!H0) { toast('This plan has no house.'); return; }
            A.select({ kind: 'block', id: H0.id });
            RP.draw.start(H0);
          }), { key: 'redraw' }),
          mrow('trash', 'Clear the roof', 'The house, its floors and roof edge are kept. Staircase headroom, tanks, ducts, sheds, keep-out areas, proposed panels and the lightning arrester are removed', null, go(() => clear('roof')), { key: 'roof' }),
          mrow('trash', 'Clear the whole site', 'All buildings, objects and tables are removed. The plan begins again with the roof', null, go(() => clear('site')), { key: 'site', red: true })),
        h('p', { class: 'hint', style: { margin: '10px 16px' }, text: 'Clear the roof and Clear the whole site also remove the Electrical layout parts from their walls.' }),
      ];
    } });
  };
  H.copyPlan = async function () {
    const p0 = A.state.plan;
    if (!p0) return;
    await A.save(true);
    const p = JSON.parse(JSON.stringify(p0));
    p.id = PL.newPlan(A.S).id;
    // 6.11: a copy is another plan of the same customer (and lead): the customer's name stays, the copy is named
    const mates = (await RP.store.listPlans()).filter((r) => (p0.lead && p0.lead.id ? r.leadId === p0.lead.id : !r.leadId && r.customer === p0.site.customer));
    p.site.title = 'Option ' + (mates.length + 1);
    p.created = p.updated = new Date().toISOString();
    await RP.store.savePlan(p);
    await RP.arka.saved(p);
    await A.openPlan(p.id);
    toast('Duplicate created and opened. The original plan is unchanged.');
  };
  H.deletePlan = async function () {
    const id = A.state.plan.id;
    await A.save(true);
    const text = (await RP.arka.deleteText(id)) || 'It will be removed from this phone.';
    if (await confirm({ title: 'Delete this plan?', text, yes: 'Delete', danger: true })) { A.state.plan = null; await H.dropPlan(id); A.showHome(); }
  };

  /* Home's menu: who is logged in, then Plans, Learn and App settings, each row saying what it does */
  H.homeMenu = function () {
    const me = RP.arka.on() ? RP.arka.me() : null;
    sheet({ title: me ? me.name || me.phone || 'Menu' : 'Menu', sub: me ? 'Logged in with Arka' + (me.phone ? ' · ' + me.phone : '') : null, content: (api) => {
      const go = (fn) => () => { api.close(); fn(); };
      return [
        h('div', { class: 'lbl', text: 'Plans' }),
        h('div', { class: 'g ii' },
          RP.arka.on() ? mrow('cloud', 'Plans in Arka', 'Plans of the assigned leads in Arka', null, go(() => RP.arka.plansSheet())) : null,
          mrow('download', 'Import a plan file', 'A plan file sent from another phone', null, go(H.importPlan))),
        h('div', { class: 'lbl', text: 'Help' }),
        h('div', { class: 'g ii' },
          mrow('training', 'Training', 'Sample plans and guides', null, go(() => RP.trainui.open()))),
        h('div', { class: 'gap' }),
        h('div', { class: 'g ii' }, mrow('gear', 'App settings', 'Company, documents, equipment, device', null, go(() => H.settings()))),
        // 6.18.1: Log out stands with the person (it is in App settings, Device, too)
        me ? h('div', { class: 'gap' }) : null,
        me ? h('div', { class: 'g ii' }, mrow('logout', 'Log out', 'Plans remain on this phone', null, async () => { if (await confirm({ title: 'Log out?', text: 'Plans remain on this phone. Unsynced changes sync at the next login.', yes: 'Log out' })) { api.close(); RP.arka.logout(); } }, { key: 'logout' })) : null,
        h('div', { class: 'gap' }),
      ];
    } });
  };
  H.importPlan = function () {
    const inp = h('input', { type: 'file', accept: '.json,application/json' });
    inp.onchange = async () => {
      const f = inp.files && inp.files[0];
      if (!f) return;
      try {
        let p = JSON.parse(await f.text());
        if (p && p.plan && p.ua) p = p.plan; // a problem report holds a plan
        if (!p || (p.v !== 5 && !p.roof)) throw new Error('Not a plan file');
        if (p.v !== 5) { if (!RP.v4) throw new Error('old'); p = await RP.v4.convert(p, A.S); }
        PL.normalise(p, A.S);
        const have = await RP.store.loadPlan(p.id);
        if (have) p.id = PL.newPlan(A.S).id;
        p.updated = new Date().toISOString();
        await RP.store.savePlan(p);
        await A.openPlan(p.id);
        toast('Plan imported');
      } catch (e) { toast(e.message === 'old' ? 'Plan format not supported by this version.' : 'Not a valid plan file.'); }
    };
    inp.click();
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);

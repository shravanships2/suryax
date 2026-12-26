/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* The SuryaX folder on the phone (6.2): Documents/SuryaX, with Plans, PDF and Videos. A copy of every
   plan goes there by itself after each save, of every design PDF when it is shared, of every video when
   it is made. The folder is in the phone's own storage, not in the app: removing the app leaves it, and
   after a reinstall the plans are brought back from it (Bharat, 7 Dec 2026: "in a particular path that
   doesn't get deleted when the app is uninstalled"). Nothing in it is uploaded.

   The phone asks once for "All files access" (Android 11 and later; the storage permission before). The
   app reads and writes only inside this folder. A plan's file is named by the customer, the lead code
   and the plan's id (its last word): the id tells which plans of the folder are not on the phone. */
(function (root) {
  const RP = root.RP, A = RP.app;
  const { h, ic, sheet, toast } = RP.ui;
  const B = (RP.backup = {});
  const native = () => root.RoofNative;
  const call = (fn, args, bad) => { const n = native(); try { return n && n[fn] ? n[fn].apply(n, args || []) : bad; } catch (e) { return bad; } };

  B.can = () => { const n = native(); return !!(n && n.folderState && n.folderWriteText && n.folderList); };
  /* 'ok': the folder is in use; 'ask': the phone has not allowed it yet; 'none': not on this device */
  B.state = () => (B.can() ? (call('folderState', [], 'ask') === 'ok' ? 'ok' : 'ask') : 'none');
  B.on = () => B.state() === 'ok';
  B.path = () => call('folderPath', [], 'Documents/SuryaX') || 'Documents/SuryaX';

  /* ---------- names ---------- */
  const word = (s) => String(s || '').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  const kwp = (p) => { const k = p.summary && (p.summary.kwp != null ? p.summary.kwp : p.summary.kw); return k ? String(Math.round(k * 100) / 100) + 'kWp' : ''; };
  const planName = (p) => [word(p.site && p.site.customer) || 'Plan', word(p.lead && p.lead.code), p.id].filter(Boolean).join(' ') + '.json';
  const exportName = (p, ext) => [word(p.site && p.site.customer) || 'Design', word(p.lead && p.lead.code), kwp(p)].filter(Boolean).join(' ') + ext;
  const idOf = (name) => { const m = /(?:^| )([A-Za-z0-9_-]+)\.json$/.exec(name); return m ? m[1] : ''; };
  const list = (part) => { try { const v = JSON.parse(call('folderList', [part], '[]') || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; } };
  B.list = list;
  // build 161: the name a plan's design PDF or video goes by in the folder, from a plan or from its row in the list
  // of plans; a file of one part deleted (a plan deleted with its files, the files deleted in App settings)
  B.nameOf = (r, ext) => exportName(r && r.site ? r : { site: { customer: r && r.customer }, lead: { code: r && r.lead }, summary: r && r.summary }, ext);
  B.remove = (part, name) => !!(name && B.on() && call('folderDelete', [part, name], false));

  /* ---------- the plans, after every save ---------- */
  // what is in the folder: per plan id the file's name and the plan's time of change when it was written
  let done = null;
  const mark = async () => { if (!done) done = (await RP.store.get('backup.done')) || {}; return done; };
  const keepMark = () => RP.store.set('backup.done', JSON.parse(JSON.stringify(done)));
  async function write(p) {
    const d = await mark(), name = planName(p), was = d[p.id];
    if (!call('folderWriteText', ['Plans', name, JSON.stringify(p)], false)) return false;
    if (was && was.name && was.name !== name) call('folderDelete', ['Plans', was.name], false);   // the customer's name changed
    d[p.id] = { name, at: p.updated || '' };
    return true;
  }
  const waiting = new Map();
  let timer = 0;
  /* a plan just saved on the phone (app.js): its copy goes to the folder a moment later, so a run of
     changes writes one file */
  B.saved = function (copy) {
    if (!copy || !copy.id || !B.can()) return;
    waiting.set(copy.id, copy);
    clearTimeout(timer);
    timer = setTimeout(() => B.flush(), 2500);
  };
  B.flush = async function () {
    clearTimeout(timer);
    if (!waiting.size || !B.on()) return;
    const all = Array.from(waiting.values());
    waiting.clear();
    let n = 0;
    for (const p of all) { if (await write(p)) n++; else waiting.set(p.id, p); }
    if (n) await keepMark();
  };
  /* every plan of the phone whose copy in the folder is missing or older: when the app starts, comes
     back to the front, or the folder has just been allowed */
  B.sweep = async function () {
    if (!B.on()) return 0;
    const d = await mark(), rows = await RP.store.listPlans(), have = new Set(list('Plans').map((f) => f.name));
    let n = 0;
    for (const r of rows) {
      const m = d[r.id];
      if (m && m.at === (r.updated || '') && have.has(m.name)) continue;
      const p = await RP.store.loadPlan(r.id);
      if (p && (await write(p))) n++;
    }
    if (n) await keepMark();
    return n;
  };
  /* a plan deleted from the phone: its copy goes too (the PDFs and videos made of it stay) */
  B.forget = async function (id) {
    waiting.delete(id);
    const d = await mark(), m = d[id];
    if (!m) return;
    if (B.on() && m.name) call('folderDelete', ['Plans', m.name], false);
    delete d[id];
    await keepMark();
  };

  /* ---------- the design PDF and the video ---------- */
  const b64 = (bytes) => { let s = ''; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000)); return btoa(s); };
  /* the shared design PDF (doc.js); its name in the folder, or '' */
  B.keepPdf = function (p, bytes) {
    if (!B.on() || !p || !bytes || !bytes.length) return '';
    const name = exportName(p, '.pdf');
    return call('folderWrite', ['PDF', name, b64(bytes)], false) ? name : '';
  };
  /* the video just made (video.js), copied from the app's share folder; its name in the folder, or '' */
  B.keepVideo = function (p, sharedName) {
    if (!B.on() || !p || !sharedName) return '';
    const name = exportName(p, '.mp4');
    return call('folderKeepShared', ['Videos', sharedName, name], false) ? name : '';
  };
  /* a file of the folder back to where the app shares from, under the name it is shared by */
  B.toShared = (part, name, as) => !!(name && B.on() && call('folderToShared', [part, name, as || name], false));

  /* ---------- restore: the plans of the folder that are not on this phone ---------- */
  B.missing = async function () {
    if (!B.on()) return [];
    const have = new Set((await RP.store.listPlans()).map((r) => r.id));
    return list('Plans').filter((f) => { const id = idOf(f.name); return id && !have.has(id); });
  };
  B.restore = async function (files) {
    const d = await mark();
    let n = 0, bad = 0;
    for (const f of files) {
      try {
        const p = JSON.parse(call('folderReadText', ['Plans', f.name], '') || 'null');
        if (!p || p.v !== 5 || !p.id || !p.site || !Array.isArray(p.blocks)) throw new Error('not a plan');
        if (await RP.store.loadPlan(p.id)) continue;
        RP.plan.normalise(p, A.S);
        await RP.store.savePlan(p);
        d[p.id] = { name: f.name, at: p.updated || '' };
        // a plan on a lead: Arka is asked which is newer before anything is sent (arka.js)
        await RP.arka.restored(p);
        n++;
      } catch (e) { bad++; console.log('ROOFAPP backup restore ' + f.name + ' ' + (e && e.message)); }
    }
    await keepMark();
    return { n, bad };
  };
  let offered = false;
  /* after the folder is allowed, or at the start: plans found in it are offered once */
  B.offer = async function () {
    if (offered || !B.on() || A.state.screen !== 'home') return;
    const files = await B.missing();
    if (!files.length || A.state.screen !== 'home' || document.querySelector('.sheet')) return;
    offered = true;
    sheet({ title: 'Plans found on this phone', sub: files.length + (files.length === 1 ? ' plan' : ' plans') + ' in ' + B.path() + (files.length === 1 ? ' is' : ' are') + ' not in the plan list. Retained from an earlier installation.', content: (api) => [
      h('div', { class: 'acts pad', data: { backup: 'offer' } },
        h('button', { class: 'bt f bl', onclick: async () => { api.close(); await B.restoreAll(files); } }, ic('download', 18), files.length === 1 ? 'Restore the plan' : 'Restore ' + files.length + ' plans'),
        h('button', { class: 'bt gy bl', style: { marginTop: '10px' }, text: 'Not now', onclick: () => api.close() })),
    ] });
  };
  B.restoreAll = async function (files) {
    const r = await RP.motion.during((async () => B.restore(files || (await B.missing())))(), 'Restoring plans', 'page');
    toast(r.n ? (r.n === 1 ? '1 plan restored' : r.n + ' plans restored') + (r.bad ? '. ' + r.bad + ' could not be read.' : '') : r.bad ? 'The files could not be read.' : 'No plans to restore', 4500);
    if (A.state.screen === 'home') A.drawHome();
    RP.arka.flush();
    return r;
  };

  /* ---------- allowing the folder ---------- */
  let wanted = false;
  B.ask = function () { wanted = true; call('folderAsk', [], null); };
  /* The first time on Home: what the folder is for, then the phone's own screen. Asked once; after
     that the folder is switched on in App settings, This phone. */
  B.prompt = async function () {
    if (B.state() !== 'ask' || (await RP.store.get('backup.asked'))) return;
    // not over another sheet (a lead opened from Arka, a login): the next time Home shows, then
    await new Promise((ok) => setTimeout(ok, 700));
    if (A.state.screen !== 'home' || document.querySelector('.sheet')) return;
    await RP.store.set('backup.asked', Date.now());
    B.sheet();
  };
  B.sheet = function () {
    const st = B.state(), on = st === 'ok';
    const count = (part) => list(part).length;
    sheet({ title: 'Backup folder', sub: on ? 'On. Copies are kept in ' + B.path() + ' on this phone.' : 'Off. Allow folder access once to enable automatic backup.', content: (api) => [
      h('p', { class: 'cap', style: { margin: '0 18px 12px' }, text: 'A copy of every plan, shared design PDF and video is saved in ' + B.path() + '. The folder is retained after an uninstall, and plans are restored after a reinstall. No file in it is uploaded.' }),
      on ? h('div', { class: 'g', data: { backup: 'on' } },
        h('div', { class: 'kv' }, h('span', { class: 'k', text: 'Plans' }), h('span', { class: 'vv dark', text: String(count('Plans')) })),
        h('div', { class: 'kv' }, h('span', { class: 'k', text: 'Design PDFs' }), h('span', { class: 'vv dark', text: String(count('PDF')) })),
        h('div', { class: 'kv' }, h('span', { class: 'k', text: 'Videos' }), h('span', { class: 'vv dark', text: String(count('Videos')) })))
        : h('div', { class: 'acts pad', data: { backup: 'ask' } },
          h('button', { class: 'bt f bl', onclick: () => { api.close(); B.ask(); } }, ic('shield', 18), 'Allow file access'),
          h('p', { class: 'hint', style: { marginTop: '10px' }, text: 'The system settings open. Enable access for SuryaX, then return.' })),
      on ? h('div', { class: 'acts pad', style: { marginTop: '14px' } }, h('button', { class: 'bt tn bl', onclick: async () => { api.close(); const f = await B.missing(); if (f.length) B.restoreAll(f); else toast('All plans in the folder are already in the plan list.'); } }, ic('download', 18), 'Restore plans from the folder')) : null,
    ] });
  };
  /* the app comes back to the front (main.js): the folder may have been allowed meanwhile */
  B.resume = async function () {
    if (!B.can()) return;
    const on = B.on();
    if (wanted) { wanted = false; toast(on ? 'Backup folder is on: ' + B.path() : 'File access was not allowed. The backup folder is off.', 4500); }
    if (!on) return;
    await B.flush();
    await B.sweep();
    B.offer();
  };
  /* Home is on the screen (app.js): the copies are brought up to date; plans found in the folder are
     offered; the first time, the folder is explained and asked for */
  B.home = async function () {
    if (!B.can()) return;
    try {
      if (B.on()) { await B.flush(); await B.sweep(); await B.offer(); } else await B.prompt();
    } catch (e) { console.log('ROOFAPP backup ' + (e && e.message)); }
  };
  /* the row in App settings, This phone */
  B.rowText = () => ({ ok: 'On', ask: 'Off', none: 'Android app only' })[B.state()];
})(typeof globalThis !== 'undefined' ? globalThis : this);

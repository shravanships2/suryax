/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* 6.20.0, the customer's design page: what the customer answers. Approve the design (the name typed, a signature if he
   draws one), ask for a change (his words, and the spot shown on the roof), ask a question on WhatsApp, share the page.
   An approval covers the position of the panels, their height and the structure, as the approval of the design PDF; the
   price is not part of it. What Arka keeps: supabase/SCHEMA.md of the ark repository, "The design link". */
(function (root) {
  const RP = root.RP, SY = RP.story, ST = RP.stage, LK = RP.link;
  const { h, icon, date, time, kwp, feet } = SY;
  const AN = (RP.answer = {});

  /* ---------- Arka ---------- */
  const cfg = () => root.SURYAX_ARKA || {};
  const base = () => { try { const x = new URL(String(cfg().url || '').trim()); return x.origin; } catch (e) { return ''; } };
  AN.ready = () => !!(base() && String(cfg().key || '').trim());
  function fail(code) { const e = new Error(code); e.code = code; return e; }
  /* one of the four functions of the page (no login: the code in the link opens its design and nothing else) */
  AN.call = async function (fn, body, o) {
    const ctl = root.AbortController ? new AbortController() : null, timer = setTimeout(() => ctl && ctl.abort(), (o && o.wait) || 20000);
    let r, d = null;
    try {
      r = await fetch(base() + '/rest/v1/rpc/' + fn, { method: 'POST', headers: { apikey: String(cfg().key).trim(), 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: ctl ? ctl.signal : undefined, keepalive: !!(o && o.last) });
      const t = await r.text();
      try { d = t ? JSON.parse(t) : null; } catch (e) { d = null; }
    } catch (e) { throw fail('network'); } finally { clearTimeout(timer); }
    if (r.ok) return d;
    throw fail(d && d.code === 'P0001' && d.message ? d.message : r.status >= 500 ? 'server' : 'refused');
  };
  const WHY = {
    network: 'No connection. Check the network and try again.', server: 'The server did not answer. Try again in a minute.',
    replaced: 'This design was revised. Open the current design to approve it.', not_found: 'This link is no longer active. Ask us for the current design.',
    too_many: 'Many changes were already sent from this link. Please call us.', invalid_value: 'Please check what is entered and try again.',
  };
  const why = (e) => (SY.answers ? SY.answers.why(e) : WHY[e && e.code] || 'It could not be sent. Try again.');
  /* where an answer goes: from the customer's own phone to the page's functions; at the visit, on the phone of the team,
     through the app */
  const send = {
    approve: (name, sign) => (SY.answers ? SY.answers.approve(name, sign) : AN.call('design_page_approve', { p_code: st().code, p_name: name, p_sign: sign })),
    request: (text, name, pin) => (SY.answers ? SY.answers.request(text, name, pin) : AN.call('design_page_request', { p_code: st().code, p_text: text, p_name: name, p_pin: pin })),
  };

  /* ---------- sheets ---------- */
  let open = null;
  function sheet(title, make, o) {
    if (open) open.close(true);
    document.querySelectorAll('.toast').forEach((t) => t.remove());
    const was = document.activeElement, body = h('div', { class: 'sbody' }), box = h('div', { class: 'sheet' + (o && o.cls ? ' ' + o.cls : ''), role: 'dialog', 'aria-modal': 'true', 'aria-label': title });
    const wrap = h('div', { class: 'scrim' }, box), api = {
      body, close(quick) {
        if (open !== api) return;
        open = null; document.removeEventListener('keydown', key);
        wrap.classList.add('out'); setTimeout(() => wrap.remove(), quick ? 0 : 260);
        document.documentElement.classList.remove('locked');
        if (was && was.focus) was.focus({ preventScroll: true });
        if (o && o.onClose) o.onClose();
      },
    };
    const key = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); api.close(); }
      if (e.key === 'Tab') { const f = [...box.querySelectorAll('button,input,textarea,a[href]')].filter((x) => !x.disabled && x.offsetParent); if (!f.length) return; const a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } }
    };
    box.append(h('div', { class: 'shead' }, h('h2', { text: title }), h('button', { class: 'x', 'aria-label': 'Close', onclick: () => api.close() }, icon('x', 24))), body);
    body.append(...[make(api)].flat(4).filter(Boolean));
    wrap.addEventListener('pointerdown', (e) => { if (e.target === wrap) api.close(); });
    document.addEventListener('keydown', key);
    document.body.append(wrap);
    document.documentElement.classList.add('locked');
    open = api;
    const first = (o && o.focus && box.querySelector(o.focus)) || box.querySelector('.x');
    setTimeout(() => first && first.focus({ preventScroll: true }), 60);
    return api;
  }
  AN.sheet = sheet;
  AN.closeSheet = () => { if (open) { open.close(); return true; } return false; };
  function toast(text) { const t = h('div', { class: 'toast', role: 'status', text }); document.body.append(t); setTimeout(() => t.classList.add('out'), 3200); setTimeout(() => t.remove(), 3700); }
  AN.toast = toast;

  /* ---------- how the link stands ---------- */
  // { code, rev, made_at, approved: { at, name, how } | null, newer: { code, rev, made_at } | null, asked: [{ at, text, done }] }
  let u = null, box = null;
  const st = () => SY.state || {};
  const live = () => !!(SY.answers || (SY.live && st().code));
  const signKey = () => 'stg.sign.' + st().code;
  const local = { get: (k) => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* not kept */ } } };

  /* what is approved, in the words of this design */
  function covers() {
    const res = u.res, [low, high] = SY.heights();
    return [
      ['System size', kwp(res.kwp) + ', ' + res.count + ' panels of ' + SY.panelText()],
      ['Position of the panels', 'As shown on the roof plan'],
      ['Height above the roof', feet(low) + ' at the lower edge, ' + feet(high) + ' at the upper edge'],
      ['Structure', RP.types.clientText(u.plan, u.S)],
    ];
  }
  const what = () => h('dl', { class: 'rows' }, covers().map(([k, v]) => h('div', {}, h('dt', { text: k }), h('dd', {}, h('span', { text: SY.whole(v) })))));
  // the words of this design's approval (engine/link.js: each design keeps its own)
  const TERMS = () => LK.terms(u.d).yes, NOT = () => LK.terms(u.d).not;
  const idText = () => 'Design ' + (st().rev || 1) + (st().code ? ', code ' + LK.codeText(st().code) : '');

  /* the part of the page */
  AN.block = function (x) { u = x || u; box = h('section', { class: 'block', id: 'approval', data: { part: 'approval' }, 'aria-label': 'Approval' }); draw(); return box; };
  function draw() {
    if (!box) return;
    const s = st(), a = s.approved, last = (s.asked || [])[0];
    const kids = [];
    if (s.off && !a) kids.push(h('h2', { text: 'This link was switched off' }), h('p', { text: 'Ask us for the current design. Approval is given on it.' }), h('div', { class: 'acts' }));
    else if (a) kids.push(...certificate(a));
    else if (s.newer) kids.push(h('h2', { text: 'This design was revised' }), h('p', { text: 'Design ' + s.newer.rev + ' of ' + date(s.newer.made_at) + ' replaces it. Approval is given on the current design.' }), h('div', { class: 'acts' }, h('a', { class: 'bt', href: SY.hrefOf(s.newer.code), text: 'Open Design ' + s.newer.rev })));
    // 7.0.0: a design from a phone call (d.told) is looked at and changed; it is not approved
    else if (u.d.told) kids.push(h('h2', { text: 'Your wishes for this design' }), h('p', { text: 'Every part of it can be changed: the position of the panels, their number, the open part of the roof.' }), h('div', { class: 'acts col' }, h('button', { class: 'bt', data: { act: 'change' }, onclick: AN.change }, 'Request a change')));
    else {
      kids.push(h('h2', { text: 'Approve this design' }), h('p', { text: 'Once it is approved, the work is carried out as shown here. Until then every part of it can be changed.' }), what());
      kids.push(h('p', { class: 'fine', text: NOT() }),
        h('div', { class: 'acts col' }, h('button', { class: 'bt', data: { act: 'approve' }, onclick: AN.approve }, 'Approve design'), h('button', { class: 'bt line', data: { act: 'change' }, onclick: AN.change }, 'Request a change')));
    }
    if (last) kids.push(h('div', { class: 'asked' }, h('b', { text: last.done ? 'Change accepted' : 'Change requested' }), h('span', { text: date(last.at) + ', ' + time(last.at) }), h('p', { text: last.text })));
    if (askHref()) kids.push(h('a', { class: 'bt text', href: askHref(), target: '_blank', rel: 'noopener', onclick: asked, data: { act: 'ask' } }, icon('chat', 22), 'Ask a question on WhatsApp'));
    box.replaceChildren(...kids);
    if (AN.onDraw) AN.onDraw(box.querySelector('.acts .bt'));
  }
  function certificate(a) {
    const sg = local.get(signKey());
    return [
      h('div', { class: 'cert' },
        h('div', { class: 'ok' }, tick(), h('div', {}, h('h2', { text: 'Design approved' }), h('p', { text: date(a.at) + ', ' + time(a.at) }))),
        sg && sg.s ? strokes(sg) : null,
        h('p', { class: 'who' }, h('b', { text: a.name }), h('span', { text: a.how === 'paper' ? 'Approved on paper' : a.how === 'whatsapp' ? 'Approved on WhatsApp' : a.how === 'visit' ? 'Approved at the visit' : 'Approved on this page' })),
        what(), h('p', { class: 'fine', text: idText() + '. ' + NOT() })),
      // on the phone of the team, at the visit: the record goes to the customer's chat
      SY.app ? h('div', { class: 'acts' }, h('button', { class: 'bt', data: { act: 'save' }, onclick: saveRecord }, icon('share', 22), 'Send to the customer'))
        : h('div', { class: 'acts' }, h('button', { class: 'bt line', data: { act: 'save' }, onclick: saveRecord }, icon('download', 22), 'Download'), h('button', { class: 'bt line', onclick: AN.share }, icon('share', 22), 'Share')),
      s1(),
    ];
  }
  const s1 = () => h('button', { class: 'bt text', data: { act: 'change' }, onclick: AN.change }, 'Request a change');
  const tick = () => h('span', { class: 'tick', 'aria-hidden': 'true', html: '<svg viewBox="0 0 56 56" width="56" height="56"><circle cx="28" cy="28" r="26"/><path d="M17 29.5l7.5 7.5L40 21"/></svg>' });
  const path = (sg) => sg.s.map((p) => { let d = 'M' + p[0] + ' ' + p[1]; for (let i = 2; i + 1 < p.length; i += 2) d += 'L' + p[i] + ' ' + p[i + 1]; return d; }).join('');
  const strokes = (sg) => h('div', { class: 'signed', html: '<svg viewBox="0 0 ' + (+sg.w || 600) + ' ' + (+sg.h || 200) + '" role="img" aria-label="Signature"><path d="' + path(sg).replace(/[^ML0-9 .-]/g, '') + '"/></svg>' });

  /* what the page is told of the link: at the start, with every half minute's word, after an answer */
  AN.state = function (s) {
    if (!s) return;
    const now = () => JSON.stringify([st().approved, st().newer, st().asked, st().off]), was = now();
    SY.state = Object.assign({}, st(), s);
    if (now() === was && box && box.childNodes.length && !s.force) return;
    draw(); AN.news(); AN.bar();
  };
  /* the line at the head of the page: approved, or revised since */
  AN.news = function () {
    const el = document.getElementById('news'), s = st();
    if (!el) return;
    el.replaceChildren(...[
      s.off ? h('p', { class: 'nw rev' }, h('span', { text: 'This link was switched off. Ask us for the current design.' })) : null,
      s.approved ? h('p', { class: 'nw ok' }, icon('check', 20), h('span', { text: 'Approved by ' + s.approved.name + ' on ' + date(s.approved.at) })) : null,
      s.newer ? h('a', { class: 'nw rev', href: SY.hrefOf(s.newer.code) }, h('span', { text: s.approved ? 'A newer design is available. Open Design ' + s.newer.rev : 'This design was revised. Open Design ' + s.newer.rev }), icon('chev', 20)) : null].filter(Boolean));
  };
  /* the bar at the foot of the screen */
  AN.bar = function () {
    const el = document.getElementById('bar'), s = st();
    if (!el) return;
    const main = s.approved ? h('button', { class: 'bt done', onclick: () => SY.goTo('approval') }, icon('check', 22), 'Approved')
      : s.off ? h('button', { class: 'bt', disabled: true }, 'Link switched off') : s.newer ? h('a', { class: 'bt', href: SY.hrefOf(s.newer.code), text: 'Open Design ' + s.newer.rev })
        : u && u.d.told ? h('button', { class: 'bt', data: { act: 'change' }, onclick: AN.change }, 'Request a change') : h('button', { class: 'bt', data: { act: 'approve' }, onclick: AN.approve }, 'Approve design');
    const ask = askHref();
    el.replaceChildren(h('div', { class: 'barin' }, main, ask ? h('a', { class: 'rnd', href: ask, target: '_blank', rel: 'noopener', onclick: asked, 'aria-label': 'Ask a question on WhatsApp' }, icon('chat', 24)) : null, h('button', { class: 'rnd', 'aria-label': 'Share this page', onclick: AN.share }, icon('share', 24))));
  };

  /* ---------- a question, sharing ---------- */
  function askHref() {
    const c = (u && u.d.company) || {}, n = RP.report.waNumber((c.ask && c.ask.phone) || c.phone || '');
    return n ? 'https://wa.me/' + n + '?text=' + encodeURIComponent('My question about the solar design (' + idText() + '): ') : '';
  }
  // in the app the page is shown on the phone of the team: what opens another app there is only named
  function asked(e) { if (SY.app) { e.preventDefault(); toast('On the customer\'s phone this opens WhatsApp.'); } }
  AN.share = async function () {
    if (SY.app) { toast('On the customer\'s phone this shares the link.'); return; }
    const url = st().code ? SY.linkOf(st().code) : root.location.href, title = 'Rooftop solar design' + (u.plan.site.customer ? ' for ' + u.plan.site.customer : '');
    if (navigator.share) { try { await navigator.share({ title, text: title, url }); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
    try { await navigator.clipboard.writeText(url); toast('Link copied'); } catch (e) { sheet('Share this page', () => [h('p', { text: 'Copy the address:' }), h('input', { class: 'inp', readonly: true, value: url, onfocus: (ev) => ev.target.select() })], { focus: '.inp' }); }
  };

  /* ---------- the approval ---------- */
  /* a box to sign in with a finger: the strokes as points of a sheet of 600 by 200 */
  function pad() {
    const W = 600, HH = 200, cv = h('canvas', { width: W * 2, height: HH * 2, 'aria-label': 'Signature' }), c = cv.getContext('2d'), s = [];
    c.scale(2, 2); c.lineCap = c.lineJoin = 'round'; c.strokeStyle = '#1B2F8A'; c.lineWidth = 3;
    const hint = h('span', { class: 'sh', text: 'Sign here' }), clear = h('button', { class: 'clr', type: 'button', hidden: true, onclick: () => { s.length = 0; c.clearRect(0, 0, W, HH); hint.hidden = false; clear.hidden = true; } }, 'Clear');
    let cur = null;
    const at = (e) => { const r = cv.getBoundingClientRect(); return [Math.round(((e.clientX - r.left) / r.width) * W), Math.round(((e.clientY - r.top) / r.height) * HH)]; };
    cv.addEventListener('pointerdown', (e) => { try { cv.setPointerCapture(e.pointerId); } catch (x) { /* gone */ } cur = at(e); s.push(cur); hint.hidden = true; clear.hidden = false; c.beginPath(); c.moveTo(cur[0], cur[1]); c.lineTo(cur[0] + 0.1, cur[1]); c.stroke(); e.preventDefault(); });
    cv.addEventListener('pointermove', (e) => { if (!cur) return; const p = at(e), n = cur.length; if (Math.hypot(p[0] - cur[n - 2], p[1] - cur[n - 1]) < 2 || cur.length > 1600) return; c.beginPath(); c.moveTo(cur[n - 2], cur[n - 1]); c.lineTo(p[0], p[1]); c.stroke(); cur.push(p[0], p[1]); });
    for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, () => { cur = null; });
    return { el: h('div', { class: 'pad' }, cv, hint, clear), get: () => (s.some((p) => p.length > 6) ? { w: W, h: HH, s: s.map((p) => p.slice()) } : null) };
  }
  AN.approve = function () {
    const s = st();
    if (s.approved || (u && u.d.told)) return SY.goTo('approval');
    if (SY.leaveFree) SY.leaveFree();
    sheet('Approve Design ' + (s.rev || 1), (api) => {
      if (!live()) return [what(), h('p', { class: 'fine', text: NOT() }), h('p', { class: 'note', text: SY.sample ? 'This is a sample design. On a customer\'s design the name is entered here and the approval reaches the team at once.' : 'Preview. The approval is taken on the customer\'s link.' }), h('div', { class: 'acts' }, h('button', { class: 'bt', onclick: () => api.close() }, 'Close'))];
      const name = h('input', { class: 'inp', type: 'text', autocomplete: 'name', maxlength: '80', id: 'apname', placeholder: 'Full name', 'aria-describedby': 'aperr', oninput: () => { err.textContent = ''; } }), err = h('p', { class: 'err', id: 'aperr', role: 'alert' }), sign = pad();
      const go = h('button', { class: 'bt', type: 'submit', data: { act: 'approvego' } }, 'Approve design');
      const form = h('form', { onsubmit: async (e) => {
        e.preventDefault();
        const n = name.value.replace(/\s+/g, ' ').trim();
        if (n.length < 2) { err.textContent = 'Enter your full name.'; name.focus(); return; }
        go.disabled = true; go.textContent = 'Sending'; err.textContent = '';
        const sg = sign.get();
        try {
          const r = await send.approve(n, sg);
          api.close();
          AN.state(Object.assign({}, r, { force: true }));
          if (sg && r && r.approved && r.approved.name === n) { local.set(signKey(), sg); draw(); }
          SY.goTo('approval');
          if (SY.celebrate) SY.celebrate();
        } catch (x) { go.disabled = false; go.textContent = 'Approve design'; err.textContent = why(x); if (x.code === 'replaced' && !SY.answers) SY.refresh(); }
      } },
      what(), h('div', { class: 'fld' }, h('label', { for: 'apname', text: 'Your name' }), name), h('div', { class: 'fld' }, h('span', { class: 'lb', text: 'Signature (optional)' }), sign.el),
      h('p', { class: 'terms', text: TERMS() }), h('p', { class: 'fine', text: NOT() }), err, h('div', { class: 'acts' }, go));
      return form;
    });
  };

  /* ---------- a change ---------- */
  const TOPICS = ['Position of the panels', 'Height of the structure', 'Number of panels', 'Other'];
  let draft = { topic: '', text: '', pin: null, name: '' };
  AN.change = function () {
    const s = st();
    if (SY.leaveFree) SY.leaveFree();
    sheet('Request a change', (api) => {
      const text = h('textarea', { class: 'inp area', maxlength: '900', rows: '4', id: 'chtext', placeholder: 'For example: keep the corner beside the water tank free.', oninput: (e) => { draft.text = e.target.value; err.textContent = ''; } });
      text.value = draft.text;
      const chips = TOPICS.map((t) => h('button', { class: 'chip' + (draft.topic === t ? ' on' : ''), type: 'button', 'aria-pressed': draft.topic === t ? 'true' : 'false', onclick: () => { draft.topic = draft.topic === t ? '' : t; chips.forEach((c, i) => { const on = TOPICS[i] === draft.topic; c.classList.toggle('on', on); c.setAttribute('aria-pressed', on ? 'true' : 'false'); }); } }, t));
      const spot = h('button', { class: 'bt line', type: 'button', data: { act: 'spot' }, onclick: () => { api.close(); pickSpot(); } }, icon('pin', 22), draft.pin ? 'Spot marked: ' + draft.pin.on : 'Show the spot on the roof');
      const name = h('input', { class: 'inp', type: 'text', autocomplete: 'name', maxlength: '80', id: 'chname', value: draft.name, oninput: (e) => { draft.name = e.target.value; } });
      const err = h('p', { class: 'err', role: 'alert' }), go = h('button', { class: 'bt', type: 'submit', data: { act: 'changego' } }, 'Send request');
      return h('form', { onsubmit: async (e) => {
        e.preventDefault();
        const t = [draft.topic && draft.topic !== 'Other' ? draft.topic + ': ' : '', draft.text.trim()].join('').replace(/: $/, '');
        if (t.length < 2) { err.textContent = 'Write what should change.'; text.focus(); return; }
        if (!live()) { err.textContent = SY.sample ? 'Sample design. Requests are sent from a customer\'s own link.' : 'Preview: requests are sent from the customer\'s link.'; return; }
        go.disabled = true; go.textContent = 'Sending'; err.textContent = '';
        try {
          const r = await send.request(t, draft.name.trim() || null, draft.pin ? { p: draft.pin.p, on: draft.pin.on, id: draft.pin.id } : null);
          draft = { topic: '', text: '', pin: null, name: draft.name };
          ST.clearMarks('pin');
          api.close();
          AN.state(Object.assign({}, r, { force: true }));
          toast('Request sent. We will share the revised design with you.');
        } catch (x) { go.disabled = false; go.textContent = 'Send request'; err.textContent = why(x); }
      } }, h('div', { class: 'fld' }, h('span', { class: 'lb', text: 'What should change?' }), h('div', { class: 'chips wrap' }, chips)), h('div', { class: 'fld' }, h('label', { for: 'chtext', text: 'Details' }), text), spot, h('div', { class: 'fld' }, h('label', { for: 'chname', text: 'Your name (optional)' }), name), err, h('div', { class: 'acts' }, go));
    });
  };
  /* the spot shown on the roof itself: the full view, a tap puts the pin, Done brings the words back */
  function pickSpot() {
    SY.enterFree({ pin: true });
    ST.nobody(true);
    ST.on.pick = (x, y) => {
      const p = RP.scene.pick(x, y);
      if (!p || !p.p) return true;
      const w = p.kind === 'block' ? u.res.W.by.get(p.id) : null, on = p.kind === 'table' ? 'solar panels' : w ? (w.kind === 'house' ? 'roof of the house' : w.label) : 'ground beside the house';
      draft.pin = { p: p.p.map((v) => Math.round(v)), on, id: p.id || '' };
      ST.clearMarks('pin');
      ST.mark({ a: draft.pin.p, text: on.charAt(0).toUpperCase() + on.slice(1), kind: 'pin', set: 'pin' });
      SY.pinned(true);
      return true;
    };
  }
  AN.spotDone = function () { ST.on.pick = null; ST.nobody(false); SY.leaveFree(); AN.change(); };
  AN.spotNone = function () { ST.on.pick = null; ST.nobody(false); draft.pin = null; ST.clearMarks('pin'); SY.leaveFree(); AN.change(); };

  /* ---------- the approval as a picture to keep ---------- */
  async function saveRecord() {
    const s = st(), a = s.approved, W = 1080, H = 1600, cv = h('canvas', { width: W, height: H }), c = cv.getContext('2d'), M = 72;
    if (!a) return;
    try { await document.fonts.ready; } catch (e) { /* the system's font then */ }
    const T = (t, x, y, o) => { o = o || {}; c.font = (o.w || 400) + ' ' + (o.px || 30) + 'px ' + (o.f || 'Inter, system-ui, sans-serif'); c.fillStyle = o.c || '#1C1C1E'; c.textAlign = o.al || 'left'; let px = o.px || 30; while (o.max && c.measureText(t).width > o.max && px > 16) { px -= 1; c.font = (o.w || 400) + ' ' + px + 'px ' + (o.f || 'Inter, system-ui, sans-serif'); } c.fillText(t, x, y); };
    const img = (src) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
    c.fillStyle = '#FFFFFF'; c.fillRect(0, 0, W, H);
    const logo = await img(SY.logo()), pic = ST.picture((W - 2 * M) * 2, 1120) || (u.d.poster ? await img(u.d.poster) : null);
    if (logo) { const k = Math.min(210 / logo.width, 112 / logo.height); c.drawImage(logo, M, 56, logo.width * k, logo.height * k); }
    T('Design approval', W - M, 104, { px: 40, f: 'Marcellus, Georgia, serif', al: 'right', c: '#1B5E20' });
    T(idText(), W - M, 146, { px: 24, al: 'right', c: '#5A5A60' });
    let y = 200;
    if (pic) { const w = W - 2 * M, hh = 560, k = Math.max(w / pic.width, hh / pic.height), sw = w / k, sh = hh / k; c.save(); c.beginPath(); if (c.roundRect) c.roundRect(M, y, w, hh, 24); else c.rect(M, y, w, hh); c.clip(); c.drawImage(pic, (pic.width - sw) / 2, (pic.height - sh) / 2, sw, sh, M, y, w, hh); c.restore(); y += hh; }
    y += 64;
    T(u.plan.site.customer || '', M, y, { px: 40, f: 'Marcellus, Georgia, serif', max: W - 2 * M });
    y += 30;
    for (const [k, v] of covers()) { c.strokeStyle = '#E3E7E1'; c.lineWidth = 2; c.beginPath(); c.moveTo(M, y); c.lineTo(W - M, y); c.stroke(); T(k, M, y + 44, { px: 26, c: '#5A5A60' }); T(v, W - M, y + 44, { px: 26, w: 600, al: 'right', max: 600 }); y += 66; }
    c.beginPath(); c.moveTo(M, y); c.lineTo(W - M, y); c.stroke();
    y += 54;
    const words = TERMS().split(' '); let line = ''; c.font = '400 25px Inter, system-ui, sans-serif';
    for (const w of words) { if (c.measureText(line + w).width > W - 2 * M) { T(line, M, y, { px: 25, c: '#3C3C43' }); y += 36; line = ''; } line += w + ' '; }
    T(line, M, y, { px: 25, c: '#3C3C43' }); y += 40;
    const sg = local.get(signKey());
    if (sg && sg.s) { c.save(); c.translate(M, y); const k = 0.72; c.scale(k, k); c.strokeStyle = '#1B2F8A'; c.lineWidth = 4; c.lineCap = c.lineJoin = 'round'; for (const p of sg.s) { c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i + 1 < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.stroke(); } c.restore(); y += 150; } else y += 30;
    T('Approved by ' + a.name, M, y + 34, { px: 32, w: 600, max: W - 2 * M });
    T(date(a.at) + ', ' + time(a.at), M, y + 76, { px: 26, c: '#5A5A60' });
    T(NOT(), M, H - 56, { px: 22, c: '#6B6B70', max: W - 2 * M });
    if (SY.app) { if (SY.record) SY.record('Design approval ' + (st().code ? LK.codeText(st().code) : '') + '.jpg', cv.toDataURL('image/jpeg', 0.92)); return; }
    const name = 'Design approval ' + (st().code ? LK.codeText(st().code) : '') + '.png', blob = await new Promise((ok) => cv.toBlob(ok, 'image/png'));
    if (!blob) return;
    AN.lastRecord = blob;
    try { const f = new File([blob], name, { type: 'image/png' }); if (navigator.canShare && navigator.canShare({ files: [f] }) && root.matchMedia('(pointer: coarse)').matches) { await navigator.share({ files: [f], title: 'Design approval' }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
    const url = URL.createObjectURL(blob), a2 = h('a', { href: url, download: name });
    document.body.append(a2); a2.click(); a2.remove(); setTimeout(() => URL.revokeObjectURL(url), 5000);
  }
  AN.saveRecord = saveRecord;
})(typeof globalThis !== 'undefined' ? globalThis : this);

/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* Small building parts of the screens: elements, icons, bottom sheets, the number pad (mm, feet
   and inches, metres), short messages. */
(function (root) {
  const RP = root.RP || (root.RP = {});
  const U = RP.units;

  /* h('div', { class: 'x', onclick: fn, text: 'Hello' }, child, child...) */
  function h(tag, attrs) {
    const el = document.createElement(tag);
    if (attrs)
      for (const k of Object.keys(attrs)) {
        const v = attrs[k];
        if (v == null || v === false) continue;
        if (k === 'class') el.className = v;
        else if (k === 'text') el.textContent = v;
        else if (k === 'html') el.innerHTML = v;
        else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
        else if (k.slice(0, 2) === 'on' && typeof v === 'function') el.addEventListener(k.slice(2), v);
        else if (k === 'data') for (const d of Object.keys(v)) el.dataset[d] = v[d];
        else el.setAttribute(k, v === true ? '' : v);
      }
    for (let i = 2; i < arguments.length; i++) add(el, arguments[i]);
    return el;
  }
  function add(el, kid) {
    if (kid == null || kid === false) return;
    if (Array.isArray(kid)) { for (const k of kid) add(el, k); return; }
    el.appendChild(typeof kid === 'string' || typeof kid === 'number' ? document.createTextNode(String(kid)) : kid);
  }

  /* 6.17.1: the icons are Material Symbols Rounded, weight 500 (js/icons.js, made by tools/icons.mjs; Apache License 2.0),
     and a few trade icons drawn on the same grid (the ninth paper, section 4). Until 6.17.0 each icon was one path
     typed by hand. fill: the filled form of a symbol, for a selected tab or a status. sw is taken and not used: a
     symbol has one weight. A name that is not known draws the info symbol, so a wrong name shows on the screen. */
  const MISS = new Set();   // names asked for that are no icon: the checks read it (RP.ui.iconMiss)
  function icon(name, size, sw, fill) {
    const s = size || 22, I = RP.icons, key = I.as[name] || name, t = I.tr[key];
    if (t) return '<svg class="ic tr" width="' + s + '" height="' + s + '" viewBox="0 0 24 24">' + (t.s ? '<path d="' + t.s + '"/>' : '') + (t.c || []).map((q) => '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="' + q[2] + '"/>').join('') + '</svg>';
    if (!I.ms[key]) MISS.add(String(name));
    const d = I.ms[key] || I.ms.info;
    return '<svg class="ic ms" width="' + s + '" height="' + s + '" viewBox="0 -960 960 960"><path d="' + (fill && d[1] ? d[1] : d[0]) + '"/></svg>';
  }
  const ic = (name, size, sw, fill) => { const t = document.createElement('span'); t.className = 'i'; t.innerHTML = icon(name, size, sw, fill); return t; };
  /* 6.18.0: the icon of a tab, two-tone (RP.icons.tt): one drawing, grey while the tab is off and green while it is on */
  const tabIcon = (key, size) => { const d = RP.icons.tt && RP.icons.tt[key], s = size || 26; return d ? '<svg class="ic tt" width="' + s + '" height="' + s + '" viewBox="0 0 24 24">' + d + '</svg>' : icon(key, s); };

  /* ---------- bottom sheets ---------- */
  const stack = [];
  function sheet(opts) {
    opts = opts || {};
    // 6.15.1: a low sheet leaves the 3D view clear above it (Quick start)
    // 6.17.4: opts.clear, a sheet no higher than the tray that leaves the view in sight too (the number pad)
    const scrim = h('div', { class: 'scrim' + (opts.low || opts.clear ? ' clear' : '') });
    const body = h('div', { class: 'sheet-body' });
    // opts.sub may be a function: worked out again when the sheet is drawn again (refresh)
    /* 7.0.0: opts.company: a sheet of Company settings. On a phone whose login may not change them (company.js) it opens to be read: "Set by the company" under its name, and nothing in it
       takes a tap but what leads to another such sheet ([data-go]) */
    const ro = () => !!(opts.company && RP.company && !RP.company.may());
    const subOf = () => (ro() ? 'Set by the company' : typeof opts.sub === 'function' ? opts.sub() : opts.sub);
    const sub0 = subOf();
    const subEl = sub0 ? h('div', { class: 'small' + (ro() ? ' lockl' : '') }, ro() ? ic('lock', 15) : null, h('span', { text: sub0 })) : null;
    const el = h('div', { class: 'sheet' + (opts.tall ? ' tall' : '') + (opts.low ? ' low' : '') + (opts.dark ? ' dark' : '') + (opts.cls ? ' ' + opts.cls : '') },
      h('div', { class: 'grab' }),
      opts.title ? h('div', { class: 'sheet-head' },
        h('div', { class: 'm' }, h('h2', { text: opts.title }), subEl),
        h('button', { class: 'cb gray', 'aria-label': 'Close', html: icon('x', 18, 2.4), onclick: () => api.close() })) : null,
      body);
    // a sheet opened over another one (a number pad over a sheet of options) lies over it, its scrim too
    const lvl = Math.min(stack.length, 2) * 2;
    if (lvl) { scrim.style.zIndex = String(70 + lvl); el.style.zIndex = String(71 + lvl); }
    let closed = false;
    const api = {
      el, body,
      close(result) {
        if (closed) return;
        closed = true;
        const i = stack.indexOf(api);
        if (i >= 0) stack.splice(i, 1);
        if (RP.ui.onStack) RP.ui.onStack();
        el.classList.remove('in'); scrim.classList.remove('in');
        setTimeout(() => { el.remove(); scrim.remove(); }, 180);
        if (opts.onClose) opts.onClose(result);
      },
      /* 6.3.1: drawn again with what is true now. A sheet of options stays open under the step opened
         from it (a number pad, a list) and comes back with the new value when that step closes. */
      refresh() {
        if (closed || typeof opts.content !== 'function') return;
        if (subEl && (typeof opts.sub === 'function' || opts.company)) subEl.lastChild.textContent = subOf() || '';
        const keep = body.scrollTop;
        body.innerHTML = '';
        add(body, opts.content(api));
        if (ro()) readOnly(el, body);
        if (opts.title && !/\bkpad\b/.test(opts.cls || '')) oneLine(el.querySelector('.sheet-head h2'), 20, 17);
        body.scrollTop = keep;
      },
      isOpen: () => !closed,
    };
    // a sheet opened by a tap on the 3D view gets that tap's own click a moment later: not a close
    const born = performance.now();
    if (!opts.modal) scrim.addEventListener('click', () => { if (performance.now() - born > 400) api.close(); });
    document.body.appendChild(scrim);
    document.body.appendChild(el);
    stack.push(api);
    if (RP.ui.onStack) RP.ui.onStack();
    // two frames, so the slide-in runs from the starting place
    requestAnimationFrame(() => requestAnimationFrame(() => { el.classList.add('in'); scrim.classList.add('in'); }));
    if (opts.content) add(body, typeof opts.content === 'function' ? opts.content(api) : opts.content);
    if (ro()) readOnly(el, body);
    if (opts.title && !/\bkpad\b/.test(opts.cls || '')) oneLine(el.querySelector('.sheet-head h2'), 20, 17);
    return api;
  }
  /* 7.0.0: a title has one line: a long one is made smaller by what it is too wide, from its size (max) down to min; one that does not fit then has two lines as before. Measured once, in the
     frame that draws it: measured at the call, each sheet and pad was laid out twice as it opened */
  function oneLine(n, max, min, now) {
    if (!n) return;
    n.style.whiteSpace = 'nowrap'; n.style.overflow = 'hidden'; n.style.fontSize = '';
    if (!now) { requestAnimationFrame(() => oneLine(n, max, min, true)); return; }
    const room = n.clientWidth, w = n.scrollWidth, fs = room && w > room ? Math.floor((max * room) / w * 2) / 2 : max;
    if (fs < min) { n.style.whiteSpace = ''; n.style.overflow = ''; } else if (fs < max) n.style.fontSize = fs + 'px';
  }
  /* what only changes something (Add, Delete, Restore, Save) is not there at all; a value stands as text, and an example of what to enter says nothing to somebody who enters nothing */
  function readOnly(el, body) {
    el.classList.add('ro');
    const ours = (x) => !x.closest('[data-go]');
    for (const x of body.querySelectorAll('.bt,.ib')) if (ours(x)) x.remove();
    for (const x of body.querySelectorAll('.acts,.pad')) if (!x.children.length) x.remove();
    for (const x of body.querySelectorAll('button,input,textarea,select,[role=button]')) if (ours(x)) { x.disabled = true; x.tabIndex = -1; x.setAttribute('aria-disabled', 'true'); if (x.placeholder !== undefined && !x.value) x.placeholder = 'Not set'; if (x.localName !== 'button' && x.localName !== 'input') x.onclick = null; }
  }

  /* 7.0.0: the rows of the settings, one way for all three places: a name, a line under it where it says more than the name, the value now; a tap opens what changes it (go: another
     sheet of settings, open to everyone). sw: a switch, on or off by one tap; back: under the row, "Company: 300 mm" and the way back to it */
  function row(label, sub, value, run, o) {
    o = o || {};
    return h('button', { class: 'kv', data: Object.assign(o.key ? { row: o.key } : {}, o.go ? { go: 1 } : {}, o.data || {}), onclick: run }, h('span', { class: 'k' }, label, sub ? h('small', { text: sub }) : null),
      value == null ? null : h('span', { class: 'vv' + (o.vc ? ' ' + o.vc : ''), text: value }), o.go || o.chev ? h('span', { class: 'chv', html: icon('chev', 16) }) : null);
  }
  function swRow(label, sub, on, run, o) {
    o = o || {};
    return h('button', { class: 'kv', data: Object.assign(o.key ? { row: o.key, on: on ? '1' : '0' } : {}, o.data || {}), role: 'switch', 'aria-checked': on ? 'true' : 'false', onclick: () => run(!on) }, h('span', { class: 'k' }, label, sub ? h('small', { text: sub }) : null), h('span', { class: 'sw' + (on ? ' on' : '') }));
  }
  const backRow = (text, run, key) => h('button', { class: 'kv backr', data: { back: key || 1 }, onclick: run }, h('span', { class: 'k', text }), ic('restart', 16), h('span', { class: 'vv', text: 'Use' }));
  /* the rest of a list under one row, More; st: an object that remembers whether it is open while the sheet stands */
  function more(st, draw, list) {
    return [h('button', { class: 'kv morer', data: { act: 'more', open: st.more ? '1' : '0' }, 'aria-expanded': st.more ? 'true' : 'false', onclick: () => { st.more = !st.more; draw(); } }, h('span', { class: 'k', text: 'More' }), h('span', { class: 'chv', html: icon('chev', 16) })), st.more ? list() : null];
  }
  /* 7.0.0: the units of the twelve months, a line each: the month, its bar, the number (the Generation sheet, the Sun tab). To 6.21.0 upright bars side by side: at 360 px a number had 22 px
     and letters of 9.5 px */
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function monthBars(list) {
    const mx = Math.max(...list, 1);
    return h('div', { class: 'bars' }, list.map((v, i) => h('div', { class: 'bar' + (v < mx * 0.7 ? ' lo' : ''), data: { m: i } }, h('small', { text: MONTHS[i] }), h('span', {}, h('i', { style: { width: Math.max(2, Math.round((v / mx) * 1000) / 10) + '%' } })), h('b', { text: U.num(Math.round(v)) }))));
  }
  /* The phone's Back button: closes the sheet on top; says whether there was one. */
  function back() {
    const top = stack[stack.length - 1];
    if (!top) return false;
    top.close();
    return true;
  }
  const sheetOpen = () => stack.length > 0;

  let toastEl = null, toastTimer = 0;
  function toast(text, ms) {
    if (!toastEl) { toastEl = h('div', { class: 'toast' }); document.body.appendChild(toastEl); }
    toastEl.textContent = text;
    toastEl.classList.add('in');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('in'), ms || Math.max(2600, text.length * 55));
  }

  function confirm(o) {
    return new Promise((resolve) => {
      let said = false;
      const s = sheet({
        title: o.title, sub: o.text,
        onClose: () => { if (!said) resolve(false); },
        content: (api) => h('div', { class: 'acts pad' },
          h('button', { class: 'bt bl ' + (o.danger ? 'rf' : 'f'), text: o.yes || 'Yes', onclick: () => { said = true; resolve(true); api.close(); } }),
          h('button', { class: 'bt bl gy', text: o.no || 'Cancel', onclick: () => api.close() })),
      });
      return s;
    });
  }

  /* o.back (6.3.1), for a list or a number pad: the sheet of options it was opened from; it stays under
     this one and is drawn again when this one closes, done or not (a tick later, when onDone has run) */
  const backTo = (o) => (o.back ? () => setTimeout(() => o.back.refresh(), 0) : null);
  /* A list to pick one thing from. options: [{ label, sub, value, icon, on, danger }] */
  function pick(o) {
    return sheet({
      title: o.title, sub: o.sub, tall: o.tall, onClose: o.onClose || backTo(o),
      content: (api) => {
        const g = h('div', { class: 'g' });
        for (const op of o.options) {
          g.appendChild(h('button', { class: 'c', onclick: () => { api.close(); o.onPick(op.value, op); } },
            // 6.17.2: a colour shown as itself (the wall colours)
            op.swatch ? h('span', { class: 'it swatch', style: { background: op.swatch } }) : op.art ? h('span', { class: 'it art', html: op.art }) : op.icon ? h('span', { class: 'it soft', html: icon(op.icon, 18) }) : null,
            h('div', { class: 'm' }, h('div', { class: 't' + (op.danger ? ' red' : ''), text: op.label }), op.sub ? h('div', { class: 's', text: op.sub }) : null),
            op.on ? h('span', { class: 'ck on', html: icon('check', 14, 3.2) }) : null));
        }
        return [g, o.foot ? h('p', { class: 'cap', text: o.foot }) : null];
      },
    });
  }

  /* ---------- the number pad ----------
     kind 'len': a length, typed in mm, in feet and inches as on the tape (12'6 is 12 ft 6 in, ½
       for half an inch) or in metres; always given back in mm. The unit last used is kept.
     kind 'num' / 'int': a plain number (kW, panels, floors, degrees) with o.unit after it.
     6.17.4 (the eighth paper, 5 D; board 6): the pad is as high as the tray and the tabs, so the 3D view keeps its
     window while a number is entered, and the view is not dimmed. The number and its conversion stand at the left,
     the units and Measure with the phone at the right; a key 00 for mm and whole numbers.
     o.dim: { a, b } (mm, [x, y, z]), or a function giving it: the dimension being entered, drawn on the model.
     o.run: the number is one of a run (To measure, Start; the numbers after Add): { at, of, how, next, skip, stop }.
       The head says its place ("3 of 23") and how the number stands now; the keys are Skip (this number stays as it
       is, the next opens), Next (kept, the next opens) and Done (kept, the run ends). Closing the pad ends the run.
     7.0.0, o.strip: the few numbers that belong together (Front, Side, Parapet, Facing) as cells in the place of the head, the one being entered marked, a tap goes to another:
       a function giving [{ label, value, on, usual (a value nobody has typed: grey), go }]. o.fn: { label, icon, run } in the place of the key 00 (the phone's compass).
     o.known (7.0.0, the second improvement round: a plan with three digits typed, all else by Next, was "Ready to send" and vouched for its measurements to the customer): false, the number shown is a
       standard value, counted or where a finger put it; true, it was measured. A NUMBER NOBODY MEASURED STAYS ONE: Next and Done go on and leave it as it is. It is measured once it is typed, or
       taken as it stands with the key Confirm. */
  const pads = new Set();   // the number pads that are open
  let lastUnit = 'mm', stands = null, keyAt = 0, carry = null;
  const UNITS = [['mm', 'mm'], ['ft', 'ft in'], ['m', 'm']];
  // 7.0.0: a number has one form everywhere, on the pad as on the model and on a chip: 11,890
  const grouped = (t) => (/^[1-9]\d{3,}$/.test(t) ? U.mm(Number(t)) : t);
  /* 7.0.0 (the lead's test: "11890" typed right after Next came in as 1,890, in silence): THE PAD OF A RUN STANDS from the first number to the last. Next keeps the number and the
     same keys take the next one at once; the change of the plan is worked out when the fingers rest (250 ms after the last key), or when the next number is confirmed; what was
     typed meanwhile stays. While the number before is being worked out, only the name of the next one is known (run.peek, else run.next): its value, its chips and its link come
     when it is there, in rows of a constant height, so that no key ever changes its place.
     typing(): a key was pressed a moment ago, or a number waits: whatever is worked out in the background stands back.
     later(fn, ms): what a run does next: at once while its pad stands, else after ms (a sheet slides out first). */
  const REST = 250;
  let asStood = false;   // the last number kept was confirmed as it stood
  const typing = () => Date.now() - keyAt < REST || !!(stands && stands.waits());
  const later = (fn, ms) => { if (stands) fn(); else setTimeout(fn, ms); };
  function pad(o0) {
    if (o0.run && stands && stands.takes(o0)) return stands.load(o0);
    const isRun = !!o0.run, isStrip = !!o0.strip;
    let o = null, run = null, len = true, unit = null, raw = '', fresh = true, neg = false, turned = false, artNow = null, unusualOk = null, gen = 0;
    let api = null, kept = false, shut = false, ready = true, commit = null, timer = 0, noteT = 0, queue = [], moreWas = null;
    const disp = h('div', { class: 'kp-num num' }), conv = h('div', { class: 'kp-conv num' }), note = h('div', { class: 'kp-note' }), top = h('div', { class: 'kp-top' }), segEl = h('div', { class: 'seg kp-seg' });
    const above = h('div', { class: 'kp-above' }), askBox = h('div', { class: 'kp-ask', hidden: true }), keysEl = h('div', { class: 'kp' });
    const place = isRun && !isStrip ? h('div', { class: 'small' }) : null, row = place ? h('div', { class: 'kp-row2' }) : null, stripEl = isStrip ? h('div', { class: 'kp-strip', data: { ask: 'strip' } }) : null;

    const parse = () => {
      if (!raw) return null;
      const v = len ? U.parse(raw, unit) : Number(raw);
      if (v == null || !isFinite(v)) return null;
      return neg ? -v : v;
    };
    const mag = (v) => (o.signed ? Math.abs(v) : v);
    const startText = () => (o.value == null || !isFinite(o.value) ? '' : len ? U.inUnit(mag(o.value), unit) : String(Math.round(mag(o.value) * 1000) / 1000));
    const showText = (t) => {
      if (!len) return grouped(t) + (o.unit ? (o.unit === '°' ? '' : ' ') + o.unit : '');
      if (unit === 'ft') return t.indexOf("'") < 0 ? t + "'" : t.replace("'", "' ") + (/'\d/.test(t) ? '"' : '');
      return grouped(t) + (unit === 'm' ? ' m' : ' mm');
    };
    const drawSeg = () => {
      segEl.innerHTML = '';
      for (const [k, label] of UNITS) segEl.appendChild(h('button', { class: k === unit ? 'on' : '', text: label, onclick: () => {
        // the number typed so far stays, shown in the new unit
        const v = fresh ? o.value : parse();
        if (!fresh && raw) o._typed = true;
        unit = k; lastUnit = k; RP.ui.lastUnit = k; if (o.onUnit) o.onUnit(k);
        if (v != null) o.value = v;
        raw = ''; fresh = true;
        drawSeg(); drawKeys(); show();
      } }));
    };
    /* 7.0.0 (the lead, 27 Dec: "+6,400 mm" ran under the camera button at 360 px): the number stands whole in its room, whatever its digits, its sign and its unit: made smaller by as much as it is too
       wide, once, not step by step */
    const fitNum = () => { disp.style.fontSize = ''; const room = disp.clientWidth, w = disp.scrollWidth; if (room > 0 && w > room) disp.style.fontSize = Math.floor((parseFloat(getComputedStyle(disp).fontSize) * room) / w * 2 - 0.5) / 2 + 'px'; };
    // 7.0.0: a limit in the unit the number is typed in ("At most 5,00,000 mm" stood over a number in metres)
    const lim = (x) => (!len ? x + (o.unit ? (o.unit === '°' ? '' : ' ') + o.unit : '') : unit === 'm' ? String(Math.round(x / 10) / 100) + ' m' : unit === 'ft' ? U.ft(x) : U.mm(x) + ' mm');
    // why a typed number is none that can stand here: no number, or outside its limits
    const outside = (v) => (v == null ? (len && unit === 'ft' ? 'Not a valid length. Inches: 0 to 11.' : 'Not a valid number.') : !((o.min != null && v < o.min) || (o.max != null && v > o.max)) ? '' :
      o.signed ? 'From ' + U.mmSigned(o.min) + ' to ' + U.mmSigned(o.max) + ' mm' : o.min != null && v < o.min ? 'At least ' + lim(o.min) : 'At most ' + lim(o.max));
    const unusual = (v) => !!o.usual && v != null && (v < o.usual[0] || v > o.usual[1]) && unusualOk !== v;
    // the number on the pad is nobody's measurement
    const guess = () => o.known === false && fresh && !o._typed && o.value != null;
    const show = (rested) => {
      // 7.0.0: 4000 on a pad in metres are millimetres ("At most 500 m" stood there): the pad goes over to them. (four digits: 650 may be meant as metres, and is refused as before)
      // (and on a pad in feet, which stayed from the plan before: 2450 were 2,450 ft)
      if (len && unit !== 'mm' && !fresh && /^\d{4,}$/.test(raw) && o.max != null && Number(raw) * (unit === 'm' ? 1000 : 304.8) > o.max && Number(raw) <= o.max) { unit = 'mm'; drawSeg(); drawKeys(); }
      const t = raw ? raw : fresh ? startText() : '';
      const v = fresh ? o.value : parse();
      const sign = o.signed ? (neg ? '−' : v > 0 ? '+' : '') : '';
      // (a facing nobody has entered is not 0, which is north)
      const text = sign + (t ? showText(t) : o.prov && fresh ? '\u00a0' : len ? showText('0') : fresh && o.value == null ? 'Not set' : '0');
      if (disp.textContent !== text) disp.textContent = text;
      disp.classList.toggle('dim', !raw && o.known !== true && !o._typed);
      disp.classList.toggle('lng', text.length > 9);
      if (text.length > 8) fitNum(); else disp.style.fontSize = '';   // (eight signs always fit: nothing to measure)
      const av = v != null && o.signed ? Math.abs(v) : v, as = o.signed && v < 0 ? '−' : '';
      const not = guess(); conv.textContent = len && v != null && isFinite(v) ? (unit === 'mm' ? '= ' + as + U.ft(av) + (av >= 1000 && !not ? '  ·  ' + as + U.m(av) : '') : '= ' + as + U.mm(av) + ' mm') : '';
      // (in the place of the metres, which say the same as the mm)
      // (nor beside "1 of 3 · counted floors, ±500 mm")
      if (not && !(run && run.says)) conv.appendChild(h('span', { class: 'no', text: (conv.textContent ? '  ·  ' : '') + 'not measured' }));
      let msg = o.hint || (len && unit === 'ft' ? "Feet, then ' and inches: 12'6 is 12 ft 6 in" : '');
      const bad = raw ? outside(v) : '';
      if (bad) msg = bad; else if (!raw && !fresh && rested && !o.allowEmpty) msg = 'Number not entered.';
      // 6.14.1: o.check(v) says why a number cannot be kept ("At most 975: wall 2"), or nothing when it can. 7.0.0: it is worked out on a copy of the site, so not between two keys:
      // when the fingers rest, and always when the number is confirmed
      let refused = '';
      clearTimeout(noteT);
      if (raw && !bad && o.check) { if (rested || Date.now() - keyAt >= REST) { refused = o.check(v) || ''; if (refused) msg = refused; } else noteT = setTimeout(() => { if (!shut) show(true); }, REST); }
      if (!refused && !bad && o.live && v != null && isFinite(v)) { const t2 = o.live(v); if (t2) msg = t2; }
      if (artNow && typeof o.art === 'function') artNow.innerHTML = o.art(v != null && isFinite(v) && !bad ? v : o.value);
      const isBad = !!bad || !!refused;
      // 7.0.0: in a run what is wrong stands over the number, in the place of "2 of 5", which is a whole line wide (beside the number the last words lay under the units: "At least 1,693: the water ...")
      // (it has the line for itself: beside chips, a hint and a link "At most 500 m" was cut to "At m..", and over a row of floors it was not shown at all)
      if (place) { place.textContent = isBad ? msg : place._own || ''; place.hidden = !place.textContent; place.classList.toggle('bad', isBad); row.classList.toggle('bad', isBad); }
      note.textContent = (place && isBad) || (row && !isBad && len && unit !== 'ft') ? '' : msg;   // in a run the line under the number has one height: the length in feet, or what is wrong with it
      note.classList.toggle('bad', isBad);
      if (row) conv.hidden = !!note.textContent;
      const fk = keysEl.querySelector('[data-key="ft"]');
      if (fk) fk.textContent = ftMark() === '½' ? '½' : "ft '";
      // the dimension on the model carries the number as it stands on the pad
      // (7.0.0: a number without a dimension takes the one of the number before away; between the two, while that one is worked out, it stays)
      if (RP.edit && RP.edit.dim && !o.dim && !o.prov) RP.edit.dim(null);
      if (o.dim && RP.edit && RP.edit.dim) { const d = typeof o.dim === 'function' ? o.dim() : o.dim; RP.edit.dim(d ? Object.assign({}, d, { text: len && v != null && isFinite(v) ? (o.signed && v < 0 ? '\u2212' : '') + U.mm(Math.abs(v)) : disp.textContent, bad: isBad }) : null); }
    };
    const press = (k) => {
      // +/-: the number shown, or the one being typed, changes its sign
      if (k === 'pm') { neg = !neg; turned = true; if (fresh && o.value) o.value = -o.value; show(); return; }
      if (k === 'ft') k = ftMark();
      // 00 after nothing is nothing
      if (k === '00' && (fresh || !raw)) return;
      if (fresh) {
        // 7.0.0 (the fifth improvement round: a tree is put down at its usual height, 2,600 below this roof; 1,500 typed over that grey number stood 1,500 below the roof too, and shaded nothing): what is typed is
        // what stands there; its sign is that of the number before only where somebody measured that one, or said that the thing is lower (o.minus), or pressed +/- first
        if (k !== 'del' && !turned && !o.minus && guess()) neg = false;
        // (the last digit first, as on every keypad)
        raw = k === 'del' ? startText() : ''; fresh = false;
      }
      if (k === 'del') raw = raw.slice(0, -1);
      else if (k === '00') { if (raw.length < 8 && !/[½'.]/.test(raw)) raw += '00'; }
      else if (k === "'") { if (raw && raw.indexOf("'") < 0 && raw.indexOf('.') < 0) raw += "'"; }
      else if (k === '½') { if (raw.indexOf("'") >= 0 && !/[.½]/.test(raw.slice(raw.indexOf("'")))) raw += '½'; }
      else if (k === '.') { const seg = raw.slice(raw.indexOf("'") + 1); if (seg.indexOf('.') < 0) raw += seg ? '.' : '0.'; }
      else if (raw.length < 9) { if (/½$/.test(raw)) return; raw += k; }
      show();
    };
    const no = () => { disp.classList.remove('shake'); void disp.offsetWidth; disp.classList.add('shake'); };
    /* the number confirmed. end: Done in a run, the run ends with it */
    const done = (end, sure) => {
      if (!sure && guess()) { leave(end); return; }
      // (every digit taken away and Next: nobody entered a number, the one before stays as it was. Nothing happened there, and nothing said why)
      if (!fresh && !raw && !o.allowEmpty && o.value != null) { raw = ''; fresh = true; neg = !!(o.signed && o.value < 0); show(); if (sure) return; leave(end); return; }
      let v = fresh ? (o.value != null ? o.value : null) : parse();
      if (!fresh && !raw && o.allowEmpty) v = null;
      else if (v == null || (o.min != null && v < o.min) || (o.max != null && v > o.max) || (!fresh && o.check && o.check(v))) { show(true); no(); return; }
      if (o.kind === 'int' && v != null) v = Math.round(v);
      // 6.15.1 (the sixth paper, G6): a number far from usual is asked about once before it is kept: Keep, or Change
      if (!fresh && unusual(v)) { askUnusual(v, end); return; }
      asStood = !!sure && fresh;   // (confirmed as it stood, not a digit typed: the end of a run says so)
      take(v, { unit, typed: !fresh || !!o._typed || !!sure }, end);
    };
    /* 7.0.0 (the fifth improvement round: 9,250 typed for the front, then the cell Side tapped, as in any form: the front was 9,144 again, and still marked as measured, so nothing asked for it any more):
       A NUMBER THAT IS TYPED IS KEPT BY EVERY WAY OUT, not by the green key alone: another cell of the strip, a link, the cross, Back, a touch on the view. One that cannot stand here is not, and that is said.
       o.set(v, meta): keeps it and stays (a strip has it). A link: lk.same, the same number from another place, so its digits go along; lk.anew, everything of this run is asked again */
    const typed = () => !fresh && !!raw;
    const keepTyped = (again) => {
      if (!typed()) { fresh = true; return true; }
      if (!o.set) return true;
      const v = o.kind === 'int' ? Math.round(parse()) : parse();
      if (outside(parse()) || (o.check && o.check(v))) { show(true); no(); return false; }
      if (unusual(v)) { askUnusual(v, false, again); return false; }
      const q = o; asStood = false; raw = ''; fresh = true; q.value = v; q.known = true; q.set(v, { unit, typed: true });
      return true;
    };
    const follow = (lk) => {
      if (lk.same) { if (typed()) { carry = { raw, unit, neg, len }; raw = ''; fresh = true; } lk.run(facade()); carry = null; return; }
      if (lk.anew) { raw = ''; fresh = true; } else if (!keepTyped(() => follow(lk))) return;
      lk.run(facade());
    };
    // the digits that came along with such a link
    const bring = () => { const c = carry; carry = null; if (!c || c.len !== len) return; raw = c.raw; unit = c.unit || unit; neg = !!(o.signed && c.neg); fresh = false; turned = true; };
    const valueText = (v) => (len ? (o.signed && v < 0 ? '\u2212' : '') + U.mm(Math.abs(v)) + ' mm' : grouped(String(v)) + (o.unit ? (o.unit === '\u00b0' ? '' : ' ') + o.unit : ''));
    const leaving = (shutPad) => (r) => {
      if (shut || kept) return shutPad(r);
      if (!ready) settle();
      if (shut) return;
      // (closed once more while "Outside the usual range" stands: without that number)
      if (typed() && askBox.hidden) {
        const v = parse(), name = (run && run.name) || o.title || 'Number', was = o.value, bad = outside(v) || (o.check && o.check(v)) || '';
        if (bad) toast(name + ' not changed. ' + bad.replace(/\.$/, '') + '.');
        else {
          // (a number of the company's settings has no Undo: then the line only says what stood there)
          const top = () => { const u = RP.app && RP.app.state && RP.app.state.undo; return u && u.length ? u[u.length - 1] : null; }, u0 = top();
          done(!!run); if (kept) toast(name + ': ' + valueText(v) + ' saved.' + (was != null && isFinite(was) && was !== v ? (top() !== u0 ? ' Undo restores ' : ' Before: ') + valueText(Math.round(was * 10) / 10) + '.' : '')); return;
        }
      }
      shutPad(r);
    };
    const take = (v, meta, end) => {
      const q = o;
      if (run && run.next && !end) { goOn(() => q.onDone(v, meta), nextOne(v)); return; }
      kept = true;
      // Done in a run: the number is kept and the run ends with it
      if (end && run && run.stop) run.stop();
      api.close();
      q.onDone(v, meta);
    };
    // the pad gone on from without a number: the one shown is still not measured
    const leave = (end) => { const r = run; if (r && r.next && !end) { skip(); return; } if (r) { kept = true; if (end && r.stop) r.stop(); } api.close(); if (r && !end && r.skip) r.skip(); };
    // 6.17.4, in a run: Skip leaves this number as it is and opens the next; Done keeps it and ends the run
    const skip = () => { const r = run; if (r.next) { goOn(() => { if (r.skip) r.skip(); }, nextOne(null)); settle(); } else { kept = true; api.close(); if (r.skip) r.skip(); } };
    /* the number that follows, as far as it is known before this one is worked out: its name, its unit, the name after it; in a strip the next cell */
    const nextOne = (v) => {
      const pk = run.peek || {}, r = Object.assign({}, run, { at: run.at + 1, name: pk.name || run.next, next: pk.next || null, peek: null, link: null });
      const q = Object.assign({ value: null, prov: true, run: r }, pk.keys || {});
      if (isStrip) { const l = o.strip(), i = l.findIndex((x) => x.on); r.cell = pk.cell || (l[i + 1] || {}).key || null; if (l[i]) { l[i] = Object.assign({}, l[i], { on: false, value: v == null ? l[i].value : o.text ? o.text(v) : len ? U.mm(v) : disp.textContent, usual: v == null && l[i].usual }); if (l[i + 1]) l[i + 1] = Object.assign({}, l[i + 1], { on: true }); } q.strip = () => l; }
      return q;
    };
    const goOn = (work, q) => { gen++; ready = false; commit = work; setUp(q); raw = ''; fresh = true; neg = false; turned = false; draw(); rest(); };
    const rest = () => { clearTimeout(timer); timer = setTimeout(() => { if (commit) settle(); }, REST); };
    /* the number before is worked out; what follows loads itself into this pad (load). Nothing loaded: the run went on with a sheet, or it is over */
    const settle = () => { clearTimeout(timer); const c = commit, g = gen; commit = null; if (c) c(); if (g === gen && !shut) { kept = true; api.close(); } };
    const DIGIT = /^(\d|00|del|\.|'|½|ft|pm)$/;
    const act = (k) => { if (k === 'done') done(false); else if (k === 'ok') done(false, true); else if (k === 'skip') skip(); else if (k === 'stop') done(true); else if (k === 'clr') { const q = o; kept = true; api.close(); q.onDone(null, { unit }); } else if (k === 'own') { const q = o; kept = true; api.close(); q.fn.run(); } else if (k) press(k); };
    const hit = (k) => {
      if (!k || shut) return;
      keyAt = Date.now();
      // a key while "Outside the usual range" stands: the question is over, the number begins anew
      if (!askBox.hidden && k !== 'done' && k !== 'stop' && k !== 'ok') { askBox.hidden = true; raw = ''; fresh = false; if (k === 'del') { show(); return; } }
      if (!ready) {
        // digits of the next number are taken at once; whatever else is pressed waits until the number before is worked out, and what is typed after that with it
        if (DIGIT.test(k) && !queue.length) { press(k); rest(); } else { queue.push(k); if (commit) settle(); }
        return;
      }
      act(k);
    };
    const askUnusual = (v, end, again) => {
      const fmt = (x) => (len ? U.mm(x) + ' mm' : String(x));
      askBox.innerHTML = ''; askBox.hidden = false;
      askBox.append(h('p', { text: 'Outside the usual range for ' + (o.usualName || 'this') + ': ' + fmt(o.usual[0]) + ' to ' + fmt(o.usual[1]) + '.' + (len && unit === 'mm' && v < 100 ? ' Entered in feet?' : '') }),
        h('div', { class: 'row' }, h('button', { class: 'bt gy', data: { act: 'keep' }, text: 'Keep ' + fmt(v), onclick: () => { unusualOk = v; askBox.hidden = true; if (again) again(); else done(end); } }),
          h('button', { class: 'bt f', data: { act: 'change' }, text: 'Re-enter', onclick: () => { askBox.hidden = true; raw = ''; fresh = false; show(); } })));
    };

    /* ---------- the keys: the same fifteen elements for as long as the pad stands ---------- */
    const nodes = Array.from({ length: 15 }, () => h('button', { class: 'kp-k' }));
    keysEl.append(...nodes);
    // a digit counts when the finger comes down (two thumbs at once give no click), Next when it is lifted while the pad stands on; what closes the pad waits for the click, or the same
    // tap would press what lies under it. A click without a finger (a key, a check) is taken as it is
    const keyOf = (e) => { const b = e.target.closest && e.target.closest('.kp-k'); return b && !b.classList.contains('off') ? b : null; };
    // (typed fast on a slow phone, the clicks of two taps come after both of them: a digit is never taken from a click of a finger, and the clicks still owed to Next are counted)
    let touched = false;
    keysEl.addEventListener('pointerdown', (e) => { const b = keyOf(e); if (!b) return; touched = true; b._p = e.pointerId; if (!(e.timeStamp - (b._up || 0) < 500)) b._owed = 0; if (DIGIT.test(b.dataset.key)) hit(b.dataset.key); });
    keysEl.addEventListener('pointerup', (e) => { const b = keyOf(e); if (!b || b._p !== e.pointerId) return; const k = b.dataset.key; if ((k === 'done' || k === 'skip' || k === 'ok') && run && run.next) { b._up = e.timeStamp; b._owed = (b._owed || 0) + 1; hit(k); } });
    keysEl.addEventListener('click', (e) => { const b = keyOf(e); if (!b) return; if (e.detail && touched) { if (DIGIT.test(b.dataset.key)) return; if (b._owed > 0) { b._owed--; return; } } hit(b.dataset.key); });
    const setKey = (n, label, k, cls) => { const sig = (typeof label === 'string' ? label : label.map((x) => x.textContent || x.innerHTML).join('|')) + '#' + k + '#' + (cls || ''); if (n._sig === sig) return; n._sig = sig; n.className = 'kp-k' + (cls ? ' ' + cls : ''); if (k) n.dataset.key = k; else delete n.dataset.key; if (k === 'del') n.setAttribute('aria-label', 'Delete'); else n.removeAttribute('aria-label'); n.replaceChildren(...(typeof label === 'string' ? [document.createTextNode(label)] : label)); };
    // ft in, in a run: one key for both marks, the feet mark first and the half inch once the feet are marked
    const ftMark = () => (!fresh && raw.indexOf("'") >= 0 ? '½' : "'");
    function drawKeys() {
      const ft = len && unit === 'ft', dec = (len && unit !== 'mm') || o.kind === 'num', off = ['', '', 'off'], none = ['', '', 'gone'];
      // 00: for mm and whole numbers, where a number is long and has no point
      const zz = o.fn ? [[o.fn.icon ? ic(o.fn.icon, 20) : null, h('span', { text: o.fn.label })].filter(Boolean), 'own', 'fn sm own'] : !dec && !ft ? ['00', '00', 'fn'] : null;
      const d = (k) => [k, k], del = [[ic('bksp', 24)], 'del', 'fn'];
      // board 6: Skip beside the middle row, Next two rows high with the name of the number that follows, Done in the last row; on the last number the tall key is Done and there is no second one.
      // 7.0.0: every pad has these places, a run or not: 0 in the middle of the last row, 00, the point, the sign or the mark of the feet left of it, the green key tall at the right. (To build 209 the 0
      // stood at the left in a run and in the middle elsewhere, with 00 in its place: a number ten times too large for who types without looking)
      const fn = o.signed ? ['+/\u2212', 'pm', 'fn'] : ft ? [ftMark() === '\u00bd' ? '\u00bd' : "ft '", 'ft', 'fn'] : dec ? ['.', '.', 'fn'] : zz || off;
      // (in a plan from a phone call there is nothing to confirm)
      // (a number nobody measured can be taken as it stands: Confirm, in the place of Skip, which Next is by then. The next number is not known yet: the key stays as it was)
      const more = o.prov && moreWas ? moreWas : o.known === false && o.value != null && !RP.ui.told() ? ['Confirm', 'ok', 'fn sm'] : isRun ? ['Skip', 'skip', 'fn sm'] : o.allowEmpty ? ['Clear', 'clr', 'fn sm'] : null; moreWas = more;
      const end = isRun && run.next ? ['Done', 'stop', 'fn sm'] : null;
      const go = [[h('b', { text: isRun ? (run.next ? 'Next' : 'Done') : o.next ? 'Next' : 'Done' }), isRun && run.next ? h('small', { text: run.next }) : null].filter(Boolean), 'done', 'go tall' + (more ? '' : ' all')];
      const zero = ['0', '0', isRun ? '' : 'wide'];
      const rows = [d('7'), d('8'), d('9'), del, d('4'), d('5'), d('6'), more || go, d('1'), d('2'), d('3'), more ? go : none, fn, zero, end || (isRun ? off : none)];
      rows.forEach((r, i) => setKey(nodes[i], ...r));
      fitNext();
    }
    /* 6.17.4 (build 150): the name on the Next key has four lines and is made smaller until it fits them, never cut.
       Build 149 was not released: on the build machine the same font is drawn a little wider, the name took one line
       more than here and was cut at the third. Looked at again once the pad stands (its keys have their size then) */
    function fitNext(again) {
      const sm = keysEl.querySelector('.kp-k.go.tall small');
      if (!sm) return;
      if (sm.isConnected && sm.clientHeight > 0) {
        sm.style.fontSize = ''; sm.style.lineHeight = '';
        let fs = parseFloat(getComputedStyle(sm).fontSize) || 12;
        for (let i = 0; i < 6 && sm.scrollHeight > sm.clientHeight + 1 && fs > 9; i++) { fs -= 0.5; sm.style.fontSize = fs + 'px'; sm.style.lineHeight = (fs + 2) + 'px'; }
      }
      if (!again) { requestAnimationFrame(() => fitNext(true)); setTimeout(() => fitNext(true), 320); }
    }

    // the name of a number has one line: a long one is made smaller ("From wall 2 to the staircase headroom")
    /* 7.0.0: the title of any pad has one line, beside the camera too (oneLine, 17 to 13 px): two lines made the pad higher than the tray and it lay over the foot of the view */
    function fitTitle(n, again) { n.style.fontSize = ''; for (let fs = 17; fs > 13 && n.clientWidth && n.scrollWidth > n.clientWidth; fs -= 0.5) n.style.fontSize = fs - 0.5 + 'px'; if (!again) requestAnimationFrame(() => fitTitle(n, true)); }

    /* ---------- what stands over the keys ---------- */
    /* o.presets: chips (a list, or a function giving it, drawn again when the pad comes back); o.grid:
       short chips side by side on one line (6.3.2: G to G+5), not a row that runs off the screen;
       o.link: a function giving { text, label, run }, one quiet line under the chips with a link that
       opens a step over the pad (6.3.2: the floor height); o.valueOf: the number shown when the pad
       comes back from such a step.
       7.0.0, in a run: the chips and the link stand in the second line of the head, beside "1 of 3", and that line has one height with and without them */
    // in a run the head is the number's name in the run, its place and how it stands now. What to measure is drawn on
    // the model (o.dim); the pad's own line of words shows only for a number that has no dimension to draw
    const own = () => (typeof o.sub === 'function' ? o.sub() : o.sub) || '';
    const runSub = () => [run.of > 1 ? run.at + ' of ' + run.of : '', run.how || ''].filter(Boolean).join(' · ');
    // what a link does may close this pad a tick later: not when the pad has another number by then
    const facade = () => { const g = gen; return Object.assign({}, api, { close: (r) => { if (g === gen) api.close(r); }, el: api.el }); };
    const stripTo = (k) => {
      if (!ready) settle(); if (shut || (o.strip()[k] || { on: true }).on || !keepTyped(() => stripTo(k))) return;
      const l = o.strip(), q = l[k];
      if (!run) { kept = true; api.close(); q.go(); return; }
      const n = nextOne(null); n.strip = () => l.map((x, i) => Object.assign({}, x, { on: i === k })); n.run.cell = q.key; goOn(() => q.go(), n); settle();
    };
    function drawStrip() {
      const l = o.strip(), cells = l.map((q, k) => h('button', { class: (q.on ? 'on' : '') + (q.usual ? ' usual' : ''), data: { strip: q.key || k }, onclick: () => stripTo(k) }, h('small', { text: q.label }), h('b', { class: 'num', text: q.value })));
      const many = cells.length > 4 ? h('div', { class: 'kp-row' }, cells) : null;
      if (many) requestAnimationFrame(() => { const c = cells[l.findIndex((q) => q.on)]; if (c) many.scrollLeft = c.offsetLeft - many.offsetLeft - (many.clientWidth - c.offsetWidth) / 2; });
      stripEl.replaceChildren(...(many ? [many] : cells), h('button', { class: 'cb gray', 'aria-label': 'Close', html: icon('x', 18, 2.4), onclick: () => api.close() }));
    }
    function draw() {
      if (o.valueOf && fresh) { const v = o.valueOf(); if (v != null && isFinite(v)) o.value = v; }
      const list = (typeof o.presets === 'function' ? o.presets() : o.presets) || [];
      // a run can have a link of its own on its first pad (a tank put onto the headroom at once: Other position)
      const lk = o.link ? o.link() : run && run.link ? run.link : null;
      // chips side by side (o.grid) take the link as their last cell, in its short form: one line less (board 6)
      const inRow = !!(lk && o.grid && list.length && lk.short);
      const linkEl = inRow ? h('button', { class: 'kp-lk', data: { act: 'link' }, onclick: () => follow(lk) }, h('small', { text: lk.short.split(' ')[0] }), ' ', h('span', { class: 'num', text: lk.short.split(' ').slice(1).join(' ') })) : null;
      const presets = list.length ? h('div', { class: 'kp-pre' + (o.grid ? ' grid' : ''), style: o.grid ? { gridTemplateColumns: 'repeat(' + list.length + ', minmax(min-content, 1fr))' + (inRow ? ' auto' : '') } : null }, list.map((p) => h('button', { class: 'chip gy' + (p.on ? ' sel' : ''), text: p.label, onclick: () => { keyAt = Date.now(); take(p.value, { unit, preset: true }); } })), linkEl) : null;
      const line = lk && !inRow ? h('div', { class: 'kp-link' }, lk.text ? h('span', { text: lk.text }) : null, h('button', { data: { act: 'link' }, text: lk.label, onclick: () => follow(lk) })) : null;
      // the number and its conversion at the left; at the right Measure with the phone (o.extra) and the units
      // 7.0.0: Measure with the phone stands in the head beside the cross, so the number has the whole line; a strip has no head
      const extraEl = o.extra ? h('button', { class: 'kp-x', 'aria-label': o.extra.label, title: o.extra.label, data: { act: 'extra' }, onclick: () => { const q = o; kept = true; api.close(); q.extra.run(); } }, ic(o.extra.icon || 'camera', 22)) : null, headEl = !isStrip && api.el.querySelector('.sheet-head');
      if (headEl) { const was = headEl.querySelector('.kp-x'); if (was) was.remove(); if (extraEl) headEl.insertBefore(extraEl, headEl.querySelector('.cb')); headEl.classList.toggle('x', !!extraEl); if (!isRun) oneLine(headEl.querySelector('h2'), 17, 13); }
      if (len) drawSeg();
      // 6.13.0: o.art, a drawing over the number (the section of a part, the size being typed in green)
      artNow = o.art ? h('div', { class: 'kp-art', html: typeof o.art === 'function' ? o.art(fresh ? o.value : parse()) : o.art }) : null;
      conv.hidden = false;
      if (row) {
        // a number without units has the room beside it for the link, when the chips fill their line
        const beside = line && list.length > 2 && !len;
        // more than four chips (the floors) fill the second line of the head: the place in the run stands beside the name then
        const hd = api.el.querySelector('.sheet-head h2'); if (hd) { hd.textContent = run.name || o.title; if (list.length > 4 && run.of > 1) hd.append(' ', h('small', { class: 'kp-at', text: run.at + ' of ' + run.of })); fitTitle(hd); }
        place._own = place.textContent = list.length > 4 ? '' : runSub() || (o.prov ? '' : own());
        place.hidden = !place.textContent;
        // the place in the run and the link: a hint of the link would be the third in one line (how it is measured stands behind the link)
        if (line && !beside && place._own && lk.text) line.firstChild.remove();
        row.replaceChildren(...[place, presets, beside ? null : line].filter(Boolean));
        top.replaceChildren(...[h('div', { class: 'kp-val' }, disp, conv, note), beside ? line : null, len ? segEl : null].filter(Boolean));
        above.replaceChildren(...[artNow, top].filter(Boolean));
      } else {
        const sm = !isStrip && api.el.querySelector('.sheet-head .small'); if (sm && typeof o.sub === 'function') sm.textContent = own();
        if (stripEl) drawStrip();
        top.replaceChildren(...[h('div', { class: 'kp-val' }, disp, len || isStrip ? conv : null), isStrip ? extraEl : null, len ? segEl : null].filter(Boolean));
        above.replaceChildren(...[stripEl, artNow, top,
          // 7.0.0: under the strip the line of words and its link stand side by side: one line, so the view keeps its height
          stripEl ? h('div', { class: 'kp-one' }, note, line) : note,
          presets, stripEl ? null : line,
          // 6.15.1 (G4): in a run of numbers, what comes after this one; Back ends the run. 6.17.4: in a run the name
          // stands on the Next key itself
          o.next && !run ? h('div', { class: 'kp-next', data: { next: 1 }, text: 'Next: ' + o.next }) : null].filter(Boolean));
      }
      drawKeys(); show();
    }
    const setUp = (q) => { o = q; run = q.run || null; len = q.kind === 'len' || !q.kind; unit = len ? q.unit || RP.ui.lastUnit || lastUnit : null; unusualOk = null; askBox.hidden = true; };
    const cellOn = (q) => { const c = q.strip && q.strip().find((x) => x.on); return c ? c.key : null; };
    const me = {
      takes: (q) => !shut && !!q.strip === isStrip && !!q.run,
      waits: () => !ready || !!commit,
      /* the next number of the run on this pad: with the digits already typed for it */
      load(q) {
        const ahead = !ready && (isStrip ? cellOn(q) === o.run.cell : (q.run.name || q.title) === o.run.name);
        gen++; setUp(q); ready = true; kept = false;
        if (!ahead) { raw = ''; fresh = true; queue = []; turned = false; }
        if (fresh) neg = !!(q.signed && q.value < 0);
        bring();
        draw();
        while (ready && !shut && queue.length) act(queue.shift());
        return api;
      },
    };
    const back = backTo(o0);
    // the pad stands where the tray and the tabs are: with the tray lowered the view would run on under it, so the
    // tray is raised first and the view is the window the pad leaves
    if (RP.app && RP.app.trayLow && RP.app.trayLow()) RP.app.trayLow(false);
    setUp(o0); neg = !!(o0.signed && o0.value < 0); bring();
    // 7.0.0: Full view waits for the pad and comes back after it
    const full = !!(RP.full && RP.full.wait());
    api = sheet({
      title: isStrip ? null : (run && run.name) || o.title, sub: isRun ? null : o.sub, clear: true, cls: 'kpad' + (isRun ? ' run' : '') + (isStrip ? ' strip' : ''),
      // in a run a touch on the model does not close the pad (that would end the run): the cross, Back or Done do
      modal: isRun,
      onClose: (r) => {
        shut = true; clearTimeout(timer); clearTimeout(noteT);
        if (stands === me) stands = null;
        pads.delete(me);
        if (RP.edit && RP.edit.dim) { RP.edit.dim(null); RP.edit.tools(); }
        // closed while a confirmed number waits: it is worked out, the run ends with it
        const c = commit; commit = null;
        if (run && !kept && run.stop) run.stop();
        if (c) c();
        if (back) back(r);
        if (full) RP.full.again();
      },
      content: () => [above, h('div', { class: 'kp-askw' }, askBox), keysEl],
    });
    api.refresh = () => { if (!shut) draw(); };
    api.close = leaving(api.close);
    if (row) { const hd = api.el.querySelector('.sheet-head .m'); hd.appendChild(row); }
    if (isRun) stands = me;
    pads.add(me);
    // as high as the tray and the tabs together, never less: the tray's own handle does not show above the pad, and
    // the keys take the room there is
    const vw = document.getElementById('view');
    if (vw && vw.clientHeight > 1) { const room = Math.round(window.innerHeight - vw.getBoundingClientRect().bottom); if (room > 200) api.el.style.minHeight = room + 'px'; }
    draw();
    return api;
  }
  const keypad = pad;

  /* 6.14 (Bharat, 11 Dec: "Ui is also squeezed"): a label wider than its button (Polycarbonate on a narrow phone) is
     made smaller until it fits, never cut and never spilling out of the button */
  /* 7.0.0: a line of choices whose texts have no room at 12 px goes on two lines (five: three and two), then two to a line */
  function fitLabels(el) {
    const go = () => {
      if (!el || !el.isConnected) return;
      const all = [...el.querySelectorAll(':scope > button')], n = all.length;
      const fits = () => all.every((bt) => { const room = bt.clientWidth - 11; return !(room > 0) || [...bt.children].every((x) => !x.matches('b,small') || x.scrollWidth <= room + 0.5); });
      el.style.gridTemplateColumns = '';
      fit(el);
      for (const c of [...new Set([Math.ceil(n / 2), 2])]) { if (fits() || c >= n) break; el.style.gridTemplateColumns = 'repeat(' + c + ',minmax(0,1fr))'; fit(el); }
    };
    const fit = (el) => {
      for (const b of el.querySelectorAll('button > b')) {
        const bt = b.parentElement, room = bt.clientWidth - 11;
        if (!(room > 0)) continue;
        b.style.fontSize = '';
        let fs = parseFloat(getComputedStyle(b).fontSize) || 15;
        for (let i = 0; i < 16 && b.scrollWidth > room && fs > 12; i++) { fs -= 0.5; b.style.fontSize = fs + 'px'; }
      }
      // 6.17.1: the small line under a choice (the three sizes of Standard size on a phone of 360 px) is made smaller
      // until it fits, in place of being cut with dots. 7.0.0: never under 12 px (it went down to 9.5): a choice that needs more room gets it (setpick two)
      for (const sm of el.querySelectorAll('button > small')) {
        sm.style.fontSize = '';
        let fs = parseFloat(getComputedStyle(sm).fontSize) || 12;
        for (let i = 0; i < 6 && sm.scrollWidth > sm.clientWidth && fs > 12; i++) { fs -= 0.5; sm.style.fontSize = fs + 'px'; }
      }
    };
    requestAnimationFrame(go);
    return el;
  }

  RP.ui = { row, swRow, backRow, more, monthBars, h, add, icon, ic, tabIcon, iconMiss: MISS, sheet, back, sheetOpen, toast, confirm, pick, pad, keypad, padUp: () => pads.size > 0, told: () => !!(RP.app && RP.app.state.plan && RP.app.state.plan.told && RP.app.state.screen === 'edit'), typing, later, confirmed: () => asStood, fitLabels, lastUnit: 'mm' };
})(typeof globalThis !== 'undefined' ? globalThis : this);

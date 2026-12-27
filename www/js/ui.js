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
    const subOf = () => (typeof opts.sub === 'function' ? opts.sub() : opts.sub);
    const sub0 = subOf();
    const subEl = sub0 ? h('div', { class: 'small', text: sub0 }) : null;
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
        if (subEl && typeof opts.sub === 'function') subEl.textContent = subOf() || '';
        const keep = body.scrollTop;
        body.innerHTML = '';
        add(body, opts.content(api));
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
    return api;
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
      title: o.title, sub: o.sub, tall: o.tall, onClose: backTo(o),
      content: (api) => {
        const g = h('div', { class: 'g' });
        for (const op of o.options) {
          g.appendChild(h('button', { class: 'c', onclick: () => { api.close(); o.onPick(op.value, op); } },
            // 6.17.2: a colour shown as itself (the wall colours)
            op.swatch ? h('span', { class: 'it swatch', style: { background: op.swatch } }) : op.icon ? h('span', { class: 'it soft', html: icon(op.icon, 18) }) : null,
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
       a function giving [{ label, value, on, usual (a value nobody has typed: grey), go }]. o.fn: { label, icon, run } in the place of the key 00 (the phone's compass). */
  let lastUnit = 'mm';
  const UNITS = [['mm', 'mm'], ['ft', 'ft in'], ['m', 'm']];
  function pad(o) {
    const len = o.kind === 'len' || !o.kind;
    let unit = len ? o.unit || RP.ui.lastUnit || lastUnit : null;
    let raw = '';
    let fresh = true; // the first key replaces the number shown
    // 6.4.1: o.signed, a number that may be below zero (the column height adjustment): the +/- key sets
    // the sign, the keys type its size; the key takes the bottom left place, so a signed pad has no ½
    let neg = !!(o.signed && o.value < 0);
    const disp = h('div', { class: 'kp-num num' });
    const conv = h('div', { class: 'kp-conv num', hidden: !len });
    const note = h('div', { class: 'kp-note' });
    // 6.14.2: o.art(v) redrawn as a number is typed (the section of a part with the typed size); o.live(v), a line
    // that says what the number would make (the tilt of a frame) before it is kept
    let artNow = null;
    const parse = () => {
      if (!raw) return null;
      let v = len ? U.parse(raw, unit) : Number(raw);
      if (v == null || !isFinite(v)) return null;
      return neg ? -v : v;
    };
    const mag = (v) => (o.signed ? Math.abs(v) : v);
    const startText = () => (o.value == null || !isFinite(o.value) ? '' : len ? U.inUnit(mag(o.value), unit) : String(Math.round(mag(o.value) * 1000) / 1000));
    const showText = (t) => {
      if (!len) return t + (o.unit ? ' ' + o.unit : '');
      if (unit === 'ft') return t.indexOf("'") < 0 ? t + "'" : t.replace("'", "' ") + (/'\d/.test(t) ? '"' : '');
      return t + (unit === 'm' ? ' m' : ' mm');
    };
    const segEl = len ? h('div', { class: 'seg kp-seg' }) : null;
    const drawSeg = () => {
      if (!segEl) return;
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
    const show = () => {
      const t = raw ? raw : fresh ? startText() : '';
      const v = fresh ? o.value : parse();
      const sign = o.signed ? (neg ? '−' : v > 0 ? '+' : '') : '';
      disp.textContent = sign + (t ? showText(t) : len ? showText('0') : '0');
      disp.classList.toggle('dim', !raw);
      const av = v != null && o.signed ? Math.abs(v) : v, as = o.signed && v < 0 ? '−' : '';
      conv.textContent = len && v != null && isFinite(v) ? (unit === 'mm' ? '= ' + as + U.ft(av) + (av >= 1000 ? '  ·  ' + as + U.m(av) : '') : '= ' + as + U.mm(av) + ' mm') : '';
      let msg = o.hint || (len && unit === 'ft' ? "Feet, then ' and inches: 12'6 is 12 ft 6 in" : '');
      const bad = raw && (v == null || (o.min != null && v < o.min) || (o.max != null && v > o.max));
      const range = 'From ' + U.mmSigned(o.min) + ' to ' + U.mmSigned(o.max) + ' mm';
      if (raw && v == null) msg = len && unit === 'ft' ? 'Not a valid length. Inches: 0 to 11.' : 'Not a valid number.';
      else if (raw && o.min != null && v < o.min) msg = o.signed ? range : 'At least ' + (len ? U.mm(o.min) + ' mm' : o.min + (o.unit ? ' ' + o.unit : ''));
      else if (raw && o.max != null && v > o.max) msg = o.signed ? range : 'At most ' + (len ? U.mm(o.max) + ' mm' : o.max + (o.unit ? ' ' + o.unit : ''));
      // 6.14.1: o.check(v) says why a number cannot be kept ("At most 975: wall 2"), or nothing when it can
      let refused = '';
      if (raw && !bad && o.check) { refused = o.check(v) || ''; if (refused) msg = refused; }
      if (!refused && !bad && o.live && v != null && isFinite(v)) { const t = o.live(v); if (t) msg = t; }
      if (artNow && typeof o.art === 'function') artNow.innerHTML = o.art(v != null && isFinite(v) && !bad ? v : o.value);
      note.textContent = msg;
      note.classList.toggle('bad', !!bad || !!refused);
      const fk = keysEl.querySelector('[data-key="ft"]');
      if (fk) fk.textContent = ftMark() === '½' ? '½' : "ft '";
      // the dimension on the model carries the number as it stands on the pad
      if (o.dim && RP.edit && RP.edit.dim) { const d = typeof o.dim === 'function' ? o.dim() : o.dim; RP.edit.dim(d ? Object.assign({}, d, { text: len && v != null && isFinite(v) ? U.mm(Math.abs(v)) : disp.textContent, bad: !!bad || !!refused }) : null); }
    };
    const press = (k) => {
      // +/-: the number shown, or the one being typed, changes its sign
      if (k === 'pm') { neg = !neg; if (fresh && o.value) o.value = -o.value; show(); return; }
      // 00 after nothing is nothing
      if (k === '00' && (fresh || !raw)) return;
      if (fresh) { raw = ''; fresh = false; }
      if (k === 'del') raw = raw.slice(0, -1);
      else if (k === '00') { if (raw.length < 8 && !/[½'.]/.test(raw)) raw += '00'; }
      else if (k === "'") { if (raw && raw.indexOf("'") < 0 && raw.indexOf('.') < 0) raw += "'"; }
      else if (k === '½') { if (raw.indexOf("'") >= 0 && !/[.½]/.test(raw.slice(raw.indexOf("'")))) raw += '½'; }
      else if (k === '.') { const seg = raw.slice(raw.indexOf("'") + 1); if (seg.indexOf('.') < 0) raw += seg ? '.' : '0.'; }
      else if (raw.length < 9) { if (/½$/.test(raw)) return; raw += k; }
      show();
    };
    let api;
    const done = () => {
      let v = fresh ? (o.value != null ? o.value : null) : parse();
      if (!fresh && !raw && o.allowEmpty) v = null;
      else if (v == null || (o.min != null && v < o.min) || (o.max != null && v > o.max) || (!fresh && o.check && o.check(v))) { disp.classList.remove('shake'); void disp.offsetWidth; disp.classList.add('shake'); stopping = false; return; }
      if (o.kind === 'int' && v != null) v = Math.round(v);
      // 6.15.1 (the sixth paper, G6): a number far from usual is asked about once before it is kept: Keep, or Change
      if (o.usual && v != null && !fresh && (v < o.usual[0] || v > o.usual[1]) && unusualOk !== v) { askUnusual(v); return; }
      kept = true;
      // Done in a run: the number is kept and the run ends with it
      if (stopping && run && run.stop) run.stop();
      api.close();
      o.onDone(v, { unit, typed: !fresh || !!o._typed });
    };
    // 6.17.4, in a run: Skip leaves this number as it is and opens the next; Done keeps it and ends the run
    let kept = false, stopping = false;
    const run = o.run || null;
    const skip = () => { kept = true; api.close(); if (run.skip) run.skip(); };
    const stop = () => { stopping = true; done(); };
    let unusualOk = null;
    const askBox = h('div', { class: 'kp-ask', hidden: true });
    function askUnusual(v) {
      askBox.innerHTML = '';
      askBox.hidden = false;
      const fmt = (x) => (len ? U.mm(x) + ' mm' : String(x));
      askBox.append(h('p', { text: 'Outside the usual range for ' + (o.usualName || 'this') + ': ' + fmt(o.usual[0]) + ' to ' + fmt(o.usual[1]) + '.' + (len && unit === 'mm' && v < 100 ? ' Entered in feet?' : '') }),
        h('div', { class: 'row' }, h('button', { class: 'bt f', data: { act: 'keep' }, text: 'Keep ' + fmt(v), onclick: () => { unusualOk = v; askBox.hidden = true; done(); } }),
          h('button', { class: 'bt gy', data: { act: 'change' }, text: 'Re-enter', onclick: () => { askBox.hidden = true; stopping = false; raw = ''; fresh = false; show(); } })));
    }
    const keysEl = h('div', { class: 'kp' });
    const key = (label, k, cls) => h('button', { class: 'kp-k ' + (cls || ''), data: k ? { key: k } : {}, onclick: () => { if (k === 'done') done(); else if (k === 'skip') skip(); else if (k === 'stop') stop(); else if (k === 'clr') { kept = true; api.close(); o.onDone(null, { unit }); } else if (k) press(k); } }, label);
    // ft in, in a run: one key for both marks, the feet mark first and the half inch once the feet are marked
    const ftMark = () => (!fresh && raw.indexOf("'") >= 0 ? '½' : "'");
    function drawKeys() {
      keysEl.innerHTML = '';
      const ft = len && unit === 'ft', dec = (len && unit !== 'mm') || o.kind === 'num', off = () => key('', '', 'off');
      // 00: for mm and whole numbers, where a number is long and has no point
      const zz = o.fn ? h('button', { class: 'kp-k fn sm own', data: { key: 'own' }, onclick: () => { kept = true; api.close(); o.fn.run(); } }, o.fn.icon ? ic(o.fn.icon, 20) : null, o.fn.label) : !dec && !ft ? key('00', '00', 'fn') : null;
      let rows;
      if (run) {
        // board 6: Skip beside the middle row, Next two rows high with the name of the number that follows, and 0, 00
        // and Done in the last row. On the last number the tall key is Done and there is no second one
        const fn = o.signed ? key('+/−', 'pm', 'fn') : ft ? h('button', { class: 'kp-k fn', data: { key: 'ft' }, text: ftMark() === '½' ? '½' : "ft '", onclick: () => press(ftMark()) }) : dec ? key('.', '.', 'fn') : zz;
        const go = h('button', { class: 'kp-k go tall', data: { key: 'done' }, onclick: () => done() }, h('b', { text: run.next ? 'Next' : 'Done' }), run.next ? h('small', { text: run.next }) : null);
        rows = [
          key('7', '7'), key('8', '8'), key('9', '9'), key(ic('bksp', 24), 'del', 'fn'),
          key('4', '4'), key('5', '5'), key('6', '6'), key('Skip', 'skip', 'fn sm'),
          key('1', '1'), key('2', '2'), key('3', '3'), go,
          key('0', '0'), fn, run.next ? key('Done', 'stop', 'fn sm') : off(),
        ];
      } else rows = [
        key('7', '7'), key('8', '8'), key('9', '9'), key(ic('bksp', 24), 'del', 'fn'),
        key('4', '4'), key('5', '5'), key('6', '6'), ft ? key("ft '", "'", 'fn') : zz || off(),
        key('1', '1'), key('2', '2'), key('3', '3'), dec ? key('.', '.', 'fn') : off(),
        o.signed ? key('+/−', 'pm', 'fn') : ft ? key('½', '½', 'fn') : o.allowEmpty ? key('Clear', 'clr', 'fn sm') : off(), key('0', '0'), key(o.next ? 'Next' : 'Done', 'done', 'go'),
      ];
      for (const k of rows) keysEl.appendChild(k);
      if (run) fitNext();
    }
    /* 6.17.4 (build 150): the name on the Next key has four lines and is made smaller until it fits them, never cut.
       Build 149 was not released: on the build machine the same font is drawn a little wider, the name took one line
       more than here and was cut at the third. Looked at again once the pad stands (its keys have their size then) */
    function fitNext(again) {
      const sm = keysEl.querySelector('.kp-k.go.tall small');
      if (!sm) return;
      if (sm.isConnected && sm.clientHeight > 0) {
        sm.style.fontSize = ''; sm.style.lineHeight = '';
        let fs = parseFloat(getComputedStyle(sm).fontSize) || 10.5;
        for (let i = 0; i < 6 && sm.scrollHeight > sm.clientHeight + 1 && fs > 8; i++) { fs -= 0.5; sm.style.fontSize = fs + 'px'; sm.style.lineHeight = (fs + 2) + 'px'; }
      }
      if (!again) { requestAnimationFrame(() => fitNext(true)); setTimeout(() => fitNext(true), 320); }
    }
    /* o.presets: chips (a list, or a function giving it, drawn again when the pad comes back); o.grid:
       short chips side by side on one line (6.3.2: G to G+5), not a row that runs off the screen;
       o.link: a function giving { text, label, run }, one quiet line under the chips with a link that
       opens a step over the pad (6.3.2: the floor height); o.valueOf: the number shown when the pad
       comes back from such a step */
    // the number and its conversion at the left; at the right Measure with the phone (o.extra) and the units
    const extraEl = o.extra ? h('button', { class: 'kp-x', 'aria-label': o.extra.label, title: o.extra.label, data: { act: 'extra' }, onclick: () => { kept = true; api.close(); o.extra.run(); } }, ic(o.extra.icon || 'camera', 22)) : null;
    const top = h('div', { class: 'kp-top' }, h('div', { class: 'kp-val' }, disp, conv), extraEl, segEl);
    // in a run the head is the number's name in the run, its place and how it stands now. What to measure is drawn on
    // the model (o.dim); the pad's own line of words shows only for a number that has no dimension to draw
    const own = () => (typeof o.sub === 'function' ? o.sub() : o.sub) || '';
    const runSub = () => [run.of > 1 ? run.at + ' of ' + run.of : '', run.how || ''].filter(Boolean).join(' · ');
    const back = backTo(o);
    // the pad stands where the tray and the tabs are: with the tray lowered the view would run on under it, so the
    // tray is raised first and the view is the window the pad leaves
    if (RP.app && RP.app.trayLow && RP.app.trayLow()) RP.app.trayLow(false);
    // 7.0.0: the strip has the place of the head, its cross at the end of the row
    const strip = o.strip ? o.strip() : [], cells = strip.map((q, i) => h('button', { class: (q.on ? 'on' : '') + (q.usual ? ' usual' : ''), data: { strip: q.key || i }, onclick: () => { if (q.on) return; kept = true; api.close(); q.go(); } }, h('small', { text: q.label }), h('b', { class: 'num', text: q.value })));
    const row = cells.length > 4 ? h('div', { class: 'kp-row' }, cells) : null;
    if (row) requestAnimationFrame(() => { const c = cells[strip.findIndex((q) => q.on)]; if (c) row.scrollLeft = c.offsetLeft - row.offsetLeft - (row.clientWidth - c.offsetWidth) / 2; });
    const stripEl = o.strip ? h('div', { class: 'kp-strip', data: { ask: 'strip' } }, row || cells,
      h('button', { class: 'cb gray', 'aria-label': 'Close', html: icon('x', 18, 2.4), onclick: () => api.close() })) : null;
    api = sheet({
      title: stripEl ? null : (run && run.name) || o.title, sub: run ? () => runSub() || own() : o.sub, clear: true, cls: 'kpad' + (run ? ' run' : '') + (stripEl ? ' strip' : ''),
      // in a run a touch on the model does not close the pad (that would end the run): the cross, Back or Done do
      modal: !!run,
      onClose: (r) => { if (RP.edit && RP.edit.dim) RP.edit.dim(null); if (run && !kept && run.stop) run.stop(); if (back) back(r); },
      content: () => {
        if (o.valueOf && fresh) { const v = o.valueOf(); if (v != null && isFinite(v)) o.value = v; show(); }
        const list = (typeof o.presets === 'function' ? o.presets() : o.presets) || [];
        // 7.0.0: a run can have a link of its own on its first pad (a tank put onto the headroom at once: Other position)
        const lk = o.link ? o.link() : run && run.link ? run.link : null, one = !!(lk && (stripEl || (run && lk === run.link)));
        // chips side by side (o.grid) take the link as their last cell, in its short form: one line less (board 6)
        const inRow = !!(lk && o.grid && list.length && lk.short);
        const linkEl = inRow ? h('button', { class: 'kp-lk', data: { act: 'link' }, text: lk.short, onclick: () => lk.run(api) }) : null;
        const presets = list.length ? h('div', { class: 'kp-pre' + (o.grid ? ' grid' : ''), style: o.grid ? { gridTemplateColumns: 'repeat(' + list.length + ', minmax(0, 1fr))' + (inRow ? ' auto' : '') } : null }, list.map((p) => h('button', { class: 'chip gy' + (p.on ? ' sel' : ''), text: p.label, onclick: () => { kept = true; api.close(); o.onDone(p.value, { unit, preset: true }); } })), linkEl) : null;
        // 6.13.0: o.art, a drawing over the number (the section of a part, the size being typed in green)
        const artEl = o.art ? h('div', { class: 'kp-art', html: typeof o.art === 'function' ? o.art(fresh ? o.value : parse()) : o.art }) : null;
        artNow = artEl;
        return [
          stripEl,
          artEl,
          top,
          // 7.0.0: under the strip the line of words and its link stand side by side: one line, so the view keeps its height
          one && !inRow ? h('div', { class: 'kp-one' }, note, h('button', { data: { act: 'link' }, text: lk.label, onclick: () => lk.run(api) })) : note,
          run && !o.dim && runSub() && own() ? h('div', { class: 'kp-what', text: own() }) : null,
          presets,
          lk && !inRow && !one ? h('div', { class: 'kp-link' }, h('span', { text: lk.text }), h('button', { text: lk.label, onclick: () => lk.run(api) })) : null,
          // 6.15.1 (G4): in a run of numbers, what comes after this one; Back ends the run. 6.17.4: in a run the name
          // stands on the Next key itself
          o.next && !run ? h('div', { class: 'kp-next', data: { next: 1 }, text: 'Next: ' + o.next }) : null,
          askBox,
          keysEl,
        ];
      },
    });
    // as high as the tray and the tabs together, never less: the tray's own handle does not show above the pad, and
    // the keys take the room there is
    const vw = document.getElementById('view');
    if (vw && vw.clientHeight > 1) { const room = Math.round(window.innerHeight - vw.getBoundingClientRect().bottom); if (room > 200) api.el.style.minHeight = room + 'px'; }
    drawSeg(); drawKeys(); show();
    return api;
  }
  const keypad = pad;

  /* 6.14 (Bharat, 11 Dec: "Ui is also squeezed"): a label wider than its button (Polycarbonate on a narrow phone) is
     made smaller until it fits, never cut and never spilling out of the button */
  function fitLabels(el) {
    const go = () => {
      if (!el || !el.isConnected) return;
      for (const b of el.querySelectorAll('button > b')) {
        const bt = b.parentElement, room = bt.clientWidth - 10;
        if (!(room > 0)) continue;
        b.style.fontSize = '';
        let fs = parseFloat(getComputedStyle(b).fontSize) || 15;
        for (let i = 0; i < 16 && b.scrollWidth > room && fs > 10.5; i++) { fs -= 0.5; b.style.fontSize = fs + 'px'; }
      }
      // 6.17.1: the small line under a choice (the three sizes of Standard size on a phone of 360 px) is made smaller
      // until it fits, to 9.5 px, in place of being cut with dots
      for (const sm of el.querySelectorAll('button > small')) {
        sm.style.fontSize = '';
        let fs = parseFloat(getComputedStyle(sm).fontSize) || 11.5;
        for (let i = 0; i < 6 && sm.scrollWidth > sm.clientWidth && fs > 9.5; i++) { fs -= 0.5; sm.style.fontSize = fs + 'px'; }
      }
    };
    requestAnimationFrame(go);
    return el;
  }

  RP.ui = { h, add, icon, ic, tabIcon, iconMiss: MISS, sheet, back, sheetOpen, toast, confirm, pick, pad, keypad, fitLabels, lastUnit: 'mm' };
})(typeof globalThis !== 'undefined' ? globalThis : this);

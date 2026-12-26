/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* Measuring with the phone itself.
   Height: the camera shows a ring, the tilt sensor knows how far up or down the phone points.
     A thing on our roof: aim at its bottom, then at its top. From the eye height the first angle
     gives the distance, the second the height. No tape needed.
     A neighbour's house or a tree: its bottom is out of sight, so the distance to it is typed
     (from the plan or a tape) and one aim at its top gives how far that top is above our roof.
   Lengths are in mm.
   Compass: the phone held flat, its top edge pointing the way the house faces.
   Sun (6.16.0): the facing from a shadow on the roof, with no sensor: the app knows where the sun stands this minute, so
     the way a shadow lies against the walls gives the way the house faces. */
(function (root) {
  const RP = root.RP, A = RP.app;
  const { h, icon, pad } = RP.ui;
  const fmt = (mm) => RP.units.mm(mm) + ' mm';
  const TL = (RP.tools = {});
  let open = null;
  const rad = (d) => (d * Math.PI) / 180, deg = (r) => (r * 180) / Math.PI;
  const awake = (on) => { try { if (root.RoofNative && RoofNative.keepAwake) RoofNative.keepAwake(on); } catch (e) { /* browser */ } };

  TL.back = function () {
    if (!open) return false;
    open.close();
    return true;
  };

  function shell(title, sub, dark) {
    const top = h('div', { class: 'top' }, h('div', { class: 'm' }, h('h2', { text: title }), sub ? h('p', { text: sub }) : null), h('button', { class: 'x', html: icon('x', 20, 2.4), onclick: () => api.close() }));
    const mid = h('div', { class: 'mid' }), bot = h('div', { class: 'bot' });
    const el = h('div', { class: 'tool' }, top, mid, bot);
    const stops = [];
    const api = {
      el, mid, bot, onStop: (fn) => stops.push(fn),
      close() {
        if (open !== api) return;
        open = null;
        for (const fn of stops) { try { fn(); } catch (e) { /* already stopped */ } }
        awake(false);
        el.remove();
        if (RP.scene.ok) RP.scene.setPaused(false);
      },
    };
    if (open) open.close();
    open = api;
    document.body.appendChild(el);
    awake(true);
    if (RP.scene.ok) RP.scene.setPaused(true);
    return api;
  }

  /* opts: kind 'on' (a thing standing on the floor the person stands on: its height) or 'far'
     (something beside the roof: how far its top is above the floor the person stands on),
     title, distance (a first guess for 'far', feet), onDone(feet). */
  TL.height = function (opts) {
    const far = opts.kind === 'far';
    const T = shell(opts.title || 'Measure a height', far ? 'Height of its top above the floor at the measuring position.' : 'With the camera and the tilt of the phone.');
    const st = { aim: null, base: null, top: null, dist: far && isFinite(opts.distance) && opts.distance > 0 ? opts.distance : null, typed: false, cam: false, sensor: false, buf: [] };
    // 6.17.4: opts.onCancel, told when the tool is closed without a height (in a measurement run the number's pad comes back)
    let used = false;
    T.onStop(() => { if (!used && opts.onCancel) setTimeout(opts.onCancel, 0); });
    const video = h('video', { playsinline: true, autoplay: true });
    video.muted = true;
    video.hidden = true; // shown once the camera gives a picture; without a camera the screen stays plain dark
    const ang = h('div', { class: 'ang num', text: '' });
    T.el.insertBefore(h('div', { class: 'shade' }), T.el.firstChild);
    T.el.insertBefore(video, T.el.firstChild);
    T.mid.append(h('div', { class: 'cross' }), ang);

    // the camera, when the phone gives it; without it the phone's long edge is the sight
    let stream = null;
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia)
      navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false }).then((s) => {
        if (open !== T) { s.getTracks().forEach((t) => t.stop()); return; }
        stream = s; video.srcObject = s; video.hidden = false; st.cam = true;
        video.play().catch(() => {});
        draw();
      }).catch(() => { st.cam = false; draw(); });
    T.onStop(() => { if (stream) stream.getTracks().forEach((t) => t.stop()); });

    // how far above the level the phone points: through the back camera, or along its top edge
    const onTilt = (e) => {
      if (e.beta == null) return;
      const b = rad(e.beta), g = rad(e.gamma || 0);
      const v = st.cam ? deg(Math.asin(Math.max(-1, Math.min(1, -Math.cos(b) * Math.cos(g))))) : deg(Math.asin(Math.max(-1, Math.min(1, Math.sin(b)))));
      st.buf.push(v);
      if (st.buf.length > 14) st.buf.shift();
      st.aim = st.buf.reduce((a, c) => a + c, 0) / st.buf.length;
      if (!st.sensor) { st.sensor = true; draw(); }
      ang.textContent = (st.aim >= 0 ? '+' : '') + st.aim.toFixed(1) + '°';
    };
    root.addEventListener('deviceorientation', onTilt);
    T.onStop(() => root.removeEventListener('deviceorientation', onTilt));
    const noSensor = setTimeout(() => { if (!st.sensor && open === T) draw(); }, 1800);
    T.onStop(() => clearTimeout(noSensor));

    const eye = () => A.S.eyeH || 1520;
    /* A thing's own height from two aims, its bottom and its top: distance times the difference
       of the two slopes. The distance is typed, or worked out from the eye height when the bottom
       is on the floor the person stands on. A neighbour's top above our floor: one aim and the
       typed distance, plus the eye height. */
    function result() {
      if (st.top == null) return null;
      const tt = Math.tan(rad(st.top));
      if (far) return st.dist != null ? { value: eye() + st.dist * tt, dist: st.dist } : null;
      if (st.base == null) return null;
      const tb = Math.tan(rad(st.base));
      const d = st.typed ? st.dist : eye() / -tb;
      return { value: d * (tt - tb), dist: d };
    }
    const btn = (cls, text, fn) => h('button', { class: 'bt ' + cls, text, onclick: fn });
    const chip = (text, fn) => h('button', { class: 'chip', text, onclick: fn });
    const typeDist = () => pad({ title: 'Horizontal distance to the object', sub: 'Measured on the level, from the measuring position.', value: st.dist, min: 300, max: 300000, onDone: (v) => { st.dist = v; st.typed = true; st.base = st.top = null; draw(); } });
    const typeEye = () => pad({ title: 'Eye height', sub: 'Floor to the phone held at eye level.', value: eye(), min: 900, max: 2200, onDone: (v) => { A.S.eyeH = v; A.saveSettings(); draw(); } });

    function draw() {
      const b = T.bot;
      b.innerHTML = '';
      const sight = st.cam ? 'the ring' : 'the top edge of the phone';
      if (!st.sensor) {
        b.append(h('div', { class: 'step', text: 'Waiting for the tilt sensor' }), h('div', { class: 'sub', text: 'No reading: this device has no tilt sensor. Enter the taped height instead.' }), h('div', { class: 'acts' }, btn('gh one', 'Close', () => T.close())));
        return;
      }
      const line = h('div', { class: 'line' }, chip('Eye height ' + fmt(eye()), typeEye), chip(st.dist != null && (far || st.typed) ? 'Distance ' + fmt(st.dist) : far ? 'Enter the distance' : 'Distance known', typeDist));
      const r = result();
      if (r && r.value > 15) {
        const v = Math.round(r.value / 10) * 10;
        b.append(h('div', { class: 'big', text: fmt(v) }), h('div', { class: 'sub', text: (far ? 'Top above the floor at the measuring position. ' : 'Object height. ') + 'Distance ' + fmt(r.dist) + '. Accuracy about 1 in 20; use a tape where the object can be reached.' }), line,
          h('div', { class: 'acts' }, btn('gh', 'Measure again', () => { st.base = st.top = null; draw(); }), btn('f', 'Use ' + fmt(v), () => { used = true; T.close(); opts.onDone(v); })));
        return;
      }
      if (r) { b.append(h('div', { class: 'step', text: 'Reading not valid' }), h('div', { class: 'sub', text: far ? 'The top reading is below the floor. Aim again.' : 'The top reading is below the bottom reading. Aim again.' }), line, h('div', { class: 'acts' }, btn('f one', 'Again', () => { st.base = st.top = null; draw(); }))); return; }
      if (far && st.dist == null) {
        b.append(h('div', { class: 'step', text: 'Distance to the object' }), h('div', { class: 'sub', text: 'Stand at the roof edge nearest to the object. Horizontal distance to it, taped or estimated.' }), line, h('div', { class: 'acts' }, btn('f one', 'Enter the distance', typeDist)));
        return;
      }
      const needBase = !far && st.base == null;
      const set = () => {
        if (st.aim == null) return;
        if (needBase) {
          if (!st.typed && st.aim > -2) { b.querySelector('.sub').textContent = 'Point lower: the base must be below eye level. Step back and hold the phone upright.'; return; }
          st.base = st.aim;
        } else st.top = st.aim;
        draw();
      };
      b.append(
        h('div', { class: 'step', text: needBase ? 'Aim ' + sight + ' at its BOTTOM' : 'Aim ' + sight + ' at its TOP' }),
        h('div', { class: 'sub', text: needBase ? (st.typed ? 'The lowest point of the object itself, also when it is on top of a room. Hold steady, then press.' : 'The point where it meets the floor at the measuring position. Hold the phone at eye level, then press. For an object on top of a room, enter the distance first.') : st.cam ? 'Remain at the same position. Hold steady, then press.' : 'Look along the long edge of the phone like a sight, then press.' }),
        line, h('div', { class: 'acts' }, btn('f one', needBase ? 'Set the bottom' : 'Set the top', set)));
    }
    draw();
    return T;
  };

  /* Which way the house faces: onDone(degrees from north, 0 to 359). 6.6: opts.title and opts.sub for
     another direction (a mobile tower from the middle of our roof). */
  TL.compass = function (opts) {
    const T = shell(opts.title || 'House facing', opts.sub || 'Hold the phone flat. Point its top edge at the gate side of the house. Keep clear of steel and cars.');
    const read = h('b', { class: 'num', text: '' }), word = h('span', { text: 'Waiting for the compass' });
    const rose = h('div', { class: 'rose' });
    for (const [name, a] of [['N', 0], ['E', 90], ['S', 180], ['W', 270]])
      rose.appendChild(h('b', { class: name === 'N' ? 'n' : '', text: name, style: { transform: 'rotate(' + a + 'deg) translateY(-104px) rotate(' + -a + 'deg)' } }));
    T.mid.appendChild(h('div', { class: 'dial' }, rose, h('div', { class: 'ptr' }), h('div', { class: 'read' }, read, word)));
    let head = null;
    // 6.17.4: opts.onCancel, told when the tool is closed without a direction (in a measurement run its sheet comes back)
    let used = false;
    T.onStop(() => { if (!used && opts.onCancel) setTimeout(opts.onCancel, 0); });
    const use = h('button', { class: 'bt f one', text: 'Use this direction', disabled: true, onclick: () => { if (head == null) return; used = true; T.close(); opts.onDone(Math.round(head) % 360); } });
    T.bot.append(h('div', { class: 'acts' }, use));
    const buf = [];
    const onTurn = (e) => {
      let hd = null;
      if (typeof e.webkitCompassHeading === 'number') hd = e.webkitCompassHeading;
      else if (e.alpha != null && (e.absolute || e.type === 'deviceorientationabsolute')) hd = (360 - e.alpha) % 360;
      if (hd == null) return;
      // the mean of the last readings, on the circle (359 and 1 average to 0, not 180)
      buf.push(hd);
      if (buf.length > 12) buf.shift();
      const sx = buf.reduce((a, c) => a + Math.sin(rad(c)), 0), sy = buf.reduce((a, c) => a + Math.cos(rad(c)), 0);
      head = (deg(Math.atan2(sx, sy)) + 360) % 360;
      read.textContent = Math.round(head) % 360 + '°';
      word.textContent = RP.sun.compass(head);
      rose.style.transform = 'rotate(' + -head + 'deg)';
      const late = T.bot.querySelector('.sub');
      if (late) late.remove();
      use.disabled = false;
      use.textContent = 'Use ' + (Math.round(head) % 360) + '° ' + RP.sun.compass(head);
    };
    root.addEventListener('deviceorientationabsolute', onTurn);
    root.addEventListener('deviceorientation', onTurn);
    T.onStop(() => { root.removeEventListener('deviceorientationabsolute', onTurn); root.removeEventListener('deviceorientation', onTurn); });
    const none = setTimeout(() => { if (head == null && open === T) { word.textContent = 'No compass'; T.bot.insertBefore(h('div', { class: 'sub', text: 'Compass not available on this device. Select the direction manually.' }), T.bot.firstChild); } }, 2500);
    T.onStop(() => clearTimeout(none));
    return T;
  };

  /* 6.16.0 (the look and accuracy paper, north by the sun): the roof from above with wall 1 at the foot and an upright pole
     in its middle; the person turns the pole's shadow until it lies as a real one does on the roof (a pole, the edge of the
     mumty, a corner of the parapet). A shadow points away from the sun, whose compass bearing is known to a hundredth of a
     degree from the time and the place, so the bearing of wall 1 follows. Matched by eye against the walls and the tiles it
     is good to about 2 degrees, and steel does not disturb it as it does a compass. opts: { poly (the roof, mm), faces (as
     set now), location, now (ms, the tests), onDone(degrees) } */
  TL.sunFacing = function (opts) {
    const at = () => RP.sun.position(opts.now || Date.now(), opts.location.lat, opts.location.lon), norm = (v) => ((v % 360) + 360) % 360;
    const T = shell('House facing by the sun', 'Hold the phone with wall 1, the gate side, nearest, as on the drawing. Rotate the shadow to match the shadow of a pole or an upright edge on the roof.');
    const S = 300, bb = RP.geo.bbox(opts.poly), k = (S - 84) / Math.max(bb[2] - bb[0], bb[3] - bb[1]), cx = (bb[0] + bb[2]) / 2, cy = (bb[1] + bb[3]) / 2;
    const X = (p) => [S / 2 + (p[0] - cx) * k, S / 2 - (p[1] - cy) * k], pts = opts.poly.map(X), n = pts.length;
    // the shadow's angle on the drawing, from straight up, clockwise: the sun's bearing less the house's facing
    let sun = at(), ang = opts.faces == null ? 0 : norm(sun.az - opts.faces);
    const nums = pts.map((p, i) => { const q = pts[(i + 1) % n], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], d = [q[1] - p[1], p[0] - q[0]], L = Math.hypot(d[0], d[1]) || 1; let o = [m[0] + (d[0] / L) * 16, m[1] + (d[1] / L) * 16]; if (Math.hypot(o[0] - S / 2, o[1] - S / 2) < Math.hypot(m[0] - S / 2, m[1] - S / 2)) o = [m[0] - (d[0] / L) * 16, m[1] - (d[1] / L) * 16]; return n > 8 && i ? '' : '<text x="' + o[0].toFixed(1) + '" y="' + (o[1] + 4).toFixed(1) + '" text-anchor="middle" font-size="12" font-weight="700" fill="#C9D3DC">' + (i + 1) + '</text>'; }).join('');
    const pic = h('div', { class: 'sunface', html: '<svg viewBox="0 0 ' + S + ' ' + S + '"><polygon points="' + pts.map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' ') + '" fill="#EAE6DE" stroke="#FFFFFF" stroke-width="5" stroke-linejoin="round"/>' + nums
      + '<g data-shadow="1"><path d="M0,0V-104" stroke="#3B434C" stroke-width="11" stroke-linecap="round" opacity=".62"/><path d="M-13,-98L0,-122L13,-98z" fill="#3B434C" opacity=".62"/></g><circle cx="' + S / 2 + '" cy="' + S / 2 + '" r="9" fill="#F9B233" stroke="#FFFFFF" stroke-width="3"/></svg>' });
    T.mid.style.display = 'flex';
    T.mid.appendChild(pic);
    const arm = pic.querySelector('[data-shadow]'), read = h('b', { class: 'num' }), when = h('span'), use = h('button', { class: 'bt f one', data: { act: 'sunuse' }, onclick: () => { const v = faces(); used = true; T.close(); opts.onDone(v); } });
    // 6.17.4: opts.onCancel, told when the tool is closed without a facing
    let used = false;
    T.onStop(() => { if (!used && opts.onCancel) setTimeout(opts.onCancel, 0); });
    const faces = () => norm(Math.round((sun.az - ang) * 2) / 2);
    function draw() {
      sun = at();
      const low = sun.el < 5, high = sun.el > 80, f = faces();
      arm.setAttribute('transform', 'translate(' + S / 2 + ',' + S / 2 + ') rotate(' + ang.toFixed(1) + ')');
      read.textContent = f + '\u00b0 ' + RP.sun.compass(f);
      when.textContent = low ? 'The sun is too low for a clear shadow. Use the satellite image or the compass.' : high ? 'The sun is almost overhead: a shadow is too short to read. Try an hour earlier or later.' : 'Sun now: ' + Math.round(sun.az) + '\u00b0 ' + RP.sun.compass(sun.az) + ', ' + Math.round(sun.el) + '\u00b0 high';
      use.disabled = low || high;
      use.textContent = 'Use ' + f + '\u00b0 ' + RP.sun.compass(f);
    }
    const turn = (e) => { const r = pic.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2); if (Math.hypot(dx, dy) < 14) return; ang = norm(deg(Math.atan2(dx, -dy))); draw(); };
    let held = false;
    pic.addEventListener('pointerdown', (e) => { e.preventDefault(); held = true; try { pic.setPointerCapture(e.pointerId); } catch (x) { /* old WebView */ } turn(e); });
    pic.addEventListener('pointermove', (e) => { if (held) turn(e); });
    for (const ev of ['pointerup', 'pointercancel']) pic.addEventListener(ev, () => { held = false; });
    const step = (d) => h('button', { class: 'bt gh', 'aria-label': (d > 0 ? 'Clockwise ' : 'Anticlockwise ') + '1 degree', text: (d > 0 ? '+' : '\u2212') + '1\u00b0', data: { step: d }, onclick: () => { ang = norm(ang + d); draw(); } });
    T.bot.append(h('div', { class: 'sunread' }, step(-1), h('div', {}, h('small', { text: 'The house faces' }), read, when), step(1)), h('div', { class: 'acts' }, use));
    const tm = setInterval(draw, 20000);
    T.onStop(() => clearInterval(tm));
    draw();
    return T;
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);

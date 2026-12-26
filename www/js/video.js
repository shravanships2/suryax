/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* The video of a plan (6.2): a short film of the design for the customer, made on the phone from the
   plan itself. The camera turns once round the roof, looks at the structure from close, then stays
   while the sun of 21 December crosses the day and the shadows move; the last card carries the numbers
   and the company. Like the pictures of the design PDF it never follows the screen: the app works out
   every angle, the scene is drawn clean, and the same plan gives the same video.

   The page draws each frame (720 by 960, 24 a second) and hands it to the phone, whose own encoder
   writes the MP4 (RoofNative.videoStart, videoFrame, videoEnd). Nothing is recorded from the screen, so
   a slow phone makes the same smooth video, only later. The file stays on the phone: it is shared from
   here and copied to the SuryaX folder, never uploaded. 6.4: music under it (see "the music" below). */
(function (root) {
  const RP = root.RP, A = RP.app, SC = RP.scene, CAM = RP.cam, SH = RP.shade, U = RP.units, R = RP.report, VW = RP.views, FR = RP.look.frame;
  const { h, icon, ic, sheet, toast } = RP.ui;
  const V = (RP.video = {});
  const T = root.THREE;
  const native = () => root.RoofNative;
  const FW = 720, FH = 960, FPS = 24, FADE = 9;
  const C = { ink: '#1C1C1E', ink2: '#5A5A60', ink3: '#8E8E93', soft: '#F3F5F1', green: '#2E7D32', greenD: '#1B5E20', gold: '#F9B233' };
  const font = (w, px) => w + ' ' + px + 'px Inter, system-ui, sans-serif';
  const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const smooth = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  /* a steady move that starts and stops gently: the first and the last share a of the time */
  const glide = (t, a) => { a = a || 0.14; t = clamp(t, 0, 1); const v = 1 / (1 - a); if (t < a) return (v * t * t) / (2 * a); if (t > 1 - a) { const r = 1 - t; return 1 - (v * r * r) / (2 * a); } return v * (t - a / 2); };
  const kwp = (kw) => (Math.round(kw * 100) / 100).toFixed(2).replace(/\.?0+$/, '') + ' kWp';

  /* the phone can make a video (the Android app; a browser cannot) */
  V.can = () => { const n = native(); return !!(n && n.videoStart && n.videoFrame && n.videoEnd); };

  /* ---------- the music ----------
     6.19.2 (Bharat, 25 Dec 2026, 02:02: "build the music for the video too"): First Light, a piece of our own, made to
     the shots of this film. It goes at 120 to the minute, so a bar is 2 seconds, and every shot is a whole number of bars
     (shotsOf). One file holds a part for each shot, each with its own ringing out, and the parts are laid where the shots
     begin: PARTS says where each stands in the file, [from, how long], s; LEAD: how much before its shot a part begins
     (the bows that start before the beat). The top of the melody is the solar noon of the sun's shot. Played by recorded
     instruments that are free for every use (CC0); the piece as code, and how it is made: design/music. The quiet
     version is the same piece by the piano, the strings and the harp alone.
     6.4: Brand New Beginning by Öman, from Epidemic Sound on ST Green's own subscription (his file of 8 Dec), can still be
     chosen: the last 32 seconds of the song; its beat stops at 26.22 s of that clip and only its ring is left, so that
     moment is laid on the first frame of the last card.
     The page decodes the music and lays it under the film; the phone encodes it (AAC) and puts it into the MP4 with the
     picture (RoofNative.videoSoundStart, videoSound, videoSoundEnd). App settings, Design PDF and video, Video music. */
  const PARTS = { round8: [0, 11.35], round6: [11.45, 9.35], structure: [20.9, 7.35], sun: [28.35, 11.35], wiring: [39.8, 7.35], card: [47.25, 5.75] };
  const MUSIC = {
    light: { src: 'audio/first-light.opus', name: 'First Light', by: 'Composed for this video, a part for each sequence', parts: PARTS, lead: 0.15 },
    soft: { src: 'audio/first-light-soft.opus', name: 'First Light · Piano and strings', by: 'The same composition without percussion', parts: PARTS, lead: 0.15 },
    bnb: { src: 'audio/brand-new-beginning.mp3', name: 'Brand New Beginning · Öman', by: 'Epidemic Sound', stop: 26.22 },
  };
  const RATE = 44100, LEVEL = 0.9;
  // what a video is made with: a video made before 6.4 (no music, the columns on their civil blocks) or
  // with another music is made again
  // 2: the music (6.4); 3: the last card's shade line for the whole year (6.6); 4: the lightning arrester and its
  // shadow, the gate, the sky and the panels and steel in their own colours (6.7)
  // 5: the wiring, when the Electrical layout is on and in the PDF (6.9)
  // 6: the sun's path over the roof while the day plays, and the shade by the cells (6.16.0)
  // 7: First Light, and the shots as long as its bars (6.19.2)
  const MAKE = 7;
  V.MUSIC = MUSIC;
  /* what is chosen: App settings keep it as videoTrack. Before 6.19.2 they kept videoMusic, which stood at the song on
     every phone without anyone having chosen it: only No music is taken from there */
  V.musicKey = () => { const t = A.S.videoTrack || (A.S.videoMusic === 'none' ? 'none' : 'light'); return t === 'none' || MUSIC[t] ? t : 'light'; };
  const s16 = (v) => Math.max(-32768, Math.min(32767, Math.round(v * 32767)));
  const b64 = (u8) => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); };
  /* the music of a video of dur seconds whose last card comes in at card seconds, as sound; shots: [{ name, secs }] */
  async function musicSound(m, dur, card, shots) {
    const bytes = await (await fetch(m.src)).arrayBuffer();
    const n = Math.max(1, Math.round(dur * RATE)), ctx = new OfflineAudioContext(2, n, RATE);
    const song = await ctx.decodeAudioData(bytes), gain = ctx.createGain(), play = (at, from, secs) => { const x = ctx.createBufferSource(); x.buffer = song; x.connect(gain); x.start(Math.max(0, at), from + Math.max(0, -at), secs + Math.min(0, at)); };
    let fin = Math.min(0.3, dur / 4);
    const fout = Math.min(0.6, dur / 4);
    if (m.parts) {
      fin = Math.min(0.03, dur / 4);
      let t = 0;
      for (const s of shots) { const q = m.parts[s.name === 'round' ? (s.secs > 7 ? 'round8' : 'round6') : s.name]; if (q && t - m.lead + q[1] > 0) play(t - m.lead, q[0], q[1]); t += s.secs; }
    } else play(card - m.stop, 0, song.duration);
    gain.gain.setValueAtTime(0, 0);
    gain.gain.linearRampToValueAtTime(LEVEL, fin);
    gain.gain.setValueAtTime(LEVEL, dur - fout);
    gain.gain.linearRampToValueAtTime(0, dur);
    gain.connect(ctx.destination);
    return ctx.startRendering();
  }
  /* the same as 16-bit PCM, two channels, for the phone's encoder */
  async function musicPcm(m, dur, card, shots) {
    const out = await musicSound(m, dur, card, shots), L = out.getChannelData(0), R2 = out.numberOfChannels > 1 ? out.getChannelData(1) : L, n = out.length, pcm = new Int16Array(2 * n);
    for (let i = 0; i < n; i++) { pcm[2 * i] = s16(L[i]); pcm[2 * i + 1] = s16(R2[i]); }
    return pcm;
  }
  /* a track as it goes under a film of 24 seconds, to listen to in App settings. Called in a tap. { stop(), ready: a
     promise, done: called when it has ended by itself } */
  V.listen = function (key, done) {
    const Ctx = root.AudioContext || root.webkitAudioContext, m = MUSIC[key];
    if (!m || !Ctx) return null;
    const ctx = new Ctx(), one = [{ name: 'round', secs: 8 }, { name: 'structure', secs: 4 }, { name: 'sun', secs: 8 }, { name: 'card', secs: 4 }];
    let over = false;
    const end = () => { if (over) return; over = true; ctx.close().catch(() => {}); };
    const ready = musicSound(m, 24, 20, one).then((b) => { if (over) return; const x = ctx.createBufferSource(); x.buffer = b; x.connect(ctx.destination); x.onended = () => { if (!over) { end(); if (done) done(); } }; x.start(); });
    return { stop: end, ready };
  };
  /* the music into the video being made: true when the phone has it */
  async function addMusic(N, dur, card, shots) {
    const m = V.musicKey() === 'none' ? null : MUSIC[V.musicKey()];
    if (!m || !N.videoSoundStart || !N.videoSound || !N.videoSoundEnd) return false;
    try {
      const pcm = await musicPcm(m, dur, card, shots);
      if (N.videoSoundStart(RATE, 2) !== 'ok') return false;
      const bytes = new Uint8Array(pcm.buffer), step = 1 << 17;   // 128 KB a call, whole frames
      for (let i = 0; i < bytes.length; i += step) if (!N.videoSound(b64(bytes.subarray(i, i + step)))) return false;
      return N.videoSoundEnd() === 'ok';
    } catch (e) {
      console.log('ROOFAPP music failed ' + ((e && e.message) || e));
      return false;
    }
  }

  /* App settings, Design PDF and video, Video music: the tracks, each with a button to listen to it; reopen: the page of
     App settings behind it */
  V.musicSheet = function (reopen) {
    let on = null, api = null;
    const quiet = () => { if (!on) return; const x = on; on = null; if (x.play) x.play.stop(); x.show(false); };
    const row = (k, name, by) => {
      const sel = V.musicKey() === k, b = k === 'none' ? h('span', { class: 'it soft', html: icon('x', 18) }) : h('button', { class: 'it soft vm-p', data: { listen: k } });
      const show = (now, wait) => { if (k === 'none') return; b.innerHTML = now ? RP.motion.glyph(wait ? 'net' : 'film', 18) : icon('play', 18); b.setAttribute('aria-label', (now ? 'Stop ' : 'Listen to ') + name); b.dataset.on = now ? '1' : ''; };
      show(false);
      if (k !== 'none') b.onclick = (e) => {
        e.stopPropagation();
        const mine = on && on.k === k;
        quiet();
        if (mine) return;
        const me = (on = { k, show, play: null });
        show(true, true);
        me.play = V.listen(k, () => { if (on === me) { on = null; show(false); } });
        if (!me.play) { on = null; show(false); return; }
        me.play.ready.then(() => { if (on === me) show(true); }, (x) => { console.log('ROOFAPP music failed ' + ((x && x.message) || x)); if (on === me) { quiet(); toast('This track cannot be played on this phone.'); } });
      };
      return h('div', { class: 'c', role: 'button', data: { track: k }, onclick: () => { quiet(); A.S.videoTrack = k; A.saveSettings(); api.close(); reopen(); } }, b,
        h('div', { class: 'm' }, h('div', { class: 't', text: name }), h('div', { class: 's', text: by })), sel ? h('span', { class: 'ck on', html: icon('check', 14, 3.2) }) : null);
    };
    api = sheet({ title: 'Video music', sub: 'On the video of every plan. The track ends on the final card.', onClose: () => { quiet(); },
      content: () => h('div', { class: 'g ii' }, Object.keys(MUSIC).map((k) => row(k, MUSIC[k].name, MUSIC[k].by)), row('none', 'No music', 'A silent video')) });
  };

  /* ---------- the last video made of each plan ---------- */
  /* build 161 (his test of build 160: "it's rendering video everytime when sharing"): the key of what the film
     shows, the model, the system and the customer's name. Not the lead, the project details, the marks of what was
     measured, nor who was sent what: none of them is in the video, and each changed the key of the whole plan. A
     video made before carries the key of the whole plan (planKey): it stays good while that plan is unchanged. */
  const planKey = (p) => RP.arka.keyOf(p);
  const keyOf = (p) => { const s = p.site || {}; return RP.arka.hash({ v: p.v, customer: s.customer || '', lat: s.lat, lon: s.lon, faces: s.faces, sides: s.sides || null, blocks: (p.blocks || []).map((b) => { const c = Object.assign({}, b); delete c.m; return c; }), tables: p.tables, solar: p.solar, picture: p.picture || null, inside: p.inside, floorH: p.floorH }); };
  // why a video is made again, said while it is made (o.why of V.make)
  const WHY = { plan: 'Plan changed since the last video', settings: 'Video settings changed', file: 'Video file no longer on this phone' };
  const fileName = (p) => RP.doc.safeName(p, '-solar-design.mp4');
  const sharedSize = (name) => { const n = native(); try { return n && n.sharedSize ? Number(n.sharedSize(name)) || 0 : 0; } catch (e) { return 0; } };
  /* the video of this plan as it is now, when it has been made and its file is still on the phone (in the
     app's own share folder, or brought back from the SuryaX folder); else null */
  async function kept(p) {
    if (!p || !V.can()) return { v: null, why: '' };
    const v = await RP.store.get('video.' + p.id);
    if (!v || !v.name) return { v: null, why: '' };
    if (v.key !== keyOf(p) && v.key !== planKey(p)) return { v: null, why: 'plan' };
    // made again when made before 6.4, or with other music asked for (not when the phone could not add it)
    if (v.make !== MAKE || (v.path !== undefined && v.path !== (A.S.videoPath !== false)) || (v.want || 'none') !== V.musicKey()) return { v: null, why: 'settings' };
    // two plans of one customer share a file name: the file is the video of the plan it was last made for
    let size = (await RP.store.get('video.file.' + v.name)) === p.id ? sharedSize(v.name) : 0;
    if (!size && v.kept && RP.backup.toShared('Videos', v.kept, v.name)) { size = sharedSize(v.name); if (size) await RP.store.set('video.file.' + v.name, p.id); }
    return size ? { v: Object.assign({}, v, { size }), why: '' } : { v: null, why: 'file' };
  }
  V.current = async (p) => (await kept(p)).v;
  V.why = async (p) => (await kept(p)).why;
  /* build 161 (Bharat, 24 Dec, 10:41: "when we delete plan it gets deleted from the phone please with it's video and
     pdf"): a plan deleted takes its video with it: the file the app shares from, when it is this plan's, and its copy
     in the SuryaX folder, unless a plan that stays (others: the rows of the plans left) keeps its video under the
     same name there */
  V.forget = async function (id, mine, others) {
    const v = await RP.store.get('video.' + id), N = native(), rest = others || [];
    await RP.store.set('video.' + id, null);
    // the names its files go by: as the video's record has them; without one (a plan brought back from the folder
    // after the app was installed again) as the plan's row gives them
    const nameOf = (r) => RP.doc.safeName({ site: { customer: r.customer } }, '-solar-design.mp4');
    const name = (v && v.name) || (mine ? nameOf(mine) : ''), kept = (v && v.kept) || (mine ? RP.backup.nameOf(mine, '.mp4') : '');
    if (name) {
      const owner = await RP.store.get('video.file.' + name);
      if (owner === id || (!owner && !rest.some((r) => nameOf(r) === name))) {
        try { if (N && N.sharedDelete) N.sharedDelete(name); } catch (e) { /* it stays until the files are deleted in App settings */ }
        await RP.store.set('video.file.' + name, null);
      }
    }
    if (kept && !rest.some((r) => RP.backup.nameOf(r, '.mp4') === kept)) RP.backup.remove('Videos', kept);
  };

  /* ---------- where the camera goes ---------- */
  const dirs = (yaw, pitch) => {
    const f = new T.Vector3(-Math.sin(yaw) * Math.cos(pitch), -Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch));
    const r = new T.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
    return { f, r, u: new T.Vector3().crossVectors(r, f) };
  };
  /* A turn round a box (mm, [x0, y0, z0, x1, y1, z1]) at one distance and one height: the distance at
     which the box fits the frame from every side, so the house keeps its size while the camera turns.
     lift: the box sits that share of the half height above the middle, clear of the words at the foot. */
  function turnRound(box, pitch, margin, lift) {
    const th = Math.tan((FR.lens(FW / FH) * Math.PI) / 360), ty = th * (1 - margin), tx = ty * (FW / FH);
    const c = SC.V((box[0] + box[3]) / 2, (box[1] + box[4]) / 2, (box[2] + box[5]) / 2), corners = [];
    for (const x of [box[0], box[3]]) for (const y of [box[1], box[4]]) for (const z of [box[2], box[5]]) corners.push(SC.V(x, y, z).sub(c));
    let D = 1;
    for (let i = 0; i < 72; i++) {
      const d = dirs((i * Math.PI) / 36, pitch);
      for (const q of corners) { const z = q.dot(d.f); D = Math.max(D, Math.abs(q.dot(d.r)) / tx - z, Math.abs(q.dot(d.u)) / ty - z); }
    }
    return (yaw, far) => { const d = dirs(yaw, pitch), dist = D * (far || 1); return { yaw, pitch, pos: c.clone().addScaledVector(d.f, -dist).addScaledVector(d.u, -lift * dist * th) }; };
  }
  const sunOn = (res, hour) => SC.setSun(SH.sunAt(A.S.location, res.W.faces, '12-21', hour));
  const go = (pose) => CAM.go(pose, { now: true, keepOut: false });

  /* ---------- the shots ---------- */
  /* Each shot: secs, enter() (the scene as this shot needs it), at(t) for t from 0 to 1 (the camera and
     the sun of that moment; it gives the words of the frame), or card: a still drawn in 2D. o.quick: a
     few frames of each, for the checks. */
  function shotsOf(p, res, o) {
    const aspect = FW / FH, q = o.quick ? 0.1 : 1, sm = RP.doc.summary(p, res), person = VW.personSpot(res), out = [];
    const g = res.ours.find((k) => k.kg) || res.ours[0];
    const who = p.site.customer ? 'Solar design for ' + p.site.customer : 'Rooftop solar design';
    const system = { kicker: who, head: kwp(res.kwp) + ' rooftop solar', sub: res.count + (res.count === 1 ? ' panel of ' : ' panels of ') + p.solar.watt + ' W' };
    // 1. round the roof, from a little further at first. Not a full circle: from the side the panels
    // face, to each side as far as the panels stay in sight and no neighbour's building fills the front
    // of the picture, at most 105° a side. Behind the panels there is only their back to see.
    const PITCH = FR.TILT.film, first = VW.best(res, { aspect, pitch: PITCH, margin: 0.1 });
    const round = turnRound(VW.box(res, { walls: 2600, pad: 200 }), PITCH, 0.07, 0.08), yaw0 = first ? first.yaw : 0.55;
    const watch = VW.watch(res);
    const reach = (dir) => { let a = 0.42; for (let x = 0.5; x <= 1.84; x += 0.07) { const pose = round(yaw0 + dir * x, 1); if (watch.panels(pose) < 0.8 || watch.front(pose) < 0.78 || watch.ours(pose) < 0.55) break; a = x; } return a; };
    const left = reach(-1), right = reach(1), arc = left + right;
    // (6.19.2: every shot is a whole number of the music's bars, 2 s each: three or four round the roof, by how far it goes)
    out.push({ name: 'round', arc, left, right, secs: (arc / 0.4 > 7 ? 8 : 6) * q, enter: () => { SC.setPerson(person); sunOn(res, 12); },
      at: (t) => { go(round(yaw0 - left + arc * glide(t, 0.12), 1 + 0.16 * (1 - smooth(t / 0.22)))); return system; } });
    // 2. the structure from close, the camera drifting past it
    if (g && g.panels && g.panels.length) {
      const near = VW.box(res, { table: g, pad: 600 }), y0 = VW.yawTo(g.v);
      const base = VW.best(res, { aspect, box: near, table: g, yaws: [y0 + 0.55, y0 - 0.55, y0 + 0.9, y0 - 0.9, y0], pitch: 0.2, margin: 0.1, open: true });
      // build 161: the structure by its coating and its height, without the supplier's name (RP.types.clientText)
      const words = { kicker: who, head: 'Structure', sub: RP.types.clientText(p, A.S), sub2: sm.low_mm != null && sm.high_mm != null ? 'Panels ' + U.mm(sm.low_mm) + ' to ' + U.mm(sm.high_mm) + ' mm above the roof' : '' };
      if (base) out.push({ name: 'structure', secs: 4 * q, enter: () => { SC.setPerson(VW.personSpot(res, 'under') || person); sunOn(res, 12); },
        at: (t) => { go(CAM.frame(near, { yaw: base.yaw + 0.28 * (glide(t, 0.2) - 0.5), pitch: 0.2, aspect, margin: 0.12 })); return words; } });
    }
    // 3. the sun of the shortest day, from its rise to its set, seen from where the day is played
    const day = SH.daylight(A.S.location, '12-21'), from = day.rise + 0.4, to = day.set - 0.4;
    // 6.16.0 (Bharat, 12 and 15 Dec: "show the sun path too in the picture or in the playing video put option to show the
    // sun path too while playing the day"): the sun's path of the day over the roof, seen from where the arc shows; App
    // settings, Design PDF and video, Sun path in the video
    const sp = A.S.videoPath !== false && RP.sunmap ? RP.sunmap.film('12-21') : null;
    const stay = sp ? VW.best(res, { aspect, pitch: 0.52, points: sp.points, margin: 0.12, yaws: FR.south(res.W.faces) }) : VW.best(res, { aspect, pitch: 0.92, pad: 2200, walls: 3000, margin: 0.1 });
    if (stay) out.push({ name: 'sun', path: !!sp, secs: 8 * q, enter: () => { SC.setPerson(person); if (sp) sp.draw(); go(stay); }, leave: () => { if (sp) sp.hide(); },
      at: (t) => { const hour = from + (to - from) * glide(t, 0.08); sunOn(res, hour); if (sp) sp.sun(hour); return { kicker: who, head: 'Sun and shade, 21 December', sub: 'The shortest day of the year', clock: R.hourText(Math.round(hour * 12) / 12), day: (hour - from) / (to - from) }; } });
    // 6.9: the wiring, when the Electrical layout is on, in the design PDF and laid: the house as glass with every
    // part and every run, the camera drifting past the wall of the inverter
    const E = res.elec;
    if (E && E.show && E.laid && RP.elecui) {
      const at0 = RP.elecui.pose(res, aspect, 0.5), inv = E.parts.find((P) => P.kind === 'inverter' && P.at && !P.gone);
      const T0 = E.totals, ord = (k) => (T0[k] && T0[k].order ? (k === 'dc' ? 'DC ' : k === 'ac' ? 'AC ' : '') + T0[k].order + ' m' : null);
      const words = { kicker: who, head: 'Electrical layout', sub: inv ? 'Inverter: ' + inv.where.replace(/, \d[\d,]* above the floor$/, '') : 'Cables laid on the model', sub2: [ord('dc'), ord('ac')].filter(Boolean).join(' · ') + (ord('dc') || ord('ac') ? ' of cable' : '') };
      if (at0) out.push({ name: 'wiring', secs: 4 * q, enter: () => { SC.build(res, p, { elec: true, seeHouse: true }); SC.setPerson(null); sunOn(res, 12); },
        at: (t) => { go(CAM.frame(at0.box, { yaw: at0.yaw + 0.3 * (glide(t, 0.15) - 0.5), pitch: at0.pitch, aspect, margin: 0.1 })); return words; } });
    }
    // 4. the numbers and the company
    out.push({ name: 'card', secs: 4 * q, card: (ctx, art) => endCard(ctx, art, p, res, sm, o.roofPic, o.year) });
    for (const s of out) s.n = Math.max(o.quick ? 3 : 2, Math.round(s.secs * FPS));
    return out;
  }

  /* the shots of the plan on the screen, in a few numbers (the checks) */
  V.shots = (o) => shotsOf(A.state.plan, A.state.res, o || {}).map((s) => ({ name: s.name, n: s.n, secs: Math.round(s.secs * 10) / 10, left: s.left, right: s.right }));

  /* ---------- what is drawn over the 3D picture ---------- */
  function fit(ctx, s, w, px, maxW) { ctx.font = font(w, px); while (px > 14 && ctx.measureText(s).width > maxW) { px -= 1; ctx.font = font(w, px); } return px; }
  function rounded(ctx, x, y, w, hh, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + hh, r); ctx.arcTo(x + w, y + hh, x, y + hh, r); ctx.arcTo(x, y + hh, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function logoPlate(ctx, art) {
    const im = art.logo;
    if (!im || !im.width) return;
    const k = Math.min(46 / im.height, 220 / im.width), w = im.width * k, hh = im.height * k, x = 28, y = 28;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,.18)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 3;
    ctx.fillStyle = '#FFFFFF'; rounded(ctx, x, y, w + 28, hh + 20, 14); ctx.fill();
    ctx.restore();
    ctx.drawImage(im, x + 14, y + 10, w, hh);
  }
  /* the words at the foot of a frame: a small line, the heading, one or two lines under it; with the
     sun, the hour at the right and where the day has got to */
  function words(ctx, x, alpha) {
    const g = ctx.createLinearGradient(0, FH - 300, 0, FH);
    g.addColorStop(0, 'rgba(10,16,12,0)'); g.addColorStop(0.55, 'rgba(10,16,12,.52)'); g.addColorStop(1, 'rgba(10,16,12,.78)');
    ctx.fillStyle = g; ctx.fillRect(0, FH - 300, FW, 300);
    if (alpha <= 0.01) return;
    const X = 40, wide = FW - 2 * X, maxW = wide - (x.clock ? 206 : 0);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    let y = FH - 46;
    if (x.day != null) {
      const by = y - 8, px = X + wide * clamp(x.day, 0, 1);
      ctx.fillStyle = 'rgba(255,255,255,.34)'; rounded(ctx, X, by, wide, 6, 3); ctx.fill();
      ctx.fillStyle = C.gold; rounded(ctx, X, by, Math.max(6, px - X), 6, 3); ctx.fill();
      ctx.beginPath(); ctx.arc(px, by + 3, 10, 0, 7); ctx.fillStyle = C.gold; ctx.fill();
      ctx.lineWidth = 3; ctx.strokeStyle = '#FFFFFF'; ctx.stroke();
      y -= 44;
    }
    ctx.fillStyle = 'rgba(255,255,255,.92)';
    if (x.sub2) { fit(ctx, x.sub2, 500, 24, wide); ctx.fillText(x.sub2, X, y); y -= 34; }
    if (x.sub) { fit(ctx, x.sub, 500, 24, maxW); ctx.fillText(x.sub, X, y); y -= 40; }
    ctx.fillStyle = '#FFFFFF'; fit(ctx, x.head, 700, 38, maxW); ctx.fillText(x.head, X, y);
    if (x.clock) { ctx.textAlign = 'right'; ctx.font = font(700, 40); ctx.fillText(x.clock, FW - X, y); ctx.textAlign = 'left'; }
    y -= 48;
    if (x.kicker) { ctx.fillStyle = 'rgba(255,255,255,.86)'; fit(ctx, x.kicker, 500, 22, wide); ctx.fillText(x.kicker, X, y); y -= 34; }
    ctx.fillStyle = C.gold; ctx.fillRect(X, y, 44, 5);
    ctx.restore();
  }
  function wrap(ctx, s, x, y, maxW, lh) {
    let line = '';
    for (const word of String(s).split(/\s+/)) {
      const t = line ? line + ' ' + word : word;
      if (line && ctx.measureText(t).width > maxW) { ctx.fillText(line, x, y); y += lh; line = word; } else line = t;
    }
    if (line) { ctx.fillText(line, x, y); y += lh; }
    return y;
  }
  /* the last card: the company, the customer, the system and its numbers, the estimate note, where to
     call. The app's one credit line at its foot, as on page 1 of the design PDF. */
  /* 6.3.2: the last card (Bharat, 8 Dec: "i like the video last card new one keep it"). The roof as
     designed at the top, under the logo plate of every shot; a white panel with the customer, the size
     as the one big number, the shade of 21 December in one line, three facts and the estimate note; the
     company in a deep green band at the foot, with the one credit line of page 1 of the PDF. */
  function roundedTop(ctx, x, y, w, hh, r) { ctx.beginPath(); ctx.moveTo(x, y + hh); ctx.lineTo(x, y + r); ctx.arcTo(x, y, x + r, y, r); ctx.lineTo(x + w - r, y); ctx.arcTo(x + w, y, x + w, y + r, r); ctx.lineTo(x + w, y + hh); ctx.closePath(); }
  const PIC_H = 412;
  function endCard(ctx, art, p, res, sm, pic, year) {
    const co = RP.doc.company(), M = 44, W = FW - 2 * M, mid = FW / 2;
    ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, FW, FH);
    // 1. the roof, as the film showed it
    if (pic && pic.width) ctx.drawImage(pic, 0, 0, FW, PIC_H);
    else { const bg = ctx.createLinearGradient(0, 0, 0, PIC_H); bg.addColorStop(0, '#E8F1E6'); bg.addColorStop(1, '#F7F9F5'); ctx.fillStyle = bg; ctx.fillRect(0, 0, FW, PIC_H); }
    logoPlate(ctx, art);
    // 2. the summary on a white panel that comes up over the picture
    let y = PIC_H - 40;
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.20)'; ctx.shadowBlur = 26; ctx.shadowOffsetY = -4;
    ctx.fillStyle = '#FFFFFF'; roundedTop(ctx, 0, y, FW, FH - y, 30); ctx.fill(); ctx.restore();
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    y += 54;
    ctx.fillStyle = C.ink2; ctx.font = font(500, 20); ctx.fillText(p.site.customer ? 'Solar design for' : 'Rooftop solar design', M, y);
    if (p.site.customer) { y += 40; ctx.fillStyle = C.ink; fit(ctx, p.site.customer, 700, 34, W); ctx.fillText(p.site.customer, M, y); }
    // the size, the one big number, the panels beside it
    y += 80;
    const big = kwp(res.kwp);
    ctx.fillStyle = C.greenD; fit(ctx, big, 700, 66, W * 0.62); ctx.fillText(big, M - 2, y);
    const kx = M + ctx.measureText(big).width + 24;
    ctx.fillStyle = '#E3E5E1'; ctx.fillRect(kx - 12, y - 50, 2, 52);
    ctx.fillStyle = C.ink; ctx.font = font(600, 23); ctx.fillText(res.count + (res.count === 1 ? ' panel' : ' panels'), kx + 6, y - 27);
    ctx.fillStyle = C.ink2; ctx.font = font(500, 21); ctx.fillText('of ' + p.solar.watt + ' W', kx + 6, y);
    // the shade in the check hours, green or amber (designed on 7 Dec): 6.6, over the whole year when the
    // annual shade analysis is worked out, else on 21 December
    const sh = res.shade, yl = R.yearLine(year, A.S, true);
    y += 28;
    if (yl || sh) {
      const ok = yl ? yl.ok : !sh.decPanels, hours = R.hourText(A.S.checkFrom) + ' to ' + R.hourText(A.S.checkTo);
      const st = yl ? yl.text : ok ? 'No shade on the panels on 21 December, ' + hours : sh.decPanels + ' of ' + res.count + ' panels partly shaded on 21 December, ' + hours;
      const px = fit(ctx, st, 600, 17.5, W - 56);
      const pw = Math.min(W, ctx.measureText(st).width + 56);
      ctx.fillStyle = ok ? '#E7F3E8' : '#FFF4DB'; rounded(ctx, M, y, pw, 40, 20); ctx.fill();
      ctx.fillStyle = ok ? C.green : C.gold; ctx.beginPath(); ctx.arc(M + 22, y + 20, 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = ok ? C.greenD : '#7A4B00'; ctx.font = font(600, px); ctx.fillText(st, M + 38, y + 26.5);
      y += 40;
    }
    // three facts, no boxes: a hairline between them; one asterisk, on the label, as on page 1
    y += 40;
    const g0 = res.ours[0], cw = W / 3;
    const facts = [
      [res.units != null ? U.num(Math.round(res.units / 10) * 10) : 'Not counted', 'Generation*, units a year'],
      [sh ? Math.round(sh.score * 100) + '%' : 'Not counted', 'Solar access'],
      [g0 ? Math.round(g0.tiltDeg * 10) / 10 + '° · ' + RP.sun.compass(g0.facing) : 'Not placed', 'Tilt and azimuth'],
    ];
    facts.forEach(([v, k], i) => {
      const x = M + i * cw, tx = i ? x + 24 : x;
      if (i) { ctx.fillStyle = '#E3E5E1'; ctx.fillRect(x, y - 6, 2, 78); }
      ctx.fillStyle = C.ink; fit(ctx, v, 700, 34, cw - 34); ctx.fillText(v, tx, y + 30);
      ctx.fillStyle = C.ink2; fit(ctx, k, 500, 17, cw - 30); ctx.fillText(k, tx, y + 60);
    });
    y += 72 + 38;
    ctx.fillStyle = '#7C7C82'; ctx.font = font(400, 15);
    wrapLeft(ctx, RP.doc.estimate(A.S), M, y, W, 21);
    // 3. who to call: a deep green band, the company's own colour
    const FB = 132, fy = FH - FB;
    ctx.fillStyle = C.greenD; ctx.fillRect(0, fy, FW, FB);
    ctx.fillStyle = C.gold; ctx.fillRect(0, fy, FW, 4);
    ctx.fillStyle = '#FFFFFF'; fit(ctx, co.name || '', 700, 25, W * 0.55); ctx.fillText(co.name || '', M, fy + 48);
    if (co.web) { ctx.fillStyle = 'rgba(255,255,255,.84)'; fit(ctx, co.web, 500, 19, W * 0.55); ctx.fillText(co.web, M, fy + 80); }
    const phones = String(co.phone || '').split(/\s*[·,/|]\s*/).filter(Boolean).slice(0, 2);
    ctx.textAlign = 'right'; ctx.fillStyle = '#FFFFFF';
    phones.forEach((ph, i) => { fit(ctx, ph, 600, 22, W * 0.42); ctx.fillText(ph, FW - M, fy + 48 + i * 32); });
    ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(255,255,255,.58)'; ctx.font = font(400, 13);
    ctx.fillText('SuryaX Solar Roof Planner · Developed by Shravan Chaudhary', mid, FH - 15);
    ctx.textAlign = 'left';
  }
  /* text broken into lines from the left (wrap is centred) */
  function wrapLeft(ctx, s, x, y, maxW, lh) {
    const al = ctx.textAlign;
    ctx.textAlign = 'left';
    y = wrap(ctx, s, x, y, maxW, lh);
    ctx.textAlign = al;
    return y;
  }

  /* ---------- making it ---------- */
  let making = null;
  V.busy = () => !!making;
  V.quick = false;   // the checks set it: a few frames of each shot
  /* the phone's Back button while a video is made: it stops the video */
  V.stop = () => { if (!making) return false; making.stop = true; return true; };
  /* Makes the video of the plan on the screen. Resolves to { name, seconds, size, frames } (the file is
     in the app's share folder), or null when it was stopped or could not be made (a line says why).
     o.quick: a few frames of each shot (the checks); o.quiet: no words on the screen at the end. */
  V.make = async function (o) {
    o = Object.assign({ quick: V.quick }, o || {});
    const st = A.state, p = st.plan, N = native();
    if (!p || !st.res || making) return null;
    if (!V.can()) { toast('Video export is available in the Android app only.'); return null; }
    if (!st.res.count) { toast('Add the panels first. The video shows the system on the roof.'); return null; }
    if (!SC.ok || SC.lost) { toast('The 3D view is not ready. Open the plan again.'); return null; }
    A.select(null); A.setMode(null);
    if (st.play) A.play(false);
    if (!st.res.shade) { try { R.shadeOf(p, A.S, st.res); } catch (e) { /* the card says "not counted" */ } }
    // 6.6: the last card says the shade over the whole year
    const yearOf = async () => { let y = await A.year(); for (let i = 0; !y && st.busy && i < 40; i++) { await new Promise((ok) => setTimeout(ok, 250)); y = await A.year(); } return y; };
    o.year = await RP.motion.during(yearOf(), 'Calculating annual shade', 'sun');
    if (A.state.plan !== p || !A.state.res) return null;
    try { if (document.fonts && document.fonts.ready) await document.fonts.ready; } catch (e) { /* the system font then */ }
    const art = await RP.doc.art();
    const res = st.res, name = fileName(p), job = (making = { stop: false });
    // what the person sees meanwhile: the frames as they are made, how far it is, a way to stop
    const cv = document.createElement('canvas');
    cv.width = FW; cv.height = FH;
    const ctx = cv.getContext('2d'), pct = h('b', { text: '0%' }), what = h('span', { text: 'Rendering video' });
    // 6.19.1: the share done is the sun's way over the day, on the greeting's sky; the percentage under it
    const day = RP.motion.day(292, 150);
    const el = h('div', { class: 'vidv', data: { video: 'making' } },
      h('div', { class: 'vidv-pic' }, cv),
      h('div', { class: 'vidv-day' }, day.el),
      h('div', { class: 'vidv-tt' }, pct, what),
      h('p', { data: { why: o.why || '' }, text: (WHY[o.why] ? WHY[o.why] + '. ' : '') + 'Keep this screen open. About one minute.' }),
      h('button', { class: 'bt', text: 'Cancel', onclick: () => { job.stop = true; } }));
    document.body.appendChild(el);
    RP.motion.enter(el, 0);
    const cam = CAM.state();
    let film = null, out = null, why = '';
    try { if (N.keepAwake) N.keepAwake(true); } catch (e) { /* the screen may sleep */ }
    try {
      const started = N.videoStart(name, FW, FH, FPS);
      if (started !== 'ok') throw new Error('start ' + started);
      // the site as built: no colours by sun, no see-through panels, nothing picked
      SC.build(res, p, { person: VW.personSpot(res) });
      // 6.3.2: the roof for the last card, a picture of its own size, at noon of 21 December, from the
      // angle of page 1 of the design PDF
      o.roofPic = SC.shot(FW, PIC_H, () => { sunOn(res, 12); const to = VW.best(res, { aspect: FW / PIC_H, margin: 0.05 }); if (to) go(to); });
      film = SC.film(FW, FH);
      if (!film) throw new Error('no film');
      const shots = shotsOf(p, res, o), total = shots.reduce((a, s) => a + s.n, 0);
      const keep = document.createElement('canvas');
      keep.width = FW; keep.height = FH;
      const kctx = keep.getContext('2d');
      let done = 0, first = true;
      for (const s of shots) {
        if (s.enter) s.enter();
        // each shot comes in over the last frame of the one before; the film itself opens from white
        const fade = Math.min(FADE, s.n - 1);
        for (let i = 0; i < s.n;) {
          if (job.stop) throw new Error('stopped');
          while (document.hidden && !job.stop) await sleep(300);   // the phone draws nothing in the background
          if (SC.lost) throw new Error('3d lost');
          let times = 1;
          if (s.card) { s.card(ctx, art); if (i >= fade) times = s.n - i; }   // a still: drawn once, then held
          else {
            let x = null;
            const pic = film.draw(() => { x = s.at(s.n > 1 ? i / (s.n - 1) : 1); });
            if (!pic) throw new Error('3d lost');
            ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
            ctx.drawImage(pic, 0, 0, FW * film.k, FH * film.k, 0, 0, FW, FH);
            // the words come in once the picture is there and go before the next shot comes in, so the
            // words of two shots never lie over each other
            if (x) words(ctx, x, smooth((i - fade + 3) / 8) * smooth((s.n - 1 - i) / 7));
            logoPlate(ctx, art);
          }
          if (i < fade) {
            ctx.globalAlpha = 1 - (i + 1) / (fade + 1);
            if (first) { ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, FW, FH); } else ctx.drawImage(keep, 0, 0);
            ctx.globalAlpha = 1;
          }
          const url = cv.toDataURL('image/jpeg', 0.9);
          if (!N.videoFrame(url.slice(url.indexOf(',') + 1), times)) throw new Error('frame');
          i += times; done += times;
          const share = Math.min(1, done / total);
          day.set(share); pct.textContent = Math.round(share * 100) + '%';
          await sleep(0);
        }
        kctx.drawImage(cv, 0, 0);
        if (s.leave) s.leave();
        first = false;
      }
      // the music, laid under the film: a part for each shot
      if (job.stop) throw new Error('stopped');
      const last = shots[shots.length - 1], card = last && last.card ? last.n : 0;
      what.replaceChildren(RP.motion.mark(V.musicKey() !== 'none' ? 'film' : 'net', V.musicKey() !== 'none' ? 'Adding music' : 'Encoding video', 18));
      await sleep(0);
      const music = await addMusic(N, total / FPS, (total - card) / FPS, shots.map((s) => ({ name: s.name, secs: s.n / FPS })));
      if (job.stop) throw new Error('stopped');
      const made = N.videoEnd();
      if (!made) throw new Error('end');
      const sound = music && (!N.sharedHasSound || N.sharedHasSound(made));
      out = { name: made, seconds: Math.round((total / FPS) * 10) / 10, frames: total, size: sharedSize(made), key: keyOf(p), at: Date.now(), make: MAKE, path: A.S.videoPath !== false, want: V.musicKey(), music: sound ? V.musicKey() : 'none' };
    } catch (e) {
      why = String((e && e.message) || e);
      try { N.videoCancel(); } catch (e2) { /* nothing was started */ }
    } finally {
      if (film) film.end();
      if (RP.sunmap) RP.sunmap.film(null);
      CAM.setState(cam); A.sunNow(); A.rebuild(); SC.request();
      try { if (N.keepAwake) N.keepAwake(false); } catch (e) { /* as it was */ }
      el.remove();
      making = null;
    }
    if (!out) {
      console.log('ROOFAPP video failed ' + why);
      if (why !== 'stopped' && !o.quiet) toast(/^start/.test(why) ? 'Video encoder failed to start. Close other applications and try again.' : why === '3d lost' ? '3D view closed by the system. Open the plan and render the video again.' : 'Video rendering failed. Try again.', 5000);
      return null;
    }
    // a copy in the SuryaX folder, which stays when the app is removed
    if (!A.state.temp) out.kept = RP.backup.keepVideo(Object.assign({}, p, { summary: RP.doc.summary(p, res) }), out.name);
    await RP.store.set('video.' + p.id, out);
    await RP.store.set('video.file.' + out.name, p.id);
    console.log('ROOFAPP video ' + JSON.stringify(out));
    return out;
  };
  /* the video of the plan as it is now: the one made before when nothing changed since, else made now */
  V.ensure = async function (o) {
    const p = A.state.plan;
    await A.save(true);
    const k = await kept(p);
    return k.v || V.make(Object.assign({}, o, { why: k.why }));
  };

  /* ---------- the Video tile of the Share tab ---------- */
  const sizeText = (b) => (b >= 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB');
  // 6.18.2, build 159: the video alone goes with a message of its own (RP.share.caption), and counts as a design sent
  V.share = function (v) {
    const p = A.state.plan;
    if (!RP.share.film(v)) { toast('The video could not be shared. Render it again.'); return; }
    if (A.state.temp) return;
    RP.share.sent(p);
    A.save(true);
  };
  V.open = async function (o) {
    o = o || {};
    const p = A.state.plan;
    if (!p) return;
    if (!V.can()) { toast('Video export is available in the Android app only.'); return; }
    const v = o.again ? await V.make() : await V.ensure();
    if (!v) return;
    const where = RP.backup.on() ? ' A copy is in ' + RP.backup.path() + ', Videos.' : '';
    const music = MUSIC[v.music] ? ' Music: ' + MUSIC[v.music].name + '.' : '';
    RP.share.msg = true;
    sheet({ title: 'Video', sub: Math.round(v.seconds) + ' seconds, ' + sizeText(v.size) + '.' + music + ' On this phone only, never uploaded.' + where, content: (api) => [
      // 6.18.2, build 159: the switch Send message, on each time the sheet opens
      h('div', { class: 'g ii', style: { marginBottom: '12px' } }, RP.share.toRow(() => api.refresh()), RP.share.msgRow()),
      h('div', { class: 'acts pad', data: { video: 'ready' } },
        h('button', { class: 'bt f bl', onclick: () => { api.close(); V.share(v); } }, ic('share', 18), 'Share video'),
        h('button', { class: 'bt tn bl', style: { marginTop: '10px' }, onclick: () => { api.close(); RP.doc.open(); } }, ic('file', 18), 'Share with the design PDF')),
      h('div', { class: 'chips', style: { margin: '14px 16px 0' } },
        h('button', { class: 'chip', text: 'Play', onclick: () => { const n = native(); try { if (!(n.openShared && n.openShared(v.name))) toast('No video player available on this device.'); } catch (e) { toast('No video player available on this device.'); } } }),
        h('button', { class: 'chip', text: 'Render again', onclick: () => { api.close(); V.open({ again: true }); } })),
    ] });
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);

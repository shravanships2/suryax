/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* The eighth paper (docs/ui-redesign-proposal.md), 22 Dec 2026: the proposed screens, drawn over the app's own page.
   Nothing of this is in the app. run.cjs opens the app, puts a plan in the state a screen needs, then calls a function
   of window.UX, which draws the tray, a sheet or the number pad as proposed. Every number a screen shows is asked of
   the engine as it is (RP.layout, RP.report); the words and the arrangement are the proposal. */
(function () {
  const RP = window.RP, A = RP.app, U = RP.units, K = RP.kit, SO = RP.solar, R = RP.report, LY = RP.layout, SC = RP.scene;
  const { h, ic } = RP.ui;
  const $ = (id) => document.getElementById(id);
  const NS = 'http://www.w3.org/2000/svg';
  const el = (tag, at, kids) => { const e = document.createElementNS(NS, tag); for (const k in at || {}) e.setAttribute(k, at[k]); for (const c of kids || []) e.appendChild(c); return e; };
  // icons the app does not have yet: 24 x 24, stroked, as its own
  const ICON = {
    lock: 'M7 11V8a5 5 0 0 1 10 0v3M6 11h12a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-8a1 1 0 0 1 1-1z',
    bars: 'M5 20V11M12 20V4M19 20v-6',
    chev: 'M9 5l7 7-7 7',
    back: 'M20 5H9l-6 7 6 7h11zM12 9.5l5 5M17 9.5l-5 5',
    cloud: 'M17.5 19a4.5 4.5 0 0 0 .5-8.97A6 6 0 0 0 6.3 11.1 4 4 0 0 0 7 19zM9.5 14.5l2 2 3.5-4',
    phone: 'M8 2h8a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1zM11 18.5h2',
    clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
  };
  const svg = (name, s) => el('svg', { viewBox: '0 0 24 24', width: s || 20, height: s || 20, class: 'ic i' }, [el('path', { d: ICON[name] })]);
  const num = (v) => U.num(v);
  const units10 = (v) => num(Math.round(v / 10) * 10);
  const clone = (p) => JSON.parse(JSON.stringify(p));

  document.head.appendChild(h('style', { text: `
/* the panel: a handle to lower and raise it, the result of the plan as its first line in every tab */
.ux-grab{width:36px;height:5px;border-radius:3px;background:#C7C7CC;margin:0 auto 9px}
.ux-grabrow{position:relative}
.ux-grabrow span{position:absolute;right:16px;top:-5px;font-size:11px;line-height:14px;color:var(--ink2)}
.tray.ux{padding-top:8px}
.ux-strip{display:grid;grid-template-columns:.8fr .8fr 1.25fr 1.15fr;margin:0 12px;background:var(--card);border-radius:14px;overflow:hidden}
.ux-strip>div{padding:7px 10px 8px;position:relative;text-align:left}
.ux-strip>div+div:before{content:"";position:absolute;left:0;top:9px;bottom:9px;width:1px;background:var(--sep)}
.ux-strip b{display:block;font-size:17px;line-height:22px;font-weight:700;letter-spacing:-.02em}
.ux-strip span{display:block;font-size:11.5px;line-height:14px;color:var(--ink2);white-space:nowrap}
.ux-strip span i{font-style:normal;font-weight:700;color:var(--tint);margin-left:1px}
.ux-strip .gold{background:var(--goldsoft)}.ux-strip .gold b{color:var(--goldink)}.ux-strip .gold span{color:#5C3B00}
.tray.ux .row.sizes{margin-top:8px}
.tray.ux .chip.ux-no{color:#A9A9AF;background:#F8F8FA;text-decoration:line-through;text-decoration-color:#C7C7CC}
.tray.ux .chip.ux-no.on{background:#8A8A90;color:#fff;text-decoration:none}
.tray.ux .chip.cmp{color:var(--tintd);background:var(--mint);font-weight:600;gap:4px}
/* Layout: one cell of the tray's own kind (a small label, the value under it), with one action at most */
.ux-cell{display:flex;align-items:center;gap:10px;margin:8px 12px 0;width:calc(100% - 24px);background:var(--card);border-radius:14px;padding:8px 10px 9px 12px;text-align:left;min-height:54px}
.ux-cell .m{flex:1;min-width:0}
.ux-cell .m small{display:block;font-size:12px;line-height:16px;color:var(--ink2)}
.ux-cell .m b{display:block;font-size:15.5px;line-height:21px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ux-cell .m b i{font-style:normal;font-weight:500;color:var(--ink2)}
.ux-cell.gold .m b i{color:#8A5600;font-weight:600}
.ux-cell.bad .m b i{color:var(--late);font-weight:600}
.ux-cell.bad .m b.solo{color:var(--late)}.ux-cell.gold .m b.solo{color:#8A5600}
.ux-cell .go{color:var(--ink3);flex-shrink:0;display:flex;align-items:center;gap:2px;font-size:13.5px;font-weight:600}
.ux-cell .go.lk{color:var(--tint)}
.ux-cell .act{height:34px;padding:0 14px;border-radius:17px;background:var(--tint);color:#fff;font-weight:600;font-size:13.5px;flex-shrink:0;display:inline-flex;align-items:center}
.ux-cell .lock{color:#8A5600;display:inline-block;vertical-align:-2px;margin-right:5px}
.tray.ux .tri3{display:grid;grid-template-columns:1.25fr 1.25fr .8fr;gap:8px;padding:0 12px;margin-top:8px}
.tray.ux .tri3 .cd{min-width:0}
.tray.ux .tri3 .cd b{font-size:14.5px;overflow:hidden;text-overflow:ellipsis}
.tray.ux .row.tiles.sys{margin-top:8px;display:flex;flex-wrap:nowrap;overflow-x:auto}
.tray.ux .row.tiles.sys .tile{flex:1 0 104px}
.tile{position:relative}
.tile .pinm{position:absolute;right:6px;top:6px;color:#9A6200}
/* a layout in the sheet: its picture, what it is, what it gives */
.ux-way{display:flex;gap:12px;align-items:center;width:calc(100% - 32px);margin:0 16px 8px;background:var(--card);border-radius:16px;padding:10px 12px 10px 10px;text-align:left;border:2px solid transparent}
.ux-way.on{border-color:var(--tint)}
.ux-way .th{width:70px;height:88px;border-radius:10px;background:#EEF1F4;flex-shrink:0;display:block}
.ux-way .m{flex:1;min-width:0}
.ux-way .m b{display:block;font-size:15px;line-height:19px;font-weight:600}
.ux-way .m .st{display:block;font-size:12.5px;line-height:17px;font-weight:600;color:var(--ok);margin-top:1px}
.ux-way .m .st.gold{color:#8A5600}
.ux-way .m small{display:block;font-size:12px;line-height:16px;color:var(--ink2)}
.ux-way .u{text-align:right;flex-shrink:0}
.ux-way .u b{display:block;font-size:17px;line-height:21px;font-weight:700;letter-spacing:-.02em}
.ux-way .u small{display:block;font-size:11px;line-height:13px;color:var(--ink2)}
.ux-way .u .d{display:block;font-size:11.5px;line-height:15px;font-weight:600;color:var(--ok);margin-top:2px}
.ux-tag{display:inline-block;font-size:10.5px;line-height:15px;font-weight:600;border-radius:8px;padding:0 6px;margin-left:6px;vertical-align:1px;background:var(--mint);color:var(--tintd);white-space:nowrap}
.ux-tag.gy{background:#ECECF0;color:#55585E}
/* each size on this roof: a table, numbers to the right */
.ux-table{margin:0 16px;background:var(--card);border-radius:16px;overflow:hidden}
.ux-tr{display:grid;grid-template-columns:1.25fr .8fr 1fr 1fr 1.15fr;align-items:center;column-gap:6px;min-height:46px;padding:6px 14px;width:100%;text-align:right;position:relative;font-size:15px}
.ux-tr+.ux-tr:before{content:"";position:absolute;top:0;right:0;left:14px;height:1px;background:var(--sep)}
.ux-tr .c1{text-align:left}
.ux-tr .c1 b{font-weight:600;display:block;line-height:19px}
.ux-tr .c1 small{display:block;font-size:11.5px;line-height:14px;color:var(--ink2)}
.ux-tr .c5 b{font-weight:700;letter-spacing:-.02em}
.ux-tr .gold{color:#8A5600;font-weight:600}
.ux-tr.thd{min-height:44px;font-size:11.5px;line-height:14px;font-weight:600;color:var(--ink2);background:#FAFAFC;align-items:end;padding-top:8px;padding-bottom:7px}
.ux-tr.on{background:var(--mint2)}
.ux-tr.on .c1 b{color:var(--tintd)}
.ux-tr.on .c1 b:after{content:" ✓"}
.ux-tr.no{grid-template-columns:1.25fr 3.95fr}
.ux-tr.no .c1 b{color:var(--ink3);font-weight:500}
.ux-tr.no .cx{text-align:left;font-size:13.5px;color:var(--ink2);padding-left:14px}
.ux-tr.no .cx b{color:var(--late);font-weight:600}
/* the number pad of the measuring run: as high as the tray and the tabs, so the roof stays in view */
.ux-pad{position:fixed;left:0;right:0;bottom:0;z-index:80;background:var(--bg);border-radius:22px 22px 0 0;box-shadow:0 -8px 26px rgba(0,0,0,.16);padding:8px 12px calc(12px + var(--safe-b));display:flex;flex-direction:column}
.ux-pad .ph{display:flex;align-items:flex-start;gap:8px;padding:0 2px 0 6px}
.ux-pad .ph .pm{flex:1;min-width:0}
.ux-pad .ph .pm b{display:block;font-size:16px;line-height:21px;font-weight:700;letter-spacing:-.015em}
.ux-pad .ph .pm small{display:block;font-size:12px;line-height:16px;color:var(--ink2)}
.ux-pad .px{width:30px;height:30px;border-radius:15px;background:#E4E4EA;color:var(--ink);display:flex;align-items:center;justify-content:center;flex-shrink:0}
.ux-pad .pseg{display:flex;background:#E4E4EA;border-radius:9px;padding:2px;flex-shrink:0}
.ux-pad .pseg span{font-size:12.5px;font-weight:600;padding:5px 9px;border-radius:7px;color:var(--ink2)}
.ux-pad .pseg span.on{background:#fff;color:var(--ink);box-shadow:0 1px 2px rgba(0,0,0,.12)}
.ux-pad .pval{display:flex;align-items:baseline;gap:10px;padding:8px 6px 6px}
.ux-pad .pval b{font-size:30px;line-height:34px;font-weight:700;letter-spacing:-.03em}
.ux-pad .pval span.num{font-size:13.5px;font-weight:600;color:var(--tint);flex:1;white-space:nowrap}
.ux-pad .pval .pcam{flex:0 0 38px;width:38px;height:38px;border-radius:12px;background:var(--mint);color:var(--tintd);display:flex;align-items:center;justify-content:center;align-self:center}
.ux-pad .pfl{display:flex;gap:6px;overflow:hidden;padding:0 2px 8px}
.ux-pad .pfl .chip{height:32px;padding:0 11px;font-size:13px}
.ux-pad .pfl .chip.on{background:var(--mint);color:var(--tintd);font-weight:600;box-shadow:inset 0 0 0 1.5px var(--tint)}
.ux-pad .pfl .plk{font-size:12.5px;color:var(--ink2);align-self:center;white-space:nowrap;margin-left:4px}
.ux-pad .pkeys{display:grid;grid-template-columns:repeat(3,1fr) 1.15fr;grid-auto-rows:1fr;gap:7px;flex:1;min-height:0}
.ux-pad .pkeys button{min-height:44px;border-radius:12px;background:#fff;font-size:21px;font-weight:600}
.ux-pad .pkeys .pgy{background:#E4E4EA;font-size:14px;font-weight:600;color:var(--ink)}
.ux-pad .pkeys .pnx{grid-row:span 2;height:auto;background:var(--tint);color:#fff;font-size:16px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:0 6px}
.ux-pad .pkeys .pnx small{font-size:11px;line-height:13px;font-weight:500;opacity:.92;text-align:center}
/* a measure drawn on the roof while its number is typed */
.ux-dim{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:3}
/* Home: the visits of the day first */
.ux-home .lbl2{font-size:13px;line-height:18px;font-weight:500;color:var(--ink2);text-transform:uppercase;letter-spacing:.04em;padding:18px 20px 8px;display:flex;justify-content:space-between;align-items:baseline}
.ux-home .lbl2 span{text-transform:none;letter-spacing:0;font-size:12.5px}
.ux-visit{display:flex;align-items:center;gap:12px;padding:11px 12px 11px 14px;background:var(--card);width:100%;text-align:left;position:relative}
.ux-visit+.ux-visit:before{content:"";position:absolute;top:0;right:0;left:74px;height:1px;background:var(--sep)}
.ux-visit .t{width:48px;flex-shrink:0;text-align:center}
.ux-visit .t b{display:block;font-size:15px;line-height:19px;font-weight:700}
.ux-visit .t small{display:block;font-size:11px;line-height:13px;color:var(--ink2)}
.ux-visit .m{flex:1;min-width:0}
.ux-visit .m b{display:block;font-size:16px;line-height:20px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ux-visit .m small{display:block;font-size:12.5px;line-height:17px;color:var(--ink2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ux-visit .go{height:34px;padding:0 13px;border-radius:17px;background:var(--tint);color:#fff;font-weight:600;font-size:13.5px;flex-shrink:0;display:inline-flex;align-items:center}
.ux-visit .go.tn{background:var(--mint);color:var(--tintd)}
.ux-st{display:inline-block;font-size:11px;line-height:17px;font-weight:600;border-radius:9px;padding:0 7px;background:#ECECF0;color:#55585E;white-space:nowrap}
.ux-st.ok{background:var(--okbg);color:var(--ok)}.ux-st.gold{background:var(--goldsoft);color:#7A4B00}
/* App settings: whose setting it is */
.ux-sync{display:flex;align-items:center;gap:11px;margin:2px 16px 0;padding:11px 14px;background:var(--mint2);border-radius:16px;color:var(--tint)}
.ux-sync .sm{flex:1;min-width:0}
.ux-sync b{display:block;font-size:15px;line-height:19px;font-weight:600;color:var(--ink)}
.ux-sync small{display:block;font-size:12.5px;line-height:16px;color:var(--ink2)}
` }));

  /* ---------- what a plan gives, asked of the engine ---------- */
  function outcome(p) {
    const r = R.evaluate(p, A.S);
    R.shadeOf(p, A.S, r);
    const pl = SO.partsOf(p, r), dec = new Set();
    r.shade.panels.forEach((list, id) => list.forEach((x) => { if (x.dec) dec.add(id + ':' + x.i); }));
    return { p, r, dec, want: r.want, short: r.want !== Infinity && r.count < r.want, units: Math.round(r.units / 10) * 10, decN: r.shade.decPanels, access: Math.round(r.shade.score * 100), count: r.count, kw: Math.round(r.kwp * 100) / 100,
      tables: r.ours.length, columns: r.ours.reduce((a, g) => a + g.legs.length, 0), kg: pl ? Math.round(pl.kg) : null, keys: r.ours.map((g) => g.size), fit: r.ours.every((g) => g.fit.ok) };
  }
  const fresh = (fn) => { const p = clone(A.state.plan); p.solar.mode = 'auto'; p.tables = p.tables.filter((t) => t.ours === false); fn(p); return p; };
  // the ways to build the size the plan has (the list of the Sets sheet of 6.16.0), each laid out and counted
  async function ways(limit) {
    const p0 = A.state.plan, s = p0.solar, kit = s.kit || K.KIT, want = SO.panelsWanted(p0);
    const mixes = K.options(kit, s.structure.set, s.W, want, s.target && s.target.kw, 6).slice(0, limit || 10), out = [];
    for (const m of mixes) { const p = fresh((x) => { x.solar.sets = m.tables.slice(); }); await LY.place(p, A.S, {}); const o = outcome(p); o.m = m; out.push(o); }
    return out;
  }
  // each size on this roof
  async function sizes() {
    const out = [];
    for (const kw of [2, 3, 4, 5, 6, 8, 10, null]) { const p = fresh((x) => { x.solar.target = kw ? { kw } : null; delete x.solar.sets; }); await LY.place(p, A.S, {}); const o = outcome(p); o.kwAsked = kw; out.push(o); }
    return out;
  }
  // what the tables placed by hand lose against the best position
  async function handLoss() {
    const p = clone(A.state.plan), b = await LY.best(p, A.S, {});
    if (!b || !b.moved) return 0;
    for (const x of b.tables) { const t = p.tables.find((y) => y.id === x.id); if (t) Object.assign(t, { on: x.on, cx: x.cx, cy: x.cy, az: x.az, skip: x.skip }); }
    return outcome(p).units - Math.round(A.state.res.units / 10) * 10;
  }

  /* ---------- the roof from above, small: the tables of a layout, the panels shaded on 21 December in gold ---------- */
  function thumb(o, w, hh) {
    const W = o.r.W, H = W.house, bb = H.bb, pad = 5, sc = Math.min((w - pad * 2) / (bb[2] - bb[0]), (hh - pad * 2) / (bb[3] - bb[1]));
    const ox = (w - (bb[2] - bb[0]) * sc) / 2, oy = (hh - (bb[3] - bb[1]) * sc) / 2;
    const X = (x) => (ox + (x - bb[0]) * sc).toFixed(1), Y = (y) => (hh - oy - (y - bb[1]) * sc).toFixed(1), pts = (poly) => poly.map((q) => X(q[0]) + ',' + Y(q[1])).join(' ');
    const g = el('svg', { viewBox: '0 0 ' + w + ' ' + hh, width: w, height: hh, class: 'th' });
    g.appendChild(el('polygon', { points: pts(H.poly), fill: '#C9C3B8' }));
    g.appendChild(el('polygon', { points: pts(H.inner || H.poly), fill: '#F3EFE7' }));
    for (const k of W.all) if (k !== H && k.root === H.id && k.poly && k.shape !== 'zone') g.appendChild(el('polygon', { points: pts(k.poly), fill: k.kind === 'mumty' || k.kind === 'room' ? '#B4AEA3' : '#CFCAC1' }));
    for (const t of o.r.ours) for (const q of t.panels) if (!q.skip) g.appendChild(el('polygon', { points: pts(q.foot || q.corners), fill: o.dec.has(t.id + ':' + q.i) ? '#E8A21C' : '#1F3F78', stroke: '#F3EFE7', 'stroke-width': .5 }));
    return g;
  }

  /* ---------- the names ---------- */
  const places = (k) => K.partsOf(k).reduce((a, x) => a + K.panelsOfKey(x), 0);
  const count = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six'];
  function wayName(keys) {
    const n = keys.map(places).sort((a, b) => b - a);
    return (n.length === 1 ? '1 table' : n.length + ' tables') + ' · ' + n.join(' + ') + ' panels';
  }
  const shadeShort = (n) => (n ? n + (n === 1 ? ' panel' : ' panels') + ' shaded, 21 Dec' : 'Shadow-free, 21 Dec');
  const shadeWord = (n) => (n ? n + (n === 1 ? ' panel' : ' panels') + ' shaded on 21 Dec' : 'Shadow-free on 21 Dec');

  /* ---------- the panel's first line, in every tab: the result of the plan ---------- */
  function strip() {
    const res = A.state.res, sh = res.shade, off = res.want !== Infinity && res.count !== res.want;
    return h('div', { class: 'ux-strip' },
      h('div', { class: off ? 'gold' : '' }, h('b', { class: 'num', text: String(res.count) }), h('span', { text: off ? 'panels of ' + res.want : 'panels' })),
      h('div', null, h('b', { class: 'num', text: String(Math.round(res.kwp * 100) / 100) }), h('span', { text: 'kW' })),
      h('div', null, h('b', { class: 'num', text: units10(res.units) }), h('span', { html: 'units a year* <i>›</i>' })),
      h('div', { class: sh && sh.decPanels ? 'gold' : '' }, h('b', { class: 'num', text: Math.round(sh.score * 100) + '%' }), h('span', { text: 'solar access' })));
  }
  const grab = (note) => (note ? h('div', { class: 'ux-grabrow' }, h('div', { class: 'ux-grab' }), h('span', { text: '*Estimate' })) : h('div', { class: 'ux-grab' }));
  /* { label, value, note, tone: 'gold' | 'bad', lock, act: a button's word, link: a word before the arrow } */
  const layCell = (o) => h('button', { class: 'ux-cell' + (o.tone ? ' ' + o.tone : ''), data: { lay: o.key || 'layout' } },
    h('span', { class: 'm' }, h('small', { text: o.label || 'Layout' }), h('b', { class: o.note ? '' : 'solo' }, o.lock ? h('span', { class: 'lock' }, svg('lock', 15)) : null, o.value, o.note ? h('i', { text: ' · ' + o.note }) : null)),
    o.act ? h('span', { class: 'act', text: o.act }) : h('span', { class: 'go' + (o.link ? ' lk' : '') }, o.link || null, svg('chev', 18)));

  /* ---------- Solar as proposed ---------- */
  /* o.lay: the Layout cell, { value, note, tone, lock, act, link }; o.manual: ids of tables in a manual position;
     o.nofit: the sizes in kW with no room on this roof */
  function solar(o) {
    o = o || {};
    const t = $('tray'), st = A.state, p = st.plan, res = st.res, s = p.solar, tg = s.target;
    t.className = 'tray ux'; t.innerHTML = ''; t.scrollTop = 0;
    t.appendChild(grab(true));
    t.appendChild(strip());
    const chips = h('div', { class: 'row sizes' });
    for (const kw of [2, 3, 4, 5, 6, 8, 10]) chips.appendChild(h('button', { class: 'chip' + (tg && tg.kw === kw ? ' on' : '') + ((o.nofit || []).includes(kw) ? ' ux-no' : ''), text: kw + ' kW' }));
    chips.appendChild(h('button', { class: 'chip cmp' }, 'Compare'));
    chips.appendChild(h('button', { class: 'chip wide' + (!tg ? ' on' : ''), text: 'Maximum' }));
    t.appendChild(chips);
    t.appendChild(layCell(o.lay || { value: 'Auto', note: 'optimised', link: 'Options' }));
    const ours = res.tables.filter((g) => g.ours), manual = new Set(o.manual || []);
    const tiles = ours.map((g) => h('button', { class: 'tile' + (g.fit.ok ? '' : ' bad') }, manual.has(g.id) ? h('span', { class: 'pinm' }, svg('lock', 13)) : null, ic('panel', 22), h('span', { text: g.name }), h('small', { text: (g.size ? K.setName(g.size, { short: true }) + ' table' : g.rows + ' × ' + g.cols) + ' · ' + g.count + (g.count === 1 ? ' panel' : ' panels') })));
    tiles.push(h('button', { class: 'tile add' }, ic('plus', 22), h('span', { text: 'Add table' }), h('small', { text: 'Optimised position' })));
    for (const L of res.la || []) tiles.push(h('button', { class: 'tile' }, ic('bolt', 22), h('span', { text: 'Lightning arrester' }), h('small', { text: (L.h || 1000) / 1000 + ' m' })));
    t.appendChild(h('div', { class: 'row tiles sys' }, tiles));
    const x = K.panelById(A.S.panels, s.panel), kit = s.kit || K.KIT, set = kit.sets[s.structure.set], cd = (l, v, sub) => h('button', { class: 'cd' }, h('small', { text: l }), h('span', { class: 'ln' }, h('b', { text: v }), sub ? h('small', { class: 'num', text: sub }) : null));
    // the cells stay as they are (10 Dec: "im very satisfied with solar system setting and the tables setting"), but for
    // two: Structure and Structure type open the same sheet and become one; Sets is Layout options now
    t.appendChild(h('div', { class: 'row', style: { marginTop: '8px' } }, cd('Panel', (x ? x.make + ' ' : '') + s.watt + ' W', U.mm(s.L) + ' × ' + U.mm(s.W)), cd('Structure type', set ? set.label : 'Hot dip', 'Prefabricated kit'),
      cd('Facing', s.facing === 'south' ? 'True south' : 'Parallel to walls'), cd('Wall gap', A.len(s.wallGap != null ? s.wallGap : A.S.wallGap))));
    return { content: t.scrollHeight, window: t.clientHeight };
  }

  /* ---------- the Layout sheet: every way to build this size on this roof, by what it gives ---------- */
  async function layoutSheet(o) {
    o = o || {};
    const p0 = A.state.plan, s = p0.solar, cur = outcome(clone(p0)), list = await ways(o.limit || 10);
    const same = (a, b) => a.slice().sort().join('|') === b.slice().sort().join('|');
    const here = list.find((x) => same(x.m.tables, cur.keys));
    const rest = list.filter((x) => x !== here).sort((a, b) => (a.decN ? 1 : 0) - (b.decN ? 1 : 0) || b.units - a.units || a.kg - b.kg);
    const minKg = Math.min(...list.map((x) => x.kg)), maxU = Math.max(...list.map((x) => x.units));
    const row = (x, on) => h('button', { class: 'ux-way' + (on ? ' on' : ''), data: { way: x.m ? x.m.tables.join(',') : '' } }, thumb(x, 70, 88),
      h('span', { class: 'm' },
        h('b', { text: wayName(x.keys) }),
        h('span', { class: 'st' + (x.decN ? ' gold' : ''), text: shadeShort(x.decN) }),
        h('small', { text: x.columns + ' columns · ' + num(x.kg) + ' kg steel' }),
        x.m && x.m.spare > 1 ? h('small', { text: x.m.spare + ' empty slots' }) : null),
      h('span', { class: 'u' }, h('b', { class: 'num', text: num(x.units) }), h('small', { text: 'units a year*' }), !on && x.units !== cur.units ? h('span', { class: 'd', style: { color: x.units > cur.units ? '' : 'var(--ink2)' }, text: (x.units > cur.units ? '+' : '−') + num(Math.abs(x.units - cur.units)) }) : x.units === maxU && on ? null : null));
    const show = rest.slice(0, o.show || 5);
    RP.ui.sheet({ title: 'Layout options', sub: (s.target && s.target.kw ? s.target.kw + ' kW · ' : '') + cur.count + ' panels of ' + s.watt + ' W. Each option at its optimised position.', tall: true, content: () => [
      h('div', { class: 'lbl', style: { paddingTop: '4px' } }, h('span', { text: 'Current' }), h('span', { class: 'a', style: { color: 'var(--ink2)', fontWeight: 500 }, text: 'Auto layout' })),
      row(here || cur, true),
      h('div', { class: 'lbl', style: { paddingTop: '8px' } }, h('span', { text: 'Alternatives' }), h('span', { class: 'a', text: rest.length > show.length ? 'All ' + rest.length : '' })),
      show.map((x) => row(x, false)),
      h('p', { class: 'hint', text: '*Estimate. Select an option to apply it. Undo restores the previous layout.' }),
    ] });
    return { cur: [cur.keys, cur.units, cur.decN, cur.kg], list: list.map((x) => [x.m.tables.join(','), x.units, x.decN, x.columns, x.kg]) };
  }

  /* ---------- Size comparison: each size on this roof, as a table ---------- */
  async function compareSheet() {
    const p0 = A.state.plan, s = p0.solar, list = await sizes(), tg = s.target;
    const cell = (cls, kids) => h('span', { class: cls }, kids);
    const row = (x) => { const on = x.kwAsked ? tg && tg.kw === x.kwAsked : !tg, name = x.kwAsked ? x.kwAsked + ' kW' : 'Maximum';
      if (x.short) return h('button', { class: 'ux-tr no' }, cell('c1', [h('b', { text: name })]), cell('cx', [h('b', { text: 'Does not fit' }), ' · space for ' + x.count + ' of ' + x.want + ' panels']));
      return h('button', { class: 'ux-tr' + (on ? ' on' : '') }, cell('c1', [h('b', { text: name }), !x.kwAsked ? h('small', { class: 'num', text: x.kw + ' kW' }) : null]), cell('c2 num', String(x.count)), cell('c3 num' + (x.decN ? ' gold' : ''), String(x.decN)), cell('c4 num', x.access + '%'), cell('c5 num', [h('b', { text: num(x.units) })])); };
    RP.ui.sheet({ title: 'Size comparison', sub: s.watt + ' W panels on this roof, auto layout.', tall: true, content: () => [
      h('div', { class: 'ux-table' },
        h('div', { class: 'ux-tr thd' }, cell('c1', 'Size'), cell('c2', 'Panels'), cell('c3', 'Shaded 21 Dec'), cell('c4', 'Solar access'), cell('c5', 'Units a year*')),
        list.map(row)),
      h('div', { class: 'lbl' }, h('span', { text: 'Custom size' })),
      h('div', { class: 'chips' }, h('button', { class: 'chip' }, 'kW'), h('button', { class: 'chip' }, 'Number of panels')),
      h('p', { class: 'hint', text: '*Estimate. Select a size to apply it.' }),
    ] });
    return list.map((x) => [x.kwAsked, x.count, x.want === Infinity ? 'max' : x.want, x.kw, x.units, x.access, x.decN, x.keys.join(',')]);
  }

  /* ---------- the panel lowered: the roof takes the screen, the result stays in view ---------- */
  function lower() {
    const t = $('tray');
    t.className = 'tray ux'; t.innerHTML = ''; t.style.height = '80px'; t.style.overflow = 'hidden';
    t.appendChild(grab(true)); t.appendChild(strip());
    SC.resize(); SC.request();
  }

  /* ---------- the measuring run: the pad as high as the tray and the tabs, the measure drawn on the roof ---------- */
  function dims(list) { // [{ a: [x, y, z], b: [x, y, z], text }]
    const v = $('view'), old = v.querySelector('.ux-dim'); if (old) old.remove();
    const g = el('svg', { class: 'ux-dim' });
    for (const d of list) {
      const a = SC.toScreen(d.a[0], d.a[1], d.a[2]), b = SC.toScreen(d.b[0], d.b[1], d.b[2]), dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, off = d.off == null ? 14 : d.off;
      const A2 = [a[0] + nx * off, a[1] + ny * off], B2 = [b[0] + nx * off, b[1] + ny * off], mid = [(A2[0] + B2[0]) / 2, (A2[1] + B2[1]) / 2];
      const line = (p, q, w, c) => g.appendChild(el('line', { x1: p[0], y1: p[1], x2: q[0], y2: q[1], stroke: c, 'stroke-width': w, 'stroke-linecap': 'round' }));
      for (const [w, c] of [[5, 'rgba(255,255,255,.9)'], [2.2, '#1B5E20']]) { line(A2, B2, w, c); line([a[0] + nx * (off - 7), a[1] + ny * (off - 7)], [a[0] + nx * (off + 7), a[1] + ny * (off + 7)], w, c); line([b[0] + nx * (off - 7), b[1] + ny * (off - 7)], [b[0] + nx * (off + 7), b[1] + ny * (off + 7)], w, c); }
      const tw = d.text.length * 7.4 + 16, lx = mid[0] + nx * (tw / 2 + 6), ly = mid[1] + ny * 16;
      g.appendChild(el('rect', { x: lx - tw / 2, y: ly - 12, width: tw, height: 24, rx: 12, fill: '#1B5E20' }));
      const tx = el('text', { x: lx, y: ly + 4.5, 'text-anchor': 'middle', fill: '#fff', 'font-size': 13, 'font-weight': 700, 'font-family': 'Inter' }); tx.textContent = d.text; g.appendChild(tx);
    }
    v.appendChild(g);
  }
  function dimHeight(id, text) {
    const w = A.block(id), v = SC.size(); let best = null;
    for (const q of w.poly) { const a = SC.toScreen(q[0], q[1], w.z0), b = SC.toScreen(q[0], q[1], w.z1); if (a[0] < 30 || a[0] > v[0] - 60 || b[1] < 60) continue; if (!best || a[1] > best.a2[1]) best = { q, a2: a }; }
    if (!best) return null;
    dims([{ a: [best.q[0], best.q[1], w.z0], b: [best.q[0], best.q[1], w.z1], text, off: -16 }]);
    return [w.z0, w.z1];
  }
  function runPad(o) {
    const old = document.querySelector('.ux-pad'); if (old) old.remove();
    const key = (t, c) => h('button', { class: c || '' }, t);
    const pad = h('div', { class: 'ux-pad' }, grab(),
      h('div', { class: 'ph' }, h('span', { class: 'pm' }, h('b', { text: o.title }), h('small', { text: o.sub })),
        h('span', { class: 'pseg' }, h('span', { class: 'on', text: 'mm' }), h('span', { text: 'ft in' }), h('span', { text: 'm' })),
        h('span', { class: 'px' }, ic('x', 16))),
      h('div', { class: 'pval' }, h('b', { class: 'num', text: o.value }), h('span', { class: 'num', text: o.also }), h('span', { class: 'pcam', title: 'Measure with the phone' }, ic('camera', 20))),
      o.floors ? h('div', { class: 'pfl' }, ['G', 'G+1', 'G+2', 'G+3', 'G+4'].map((f) => h('button', { class: 'chip' + (f === o.floors ? ' on' : ''), text: f })), h('span', { class: 'plk', text: 'Floor ' + num(A.S.floorH) })) : null,
      h('div', { class: 'pkeys' }, key('7'), key('8'), key('9'), h('button', { class: 'pgy' }, svg('back', 22)), key('4'), key('5'), key('6'), key('Skip', 'pgy'), key('1'), key('2'), key('3'),
        h('button', { class: 'pnx' }, 'Next', h('small', { text: o.next })), key('0'), key('00', 'pgy'), key('Done', 'pgy')));
    // as high as the tray and the tabs together: the roof keeps its whole window while a number is typed
    pad.style.top = Math.round($('tray').getBoundingClientRect().top) + 'px';
    $('edit').appendChild(pad);
    return Math.round(pad.getBoundingClientRect().height);
  }

  /* ---------- a table's card: its own result and its state first ---------- */
  function tableCard(o) {
    const t = $('tray'), g = A.table(A.state.sel.id), head = t.firstElementChild;
    const best = t.querySelector('.chip[data-act="best"]'); if (best) best.remove();
    const line = layCell(o.lay);
    line.style.marginTop = '2px'; line.style.marginBottom = '8px';
    head.after(line);
    return { units: g.units, name: g.name };
  }

  /* ---------- Home: the site visits of the day first, each plan with its state ---------- */
  function home(o) {
    const body = $('homeBody'); body.innerHTML = ''; body.className = 'home-body ux-home';
    const visit = (v) => h('button', { class: 'ux-visit' }, h('span', { class: 't' }, h('b', { class: 'num', text: v.time }), h('small', { text: v.ap })),
      h('span', { class: 'm' }, h('b', { text: v.name }), h('small', { text: v.code + ' · ' + v.area + (v.note ? ' · ' + v.note : '') })),
      h('span', { class: 'go' + (v.open ? ' tn' : ''), text: v.open ? 'Open plan' : 'Start plan' }));
    const plan = (v) => h('button', { class: 'ux-visit' }, h('span', { class: 't', style: { width: '44px', height: '44px', borderRadius: '12px', background: 'var(--mint)', color: 'var(--tint)', display: 'flex', alignItems: 'center', justifyContent: 'center' } }, ic('house', 22)),
      h('span', { class: 'm' }, h('b', { text: v.name }), h('small', { text: v.code + ' · ' + v.area + ' · ' + v.size })),
      h('span', { style: { textAlign: 'right', flexShrink: 0 } }, h('span', { class: 'ux-st ' + (v.tone || ''), text: v.state }), h('small', { style: { display: 'block', fontSize: '11.5px', color: 'var(--ink2)', marginTop: '3px' }, text: v.date })));
    body.appendChild(h('div', { class: 'lbl2' }, 'Site visits today', h('span', { text: o.day })));
    body.appendChild(h('div', { class: 'g' }, o.visits.map(visit)));
    body.appendChild(h('div', { class: 'lbl2' }, 'Plans', h('span', { text: o.plans.length + ' on this phone' })));
    body.appendChild(h('div', { class: 'g' }, o.plans.map(plan)));
  }

  /* ---------- App settings: the pages as they are; what is new is whose setting each is ---------- */
  /* Drawn over the app's own App settings sheet: the company's settings come from Arka and are the same on every phone
     (the Owner changes them), the Device page stays this phone's own, and what is not set yet stands first. */
  function settingsScope() {
    const sh = document.querySelector('.sheet.in'), body = sh.querySelector('.sheet-body'), first = body.firstElementChild;
    sh.querySelector('.sheet-head .small').textContent = 'Company settings apply to every device. Editable by the Owner only.';
    const rowOf = (title) => [...body.querySelectorAll('button.c')].find((b) => b.querySelector('.t').textContent === title);
    const todo = (title, text) => { const r = rowOf(title).cloneNode(true), it = r.querySelector('.it'); r.querySelector('.s').textContent = text; r.querySelector('.s').style.color = '#7A4B00'; it.className = 'it'; it.style.background = '#E8A21C'; it.style.color = '#fff'; return r; };
    for (const l of body.querySelectorAll('.lbl')) { const dev = /^Device/i.test(l.textContent); l.textContent = ''; l.appendChild(h('span', { text: dev ? 'Device' : l.dataset.t || '' })); }
    const names = ['Equipment', 'Defaults', 'Design rules', 'Documents', 'Device'];
    [...body.querySelectorAll('.lbl')].forEach((l, k) => { l.innerHTML = ''; l.appendChild(h('span', { text: names[k] })); l.appendChild(h('span', { class: 'a', style: { color: k === 4 ? 'var(--ink2)' : '', fontWeight: k === 4 ? 500 : '' }, text: k === 4 ? 'This device' : 'Company' })); });
    const cap = body.querySelector('.cap'); if (cap) cap.textContent = 'Version 6.16.0, build 143. Developed by Shravan Chaudhary.';   // the page on a computer has no build number
    body.insertBefore(h('div', { class: 'ux-sync' }, svg('cloud', 22), h('span', { class: 'sm' }, h('b', { text: 'Company settings' }), h('small', { text: 'Synced with Arka today, 9:12 am' })), h('span', { class: 'ux-st ok', text: 'Up to date' })), first);
    body.insertBefore(h('div', { class: 'lbl' }, h('span', { text: 'Pending setup' }), h('span', { class: 'a', style: { color: '#8A5600' }, text: '2 items' })), first);
    body.insertBefore(h('div', { class: 'g ii' }, todo('Column spacing', 'Supplier default in use. Company values not entered.'), todo('Design page address', 'Not set. Required for the design link.')), first);
  }

  /* ---------- the words: the same screen in the terms of the standard ---------- */
  /* Every text of the tray (or of the open sheet) that holds one of the phrases is written again; the screen itself is
     the app's own. pairs: [[now, proposed], ...], longest first. */
  function terms(pairs, root) {
    const top = root || document.querySelector('.sheet.in') || $('tray'), walk = document.createTreeWalker(top, NodeFilter.SHOW_TEXT);
    let n, done = 0;
    while ((n = walk.nextNode())) { let t = n.nodeValue; for (const [a, b] of pairs) if (t.includes(a)) { t = t.split(a).join(b); done++; } if (t !== n.nodeValue) n.nodeValue = t; }
    return done;
  }
  const SUN_TERMS = [
    ['The shade and the units with each of them one floor taller', 'Shading and generation with each neighbouring building one floor higher'],
    ['What if a neighbour builds a floor', 'Scenario: neighbouring building one floor higher'],
    ['heights are not measured yet. Lowest panel', 'heights not measured. Lowest\u00a0panel'],
    ['The ranges:', 'Range:'], ['Panels that get shade', 'Panels shaded'], ['Average day in', 'Average daily generation,'],
    ['A thin shadow line', 'Thin shadow line'], ['Shade by object', 'Shading by obstruction'], ['Month by month', 'Monthly generation'],
    ['No panel in shade', 'No panels shaded'], ['On the view', 'View layers'], ['Sun map', 'Irradiance map'], ['Shade zone', 'Shadow area'],
    ['Shade free', 'Shadow-free period'], ['This day · ', ''], ['The year', 'Annual'], ['of the year\u2019s units', 'of annual generation'], ["of the year's units", 'of annual generation'],
    ['° high · ', '° elevation · azimuth '], ['Lowest ', 'Minimum '], [', best ', ', maximum '],
  ];

  window.UX = { terms, SUN_TERMS, layCell, dimHeight, outcome, ways, sizes, handLoss, thumb, strip, solar, layoutSheet, compareSheet, lower, dims, runPad, tableCard, home, settingsScope, wayName, shadeWord };
})();

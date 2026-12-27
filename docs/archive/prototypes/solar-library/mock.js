/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* The ninth paper (docs/solar-training-proposal.md), 22 Dec 2026: the proposed screens, drawn over the app's own page.
   Nothing of this is in the app. run.cjs opens the app, puts a plan in the state a screen needs, then calls a function
   of window.UX2. Every number a screen shows is read from the app's own result (RP.app.state.res) or from plans.json,
   which plans-run.js wrote from the engine; the arrangement, the words and the icons are the proposal.
   window.UX_SYM: the icons of the family (Material Symbols Rounded, weight 500), by name; UX_THUMBS: a picture of each
   sample plan from the app's own 3D view; UX_OBJ: a picture of each roof object from the same view; UX_DATA: plans.json. */
(function () {
  const RP = window.RP, A = RP.app, U = RP.units;
  const { h } = RP.ui;
  const $ = (id) => document.getElementById(id);
  const SYM = window.UX_SYM || {}, TI = window.TRADE_ICONS;
  const num = (v) => U.num(v);
  const r10 = (v) => num(Math.round(v / 10) * 10);
  // an icon of the family (filled when asked), or one of the trade icons drawn on its grid
  const ico = (name, size, fill) => {
    const s = size || 24, t = document.createElement('span'); t.className = 'u2-i';
    if (TI.TRADE[name]) t.innerHTML = TI.svg(name, s);
    else t.innerHTML = (SYM[name + (fill ? '-fill' : '')] || SYM[name] || '').replace('<svg', '<svg width="' + s + '" height="' + s + '" fill="currentColor"');
    return t;
  };

  document.head.appendChild(h('style', { text: `
.u2-i{display:inline-flex;flex-shrink:0}.u2-i svg{display:block}
.u2 *{font-variant-numeric:tabular-nums}
/* the tray */
.u2-handle{height:16px;position:relative}
.u2-handle::before{content:'';position:absolute;left:50%;top:5px;width:36px;height:4px;margin-left:-18px;border-radius:2px;background:#C7C7CC}
.u2-handle i{position:absolute;right:16px;top:1px;font-style:normal;font-size:10.5px;line-height:14px;color:var(--ink3)}
.u2-strip{margin:0 12px;background:var(--card);border-radius:14px;display:grid;grid-template-columns:.8fr .95fr 1.3fr 1fr;overflow:hidden}
.u2-strip>div{padding:8px 10px 9px 11px;border-left:1px solid var(--sep);min-width:0}
.u2-strip>div:first-child{border-left:0}
.u2-strip b{display:flex;align-items:center;gap:2px;font-size:18px;line-height:23px;font-weight:600;white-space:nowrap}
.u2-strip b .u2-i{color:var(--ink3);margin-left:auto}
.u2-strip span{display:block;font-size:11.5px;line-height:14px;color:var(--ink2);white-space:nowrap;margin-top:1px}
.u2-strip .u2-att b{color:var(--goldink)}.u2-strip .u2-att span{color:var(--goldink)}
.u2-cap{display:flex;justify-content:space-between;align-items:center;margin:9px 16px 3px;height:20px;font-size:11.5px;letter-spacing:.045em;text-transform:uppercase;color:var(--ink2);font-weight:600}
.u2-cap a{display:flex;align-items:center;gap:2px;text-transform:none;letter-spacing:0;font-size:14px;font-weight:600;color:var(--tint);height:44px;margin:-12px 0}
.u2-seg{margin:0 12px;background:var(--card);border-radius:12px;display:grid;grid-auto-flow:column;grid-auto-columns:1fr;height:44px;padding:3px}
.u2-seg button{border-radius:9px;font-size:15px;font-weight:500;color:var(--ink)}
.u2-seg button.on{background:var(--tint);color:#fff;font-weight:600}
.u2-seg button.u2-no{color:#B4B4BA;text-decoration:line-through;text-decoration-thickness:1.5px}
.u2-row{margin:6px 12px 0;background:var(--card);border-radius:14px;min-height:52px;padding:7px 12px 8px 13px;display:flex;align-items:center;gap:10px}
.u2-row .u2-tx{flex:1;min-width:0}
.u2-row small{display:block;font-size:12px;line-height:15px;color:var(--ink2)}
.u2-row b{display:flex;align-items:center;gap:5px;font-size:15.5px;line-height:20px;font-weight:600;white-space:nowrap}
.u2-row b em{font-style:normal;font-weight:500;color:var(--ink2)}
.u2-row.u2-att b,.u2-row.u2-att b em{color:var(--goldink)}
.u2-row a{display:flex;align-items:center;gap:1px;font-size:14px;font-weight:600;color:var(--tint);white-space:nowrap}
.u2-row .u2-act{height:34px;padding:0 13px;border-radius:17px;border:1.5px solid var(--tint);color:var(--tint);font-size:14px;font-weight:600}
.u2-tb{margin:6px 12px 0;background:var(--card);border-radius:14px;overflow:hidden}
.u2-tb .u2-th,.u2-tb .u2-tr{display:grid;grid-template-columns:1.1fr .8fr 1.2fr 1.1fr 20px;align-items:center;padding:0 6px 0 13px}
.u2-tb .u2-th{height:26px;font-size:11.5px;color:var(--ink2);border-bottom:1px solid var(--sep);white-space:nowrap}
.u2-tb .u2-add{display:flex;align-items:center;gap:4px;height:44px;padding:0 13px;font-size:14.5px;font-weight:600;color:var(--tint);border-top:1px solid var(--sep2)}
.u2-tb .u2-tr{height:44px;border-bottom:1px solid var(--sep2);font-size:15px}

.u2-tb .u2-th span:nth-child(n+2),.u2-tb .u2-tr span:nth-child(n+2){text-align:right}
.u2-tb .u2-tr b{font-weight:600;display:flex;align-items:center;gap:5px}
.u2-tb .u2-tr b .u2-i{color:var(--goldink)}
.u2-tb .u2-tr .u2-amb{color:var(--goldink);font-weight:600}
.u2-tb .u2-tr .u2-i:last-child{color:#C7C7CC;justify-self:end}
.u2-kv{margin:6px 12px 0;background:var(--card);border-radius:14px;height:44px;padding:0 6px 0 13px;display:flex;align-items:center;font-size:15px}
.u2-kv>span:first-child{flex:1;white-space:nowrap}.u2-kv em{font-style:normal;color:var(--ink2);font-size:14px;white-space:nowrap}.u2-kv .u2-i{color:#C7C7CC}
.u2-cells{margin:0 12px;display:grid;grid-template-columns:1fr 1fr;gap:6px}
.u2-cells div{background:var(--card);border-radius:14px;padding:8px 12px 9px;min-width:0}
.u2-cells small{display:block;font-size:12px;line-height:16px;color:var(--ink2)}
.u2-cells b{display:block;font-size:15.5px;line-height:21px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.u2-cells i{display:block;font-style:normal;font-size:11.5px;line-height:14px;color:var(--ink3);font-weight:500}
/* the view's tools: one bar, an icon and its name */
.u2-vt{background:rgba(255,255,255,.95);border-radius:14px;box-shadow:0 1px 6px rgba(0,0,0,.18);width:58px;overflow:hidden}
.u2-vt button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;width:58px;height:50px;color:var(--ink);font-size:9.5px;line-height:12px;font-weight:600;border-top:1px solid var(--sep)}
.u2-vt button:first-child{border-top:0}
.u2-vt button.on{color:var(--tint);background:var(--mint)}
.tabs button .u2-i{height:24px}
/* Training */
.u2-full{position:fixed;inset:0;z-index:60;background:var(--bg);display:flex;flex-direction:column}
.u2-top{height:56px;display:flex;align-items:center;gap:6px;padding:0 8px;flex-shrink:0}
.u2-top button{width:44px;height:44px;display:flex;align-items:center;justify-content:center;color:var(--tint)}
.u2-top b{font-size:20px;font-weight:700;letter-spacing:-.01em}
.u2-seg.u2-two{height:40px;margin-bottom:10px}
.u2-seg.u2-two button{font-size:14.5px}
.u2-chips{display:flex;gap:8px;margin:0 12px 10px}
.u2-chips button{height:36px;padding:0 15px;border-radius:18px;background:var(--card);font-size:14.5px;font-weight:500}
.u2-chips button.on{background:var(--tint);color:#fff;font-weight:600}
.u2-chips button i{font-style:normal;opacity:.6;margin-left:5px;font-weight:500}
.u2-plan{margin:0 12px 8px;background:var(--card);border-radius:16px;padding:10px;display:grid;grid-template-columns:118px 1fr;gap:12px}
.u2-plan img{width:118px;height:118px;border-radius:10px;object-fit:cover;background:#D9D6CF}
.u2-plan .u2-tt{display:flex;justify-content:space-between;align-items:baseline;gap:8px;font-size:16px;line-height:21px;font-weight:600}
.u2-plan .u2-tt span{white-space:nowrap}
.u2-plan p{font-size:12.5px;line-height:16.5px;color:var(--ink2)}
.u2-plan .u2-dt{font-size:13px;line-height:17px;font-weight:500;color:var(--ink);margin-top:5px}
.u2-plan .u2-sh{display:flex;flex-wrap:wrap;gap:4px;margin-top:6px}
.u2-plan .u2-sh span{font-size:11.5px;line-height:15px;padding:1.5px 7px 2.5px;border-radius:6px;border:1px solid var(--sep);color:var(--ink2);white-space:nowrap}
.u2-note{margin:4px 18px 0;font-size:12px;line-height:16px;color:var(--ink2)}
.u2-list{margin:0 12px;background:var(--card);border-radius:14px;overflow:hidden}
.u2-list div{display:flex;align-items:center;gap:8px;min-height:60px;padding:9px 6px 10px 14px;border-bottom:1px solid var(--sep2)}
.u2-list div:last-child{border-bottom:0}
.u2-list b{display:block;font-size:15.5px;line-height:20px;font-weight:600}
.u2-list small{display:block;font-size:12.5px;line-height:16.5px;color:var(--ink2)}
.u2-list>div>span:first-child{flex:1}.u2-list .u2-i{color:#C7C7CC}
/* a sample plan's brief */
.u2-sheet{position:fixed;left:0;right:0;bottom:0;z-index:61;background:var(--bg);border-radius:18px 18px 0 0;box-shadow:0 -4px 24px rgba(0,0,0,.2);padding-bottom:14px}
.u2-sheet .u2-hdr{display:flex;align-items:flex-start;gap:8px;padding:4px 8px 6px 18px}
.u2-sheet .u2-hdr div{flex:1}
.u2-sheet .u2-hdr b{display:block;font-size:19px;line-height:24px;font-weight:700}
.u2-sheet .u2-hdr small{display:block;font-size:12.5px;line-height:17px;color:var(--ink2)}
.u2-sheet .u2-hdr button{width:36px;height:36px;border-radius:18px;background:#E4E4E9;display:flex;align-items:center;justify-content:center;color:var(--ink2);margin-top:2px}
.u2-sheet .u2-kvs{margin:0 12px;background:var(--card);border-radius:14px;padding:2px 13px}
.u2-sheet .u2-kvs div{display:flex;justify-content:space-between;gap:14px;font-size:14px;line-height:19px;padding:7px 0;border-bottom:1px solid var(--sep2)}
.u2-sheet .u2-kvs div:last-child{border-bottom:0}
.u2-sheet .u2-kvs span:first-child{color:var(--ink2);white-space:nowrap}.u2-sheet .u2-kvs span:last-child{text-align:right;font-weight:500}
.u2-sheet .u2-list div{min-height:46px;padding:6px 6px 7px 14px}
.u2-sheet .u2-list b{font-size:15px;font-weight:500}
.u2-sheet .u2-list em{font-style:normal;font-size:12.5px;color:var(--ink3)}
.u2-btns{display:flex;gap:8px;margin:10px 12px 0}
.u2-btns button{flex:1;height:46px;border-radius:13px;font-size:15px;font-weight:600;background:var(--card);color:var(--tint)}
.u2-btns button.u2-pri{background:var(--tint);color:#fff}
/* the Add sheet: an object by its own picture */
.u2-tiles{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:0 12px}
.u2-tiles div{background:var(--card);border-radius:14px;padding:8px 4px 8px;text-align:center}
.u2-tiles img{width:64px;height:64px;border-radius:10px;margin:0 auto 5px}
.u2-tiles span{display:block;font-size:12px;line-height:15px;font-weight:500}
` }));

  const UX2 = {};

  /* The icons of the family on the working screen: the top bar, the tabs (the selected one filled), the view's tools as
     one bar with names, the turn button, the status on the view. */
  UX2.icons = function (o) {
    o = o || {};
    const set = (el, name, size, fill) => { if (!el) return; for (const x of [...el.children]) if (x.matches('svg, .i, .u2-i') || (x.querySelector && x.querySelector('svg') && !x.textContent.trim())) x.remove(); el.prepend(ico(name, size, fill)); };
    set($('btnBack'), 'arrow_back', 24); set($('btnUndo'), 'undo', 24); set($('btnRedo'), 'redo', 24); set($('btnMore'), 'more_vert', 24);
    const TAB = { build: 'home_work', solar: 'solar_power', sun: 'sunny', elec: 'bolt', share: 'ios_share' };
    for (const b of document.querySelectorAll('#tabs button')) set(b, TAB[b.dataset.tab], 24, b.classList.contains('on'));
    const tr = document.querySelector('.view-tr');
    if (tr && !tr.querySelector('.u2-vt')) {
      for (const b of [...tr.children]) b.style.display = 'none';
      const on = o.view || '3d';
      tr.appendChild(h('div', { class: 'u2-vt' }, [['3d', '3D', 'deployed_code'], ['plan', 'Plan', 'plan'], ['structure', 'Structure', 'structure'], ['irr', 'Irradiance', 'irradiance']].map(([k, label, i]) =>
        h('button', { class: (k === on || (o.layers || []).includes(k)) ? 'on' : '' }, ico(i, 22, k === on), label))));
    }
    set($('turnPad'), '3d_rotation', 26);
    for (const p of document.querySelectorAll('.view .pill')) if (!p.hidden && p.textContent.trim()) set(p, p.classList.contains('ok') ? 'check_circle' : 'warning', 17, true);
  };

  /* The Solar tab, whole. One result line; the system size as one control; the layout as one cell; the tables as a
     table with each one's panels, shade and units; the lightning arrester as a row; four design parameters. */
  UX2.solar = async function (o) {
    o = o || {};
    UX2.icons();
    const st = A.state, r = st.res, p = st.plan, tray = $('tray');
    // what the tray of 6.16.0 says of the panel, the structure, the facing and the wall gap, and of the arrester
    const cell = {}; for (const c of tray.querySelectorAll('.cd')) { const k = c.querySelector('small'), v = c.querySelector('b'); if (k && v) cell[k.textContent.trim()] = [v.textContent.trim(), [...c.querySelectorAll('.ln small, small')].slice(1).map((x) => x.textContent.trim()).join(' ')]; }
    const laTile = [...tray.querySelectorAll('.tile')].find((x) => /^LA/.test(x.textContent.trim()));
    const la = laTile ? laTile.textContent.trim().replace(/^LA\s*·\s*/, '').replace(/(\d m)/, '$1 · ') : null;
    const dec = r.shade ? r.shade.decPanels : 0, access = r.shade ? Math.round((1 - r.shade.loss) * 100) : null;
    const want = r.want === Infinity ? null : r.want, short = want && r.count < want;
    const kwOf = p.solar.target && p.solar.target.kw;
    let loss = 0;
    if (o.manual && window.UX && UX.handLoss) loss = await UX.handLoss();
    const body = h('div', { class: 'u2' });
    body.appendChild(h('div', { class: 'u2-handle' }, h('i', {}, '*Estimate')));
    body.appendChild(h('div', { class: 'u2-strip' }, [
      h('div', {}, [h('b', {}, String(r.count)), h('span', {}, 'panels')]),
      h('div', {}, [h('b', {}, (Math.round(r.kwp * 100) / 100).toFixed(2)), h('span', {}, 'kWp')]),
      h('div', {}, [h('b', {}, [r10(r.units), ico('chevron_right', 18)]), h('span', {}, 'units a year*')]),
      h('div', { class: dec ? 'u2-att' : '' }, [h('b', {}, access + '%'), h('span', {}, 'solar access')]),
    ]));
    // the system size
    body.appendChild(h('div', { class: 'u2-cap' }, [h('span', {}, 'System size, kW'), h('a', {}, ['Compare', ico('chevron_right', 18)])]));
    const need = (kw) => Math.ceil(kw * 1000 / p.solar.watt - 1e-9);
    body.appendChild(h('div', { class: 'u2-seg' }, [2, 3, 4, 5, 6, 8, 10, 0].map((kw) => h('button', { class: (kw ? kw === kwOf : !kwOf) ? 'on' : (short && kw && need(kw) > r.count ? 'u2-no' : '') }, kw ? String(kw) : 'Max'))));
    // the layout
    const lay = o.manual ? { att: 1, lock: 1, value: 'Manual', note: '−' + num(loss) + ' units a year*', act: 'Optimise' }
      : short ? { att: 1, value: r.count + ' of ' + want + ' panels placed', act: 'Set ' + (Math.round(r.kwp * 10) / 10) + ' kW' }
        : { value: 'Auto', note: 'optimised', link: 'Options' };
    body.appendChild(h('div', { class: 'u2-row' + (lay.att ? ' u2-att' : '') }, [
      h('div', { class: 'u2-tx' }, [h('small', {}, 'Layout'), h('b', {}, [lay.lock ? ico('lock', 17, true) : null, lay.value, lay.note ? h('em', {}, '· ' + lay.note) : null])]),
      lay.act ? h('button', { class: 'u2-act' }, lay.act) : h('a', {}, [lay.link, ico('chevron_right', 18)]),
    ]));
    // the tables

    const rows = r.ours.map((g, i) => {
      const list = (r.shade && r.shade.panels.get(g.id)) || [], d = list.filter((x) => x.dec).length, slots = g.rows * g.cols;
      return h('div', { class: 'u2-tr' }, [
        h('b', {}, [o.manual && i === 0 ? ico('lock', 16, true) : null, g.name || 'Table ' + (i + 1)]),
        h('span', {}, g.count === slots ? String(g.count) : g.count + ' of ' + slots),
        h('span', { class: d ? 'u2-amb' : '' }, String(d)),
        h('span', {}, r10(g.units != null ? g.units : r.units * g.count / r.count)),
        ico('chevron_right', 20),
      ]);
    });
    body.appendChild(h('div', { class: 'u2-tb' }, [h('div', { class: 'u2-th' }, [h('span', {}, 'Table'), h('span', {}, 'Panels'), h('span', {}, 'Shaded, 21 Dec'), h('span', {}, 'Units a year*'), h('span', {})]), ...rows, h('div', { class: 'u2-add' }, [ico('add', 20), 'Add table'])]));
    if (la) body.appendChild(h('div', { class: 'u2-kv' }, [h('span', {}, 'Lightning arrester'), h('em', {}, la), ico('chevron_right', 20)]));
    // the design parameters
    body.appendChild(h('div', { class: 'u2-cap' }, [h('span', {}, 'Design parameters')]));
    const c = (k) => cell[k] || ['', ''];
    body.appendChild(h('div', { class: 'u2-cells' }, [
      h('div', {}, [h('small', {}, 'Panel'), h('b', {}, c('Panel')[0]), h('i', {}, c('Panel')[1] ? c('Panel')[1] + ' mm' : '')]),
      h('div', {}, [h('small', {}, 'Structure'), h('b', {}, c('Structure type')[0]), h('i', {}, 'Prefabricated kit')]),
      h('div', {}, [h('small', {}, 'Orientation'), h('b', {}, c('Facing')[0]), h('i', {}, 'Azimuth ' + Math.round(r.ours[0] ? (r.ours[0].facing != null ? r.ours[0].facing : p.site.faces) : p.site.faces) + '°')]),
      h('div', {}, [h('small', {}, 'Parapet clearance'), h('b', {}, c('Wall gap')[0] + ' mm'), h('i', {}, c('Wall gap')[1])]),
    ]));
    body.appendChild(h('div', { style: 'height:14px' }));
    tray.innerHTML = ''; tray.style.paddingTop = '0'; tray.appendChild(body); tray.scrollTop = 0;
    const out = { content: body.scrollHeight, tray: tray.clientHeight, loss, cells: Object.keys(cell) };
    console.log('UX solar ' + JSON.stringify(out));
    return out;
  };

  /* Training: Sample plans in three levels of three, and Guides. One screen in place of How to use, Sample designs,
     Worked examples and Sample site. */
  const PLANS = window.SAMPLE_PLANS.LIST, DATA = window.UX_DATA || {}, TH = window.UX_THUMBS || {};
  const GUIDES = [
    ['First design, step by step', 'The workflow from site measurement to the design PDF.'],
    ['Site measurement', 'Roof, heights and surroundings in survey order, with the tolerance of each.'],
    ['Building orientation', 'Compass, satellite image, or the shadow of the sun.'],
    ['Layout and fit', 'Auto layout, Layout options, Fit check, and the steps when a size does not fit.'],
    ['Shadow analysis', 'Solar access, 21 December and the annual chart, and how to explain them.'],
    ['3D view', 'Gestures, views and view layers.'],
  ];
  const dataLine = (d) => d ? d.panels + ' panels · ' + num(d.units) + ' units a year*' : '';
  UX2.training = function (o) {
    o = o || {};
    const tab = o.tab || 'Sample plans', level = o.level || 'Basic';
    const full = h('div', { class: 'u2-full u2' });
    full.appendChild(h('div', { class: 'u2-top' }, [h('button', {}, ico('arrow_back', 24)), h('b', {}, 'Training')]));
    full.appendChild(h('div', { class: 'u2-seg u2-two' }, ['Sample plans', 'Guides'].map((t) => h('button', { class: t === tab ? 'on' : '' }, t))));
    if (tab === 'Guides') {
      full.appendChild(h('div', { class: 'u2-list' }, GUIDES.map(([t, s]) => h('div', {}, [h('span', {}, [h('b', {}, t), h('small', {}, s)]), ico('chevron_right', 22)]))));
    } else {
      full.appendChild(h('div', { class: 'u2-chips' }, ['Basic', 'Intermediate', 'Advanced'].map((l) => h('button', { class: l === level ? 'on' : '' }, [l, h('i', {}, String(PLANS.filter((x) => x.level === l).length))]))));
      for (const x of PLANS.filter((q) => q.level === level)) {
        full.appendChild(h('div', { class: 'u2-plan' }, [
          h('img', { src: TH[x.id] || '' }),
          h('div', {}, [
            h('div', { class: 'u2-tt' }, [h('b', {}, x.title), h('span', {}, x.size)]),
            h('p', {}, x.plot), h('p', {}, x.site),
            h('p', { class: 'u2-dt' }, dataLine(DATA[x.id])),
            h('div', { class: 'u2-sh' }, x.shows.map((s) => h('span', {}, s))),
          ]),
        ]));
      }
      full.appendChild(h('p', { class: 'u2-note' }, '*Estimate. A sample plan opens unsaved. Duplicate it to keep changes.'));
    }
    document.body.appendChild(full);
  };

  /* A sample plan opened: its brief over the tray. The site as the executive notes it, the design the app made, and
     the exercises. */
  UX2.brief = function (id) {
    const x = PLANS.find((q) => q.id === id), d = DATA[id] || {}, r = A.state.res, p = A.state.plan, H = p.blocks[0];
    const dec = r.shade ? r.shade.decPanels : 0;
    const sh = h('div', { class: 'u2-sheet u2' });
    sh.appendChild(h('div', { class: 'u2-handle' }));
    sh.appendChild(h('div', { class: 'u2-hdr' }, [h('div', {}, [h('b', {}, x.title + ', ' + x.size), h('small', {}, 'Sample plan · ' + x.level + ' · ' + x.plot)]), h('button', {}, ico('close', 20))]));
    sh.appendChild(h('div', { class: 'u2-cap' }, [h('span', {}, 'Site')]));
    sh.appendChild(h('div', { class: 'u2-kvs' }, [
      h('div', {}, [h('span', {}, 'Roof'), h('span', {}, num(Math.max(...H.pts.map((q) => q[0])) - Math.min(...H.pts.map((q) => q[0]))) + ' × ' + num(Math.max(...H.pts.map((q) => q[1])) - Math.min(...H.pts.map((q) => q[1]))) + ' mm, parapet ' + num(H.par.h) + ' mm')]),
      h('div', {}, [h('span', {}, 'On the roof'), h('span', {}, 'Mumty with tank')]),
      h('div', {}, [h('span', {}, 'Surroundings'), h('span', {}, x.site)]),
    ]));
    sh.appendChild(h('div', { class: 'u2-cap' }, [h('span', {}, 'Design')]));
    sh.appendChild(h('div', { class: 'u2-kvs' }, [
      h('div', {}, [h('span', {}, 'System'), h('span', {}, r.count + ' panels · ' + r.kwp.toFixed(2) + ' kWp')]),
      h('div', {}, [h('span', {}, 'Generation*'), h('span', {}, r10(r.units) + ' units a year')]),
      h('div', {}, [h('span', {}, 'Solar access'), h('span', {}, Math.round((1 - r.shade.loss) * 1000) / 10 + '% · ' + dec + ' panels shaded, 21 Dec')]),
    ]));
    sh.appendChild(h('div', { class: 'u2-cap' }, [h('span', {}, 'Exercises'), h('span', { style: 'text-transform:none;letter-spacing:0;font-weight:500' }, '0 of ' + x.tasks.length + ' done')]));
    sh.appendChild(h('div', { class: 'u2-list' }, x.tasks.map((t) => h('div', {}, [h('span', {}, h('b', {}, t)), ico('chevron_right', 22)]))));
    sh.appendChild(h('div', { class: 'u2-btns' }, [h('button', {}, 'Duplicate as a new plan'), h('button', { class: 'u2-pri' }, 'View the plan')]));
    $('ttName').textContent = x.title + ', ' + x.size; $('ttSub').textContent = 'Sample plan · not saved';
    document.body.appendChild(sh);
    console.log('UX brief ' + JSON.stringify({ engine: { panels: r.count, kwp: r.kwp, units: Math.round(r.units), dec }, file: d }));
  };

  /* The Add sheet: each object by a picture of its own 3D model in place of an icon. Shown: On the roof and
     Surroundings; House and Solar take the same form. */
  UX2.addSheet = function () {
    const OBJ = window.UX_OBJ || {}, body = document.querySelector('.sheet.in .sheet-body') || document.querySelector('.sheet.in');
    const grid = (keys) => h('div', { class: 'u2-tiles' }, keys.filter((k) => OBJ[k]).map((k) => h('div', {}, [h('img', { src: OBJ[k].src }), h('span', {}, OBJ[k].label)])));
    const keep = [...body.children].filter((c) => /^(Add|Placed)/.test(c.textContent.trim()) && c.textContent.length < 90);
    body.innerHTML = ''; for (const k of keep) body.appendChild(k);
    body.appendChild(h('div', { class: 'u2-cap' }, [h('span', {}, 'On the roof')]));
    body.appendChild(grid(['tank', 'stand', 'heater', 'ac', 'dish', 'duct', 'shed', 'pots', 'free', 'box']));
    body.appendChild(h('div', { class: 'u2-cap' }, [h('span', {}, 'Surroundings')]));
    body.appendChild(grid(['neighbour', 'neighbourm', 'tree', 'tower', 'pole', 'ohtank', 'hoarding']));
    console.log('UX add ' + body.children.length);
  };

  window.UX2 = UX2;
})();

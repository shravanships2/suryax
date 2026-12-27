/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
// Proposal of 10 Dec (21:03): the screens of Structures and App settings, drawn with the app's own styles.
(function () {
  const M = (window.MOCK = {});
  const ui = RP.ui, h = ui.h, icon = ui.icon, K = RP.kit, PF = window.PROF;
  const n0 = (v) => Math.round(v).toLocaleString('en-IN');
  const mm = (v) => n0(v) + ' mm';
  const css = document.createElement('style');
  css.textContent = `
.mk-prog{display:flex;gap:4px;padding:0 20px 12px}
.mk-prog i{display:block;flex:1;height:4px;border-radius:2px;background:#DDDDE3}
.mk-prog i.dn{background:var(--tint)}.mk-prog i.cur{background:var(--gold)}
.mk-art{margin:0 16px;background:#fff;border-radius:18px;padding:6px 0 2px;display:flex;flex-direction:column;align-items:center;position:relative}
.mk-art .pic{position:absolute;right:8px;bottom:6px;width:92px;height:60px;object-fit:contain}
.mk-badge{width:26px;height:26px;border-radius:8px;background:#EEF0F3;color:var(--ink2);font-weight:700;font-size:13px;display:flex;align-items:center;justify-content:center;flex-shrink:0}
.kv.mk-on{background:var(--mint)!important;box-shadow:inset 4px 0 0 var(--tint)}
.kv.mk-on .mk-badge{background:var(--tint);color:#fff}
.kv .vv.gold{color:var(--goldink)}
.mk-tiles{display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:0 16px}
.mk-tiles.three{grid-template-columns:1fr 1fr 1fr}
.mk-tile{background:#fff;border-radius:16px;padding:6px 9px 9px;position:relative;border:2px solid transparent;min-width:0}
.mk-tile.on{border-color:var(--tint);background:#F7FBF7}
.mk-tile .pic{display:block;width:100%;height:66px;object-fit:contain;margin:0 auto}
.mk-tiles.three .pic{height:52px}
.mk-tile .pic svg{display:block;margin:0 auto}
.mk-tile b{display:block;font-size:13.5px;line-height:17px;font-weight:600;margin-top:3px}
.mk-tile small{display:block;font-size:11.5px;line-height:14.5px;color:var(--ink2);margin-top:2px}
.mk-tile .ck{position:absolute;top:7px;right:7px;width:22px;height:22px;border-radius:11px;background:var(--tint);color:#fff;display:flex;align-items:center;justify-content:center}
.mk-type{display:flex;gap:12px;padding:12px 14px;background:#fff;align-items:center}
.mk-type+.mk-type{border-top:1px solid var(--sep)}
.mk-type img{width:104px;height:80px;border-radius:12px;object-fit:cover;background:#E9EEF3;flex-shrink:0}
.mk-type .m{flex:1;min-width:0}.mk-type b{font-size:16px;line-height:21px;font-weight:600;display:block}
.mk-type small{display:block;font-size:12.5px;line-height:17px;color:var(--ink2)}
.mk-pill{display:inline-flex;align-items:center;height:22px;border-radius:11px;padding:0 9px;font-size:11.5px;font-weight:700;margin:5px 6px 0 0}
.mk-pill.ok{background:var(--okbg);color:var(--ok)}.mk-pill.gold{background:var(--goldsoft);color:var(--goldink)}.mk-pill.gy{background:#ECECF0;color:var(--wait)}
.mk-pills{padding:0 20px 8px;margin-top:-6px}
.mk-code{margin:8px 16px 0;background:#fff;border-radius:14px;padding:9px 14px;display:flex;align-items:center;gap:10px}
.mk-code .m{flex:1}.mk-code small{display:block;font-size:12px;line-height:15px;color:var(--ink2)}
.mk-code b{display:block;font-size:19px;line-height:25px;font-weight:700;font-variant-numeric:tabular-nums}
.mk-hero{margin:0 16px;border-radius:18px;overflow:hidden;background:#DDE6EF}.mk-hero img{display:block;width:100%}
.mk-sw{width:44px;height:26px;border-radius:13px;background:#D5D5DB;position:relative;flex-shrink:0}
.mk-sw::after{content:"";position:absolute;top:3px;left:3px;width:20px;height:20px;border-radius:10px;background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.2)}
.mk-sw.on{background:var(--tint)}.mk-sw.on::after{left:21px}
.mk-new{display:inline-block;margin-left:6px;font-size:11px;font-weight:700;color:var(--goldink);background:var(--goldsoft);border-radius:8px;padding:1px 7px;vertical-align:2px}
.c.mk-hl{background:#F6FBF6}
.mk-two{display:flex;gap:8px;padding:12px 16px 0}.mk-two .bt{flex:1;height:46px;font-size:15px}
.kv.ok .vv{white-space:normal;text-align:right;max-width:52%;font-weight:600;color:var(--tintd)}
.kv.warn .vv{white-space:normal;text-align:right;max-width:52%;font-weight:600;color:var(--goldink)}
`;
  document.head.appendChild(css);

  M.clear = () => { for (let i = 0; i < 6; i++) if (!ui.back()) break; document.querySelectorAll('.sheet,.scrim').forEach((e) => e.remove()); };
  const art = (svg, pic) => h('div', { class: 'mk-art', html: svg + (pic ? '<img class="pic" src="' + pic + '">' : '') });
  const prog = (done, cur) => h('div', { class: 'mk-prog', html: Array.from({ length: 7 }, (_, i) => '<i class="' + (i < done ? 'dn' : i === cur ? 'cur' : '') + '"></i>').join('') });
  const lrow = (L, name, sub, value, on, gold) => h('div', { class: 'kv' + (on ? ' mk-on' : '') }, h('span', { class: 'mk-badge', text: L }), h('span', { class: 'k' }, name, sub ? h('small', { text: sub }) : null), h('span', { class: 'vv' + (gold ? ' gold' : ''), text: value }));
  const kv = (name, sub, value, o) => h('div', { class: 'kv' + (o && o.cls ? ' ' + o.cls : '') }, h('span', { class: 'k' }, name, sub ? h('small', { text: sub }) : null), o && o.sw != null ? h('span', { class: 'mk-sw' + (o.sw ? ' on' : '') }) : h('span', { class: 'vv' + (o && o.gold ? ' gold' : '') + (o && o.dim ? ' dim' : ''), text: value }));
  const crow = (ico, col, t, s, v, o) => h('div', { class: 'c' + (o && o.hl ? ' mk-hl' : '') }, h('span', { class: 'it ' + col, html: icon(ico, 18) }), h('div', { class: 'm' }, h('div', { class: 't', html: t }), s ? h('div', { class: 's', text: s }) : null), v ? h('span', { class: 'v' + (o && o.gn ? ' gn' : ''), text: v }) : null, h('span', { class: 'chv', html: icon('chev', 18) }));
  const tile = (pic, title, sub, on) => h('div', { class: 'mk-tile' + (on ? ' on' : '') }, typeof pic === 'string' && pic.startsWith('data:') ? h('img', { class: 'pic', src: pic }) : h('div', { class: 'pic', html: pic }), h('b', { text: title }), sub ? h('small', { text: sub }) : null, on ? h('span', { class: 'ck', html: icon('check', 13, 3.2) }) : null);
  const lbl = (t, a) => h('div', { class: 'lbl' }, h('span', { text: t }), a ? h('span', { class: 'a', text: a }) : null);
  const pills = (list) => h('div', { class: 'mk-pills' }, list.map(([cls, t]) => h('span', { class: 'mk-pill ' + cls, text: t })));

  /* the two types, as kept in the app today (kit.js, 5 Dec 2026: ASK's drawings and the two invoices) */
  const kit = () => K.KIT;
  const P580 = { L: 2278, W: 1134, T: 35 };
  const g = (key) => K.geom(kit(), key, P580, K.CIVIL, 0);
  const HDG = { col: ['lipc', { D: 150, B: 60, C: 15, t: 2 }, 'hdg'], raf: ['lipc', { D: 75, B: 40, C: 15, t: 2 }, 'hdg'], pur: ['hat', { H: 70, A: 40, F: 20, L: 6, t: 0.9 }, 'galvalume'], side: ['angle', { A: 32, B: 32, t: 3 }, 'hdg'], rear: ['lipc', { D: 75, B: 40, C: 15, t: 1.6 }, 'zam'] };
  const ZAM = { col: ['c', { D: 160, B: 60, t: 2 }, 'zam'], raf: ['lipc', { D: 75, B: 40, C: 15, t: 1.6 }, 'zam'], pur: HDG.pur, side: HDG.side, rear: HDG.rear };
  const kgm = (p) => PF.kgm(p[0], p[1]);

  /* ---------- 1. App settings, in groups ---------- */
  M.s1 = function () {
    ui.sheet({ title: 'App settings', sub: 'For every plan on this phone. A customer\'s own details are in the plan, under Project details.', tall: true, content: () => [
      h('div', { class: 'g' }, h('div', { class: 'c' }, h('span', { class: 'it soft', html: icon('user', 18) }), h('div', { class: 'm' }, h('div', { class: 't', text: 'Shravan Chaudhary' }), h('div', { class: 's', text: 'Owner · logged in with Arka' })), h('button', { class: 'bt sm gy', text: 'Log out' }))),
      lbl('Company'),
      h('div', { class: 'g ii' },
        crow('image', 'gn', 'Company', 'ST Green Energy · logo, phone numbers, website'),
        crow('file', 'bl', 'Design PDF and video', '3 points · approval page last · music on')),
      lbl('Equipment'),
      h('div', { class: 'g ii' },
        crow('sun', 'yl', 'Panel models', '8 models · default Waaree 580 W'),
        crow('box3', 'gn', 'Structures<span class="mk-new">New</span>', 'Prefabricated kits · 2 types · default ASK 150 Hot dip', null, { hl: true }),
        crow('bolt', 'or', 'Inverters', 'Default Havells on-grid, Deye hybrid')),
      lbl('Design rules'),
      h('div', { class: 'g ii' },
        crow('target', 'tl', 'Placing the panels', 'Empty places in the middle of the front row · gaps 300'),
        crow('house', 'gr', 'Buildings', 'Floor 3,200 · parapet 900 × 150 · house locked'),
        crow('calendar', 'yl', 'Sun and generation', '1,310 units per kW a year · checked 9 am to 3 pm'),
        crow('bolt', 'pu', 'Electrical layout', 'Off on new plans · cable +10%, 1 m each end')),
      lbl('This phone'),
      h('div', { class: 'g ii' }, crow('phone', 'gr', 'This phone', 'Backup folder on · feet beside mm · 3D quality high')),
      h('p', { class: 'cap', text: 'Version 6.12.0, build 126. Developed by Shravan Chaudhary.' }),
    ] });
  };

  /* ---------- 2. Structures: the list ---------- */
  M.s2 = function (hero) {
    ui.sheet({ title: 'Structures', sub: 'The structures we fit, part by part. A plan keeps a copy of the type it was made with.', tall: true, content: () => [
      h('div', { class: 'chips' }, h('button', { class: 'chip on', text: 'Prefabricated kits' }), h('button', { class: 'chip gy', text: 'Site-cut · later' })),
      lbl('ASK Solar Structures', '2 types'),
      h('div', { class: 'g' },
        h('div', { class: 'mk-type' }, h('img', { src: hero.hdg }), h('div', { class: 'm' }, h('b', { text: 'ASK 150 Hot dip' }), h('small', { text: 'Column C 150×60×15×2 · rafter C 75×40×15×2' }), h('small', { text: 'Sets 3, 4, 5 kW · 2 kW on trial' }), h('div', {}, h('span', { class: 'mk-pill ok', text: 'Ready' }), h('span', { class: 'mk-pill gold', text: 'Default' }))), h('span', { class: 'chv', html: icon('chev', 18) })),
        h('div', { class: 'mk-type' }, h('img', { src: hero.zam }), h('div', { class: 'm' }, h('b', { text: 'ASK 160 ZAM' }), h('small', { text: 'Column C 160×60×2 · rafter C 75×40×15×1.6' }), h('small', { text: 'Sets 3, 4, 5 kW' }), h('div', {}, h('span', { class: 'mk-pill ok', text: 'Ready' }))), h('span', { class: 'chv', html: icon('chev', 18) }))),
      h('div', { class: 'acts pad', style: { marginTop: '12px', display: 'flex', flexDirection: 'column', gap: '8px' } },
        h('button', { class: 'bt f bl', html: icon('plus', 18) + 'New structure type' }),
        h('button', { class: 'bt tn bl', html: icon('download', 18) + 'Add a type from a file' })),
      lbl('For new plans'),
      h('div', { class: 'g' },
        kv('Structure type', null, 'ASK 150 Hot dip'),
        kv('Civil block', 'Cast round the foot of each column', '300 × 300 × 300'),
        kv('Column height adjustment', 'Longer or shorter than the type\'s columns', 'None')),
      h('p', { class: 'cap', text: 'Site-cut structures (raised, low) stay in a plan\'s Solar, Structure, as today.' }),
    ] });
  };

  /* ---------- 3. One type ---------- */
  M.s3 = function (hero) {
    const g4 = g('2x4');
    ui.sheet({ title: 'ASK 150 Hot dip', sub: 'ASK Solar Structures · prefabricated kit', tall: true, content: () => [
      pills([['ok', 'Ready'], ['gold', 'Default for new plans'], ['gy', 'Drawing and invoices, 5 Dec 2026']]),
      h('div', { class: 'mk-hero' }, h('img', { src: hero.hdg5 })),
      h('p', { class: 'cap', text: '5 kW set: 3 frames, 10 places for panels 1,134 wide.' }),
      lbl('The type'),
      h('div', { class: 'g ii' },
        crow('info', 'gr', 'Basics', 'Hot dip galvanised · ASK Solar Structures', 'Filled', { gn: true }),
        crow('list', 'gr', 'How it is built', '2 columns a frame · lipped C · hat purlins · panels bolted', 'Filled', { gn: true }),
        crow('box3', 'gn', 'Parts', 'Column, rafter, purlin, side and rear bracing, base plate', '6 of 6', { gn: true }),
        crow('ruler', 'bl', 'Frame', 'Columns 1,800 and 2,400, 2,732 apart · tilt ' + g4.tiltDeg.toFixed(1) + '°', 'Filled', { gn: true }),
        crow('cube', 'tl', 'Sets', '3, 4 and 5 kW · 2 kW on trial', '4 sets', { gn: true }),
        crow('shield', 'gn', 'Checks', 'Every part and every set', 'All pass', { gn: true }),
        crow('list', 'or', 'Parts list', 'Pieces and weight of each set')),
      h('div', { class: 'mk-two' }, h('button', { class: 'bt tn', html: icon('copy', 18) + 'Copy as new' }), h('button', { class: 'bt gy', html: icon('share', 18) + 'Share as file' })),
    ] });
  };

  /* ---------- 4. In a plan: Solar, Structure ---------- */
  M.s4 = function () {
    const ck = (on) => (on ? h('span', { class: 'ck on', html: icon('check', 14, 3.2) }) : null);
    const r = (t, s, on) => h('div', { class: 'c' }, h('div', { class: 'm' }, h('div', { class: 't', text: t }), h('div', { class: 's', text: s })), ck(on));
    ui.sheet({ title: 'Structure', sub: 'For this plan. The types are in App settings, Structures.', content: () => [
      lbl('Structure type'),
      h('div', { class: 'g' },
        r('ASK 150 Hot dip', 'Prefabricated · column C 150×60×15×2 · sets 3, 4, 5 kW', true),
        r('ASK 160 ZAM', 'Prefabricated · column C 160×60×2 · sets 3, 4, 5 kW', false),
        r('Site-cut, raised', 'Cut on site to the roof · front 1,829, back 2,438', false),
        r('Site-cut, low', 'Close to the roof', false)),
      lbl('This plan'),
      h('div', { class: 'g' }, kv('Civil block', 'Cast round the foot of each column', '300 × 300 × 300'), kv('Column height adjustment', null, 'None'), kv('Columns', 'The type\'s, with the adjustment', '1,800 · 2,400')),
      h('p', { class: 'hint', text: 'A plan keeps a copy of its type. A type changed in App settings reaches this plan only by Apply to this plan.' }),
    ] });
  };

  /* ---------- 5. New structure type: start ---------- */
  M.s5 = function (hero) {
    ui.sheet({ title: 'New structure type', sub: 'Step 1 of 7 · Start', tall: true, content: () => [
      prog(0, 0),
      lbl('Start from'),
      h('div', { class: 'mk-tiles' },
        tile(hero.hdg, 'Copy a type', 'Change only what differs. Copying ASK 150 Hot dip', true),
        tile('<svg width="120" height="66" viewBox="0 0 120 66"><rect x="38" y="6" width="44" height="54" rx="6" fill="#fff" stroke="#B9BEC5" stroke-dasharray="4 3"/><path d="M60 22v22M49 33h22" stroke="#2E7D32" stroke-width="3"/></svg>', 'Start blank', 'Every part asked, one by one', false)),
      lbl('The new type'),
      h('div', { class: 'g' },
        kv('Supplier', null, 'ASK Solar Structures'),
        kv('Coating of columns and rafters', null, 'Hot dip galvanised'),
        kv('Column depth', 'The size its name carries', '140 mm')),
      h('div', { class: 'mk-code' }, h('div', { class: 'm' }, h('small', { text: 'Name, made from the supplier, the column depth and the coating' }), h('b', { text: 'ASK 140 Hot dip' })), h('span', { class: 'chv', html: icon('pencil', 18) })),
      h('div', { class: 'g', style: { marginTop: '12px' } },
        kv('Numbers taken from', null, 'Supplier\'s drawing'),
        kv('Date of the drawing', null, '10 Dec 2026')),
      h('div', { class: 'acts pad', style: { marginTop: '12px' } }, h('button', { class: 'bt f bl', text: 'Next: how it is built' })),
    ] });
  };

  /* ---------- 6 to 8. How it is built: the questions, with pictures ---------- */
  M.s6 = function () {
    const pic = (k, c) => PF.picture(k, PF.SAMPLE[k] && Object.assign({}, PF.SAMPLE[k], k === 'lipc' ? { D: 140, B: 60, C: 15, t: 2 } : {}), c || 'hdg', { w: 220, h: 132 });
    ui.sheet({ title: 'How it is built', sub: 'Step 2 of 7 · Columns and rafters', tall: true, content: () => [
      prog(1, 1),
      lbl('Columns, the legs of a frame'),
      h('div', { class: 'mk-tiles' },
        tile(pic('lipc'), 'Lipped C channel', 'ASK hot dip: C 150×60×15×2', true),
        tile(pic('c', 'zam'), 'Plain C channel', 'ASK ZAM: C 160×60×2', false),
        tile(pic('shs'), 'Square tube', 'Such as 72×72×2.6', false),
        tile(pic('rhs'), 'Rectangular tube', 'Such as 60×40×2.9 GI pipe', false),
        tile(pic('strut'), 'Strut channel', '41×41, slotted', false),
        tile(pic('angle'), 'Angle', 'Such as L 50×50×4', false)),
      lbl('The rafter on the column'),
      h('div', { class: 'mk-tiles three' },
        tile(PF.icons.side, 'Bolted to its side', 'ASK', true),
        tile(PF.icons.cap, 'On a cap plate', null, false),
        tile(PF.icons.hinge, 'Hinged cleat', 'Tilt can be set', false)),
      h('p', { class: 'cap', text: 'A frame stands on a front and a back column. Frames on one column, and rails laid on the roof, come later.' }),
    ] });
  };
  M.s7 = function () {
    const pic = (k, c) => PF.picture(k, PF.SAMPLE[k], c || 'galvalume', { w: 220, h: 132 });
    ui.sheet({ title: 'How it is built', sub: 'Step 2 of 7 · Purlins and panels', tall: true, content: () => [
      prog(1, 1),
      lbl('Purlins, the panels sit on them'),
      h('div', { class: 'mk-tiles' },
        tile(pic('hat'), 'Hat (omega)', 'ASK: 70 high, galvalume 0.9', true),
        tile(PF.picture('lipc', { D: 75, B: 40, C: 15, t: 2 }, 'hdg', { w: 220, h: 132 }), 'Lipped C channel', 'Such as C 75×40×15×2', false),
        tile(pic('strut', 'hdg'), 'Strut channel', '41×41 or 41×21, slotted', false),
        tile(pic('z', 'hdg'), 'Z purlin', 'Lapped over the rafters', false),
        tile(pic('rail', 'alu'), 'Aluminium rail', 'Clamps slide in its slot', false)),
      h('div', { class: 'g', style: { marginTop: '12px' } },
        kv('Two kinds of purlin on one table', 'Some purlin lines of another profile', null, { sw: false }),
        kv('Two layers', 'A purlin across the rafters, a rail on top of it', null, { sw: false })),
      lbl('Panels held by'),
      h('div', { class: 'mk-tiles' },
        tile(PF.icons.bolts, 'Bolts through the panel frame', 'ASK: M8, 4 a panel; panels 25 apart', true),
        tile(PF.icons.clamps, 'Mid and end clamps', 'Panels one clamp apart, about 20', false)),
    ] });
  };
  M.s8 = function () {
    ui.sheet({ title: 'How it is built', sub: 'Step 2 of 7 · Bracing and the foot', tall: true, content: () => [
      prog(1, 1),
      lbl('Side bracing, in each frame'),
      h('div', { class: 'mk-tiles three' },
        tile(PF.picture('angle', { A: 32, B: 32, t: 3 }, 'hdg', { w: 150, h: 100 }), 'Angle', 'ASK: L 32×32×3', true),
        tile(PF.picture('lipc', { D: 75, B: 40, C: 15, t: 1.6 }, 'hdg', { w: 150, h: 100 }), 'C channel', null, false),
        tile(PF.icons.none, 'None', null, false)),
      lbl('Rear bracing, between the back columns'),
      h('div', { class: 'mk-tiles three' },
        tile(PF.icons.single, 'One diagonal a bay', 'ASK: C 75×40×15×1.6 ZAM', true),
        tile(PF.icons.cross, 'Cross (X)', null, false),
        tile(PF.icons.none, 'None', null, false)),
      lbl('Foot of a column'),
      h('div', { class: 'mk-tiles' },
        tile(PF.icons.inblock, 'Plate on the roof, block cast round it', 'Raises nothing. ASK, since 6.4', true),
        tile(PF.icons.pedestal, 'Plate on top of a pedestal', 'Columns stand higher by the pedestal', false),
        tile(PF.icons.castin, 'Column cast into the block', null, false),
        tile(PF.icons.ballast, 'Ballast blocks, no anchors', null, false)),
      h('div', { class: 'acts pad', style: { marginTop: '12px' } }, h('button', { class: 'bt f bl', text: 'Next: the parts' })),
    ] });
  };

  /* ---------- 9. A part: the column of ASK 150 Hot dip ---------- */
  const partSheet = (title, sub, p, active, rows, extra) => ui.sheet({ title, sub, tall: true, content: () => [
    art(PF.sectionSVG(p[0], p[1], { w: 372, h: 214, active, fill: p[2] })),
    h('div', { class: 'mk-code' }, h('div', { class: 'm' }, h('small', { text: 'Section code, as on the invoice' }), h('b', { text: PF.KINDS[p[0]].code(p[1]) }), h('span', { class: 'mk-pill gy', text: PF.KINDS[p[0]].label })), h('img', { src: PF.picture(p[0], p[1], p[2], { w: 240, h: 150 }), style: { width: '120px', height: '75px', objectFit: 'contain', flexShrink: '0' } })),
    h('div', { class: 'g', style: { marginTop: '10px' } }, rows),
  ].concat(extra || []) });
  M.s9 = function (active) {
    active = typeof active === 'string' ? active : 'D';
    const p = HDG.col, d = p[1];
    return partSheet('Column', 'ASK 150 Hot dip · part 1 of 6', p, active || 'D', [
      lrow('D', 'Depth (web)', null, mm(d.D), (active || 'D') === 'D'),
      lrow('B', 'Flange width', null, mm(d.B), active === 'B'),
      lrow('C', 'Lip', null, mm(d.C), active === 'C'),
      lrow('t', 'Thickness', null, d.t.toFixed(1) + ' mm', active === 't'),
    ], [
      h('div', { class: 'g', style: { marginTop: '10px' } },
        kv('Coating', null, 'Hot dip galvanised'),
        kv('Weight', 'Worked out from the sizes: check it against the invoice', kgm(p).toFixed(2) + ' kg/m', { gold: true })),
      h('p', { class: 'hint', text: 'Type the code as the invoice writes it and the sizes fill in; or fill the sizes and the code is written. Its lengths are in the frame: 1,800 and 2,400.' }),
    ]);
  };
  /* ---------- 10. the number pad with the drawing in its head ---------- */
  M.s10 = function () {
    M.s9('B');
    setTimeout(() => {
      const api = ui.pad({ title: 'Flange width (B)', sub: 'Column, lipped C channel', value: 60, min: 20, max: 200, onDone: () => {} });
      const el = api && api.el ? api.el : document.querySelectorAll('.sheet')[document.querySelectorAll('.sheet').length - 1];
      const top = el.querySelector('.kp-top') || el.querySelector('.sheet-body').firstChild;
      const d = document.createElement('div');
      d.innerHTML = PF.sectionSVG('lipc', HDG.col[1], { w: 330, h: 150, active: 'B', fill: 'hdg' });
      d.style.cssText = 'display:flex;justify-content:center;background:#fff;border-radius:16px;margin:0 16px 8px;padding:2px 0';
      top.parentNode.insertBefore(d, top);
    }, 260);
  };
  /* ---------- 11. the ZAM column ---------- */
  M.s11 = function () {
    const p = ZAM.col, d = p[1];
    return partSheet('Column', 'ASK 160 ZAM · part 1 of 6', p, 't', [
      lrow('D', 'Depth (web)', null, mm(d.D), false),
      lrow('B', 'Flange width', null, mm(d.B), false),
      lrow('t', 'Thickness', null, d.t.toFixed(1) + ' mm', true),
    ], [
      h('div', { class: 'g', style: { marginTop: '10px' } },
        kv('Coating', null, 'ZAM (IS 18513)'),
        kv('Weight', 'Worked out from the sizes', kgm(p).toFixed(2) + ' kg/m', { gold: true })),
      h('p', { class: 'hint', text: 'A plain C channel has no lip: the drawing has no C. ZAM is drawn in its own darker grey, here and in the 3D.' }),
    ]);
  };
  /* ---------- 12. the purlin ---------- */
  M.s12 = function () {
    const p = HDG.pur, d = p[1];
    return partSheet('Purlin', 'ASK 150 Hot dip · part 3 of 6', p, 'H', [
      lrow('H', 'Height', 'Lifts the panels by this much', mm(d.H), true),
      lrow('A', 'Top width', 'The panels rest on it', mm(d.A), false),
      lrow('F', 'Bottom flange, each side', 'Bolted to the rafter', mm(d.F), false),
      lrow('L', 'Lip', null, mm(d.L), false),
      lrow('t', 'Thickness', null, d.t.toFixed(1) + ' mm', false),
    ], [
      h('div', { class: 'g', style: { marginTop: '10px' } }, kv('Coating', null, 'Galvalume'), kv('Weight', 'Worked out from the sizes', kgm(p).toFixed(2) + ' kg/m', { gold: true })),
    ]);
  };
  /* ---------- 13. the frame from the side ---------- */
  M.s13 = function () {
    const kt = kit(), f = kt.frame, g4 = g('2x4');
    ui.sheet({ title: 'Frame', sub: 'ASK 150 Hot dip · one frame from the side', tall: true, content: () => [
      art(PF.frameSVG(kt, g4, { w: 372, h: 262, active: 'b' })),
      h('div', { class: 'g', style: { marginTop: '10px' } },
        lrow('a', 'Front column', 'Its length, standing on its plate', mm(f.colFront), false),
        lrow('b', 'Back column', null, mm(f.colBack), true),
        lrow('c', 'Column spacing, front to back', 'Centre to centre, at the base', mm(f.A), false),
        lrow('d', 'Rafter length', null, mm(f.rafter), false),
        lrow('e', 'Rafter before the front column', 'Low end of the rafter to the column', mm(f.D), false),
        lrow('f', 'Rafter top above the column top', null, mm(f.seat), false),
        lrow('p', 'Purlin lines, from the low end', 'At ' + f.E.map(n0).join(', ') + '. Row 1 on lines 1 and 2, row 2 on 3 and 4', f.E.length + ' lines', false),
        lrow('h', 'Side bracing', 'Down the back column · along the rafter', n0(f.side.colDown) + ' · ' + n0(f.side.rafterBack), false)),
      h('div', { class: 'nt gold' }, h('span', { html: '<b>Worked out:</b> tilt ' + g4.tiltDeg.toFixed(1) + '°. With Waaree 580 W (2,278 long) the panels are ' + n0(g4.lowEdge) + ' to ' + n0(g4.topEdge) + ' mm above the roof, ' + n0(g4.pastFront) + ' past the front columns.' })),
    ] });
  };
  /* ---------- 14. a set from above ---------- */
  M.s14 = function () {
    const kt = kit(), g4 = g('2x4'), z = kt.sizes['2x4'];
    ui.sheet({ title: '4 kW set', sub: 'ASK 150 Hot dip · set 3 of 4, from above', tall: true, content: () => [
      art(PF.setSVG(kt, g4, '2x4', { w: 372, h: 300, active: 'bay0' })),
      h('div', { class: 'g', style: { marginTop: '10px' } },
        lrow('n', 'Frames', null, String(z.J.length + 1), false),
        lrow('1', 'Bay 1, column to column', 'Centre to centre', mm(z.J[0]), true),
        lrow('2', 'Bay 2', null, mm(z.J[1]), false),
        lrow('P', 'Purlin pieces on each line', null, z.purlin.map(n0).join(' + '), false),
        lrow('L', 'Lap over the middle frame', null, mm(kt.lap), false),
        lrow('R', 'Rear bracing, one a bay', null, mm(z.rear), false)),
      h('div', { class: 'nt mint' }, h('span', { html: '<b>Worked out:</b> purlin line ' + n0(K.lineOf(kt, '2x4')) + ', ' + n0((K.lineOf(kt, '2x4') - z.J.reduce((a, b) => a + b, 0)) / 2) + ' past each end frame. Places: ' + K.slots(kt, '2x4', 1134) + ' for panels 1,134 wide, ' + K.slots(kt, '2x4', 1303) + ' for 1,303 wide.' })),
      h('div', { class: 'g', style: { marginTop: '12px' } }, kv('Offered in plans', null, null, { sw: true }), kv('Two joined into one table', 'The ends match', 'Allowed')),
    ] });
  };
  /* ---------- 15. the checks, the parts list ---------- */
  M.s15 = function (hero) {
    const kt = kit(), f = kt.frame, g4 = g('2x4'), z = kt.sizes['2x4'];
    const past = f.rafter - (f.D + f.A / g4.cos);
    const gapL = K.geom(kt, '2x4', { L: 2384, W: 1303, T: 35 }, K.CIVIL, 0).rowGap;
    const b = K.bom(kt, '2x4', { panels: 8 });
    const sideLen = Math.hypot(...((() => { const p = g4.at(f.D + f.A / g4.cos - f.side.rafterBack, -f.rafterDeep / 2); return [p[0] - g4.vB, p[1] - (g4.colTopB - f.side.colDown)]; })()));
    const kg = 3 * (f.colFront + f.colBack) / 1000 * kgm(HDG.col) + 3 * f.rafter / 1000 * kgm(HDG.raf) + 8 * z.purlin[0] / 1000 * kgm(HDG.pur) + 3 * sideLen / 1000 * kgm(HDG.side) + 2 * z.rear / 1000 * kgm(HDG.rear) + 6 * 0.2 * 0.2 * 0.005 * 7850;
    ui.sheet({ title: 'Checks', sub: 'ASK 150 Hot dip · every part, the frame and every set', tall: true, content: () => [
      h('div', { class: 'mk-hero' }, h('img', { src: hero.steel })),
      lbl('Checks'),
      h('div', { class: 'g' },
        kv('Every part has its sizes and coating', null, '6 of 6', { cls: 'ok' }),
        kv('The rafter reaches past the back column', null, n0(past) + ' mm past it', { cls: 'ok' }),
        kv('The two rows of panels clear of each other', 'With the longest panel listed, 2,384', n0(gapL) + ' mm apart', { cls: 'ok' }),
        kv('Each set\'s purlins carry its panels', 'Panels 1,134 wide', '6 · 8 · 10 places', { cls: 'ok' }),
        kv('The rear bracing spans each bay', null, '2,440 to 2,575', { cls: 'ok' }),
        kv('2 kW set: purlin of 2,320 on one span', 'To be confirmed by ASK', 'On trial', { cls: 'warn' })),
      lbl('Parts list, 4 kW set'),
      h('div', { class: 'g' },
        kv('Columns', 'C 150×60×15×2', '3 × 1,800 · 3 × 2,400'),
        kv('Rafters', 'C 75×40×15×2', '3 × 4,000'),
        kv('Purlins', 'Hat 70, galvalume', b.purlins[2470] + ' × 2,470'),
        kv('Bracing', 'Side L 32×32×3 · rear C 75 ZAM', '3 side · 2 rear'),
        kv('Base plates, anchors', '200 × 200 × 5 · chemical', '6 · ' + b.anchors),
        kv('Steel', 'Worked out from the sizes', 'About ' + Math.round(kg) + ' kg', { gold: true })),
      h('div', { class: 'acts pad', style: { marginTop: '12px' } }, h('button', { class: 'bt f bl', text: 'Save as Ready' })),
    ] });
  };
})();

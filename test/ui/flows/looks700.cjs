/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved. */
/* 7.0.0: House appearance (js/appear.js, engine/looks.js): the row on a building's card, the ready looks, the colours, the roof floor, the parapet top, a neighbour
   and all of them; windows and doors: none by default, automatic, one by one with a finger. NODE_PATH=/opt/node-tools/node_modules tools/dev/fingers.sh looks700 */
module.exports = {
  name: 'looks700', seconds: 100,
  flow: async (T, { ok }) => {
    const { p, wait, tap, drag, scr } = T;
    const calm = () => p.waitForFunction(() => RP.app.state.res && RP.app.state.res.shade && !RP.app.state.busy && !RP.app.state.shadeDue && !RP.cam.gliding(), null, { timeout: 60000 }).then(() => wait(250));
    // the materials of a building in the 3D view, by their keys; the openings drawn on it and the numbers of the plan
    const keys = (id) => p.evaluate((id) => { const out = new Set(); RP.scene.three.scene.traverse((x) => { if (x.isMesh && x.visible && x.userData.kind === 'block' && x.userData.id === id) for (const m of [].concat(x.material)) out.add(m.userData.key); }); return [...out]; }, id);
    const drawn = (id) => p.evaluate((id) => { const W = RP.app.state.res.W, w = W.by.get(id), O = RP.look.details.openingsOf(w, W); return { wins: O.wins.length, doors: (O.door ? 1 : 0) + (O.doors || []).length }; }, id);
    const numbers = () => p.evaluate(() => { const r = RP.app.state.res; return JSON.stringify([Math.round(r.units), r.count, r.shade.decPanels, Math.round(r.shade.score * 1e4), r.tables.map((g) => [g.base, g.fit.ok])]); });
    const plan = (id) => p.evaluate((id) => { const b = RP.app.state.plan.blocks.find((x) => x.id === id); return { look: b.look || null, open: b.open || null, list: b.openings || [], wall: b.wall || null, undo: RP.app.state.undo.length }; }, id);
    const head = () => p.evaluate(() => { const b = document.querySelector('#tray .selhead b'); return b && b.textContent; });
    const says = (key) => p.evaluate((key) => { const b = document.querySelector('#tray [data-ap="' + key + '"] b'); return b && b.textContent; }, key);
    const press = async (css) => { await p.locator('#tray ' + css).first().click(); await calm(); };

    await p.setViewportSize({ width: 360, height: 780 });
    await T.open('demo=1'); await calm();
    const ids = await p.evaluate(() => { const W = RP.app.state.res.W, on = (k) => { const w = W.list.find((x) => x.kind === k && x.own); return w && w.id; }; return { house: W.house.id, stair: on('mumty'), next: W.roots.filter((w) => !w.own && w.kind === 'neighbour').map((w) => w.id) }; }), H = ids.house, was = await numbers();

    // ---- without a word of the person: no window, no door but that of the stair room, on no building
    const all = await p.evaluate(() => { const W = RP.app.state.res.W; return W.list.map((w) => { const O = RP.look.details.openingsOf(w, W); return O.wins.length + (O.door ? 1 : 0) + (O.doors || []).length; }).reduce((a, b) => a + b, 0); });
    ok('no window and no door is drawn on any building until one is set', all === 0, all);
    ok('the door of the staircase headroom is there', (await keys(ids.stair)).some((k) => /door|wood|leaf/i.test(k)), await keys(ids.stair));

    // (from 26 Dec to build 180 the picture of unevenness was never sent to the graphics chip: every wall was one dead colour, and no test said so)
    ok('the picture of unevenness is on the graphics chip; the joints of the floor are worked out from it', await p.evaluate(() => { const R = RP.scene.three.renderer, t = RP.look.surface.wornTex(); return t.version > 0 && !!R.properties.get(t).__webglTexture && RP.look.surface.TILE['slab-tiles'].least >= 0.3; }));
    // the walls of the duct: upright faces of the house that end at the corners of the opening, at its foot
    const shaft = () => p.evaluate((id) => { const W = RP.app.state.res.W, w = W.by.get(id), h = (w.holes || [])[0]; if (!h) return -1; let n = 0; RP.scene.three.scene.traverse((x) => { if (!x.isMesh || x.userData.id !== id) return; const P = x.geometry.attributes.position, N = x.geometry.attributes.normal; if (!N) return; for (let i = 0; i < P.count; i++) if (P.getY(i) * 1000 < w.z0 + 5 && Math.abs(N.getY(i)) < 0.1 && h.poly.some((q) => Math.hypot(P.getX(i) * 1000 - q[0], -P.getZ(i) * 1000 - q[1]) < 1)) n++; }); return n; }, H);
    ok('the duct has its walls', (await shaft()) >= 12, await shaft());

    // ---- the row on the card, and the tray
    const view0 = await p.locator('#view').boundingBox();
    await p.evaluate((id) => RP.app.select({ kind: 'block', id }), H); await wait(300);
    const row = await p.evaluate(() => { const c = document.querySelector('#tray [data-row="appear"]'), l = [...document.querySelectorAll('#tray .cd small:first-child')].map((x) => x.textContent); return c && { text: c.innerText.replace(/\s+/g, ' '), old: l.filter((x) => /^(Wall colour|Roof finish)$/.test(x)) }; });
    ok('the card of the house has one row under Appearance: its wall and its roof floor', !!row && /^Colours and finishes Cream Cement tiles$/.test(row.text) && !row.old.length, row);
    await press('[data-row="appear"]');
    const tray = await p.evaluate(() => { const n = (c) => document.querySelectorAll('#tray ' + c).length, t = document.getElementById('tray'); return { looks: n('[data-look]'), walls: n('[data-wall]'), edges: n('[data-edge]'), floors: n('[data-floor]'), tops: n('[data-cop]'), open: [...t.querySelectorAll('.setpick b')].map((x) => x.textContent), wide: t.scrollWidth - t.clientWidth, small: [...t.querySelectorAll('.ap button')].map((x) => { const r = x.getBoundingClientRect(); return Math.min(r.width, r.height); }).filter((v) => v < 38).length, cut: [...t.querySelectorAll('.ap span,.ap b,.ap small')].filter((x) => x.children.length === 0 && x.scrollWidth > x.clientWidth + 1 && getComputedStyle(x).display !== 'inline').map((x) => x.textContent), pics: [...t.querySelectorAll('.ap-looks img')].filter((x) => x.complete && x.naturalWidth > 200).length }; });
    ok('House appearance: six styles by their pictures, 14 wall colours, 11 borders, 7 floors, 6 parapet tops, windows and doors three ways', (await head()) === 'House appearance' && tray.looks === 6 && tray.pics === 6 && tray.walls === 14 && tray.edges === 11 && tray.floors === 7 && tray.tops === 6 && tray.open.join('|') === 'None|Automatic|Manual', tray);
    ok('on a phone of 360 px nothing is wider than the tray, no word is cut, every choice is 38 px or more', tray.wide <= 0 && !tray.cut.length && !tray.small, tray);
    const view1 = await p.locator('#view').boundingBox();
    ok('the 3D view keeps its size and is not covered', Math.abs(view1.height - view0.height) < 1 && !(await p.evaluate(() => RP.ui.sheetOpen())), [view0, view1]);

    // ---- a ready look in one tap: seen on the model at once, one step of Undo
    const u0 = (await plan(H)).undo;
    await press('[data-look="south"]');
    let b = await plan(H), k = await keys(H);
    ok('one tap on South Indian: white walls, clay tiles on the floor and on the parapet, one step of Undo', b.look && b.look.wall === 'white' && b.look.floor === 'terracotta' && b.look.cop === 'tile' && b.look.ready === 'south' && b.undo === u0 + 1 && k.includes('wall-white') && k.includes('slab-terracotta') && k.includes('cop-clay') && (await says('style')) === 'South Indian home', [b, k]);
    ok('the staircase headroom has the walls of its house', (await keys(ids.stair)).includes('wall-white'), await keys(ids.stair));
    // the four settings
    await press('[data-wall="blue"]'); await press('[data-edge="maroon"]'); await press('[data-floor="mosaic"]'); await press('[data-cop="cornice"]');
    b = await plan(H); k = await keys(H);
    ok('wall colour, border colour, roof floor and parapet top one by one', b.look.wall === 'blue' && b.look.edge === 'maroon' && b.look.floor === 'mosaic' && b.look.cop === 'cornice' && k.includes('wall-blue') && k.includes('slab-mosaic') && k.some((x) => /^(cop|band)-e-maroon$/.test(x)) && (await says('style')) === 'Custom' && (await says('wall')) === 'Light blue' && (await says('cop')) === 'Cornice', [b, k]);
    for (let i = 0; i < 5; i++) { await p.locator('#btnUndo').click(); await calm(); }
    b = await plan(H);
    ok('Undo five times: the house as it was', !b.look && b.undo === u0 && (await keys(H)).every((x) => !/^wall-(white|blue)|clay|mosaic/.test(x)), b);

    // ---- automatic, then one by one
    await p.evaluate(() => { document.getElementById('tray').scrollTop = 9999; });
    await press('[data-pick="auto"]');
    const auto = await drawn(H), onStair = await drawn(ids.stair);
    ok('Automatic: windows and a front door by the rule', (await plan(H)).open === 'auto' && auto.wins + auto.doors >= 1, auto);
    ok('and the duct still has its walls (in 6.21.0 one looked down it into the hollow house)', (await shaft()) >= 12, await shaft());
    await press('[data-pick="list"]');
    let L = await plan(H);
    ok('Manual after Automatic: the same ones as a list, each to be moved', !L.open && L.list.length === auto.wins + auto.doors && (await drawn(H)).wins === auto.wins && (await p.evaluate(() => RP.app.state.mode)) === 'openings', [L, auto, onStair]);
    await p.evaluate(() => RoofApp.back()); await calm();
    ok('Back: from the walls to House appearance', (await head()) === 'House appearance');
    await press('[data-pick="none"]');
    ok('None takes all of them away, on the staircase headroom too', !(await plan(H)).list.length && (await drawn(H)).wins === 0 && (await drawn(ids.stair)).wins === 0);

    // ---- a finger on a wall: the camera faces the front wall, a tap places a window there
    await press('[data-pick="list"]');
    const e = await p.evaluate((id) => { const w = RP.app.state.res.W.by.get(id), e = RP.geo.edge(RP.plan.wallsOf(w), 0), st = RP.looks.storeys(w); return { a: e.a, d: e.d, n: e.n, len: e.len, st, z0: w.z0, c: RP.cam.state() }; }, H);
    const on = (s, z) => scr(e.a[0] + e.d[0] * s + e.n[0] * 5, e.a[1] + e.d[1] * s + e.n[1] * 5, z);
    const ends = [await on(0, e.z0), await on(e.len, e.z0 + e.st.h * e.st.n)], vb = await p.locator('#view').boundingBox();
    ok('the camera stands in front of the front wall, the whole of it in the view', ends.every((q) => q && q[0] > vb.x && q[0] < vb.x + vb.width && q[1] > vb.y && q[1] < vb.y + vb.height) && ends[1][0] > ends[0][0], [ends, vb, e.c]);
    const f = e.st.n - 1, z = e.z0 + f * e.st.h + 1500, s0 = Math.min(1500, e.len * 0.3);
    await tap(...(await on(s0, z))); await calm();
    L = await plan(H);
    const o1 = L.list[0];
    ok('a tap on the wall places a window there, at the usual sill of its floor', L.list.length === 1 && o1.k === 'window' && o1.i === 0 && Math.abs(o1.s - Math.max(s0, 750)) < 120 && o1.f === f && o1.sill === 900 && o1.w === 1200 && (await drawn(H)).wins === 1, [L.list, s0]);
    ok('it is selected: its numbers and what can be done with it', await p.evaluate(() => !!document.querySelector('.wl.apo path') && document.querySelectorAll('#tray .ap-num .cd').length === 5 && !!document.querySelector('#tray [data-act="remove"]')));
    // dragged along the wall and up
    const a0 = await on(o1.s, z), a1 = await on(o1.s + 1100, z + 350);
    await drag(a0[0], a0[1], a1[0], a1[1], 14); await calm();
    let o2 = (await plan(H)).list[0];
    ok('dragged with a finger: along the wall and up', Math.abs(o2.s - o1.s - 1100) < 160 && o2.sill > 1000 && o2.sill < 1500 && o2.id === o1.id && (await plan(H)).list.length === 1, [o1, o2]);
    // a finger beside it moves the view, not the window
    const cam0 = await p.evaluate(() => JSON.stringify(RP.cam.state()));
    await drag(vb.x + 60, vb.y + 90, vb.x + 130, vb.y + 90, 8); await calm();
    ok('a finger anywhere else moves the view, and no window', (await p.evaluate(() => JSON.stringify(RP.cam.state()))) !== cam0 && JSON.stringify((await plan(H)).list[0]) === JSON.stringify(o2));
    // never past the corner
    const b0 = await on(o2.s, z + 200), b1 = await on(e.len + 900, z + 200);
    await drag(b0[0], b0[1], Math.min(vb.x + vb.width - 4, b1[0]), b1[1], 14); await calm();
    o2 = (await plan(H)).list[0];
    ok('dragged past the corner it ends 150 mm from it', o2.s + o2.w / 2 <= e.len - 150 + 1, [o2, e.len]);
    await press('.ap-sizes [data-size="900x1200"]');
    ok('a usual size by one tap', (await plan(H)).list[0].w === 900);
    if (e.st.n > 1) {
      await press('[data-act="storeys"]');
      L = await plan(H);
      ok('Copy to all floors: one straight above or below on each', L.list.length === e.st.n && L.list.every((o) => o.s === L.list[0].s) && new Set(L.list.map((o) => o.f)).size === e.st.n, L.list);
    }
    let n0 = (await plan(H)).list.length;
    await press('[data-act="remove"]');
    ok('Remove takes the selected one', (await plan(H)).list.length === n0 - 1);
    await p.locator('#btnUndo').click(); await calm();
    ok('Undo brings it back', (await plan(H)).list.length === n0);
    // a door at the ground, by its own tab
    await press('.ap-kind [data-open="door"]');
    await p.evaluate((id) => RP.app.change((q) => { delete q.blocks.find((x) => x.id === id).openings; }, { keepPanels: true }), H); await calm();
    await press('.ap-step button[aria-label="Next wall"]'); await press('.ap-step button[aria-label="Previous wall"]');
    await tap(...(await on(e.len / 2, e.z0 + 1000))); await calm();
    L = await plan(H);
    const gate = await p.evaluate((id) => { const W = RP.app.state.res.W; return RP.look.details.taken(W.by.get(id), W)[0].length; }, H);
    ok('a door on the ground floor', (L.list.length === 1 && L.list[0].k === 'door' && L.list[0].sill === 0 && L.list[0].f === 0) || gate > 0, [L.list, gate]);
    await p.evaluate(() => RoofApp.back()); await calm();

    // ---- a tap on a neighbour goes over to its settings; all neighbours at once; ours is not touched
    const mine = JSON.stringify((await plan(H)).look);
    await p.evaluate(() => RP.views.go({ now: true })); await wait(300);
    await p.evaluate((id) => { RP.modes.appear.tap({ kind: 'block', id }); }, ids.next[0]); await calm();
    ok('a tap on a neighbour: its own settings', /^Appearance, /.test(await head()) && (await p.evaluate(() => RP.app.state.sel.id)) === ids.next[0], await head());
    await press('[data-look="modern"]');
    ok('its look is its own', (await plan(ids.next[0])).look.ready === 'modern' && (ids.next.length < 2 || !(await plan(ids.next[1])).look) && JSON.stringify((await plan(H)).look) === mine);
    if (ids.next.length > 1) {
      await press('[data-pick="all"]');
      const looks = []; for (const id of ids.next) looks.push((await plan(id)).look);
      ok('All neighbours: the same look on each of them, ours as it was', looks.every((x) => x && x.ready === 'modern') && JSON.stringify((await plan(H)).look) === mine, looks);
      ok('next door the paint is quieter: its own material', (await keys(ids.next[1])).some((x) => /^nextWall-white/.test(x)), await keys(ids.next[1]));
    }
    ok('sizes, units and shade are the same after all of it', (await numbers()) === was, [was, await numbers()]);

    // ---- Back: out of the settings to the card, then to the plan
    await p.evaluate(() => RoofApp.back()); await wait(300);
    ok('Back from the settings: the card of the building', (await p.evaluate(() => RP.app.state.mode)) === null && !!(await p.evaluate(() => RP.app.state.sel)));
    await p.evaluate(() => RP.app.select(null)); await wait(200);
    ok('no outline is left on the view', await p.evaluate(() => !document.querySelector('.wl.apo')));

    // ---- a plan made before 7.0.0: its wall colour and roof finish are read as they were
    await p.evaluate((id) => RP.app.change((q) => { const x = q.blocks.find((y) => y.id === id); delete x.look; delete x.openings; x.wall = 'peach'; x.finish = 'oxide'; }, { keepPanels: true }), H); await calm();
    k = await keys(H);
    ok('a plan made before: Peach walls and a red oxide floor as set there', k.includes('wall-peach') && k.includes('slab-oxide'), k);
  },
};

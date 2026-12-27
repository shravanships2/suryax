// SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
/* 7.0.0: the ready looks as data for tiles.py: node tools/look/looks/data.mjs > /tmp/looks.json (what www/js/engine/looks.js says, nothing of its own) */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
const ctx = { console }; ctx.globalThis = ctx; vm.createContext(ctx);
vm.runInContext(readFileSync(fileURLToPath(new URL('../../../www/js/engine/looks.js', import.meta.url)), 'utf8'), ctx);
const L = ctx.RP.looks, S = L.STANDARD, TRIM = [0.75, 0.725, 0.675];
const one = (id, k) => { const t = L.top(k.cop || S.cop); return { id, wall: L.wall(k.wall || S.wall).paint, edge: k.edge ? L.edge(k.edge).paint : TRIM, floor: k.floor || S.floor, paint: L.floor(k.floor || S.floor).paint, layers: t.layers, top: t.fixed ? L.FIXED[t.fixed] : null }; };
const out = L.READY.map((r) => one(r.id, r.look));
// a neighbour without a look of its own: cool grey plaster (look/palette.js, NEXT)
out.push(Object.assign(one('standard-next', {}), { wall: [0.345, 0.359, 0.373], edge: [0.42, 0.43, 0.44], paint: [0.305, 0.314, 0.322] }));
console.log(JSON.stringify(out));

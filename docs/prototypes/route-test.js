/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* The cable routes of the sample site of the app (a row house: neighbours against three walls), by route.js.
   Risers are added by hand here: down the column from the panels, up the wall to the inverter. */
const { route, cable } = require('./route.js');
const site = { house: { poly: [[0, 0], [8000, 0], [8000, 12000], [0, 12000]], top: 6400, par: { h: 900, t: 150 } },
  solids: [[[150, 8950], [3150, 8950], [3150, 11850], [150, 11850]], [[6200, 9000], [7400, 9000], [7400, 10200], [6200, 10200]], [[7000, 800], [7600, 800], [7600, 1400], [7000, 1400]]],
  near: [{ poly: [[-9000, 0], [0, 0], [0, 12000], [-9000, 12000]], top: 12800 }, { poly: [[8000, 1000], [16000, 1000], [16000, 13000], [8000, 13000]], top: 9600 }, { poly: [[-2000, 12000], [8000, 12000], [8000, 23000], [-2000, 23000]], top: 6400 }], step: 250 };
const m = (v) => (v / 1000).toFixed(1) + ' m';
const show = (name, r, rise, runs) => { if (!r) { console.log(name.padEnd(34), 'no way'); return; } const L = r.L + (rise || 0); console.log(name.padEnd(34), 'route', m(L).padStart(7), ' bends', String(r.bends).padStart(2), ' cable', String(cable(L, runs)).padStart(3) + ' m' + (runs > 1 ? ' (' + runs + ' runs)' : ''), ' ', JSON.stringify(r.pts)); };
const t0 = Date.now();
// the inverter on wall 2 of the mumty (its east wall), 1,350 to the foot of its boxes; the meter on the front wall
const invDC = { on: 'roof', at: [3230, 9820] }, invAC = { on: 'roof', at: [3230, 10780] }, meter = { on: 'wall', wall: 0, s: 6800, z: 1500 };
const colB = { on: 'roof', at: [3700, 3811] }, colF = { on: 'roof', at: [3700, 1079] }, la = { on: 'roof', at: [2950, 8870] };
console.log('--- Inverter on the terrace, wall 2 of the mumty');
show('DC   Table 1 to the DCDB', route(site, colB, invDC), 2405 + 1350, 2);
show('AC   ACDB to the meter', route(site, invAC, meter), 1350);
show('E1   structure to pit 1', route(site, colF, { on: 'ground', at: [4000, -1300] }));
show('E2   inverter to pit 2', route(site, invAC, { on: 'ground', at: [6750, -1300] }), 1350);
show('LA   arrester to pit 3', route(site, la, { on: 'ground', at: [1250, -1300] }), 2400 + 1500);
console.log('--- Inverter on the front wall, first floor (4,700) and ground floor (1,500), beside the meter');
for (const z of [4700, 1500]) { show('DC   Table 1 to the inverter at ' + z, route(site, colB, { on: 'wall', wall: 0, s: 6250, z }), 2405, 2); show('AC   to the meter', route(site, { on: 'wall', wall: 0, s: 6250, z }, meter)); }
console.log('--- The front wall not allowed as the way down');
show('AC   ACDB to the meter', route(site, invAC, meter, { avoid: [0] }), 1350);
console.log('ms for 10 routes', Date.now() - t0);

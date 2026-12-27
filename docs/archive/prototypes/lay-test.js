/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* Cables laid by hand on the sample site of the app, joined and measured by lay.js: node lay-test.js
   The points are the taps a person would make. The inverter is inside, on the first floor, on wall 2 (the east
   wall) 6,500 from its front corner, 1,500 above the floor; the DC cable goes along the parapet and down the
   duct; the AC cable along the inside wall, through the front wall and down to the meter board. */
const { make, order } = require('./lay.js');
const site = { house: { poly: [[0, 0], [8000, 0], [8000, 12000], [0, 12000]], top: 6400, floorH: 3200, par: { h: 900, t: 150 }, wallT: 230 },
  // what stands on the roof floor: the mumty, the AC unit (the duct is an opening, not a thing in the way)
  solids: [[[150, 8950], [3150, 8950], [3150, 11850], [150, 11850]], [[7000, 800], [7600, 800], [7600, 1400], [7000, 1400]]] };
const L = make(site), F1 = 3200, W1 = 1, W0 = 0;
const routes = {
  'DC   Table 1 to the DCDB': { runs: 2, pts: [
    { on: 'roof', at: [5880, 3832], rise: 2405 },                               // start: the foot of the back column of Table 1 (2,405 down the column)
    { on: 'roof', at: [7790, 3832] },                                           // tap 1: at the foot of the east parapet
    { on: 'duct', at: [7300, 9300], z: F1 + 2700 },                             // tap 2: the duct; it leaves it 2,700 above the first floor
    { on: 'wall', wall: W1, side: 'in', s: 6950, z: F1 + 1650 } ] },            // end: the DCDB
  'AC   ACDB to the meter board': { runs: 1, pts: [
    { on: 'wall', wall: W1, side: 'in', s: 6050, z: F1 + 1350 },                // start: the ACDB
    { on: 'wall', wall: W1, side: 'in', s: 900, z: F1 + 300 },                  // tap 1: low on the same wall, near the front corner
    { on: 'wall', wall: W0, side: 'in', s: 7400, z: F1 + 300 },                 // tap 2: on the front wall, inside
    { on: 'wall', wall: W0, side: 'out', s: 7400, z: F1 + 300, thru: true },    // Through the wall
    { on: 'wall', wall: W0, side: 'out', s: 7400, z: 1650 } ] },                // end: the meter board
  'E1   structure to pit 1': { runs: 1, pts: [
    { on: 'roof', at: [3700, 1100] },                                           // start: the foot of a front column
    { on: 'wall', wall: W0, side: 'out', s: 4000, z: 300 },                     // tap 1: low on the front wall, outside (the app goes over the parapet)
    { on: 'ground', at: [4000, -1300] } ] },                                    // end: pit 1
  'E2   inverter to pit 2': { runs: 1, pts: [
    { on: 'wall', wall: W1, side: 'in', s: 6050, z: F1 + 1350 },                // start: the inverter's earth, at the ACDB
    { on: 'wall', wall: W1, side: 'in', s: 900, z: F1 + 300 },                  // Follow the AC cable ...
    { on: 'wall', wall: W0, side: 'in', s: 7400, z: F1 + 300 },
    { on: 'wall', wall: W0, side: 'out', s: 7400, z: F1 + 300, thru: true },    // ... to the outside
    { on: 'wall', wall: W0, side: 'out', s: 7100, z: 300 },                     // tap: low on the wall
    { on: 'ground', at: [7100, -1300] } ] },                                    // end: pit 2
  'LA   arrester to pit 3': { runs: 1, pts: [
    { on: 'roof', at: [3700, 3832], rise: 775 + 495 + 2405 },                   // start: the arrester on the purlin; along the purlin, the rafter, down the back column
    { on: 'wall', wall: W0, side: 'out', s: 1200, z: 300 },                     // tap 1: low on the front wall, outside
    { on: 'ground', at: [1200, -1300] } ] },                                    // end: pit 3
  'DC   the same, down the stairs': { runs: 2, pts: [
    { on: 'roof', at: [5880, 3832], rise: 2405 },
    { on: 'roof', at: [3300, 9600] },                                           // tap 1: at the mumty's door
    { on: 'wall', wall: W1, side: 'in', s: 6950, z: F1 + 1650, typed: 12500 } ] },// Typed run: 12.5 m by the tape, down the stairs and across
  'AC   the same, on an inner wall': { runs: 1, pts: [
    { on: 'room', at: [4200, 6050], z: F1 + 1350 },                             // the ACDB on a wall inside that the model does not have
    { on: 'room', at: [4200, 400], z: F1 + 300 },                               // tap 1: where that wall meets the front wall, low
    { on: 'wall', wall: W0, side: 'in', s: 7400, z: F1 + 300 },
    { on: 'wall', wall: W0, side: 'out', s: 7400, z: F1 + 300, thru: true },
    { on: 'wall', wall: W0, side: 'out', s: 7400, z: 1650 } ] },
  'A join the app will not guess': { runs: 1, pts: [
    { on: 'roof', at: [3700, 3832] }, { on: 'wall', wall: W1, side: 'in', s: 6950, z: F1 + 1650 } ] },
};
const m = (v) => (v / 1000).toFixed(1) + ' m', out = {}, ids = ['dc', 'ac', 'e1', 'e2', 'la', 'dcs', 'acr', 'no'];
let k = 0, fail = 0;
for (const [name, r] of Object.entries(routes)) {
  const c = L.cable(r.pts), id = ids[k++];
  if (c.need) { console.log(name.padEnd(34), 'asks:', c.need); if (id !== 'no') fail++; continue; }
  const kinds = {}; for (const g of c.legs) kinds[g.kind] = (kinds[g.kind] || 0) + g.len;
  // every leg that is not typed runs along one axis: nothing diagonal is drawn
  for (const g of c.legs) if (g.kind !== 'typed' && g.kind !== 'ground' && [0, 1, 2].filter((i) => Math.abs(g.from[i] - g.to[i]) > 2).length > 1) { console.log('   not square:', JSON.stringify(g)); fail++; }
  console.log(name.padEnd(34), 'route', m(c.L).padStart(7), ' to order', String(order(c.L, r.runs)).padStart(3) + ' m' + (r.runs > 1 ? ' (' + r.runs + ' runs)' : '         '), ' ', Object.entries(kinds).map(([k, v]) => k + ' ' + m(v)).join(', '));
  out[id] = Object.assign(c, { order: order(c.L, r.runs), rise: r.pts[0].rise || 0 });
}
if (process.argv[2]) require('fs').writeFileSync(process.argv[2], JSON.stringify(out));
console.log(fail ? fail + ' FAILED' : 'all joined as laid');
process.exit(fail ? 1 : 0);

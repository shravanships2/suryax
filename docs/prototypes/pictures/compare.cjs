// SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
// node compare.cjs <old.json> <new.json>: the pictures of pics.cjs whose outline (alpha) or mean colour differ.
const fs = require('fs');
const [a, b] = process.argv.slice(2).map((f) => JSON.parse(fs.readFileSync(f, 'utf8')).r);
const keys = Object.keys(a), alpha = keys.filter((k) => !b[k] || a[k].ah !== b[k].ah), colour = keys.filter((k) => b[k] && Math.max(...a[k].rgb.map((v, i) => Math.abs(v - b[k].rgb[i]))) > 2);
console.log(keys.length + ' pictures; outline differs: ' + JSON.stringify(alpha.map((k) => [k, a[k].ink, b[k] && b[k].ink])) + '; mean colour differs by more than 2: ' + JSON.stringify(colour));
process.exit(alpha.length || colour.length ? 1 : 0);

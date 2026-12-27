/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* Makes lab-bundle.js here: npm install three@0.170.0 esbuild@0.24.0 (in this folder, not kept), then node build-lab.mjs */
import * as esbuild from 'esbuild';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url));
await esbuild.build({
  entryPoints: [resolve(here, 'lab-entry.js')], bundle: true, format: 'iife', outfile: resolve(here, 'lab-bundle.js'), logLevel: 'warning',
  plugins: [{ name: 'global-three', setup(b) { b.onResolve({ filter: /^three$/ }, () => ({ path: resolve(here, 'three-shim.cjs') })); } }],
});

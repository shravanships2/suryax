// Puts the app's pages where the Android build takes them from: build/assets/www.
// The pages are www as they are (the Inter fonts in www/fonts), plus a small version file the app
// shows on its About line, and the Arka connection (js/config.js) when the build machine has it.
//   node tools/build.mjs
import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const roof = join(dirname(fileURLToPath(import.meta.url)), '..');
const assets = join(roof, 'build', 'assets');
const out = join(assets, 'www');

rmSync(assets, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
cpSync(join(roof, 'www'), out, { recursive: true });


function versionInfo() {
  let commit = '';
  try { commit = execSync('git rev-parse --short HEAD', { cwd: roof, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); } catch { /* not a git folder */ }
  return {
    version: process.env.ROOF_VERSION || '5.0.0',
    build: Number(process.env.ROOF_BUILD || 0),
    commit,
    date: new Date().toISOString().slice(0, 10)
  };
}
writeFileSync(join(out, 'version.json'), JSON.stringify(versionInfo()));
console.log('pages ready in', out);

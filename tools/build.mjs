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

// The Arka link (6.0): the address of Arka's database and its publishable key, the same two secrets
// as Arka's own build. Only the project's address is kept, so a pasted path or slash does no harm. The
// publishable key is meant to be inside an app: it opens only what row security allows a logged-in
// person. Without the two the pages keep the empty js/config.js and open without a login.
function arkaLink() {
  let url = '';
  try { const u = new URL(String(process.env.SUPABASE_URL || '').trim()); if (u.protocol === 'https:' && u.host) url = u.origin; } catch { /* not an address */ }
  const key = String(process.env.SUPABASE_PUBLISHABLE_KEY || '').trim();
  return url && key ? { url, key } : null;
}
const link = arkaLink();
// 7.0.0: the app of the branch suryax-next ("SuryaX Test") says so to its pages: its plans have a place of their own in Arka (js/arka.js)
const channel = process.env.CHANNEL === 'next' ? 'next' : '';
if (channel && link) link.channel = channel;
if (link) {
  writeFileSync(join(out, 'js', 'config.js'), '/* Written by tools/build.mjs: the Arka connection of this build. */\nwindow.SURYAX_ARKA = ' + JSON.stringify(link) + ';\n');
  console.log('Arka link: on (' + link.url.replace(/^https:\/\/([^.]{4})[^.]*/, 'https://$1...') + ')');
} else console.log('Arka link: off (no SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY): the app opens without a login');
if (channel && !link) writeFileSync(join(out, 'js', 'config.js'), '/* Written by tools/build.mjs. */\nwindow.SURYAX_ARKA = ' + JSON.stringify({ url: '', key: '', channel }) + ';\n');
console.log('pages ready in', out);

/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* /config.js, written when the site is built: the address of Arka's database and its publishable key (the two Build
   variables; the key is meant for pages, it opens only what the database lets the signed out do), the names of the
   page's own files, and the first question to Arka: the design of the code in the address is asked for while the page's
   scripts still load, which saves a second on a phone. The sitting is noted as page.js notes it. */
import page from '../../page.json';
import { tidy } from '../values';

export const dynamic = 'force-static';

function early(w) {
  var m = /\/d\/([A-Za-z0-9-]+)\/?$/.exec(w.location.pathname), a = w.SURYAX_ARKA, q = new URLSearchParams(w.location.search), c, v = null, s;
  if (!m || !a.url || !w.fetch) return;
  c = m[1].toUpperCase().replace(/[^2-9A-Z]/g, '');
  if (!/^[2-9A-HJKMNP-Z]{10}$/.test(c)) return;
  try {
    s = q.get('staff') === '1' || (q.get('staff') !== '0' && w.localStorage.getItem('stg.staff') === '1');
    if (!s) {
      var k = 'stg.visit.' + c, n = Date.now();
      v = JSON.parse(w.localStorage.getItem(k) || 'null');
      if (!v || !v.id || n - v.at > 1800000) v = { id: w.crypto.randomUUID(), at: n };
      v.at = n;
      w.localStorage.setItem(k, JSON.stringify(v));
    }
  } catch (e) { return; }
  w.SURYAX_EARLY = {
    code: c,
    answer: w.fetch(a.url + '/rest/v1/rpc/design_page', { method: 'POST', headers: { apikey: a.key, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_code: c, p_visit: s ? null : v.id }) })
      .then(function (r) { return r.ok ? r.json().then(function (x) { return x || { none: 1 }; }) : null; }),
  };
  w.SURYAX_EARLY.answer.catch(function () {});
}

export function GET() {
  const key = tidy(process.env.SUPABASE_PUBLISHABLE_KEY);
  let url = '';
  try { const u = new URL(tidy(process.env.SUPABASE_URL)); if (u.protocol === 'https:' && u.host) url = u.origin; } catch (e) { url = ''; }
  const arka = url && key ? { url, key } : {};
  const js = 'window.SURYAX_ARKA=' + JSON.stringify(arka) + ';\nwindow.SURYAX_PAGE=' + JSON.stringify({ path: '/d/', logo: page.logo, sample: page.sample }) + ';\n(' + early.toString() + ')(window);\n';
  return new Response(js, { headers: { 'Content-Type': 'application/javascript; charset=utf-8' } });
}

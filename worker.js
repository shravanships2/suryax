/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* The one script on the host, for the addresses under /d/ only (wrangler.jsonc, run_worker_first): /d/<code> answers with
   the design page, whatever the code: the page itself asks Arka for the design. The picture of the link in a chat needs
   a whole address, so the host is put in front of it here. Everything else is a plain file. */
const PAGE = /^\/d\/[^/]*\/?$/;
const HEAD = {
  'X-Robots-Tag': 'noindex, nofollow',
  'Referrer-Policy': 'no-referrer',
  'X-Content-Type-Options': 'nosniff',
  // the page's own files, Arka, and pictures the page draws itself; it is framed by nobody else
  'Content-Security-Policy': "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data: blob:; connect-src 'self' https:; frame-ancestors 'self'; base-uri 'none'; form-action 'none'",
};
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!PAGE.test(url.pathname) || !['GET', 'HEAD'].includes(request.method)) return env.ASSETS.fetch(request);
    const r = await env.ASSETS.fetch(new Request(new URL('/d/', url), { method: request.method, headers: request.headers }));
    if (r.status !== 200) return r;
    const h = new Headers(r.headers);
    for (const [k, v] of Object.entries(HEAD)) h.set(k, v);
    const out = new Response(r.body, { status: 200, headers: h });
    return new HTMLRewriter().on('meta[data-host]', { element(e) { e.setAttribute('content', url.origin + e.getAttribute('content')); e.removeAttribute('data-host'); } }).transform(out);
  },
};

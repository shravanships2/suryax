'use client';
/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* What the browser asks each time the setup check is opened, exactly as the page of a customer asks: does Arka's database
   answer, and are the functions of the design link in it (request R96 of Arka's log)? They come with a migration of
   their own, so the database can answer and still not know a design. A code nobody has is asked for: "nothing" is the
   right answer. Until 0.2.0 the database was asked while the site was built: that said nothing about today. */
import { useEffect, useState } from 'react';

async function ask() {
  const js = await (await fetch('/config.js', { cache: 'no-store' })).text();
  const a = JSON.parse(/SURYAX_ARKA=(\{[^}]*\})/.exec(js)[1]);
  if (!a.url) return 'values';
  const r = await fetch(a.url + '/rest/v1/rpc/design_page', {
    method: 'POST', headers: { apikey: a.key, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_code: 'AAAAAAAAAA' }), signal: AbortSignal.timeout(15000),
  });
  return r.ok ? 'ready' : r.status === 404 ? 'missing' : r.status === 401 || r.status === 403 ? 'key' : 'error';
}
const LATER = ['wait', 'After both are set'], WAIT = ['wait', 'Checking'];
// what the two rows say, and what to do next
const SAY = {
  wait: [WAIT, WAIT, ''],
  ready: [['ok', 'Yes'], ['ok', 'Ready'], 'Setup complete. Next: this address in App settings, Documents, Design link.'],
  missing: [['ok', 'Yes'], ['no', 'Not set up'], 'The design link is not in Arka\'s database yet. Run its migration there, then open this page again.'],
  values: [LATER, LATER, 'Set both values in Cloudflare (Settings, Build, Build variables and secrets), then run the build again.'],
  key: [['no', 'Key refused'], WAIT, 'The publishable key belongs to another project or was changed. Set it again in Cloudflare, then run the build again.'],
  error: [['no', 'Not reached'], WAIT, 'Check the address in Cloudflare, and in Supabase that the project is not paused.'],
};

export default function Live() {
  const [is, set] = useState('wait');
  useEffect(() => { ask().catch(() => 'error').then(set); }, []);
  const row = (title, sub, [cls, text]) => (
    <div className="row">
      <div className="m"><b>{title}</b><span>{sub}</span></div>
      <span className={'pill ' + cls}>{is === 'wait' || text !== 'Checking' ? text : 'Not checked'}</span>
    </div>
  );
  return (
    <div data-check={is}>
      {row('Arka\'s database answers', 'Checked now, from this browser', SAY[is][0])}
      {row('Design link in Arka\'s database', 'Checked now, from this browser', SAY[is][1])}
      <p className="say">{SAY[is][2]}</p>
    </div>
  );
}

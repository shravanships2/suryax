/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* The address of the design page, before any design is on it: a check of its setup. It says whether the two values
   it needs are set (never what they are) and whether Arka's database answers with them. The page is made when the
   site is built (a static export), so the check is of the last build: a value changed on the host (Cloudflare)
   shows after the next deployment. Each customer's design opens on its own address under /d/ from SuryaX 6.15.2. */

async function databaseAnswers(url, key) {
  try {
    const r = await fetch(url.replace(/\/+$/, '') + '/auth/v1/settings', {
      headers: { apikey: key },
      cache: 'no-store',
      signal: AbortSignal.timeout(6000),
    });
    if (r.ok) return { ok: true, text: 'Yes' };
    if (r.status === 401 || r.status === 403) return { ok: false, text: 'The key is not accepted' };
    return { ok: false, text: 'No answer (' + r.status + '). Is the project paused?' };
  } catch (e) {
    return { ok: false, text: 'Not reached. Check the address.' };
  }
}

function Row({ title, sub, state }) {
  return (
    <div className="row">
      <div className="m">
        <b>{title}</b>
        <span>{sub}</span>
      </div>
      <span className={'pill ' + state.cls}>{state.text}</span>
    </div>
  );
}

export default async function SetupPage() {
  const url = process.env.SUPABASE_URL || '';
  const key = process.env.SUPABASE_PUBLISHABLE_KEY || '';
  const set = (v) => (v ? { cls: 'ok', text: 'Set' } : { cls: 'no', text: 'Not set' });
  let answer = { cls: 'wait', text: 'After both are set' };
  if (url && key) {
    const a = await databaseAnswers(url, key);
    answer = { cls: a.ok ? 'ok' : 'no', text: a.text };
  }
  const done = url && key && answer.cls === 'ok';
  return (
    <>
      <header className="bar">
        <span className="logo"><img src="/stg-logo.svg" alt="ST Green Energy" /></span>
        <h1>Solar design page</h1>
        <p>Each customer's design opens here from the link SuryaX puts in the WhatsApp message.</p>
      </header>
      <main>
        <section className="card">
          <h2>Setup</h2>
          <Row title="Arka's database address" sub="Environment variable SUPABASE_URL" state={set(url)} />
          <Row title="Arka's publishable key" sub="Environment variable SUPABASE_PUBLISHABLE_KEY" state={set(key)} />
          <Row title="Arka's database answers" sub="Checked when the site was built, with the two values above" state={answer} />
        </section>
        <p className="note">
          {done
            ? 'Setup complete. Designs open here from SuryaX 6.15.2.'
            : 'Set both values in Cloudflare (Settings, Build, Build variables and secrets), then run the build again.'}
          {' '}This page is not listed in search engines.
        </p>
      </main>
    </>
  );
}

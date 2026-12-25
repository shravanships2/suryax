/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* /setup: the check of the design page's setup (App settings of SuryaX, Documents, Design link, Open the address). Are
   the two values the page needs set (never what they are; they are read when the site is built, so a value changed on
   the host shows after the next deployment)? Does Arka's database answer with them, and does it know the design link?
   The browser asks that itself, as a customer's browser would (live.js). */
import { tidy } from '../values';
import Live from './live';

export default function SetupPage() {
  const values = [['Arka\'s database address', 'SUPABASE_URL', /^https:\/\/[^/\s]+/.test(tidy(process.env.SUPABASE_URL)), !!tidy(process.env.SUPABASE_URL)],
    ['Arka\'s publishable key', 'SUPABASE_PUBLISHABLE_KEY', !!tidy(process.env.SUPABASE_PUBLISHABLE_KEY), !!tidy(process.env.SUPABASE_PUBLISHABLE_KEY)]];
  return (
    <>
      <header className="bar">
        <span className="logo"><img src="/stg-logo.svg" alt="ST Green Energy" /></span>
        <h1>Solar design page</h1>
        <p>Setup check. Each customer's design opens at /d/ and its code, from the link SuryaX sends.</p>
      </header>
      <main>
        <section className="card">
          <h2>Setup</h2>
          {values.map(([title, name, ok, there]) => (
            <div className="row" key={name}>
              <div className="m"><b>{title}</b><span>Build variable {name}</span></div>
              <span className={'pill ' + (ok ? 'ok' : 'no')}>{ok ? 'Set' : there ? 'No https address' : 'Not set'}</span>
            </div>
          ))}
          <Live />
        </section>
        <p className="note">This page is not listed in search engines. <a href="/d/sample">Open the sample design</a></p>
      </main>
    </>
  );
}

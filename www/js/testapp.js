/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* 7.0.0, SuryaX Test: the next version as an app of its own beside the present one (docs/next/brief.md: "Plans made in the test
   app must never break or overwrite present plans"). Its build writes channel: 'next' into js/config.js; without it this file
   does nothing.
   - Its plans are kept in Arka in a table of their own (suryax_test_*, request R97). A plan of SuryaX is only read: it opens as
     a copy with an id of its own.
   - Its design links stay on this phone: the customer's page on the web is SuryaX's, so a link of the test app does not open
     there. The message says so in its first line; Preview shows the page. The address of the page for the team is not touched.
   - No design PDF goes to Google Drive. */
(function (root) {
  const RP = root.RP, T = (RP.testapp = {});
  T.on = !!(root.SURYAX_ARKA && root.SURYAX_ARKA.channel === 'next');
  T.name = T.on ? 'SuryaX Test' : 'SuryaX';
  /* Arka's functions of SuryaX and those of SuryaX Test in their place */
  T.fns = { roof_plan_save: 'suryax_test_save', roof_plan_get: 'suryax_test_get', roof_plans_mine: 'suryax_test_mine', suryax_lead: 'suryax_test_lead' };
  /* where no address of the customer's page is set yet: one that never opens */
  T.host = 'suryax-test.invalid';

  /* ---------- the design links, on this phone ----------
     The answers are those of Arka's functions (supabase/SCHEMA.md of the ark repository, "The design link"). */
  const LETTERS = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
  let kept = null;
  const load = async () => kept || (kept = (await RP.store.get('test.links')) || { n: 0, rows: {} });
  const save = () => RP.store.set('test.links', JSON.parse(JSON.stringify(kept)));
  const no = (code) => { const e = new Error(code); e.code = code; return e; };
  const of = (id) => Object.values(kept.rows).filter((l) => l.plan_id === id).sort((a, b) => b.rev - a.rev);
  const copy = (l) => JSON.parse(JSON.stringify(l));
  T.links = async function (fn, a) {
    await load();
    const now = new Date().toISOString(), who = (RP.arka.me() || {}).name || '';
    if (fn === 'design_host') throw no('test_app');   // (the team's address stays as it is: what is typed here is this phone's)
    if (fn === 'design_links_of') return of(a.p_plan).map(copy);
    if (fn === 'design_links_mine') return [...new Set(Object.values(kept.rows).map((l) => l.plan_id))].map((id) => copy(of(id)[0]));
    if (fn === 'design_link_make') {
      const p = await RP.store.loadPlan(a.p_plan), mark = (a.p_design || {}).mark || null, was = of(a.p_plan)[0];
      if (!p || !p.lead) throw no('not_found');
      if (was && (was.plan_version === a.p_version || (mark && was.mark === mark))) { was.off = false; if (!was.approved) Object.assign(was, { plan_version: a.p_version, mark }); await save(); return copy(was); }
      let code = 'TEST';
      while (code.length < 10) code += LETTERS[Math.floor(Math.random() * LETTERS.length)];
      const l = { code, plan_id: p.id, lead_id: p.lead.id, lead_code: p.lead.code, lead_name: p.lead.name, rev: was ? was.rev + 1 : 1, plan_version: a.p_version, mark, made_at: now, made_by: who, sent_at: null, sent_by: null, off: false,
        viewing: false, opened: 0, first_opened: null, last_opened: null, seen_at: null, seconds: 0, parts: {}, approved: null, requests: [] };
      for (const x of of(p.id)) for (const q of x.requests) q.done_at = q.done_at || now;
      kept.rows[code] = l;
      await save();
      return copy(l);
    }
    if (fn === 'design_request_done') {
      for (const l of Object.values(kept.rows)) { const q = l.requests.find((x) => x.id === a.p_id); if (q) { q.done_at = a.p_done === false ? null : now; await save(); return copy(l); } }
      throw no('not_found');
    }
    const l = kept.rows[a.p_code];
    if (!l) throw no('not_found');
    if (fn === 'design_link_sent') Object.assign(l, { sent_at: now, sent_by: who });
    else if (fn === 'design_link_off') l.off = a.p_off !== false;
    else if (fn === 'design_link_approve') {
      if (a.p_how == null) l.approved = null;
      else if (of(l.plan_id).some((x) => x.rev > l.rev && !x.off)) throw no('replaced');
      else if (!l.approved) l.approved = { at: now, name: a.p_name || l.lead_name, how: a.p_how, by: who, sign: a.p_sign || null };
    } else if (fn === 'design_page_request') l.requests.unshift({ id: ++kept.n, at: now, name: a.p_name || null, text: String(a.p_text || '').trim(), pin: a.p_pin || null, done_at: null });
    else throw no('not_found');
    await save();
    return copy(l);
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);

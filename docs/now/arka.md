# Arka: the login, the leads, the plans kept in its database

One of the current files of `docs/now/`. Arka is ST Green's CRM: a repository of its own (`shravanships2/ark`), with a database at Supabase, for now only the
**test database `arka-test`**. SuryaX logs in with the Arka login, works on Arka's leads and keeps its plans there. The settings that come from Arka and the Owner's
lock: `docs/now/settings.md`. The design link: `docs/now/customer-page.md`.

## How it works now

- **Login.** Phone number and password of Arka; only a login with **Use SuryaX** opens the app (Arka: People, the person's rights). The login stays on the phone, so the app
  works on a roof with no network. Nobody changes a password in the app: Forgot password asks Shravan. A login switched off in Arka closes the app at the next check
  (at the start, when the app comes back after 10 minutes); the plans stay on the phone.
- **A plan belongs to a lead.** New plan, Select lead: today's visits first, then technical surveys asked of the person, then the next actions. Name, phone, address, city, floors, the
  size asked and the panel come from the lead. A plan without a lead stays on the phone and can be linked later.
- **Saving.** Every change is saved on the phone at once; a plan on a lead then goes to Arka by itself, at most 15 seconds after the first change of a run (the outbox, `sync.out`). With no network it
  waits. Only a change of the plan makes a new version: not the sun's hour on the screen, not an opening (`keyOf`).
- **Nothing is overwritten.** A save says which version it started from; an older one is refused (`stale_version`): this phone's work becomes a second plan on the lead, and Arka's comes back under its own id
  (`conflict`).
- **Another phone.** Plans in Arka (Home, Menu) lists them; a tap brings one. A plan restored from the phone's folder asks Arka first which is newer (`settle`).
- **The design PDF** that was shared goes to Google Drive through Arka's server function `drive`, one file a plan, its link on the lead's page. It needs Arka's Drive connection, which is not made yet; the reason is
  said in Linked lead. The video never leaves the phone.
- **The company's settings** come with the same check: `suryax_me` says whether this login may change them (`manage`) and which version is the newest, `K.check` hands that to `RP.company.meet`, which reads or sends
  them (`settings.md`). A refusal `not_allowed` takes the right from the login on this phone at once (`K.mayNot`).
- **From Arka to SuryaX**: `suryax://plan/<id>` and `suryax://lead/<id>` (the lead's page and its technical survey).

## SuryaX Test, the app beside the present one

Built from the branch `suryax-next` (`channel: 'next'` in `js/config.js`), installed as an app of its own with a folder of its own (Documents/SuryaX Test) and links `suryaxtest://`.

| What | In SuryaX Test |
|---|---|
| Plans | In a table of their own, `roof_plans_test`, by the functions `suryax_test_save`, `_get`, `_mine`, `_lead` |
| A plan of SuryaX | Read only, marked; it opens as a **copy** with an id of its own; opened again, the same copy; changed in SuryaX since, the person picks. An id SuryaX has is refused by the database (`live_plan`) |
| Design links | Kept on the phone. The link in the message does not open on the web, and the message says so in its first line. Preview shows the page |
| Design PDF | Not uploaded |
| Leads, login, company settings | The same as SuryaX: a change by the CEO in SuryaX Test is one for both. Only the address of the design page is not written from here |

It is in `js/testapp.js` (what it does by itself) with a few hooks in `arka.js` (`TEST`) and `linkui.js`. **At go live** the file and its hooks can stay: without the channel they do nothing.

## The functions of the database

All in `supabase/SCHEMA.md` of the ark repository, "SuryaX on the leads" and after it. Staff never write a table; every function takes the person from the login.

| Function | Used for |
|---|---|
| `suryax_me` | The login check: name, Use SuryaX, may change Arka's settings, the page's address, may change SuryaX's settings (`manage`), their newest version |
| `suryax_leads`, `suryax_lead` | The list, one lead's facts with its plans |
| `roof_plan_save`, `roof_plan_get`, `roof_plans_mine` | The plans |
| `roof_plan_pdf_ready`, `_set`, and the server function `drive` | The PDF's link |
| `design_*` | The design link and its page (request R96) |
| `suryax_test_*` | SuryaX Test (R97) |
| `suryax_settings_get`, `_set` | The company's settings (R98) |

**A change in Arka** is made in the ark repository by its own rules (its `CLAUDE.md`, `docs/HANDOVER.md`, `docs/PLAN.md`): a new migration, never an edit of one that was applied; tests in `supabase/tests/run.mjs`; its row in
the request log. A push to its `main` that touches `supabase/` runs the tests and applies the migration to `arka-test`. **Only additions while 7.0 is being tried** (27 Dec). One thread works on that code at a time.

## The code

`www/js/arka.js` (`RP.arka`): `call`, `rpc` (with the refresh of the key), `K.login`, `K.check`, `K.leads`, `K.lead`, `K.pickLead`, `K.apply` (the lead onto a new plan), `K.saved` and `K.flush` (the outbox), `conflict`, `settle`, `K.synced`
(the open plan in Arka now, for the design link), `K.bring`, `K.plansSheet`, `K.leadSheet`. The address and the publishable key of Arka are written into `js/config.js` by the build from the repository's secrets; without them the app
opens without a login (on a computer).

## Traps

- What is private to the phone (`p.shared`, `p.sent`, `summary`) is not part of a version (`bodyOf`): a new mark of that kind must be left out there, or every phone makes versions for nothing.
- Arka's database keeps the keys of a plan in an order of its own: compare plans by `keyOf`, never by their text.
- A plan that gets another id leaves its file in the phone's folder: `RP.backup.forget(old)`, or Home offers it as a plan found on the phone.
- The repository secrets are read by the build only; a wrong address would keep everyone out, so the build tries the link first and releases nothing when it fails.
- `SECURITY`: no key but the publishable one, no password, no customer's name or number in code, tests or notes; test numbers from 98111 00001.

## How to test

- Here: the finger flows `arka` (login to conflict, against a fake Arka that answers as the database does), `build6200` (the link), `testapp700` (SuryaX Test touches nothing of SuryaX).
- The database: `cd supabase/tests && node run.mjs` in the ark repository (1,352 checks): among them, what SuryaX reads is the same to the last letter before and after SuryaX Test is used.

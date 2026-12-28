# Settings: company, plan, phone; the Owner account

One of the current files of `docs/now/` (`CLAUDE.md` has the map). How it works **now**. Every setting with the reason it stands where it does: `docs/next/settings.md`. The story: `docs/archive/handover/app-share.md` (App settings).

## The three places

| Place | Opened from | Whose | Kept in |
|---|---|---|---|
| **Company settings** | Home, Menu | The CEO alone (right `suryax.manage`); everyone else reads them, "Set by the company" | Arka, one body with a version; the last copy on each phone |
| **Plan settings** | The plan's menu | Whoever works on the plan | The plan |
| **Phone settings** | Home, Menu | The person with the phone | This phone, never sent |

In each the common ones stand in front, the rest under **More**. The same setting is never in two places. A switch or a choice is kept with its tap; a page of text (Company, Additional notes, Next steps) as it is closed; only the page's address has a Save.

- **Company settings**, in front: Company, Design link, Design PDF and video, Structure types, Panel models, Cities, Defaults for new plans. Under More: Column spacing, Inverters, Clearances, Sun and generation, Electrical layout. **Pending setup** stands
  first for the CEO while something is not set: column spacing not confirmed, no page address, cities without units per kW.
- **Plan settings**: Parapet clearance (also a cell of the Solar tab), Clearance around objects (both the plan's own: None until one is typed, then kept by every table, `solar-structure.md`; for a site-cut structure the company's value stands until then), Empty slots, Measurement tolerance, Notes and approval page, Electrical layout; under More the other clearances, and to read: Shade check hours, Units per kW. Where
  a value is not the company's of today, **"Company: 300 mm"** stands under it and one tap takes it.
- **Phone settings**: the person and Log out, City for new plans, Feet beside mm, Keep the screen on, High contrast; under More: House position locked, Eye height, 3D quality, Guide mode, Backup folder, Videos and design PDFs, Device check, Open-source licences.

## What a changed company setting reaches

| | Which |
|---|---|
| **Read fresh**, also for a plan that is there | Company details and logo, notes, approval page, tolerance, what the PDF and the video show, the page's address and next steps, what is offered (availability), inverters, cable to order |
| **Kept in the plan** from the day it was made (`plan.rules`; `PL.RULES`, `PL.pin`) | The six clearances and empty slots, shade check hours, parapet thickness, units per kW a year of its city |
| **New plans only** | Structure type, panel, civil block, column extension, floor and parapet height, Electrical layout |

A plan from before 7.0 has no `rules`: it goes by what its phone had on the day of the update (`S.before`) and writes that down with its first change. A plan's own tolerance and approval page are in `plan.own`.

## The Owner account

The server's side is in Arka's test database (`arka.md`): `suryax_me` answers `manage` and `settings_version`; `suryax_settings_get(p_have)`; `suryax_settings_set(p_body, p_base, p_app)` refuses `not_allowed`, `invalid_value`, `too_big` (2 MB), `stale_version`.
**The lock is on the server**; what the app greys out is for the person.

- **Every phone** asks at the login, at the start, when the network is back and when it is taken up after ten minutes; the body comes only when it is newer. The last copy and the login have no end: a phone without a network works with them for as long as it takes, a week as a day. A login that may not change them gets the company's values back
  with every save (`company.js`, `guard`).
- **The Owner's phone** sends a change by itself 6 s after the last one, or as the settings close or the phone is put away: a run of changes is one version. Without a network it waits. When another phone's version came in between, "Company settings differ" lists
  every setting that differs with both values (`T.lines`), before anything is written.
- **The first time** (no version in Arka) his phone's settings are offered once on Home; nothing is written without his tap. Until then every phone works with its own.
- The page's address goes to Arka by its own way (`design_host`, right `settings.edit`); SuryaX Test never writes it.

## The code

| What | Where |
|---|---|
| The three places, what each part shows, the comparison, the first offer | `www/js/settings.js` (`RP.settings`), `www/css/settings.css` |
| What is the company's (`PARTS`), the copy, sending, reading, the clash | `www/js/company.js` (`RP.company`) |
| Rows, switches, More, read only sheets (`sheet({ company: true })`, `[data-go]`) | `www/js/ui.js` |
| Structure types and column spacing; panel models and inverters; company, notes; next steps; music | `structui.js`, `kitui.js`, `doc.js`, `linkui.js`, `video.js` |
| Every default; the rules a plan keeps; which a plan is worked out by | `engine/plan.js` (`SETTINGS`, `RULES`, `pin`), `engine/cities.js` (`settings`) |
| Settings of an older version brought to today's | `app.js`, `A.upgrade` |

## Traps

- **A new setting belongs to one of the three places**: the company's stands in `RP.company.PARTS`, or it never leaves the phone; `test/company700.test.js` fails for one that is in neither list. One that decides where a table may stand goes into `PL.RULES` too.
- **A screen that shows a rule reads `A.PS()`, not `A.S`**: the plan may keep another value.
- The settings of a phone are saved: a new default reaches no phone that has the app already unless `A.upgrade` moves it and `SETTINGS.version` goes up. The body in Arka carries its version and goes through the same steps.
- `walkway` is read by nothing and must stay in `SETTINGS`: the mark of every design that was sent counts it.
- A login that loses the right while its phone has no network keeps it on that phone until it is online again (a login that never had it is locked with or without one): what it changes there never reaches Arka.
- Never write a password, a key or the page's real address into a default: the repository is public.

## How to test it

`test/company700.test.js`; the finger flows `owner700` (one Owner, one employee, the server's refusals), `panels`, `build6142`, `build6160`, `build6175`, `build6200`. By hand: `OWNER=1 node tools/dev/hand.cjs start`.

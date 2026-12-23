# SuryaX: Solar Roof Planner, handover

Everything needed to continue this app from a new thread. **This file is read first**: what the app is, who it is for,
how the owner wants the work done, where everything is, how to work on it, where the app stands **now**, and the **map**
of the rest of the handover, which lives in `docs/handover/` in files small enough to read whole (each under about
20,000 tokens). Until version 5.4 the app was called **Roof Planner**. Until 5.5.0 its code lived in the `ark` repository
(branch `roof-planner`, folder `roof/`); since 7 Dec 2026 it has a repository of its own, **`shravanships2/suryax`**,
with its history. The Android application id keeps the old name. Until 6.11.0 this handover was one file of 326 KB;
since 6.12.0 it is this file and the files of the map (Bharat, 10 Dec 2026: "make some solution for this in the next
build with proper handover document that next claude can continue smoothly").

## Now

Version **6.18.2**, build 160 (24 Dec 2026; **build 159 failed one check on the build machine and was not released**, `traps-2.md`; the notes of the work say build 159): **his first feedback on the run, built at once** (24 Dec, 02:28 and 03:28, `decisions-3.md`): the design PDF and the video shared together go as two messages (WhatsApp had sent the message alone), a short message goes with the PDF, the video or both (`R.shareText`), behind a switch **Send message** that is on each time, its contact a company setting (App settings, Company, Design queries), View layers and the Solar tab's table have room on a phone of 360 px (`app-home.md`; open points 513 to 524). **Asked with it and not built: the Owner's account** (company settings for the CEO alone, accounts from his login, a plan limit): 6.18.3, Arka first, his answers to 521 to 523 (`docs/build-notes.md`, 10.4). Builds 157 and 158 (23 Dec) ended the eleventh paper's run (154 to 156 were not released). **The run is complete.** Repository
`shravanships2/suryax`, branch `main`. On 11 Dec, about 16:54, he made the repository **public for a few hours** so that
GitHub runs the builds free while his billing is blocked; on 17 Dec: "we'll make it public for sometime and then
private" (`next.md`). It is public now.

- **The eleventh paper was built in one run, on his word of 23 Dec, 14:40** ("for now do the d-two tone coz it's
  going with the theme now build the next version with these updates the ui and all things you just proposed this and
  before this"; `decisions-3.md`): `docs/home-structures-proposal.md` (structures named by their height with their
  availability, Home, Owner and Staff, existing panels as panels, objects and Mounting, the tab icons in style D ·
  Two-tone, motion). Each build tested and released by itself (`v<version>-build-<n>`), the next pushed only after
  the release of the one before; no question on the way, Claude's pick where the paper left a choice, as an open point
  (`open-4.md`, from 487; `open-5.md`, from 501), his to change. **`next-3.md` holds his test of each build;
  `app-home.md` holds each build as built; `docs/build-notes.md`, section 10, what was learnt.** What he saw:
  Claude artifact "SuryaX proposal 11: live prototype", https://claude.ai/artifact/7mZ6kB9XYJCP1iZ274vmfV, and the
  canvas "SuryaX proposal 11: Home, structures, icons, motion", https://claude.ai/artifact/H5JTRtuV2JApjXvsqPKh9f.

  | Build | Version | What | Open points |
  |---|---|---|---|
  | 152 | 6.18.0 | **Structures by their height**: "ASK 6 × 8 ft · HDG" and "· ZAM"; the groups Elevated, Low, Site-cut; availability In stock, To order, Not offered on each type, each site-cut size and the column extension; Solar, Structure as one row a product with its coatings as a choice; Column extension in place of Column height adjustment. **Existing panels on the customer's own house drawn as panels**, with the tag "Existing · 6 panels" in the Plan view. **The icons of the tabs two-tone** | 487 to 493 |
  | 153 | 6.18.1 | **Home**: the greeting, Sun today (sunrise, solar noon, sunset and the sun now, over the place of App settings), Today, Plans as one list with a search, the filters All, Draft, Ready, Shared, Not linked and the picture of each plan's own model; a lead with several plans one row that opens; the person's initials and the sync state in the head. **Motion**: the opening on a cold start; the mark of work in progress (roof, sun, page, film) in place of every spinner | 494 to 500 |
  | 157, 158, 160 | 6.18.2 | **Objects**: the Add sheet in six heads (Rooftop structures, Rooftop services, Use of the roof); Desert cooler, Vent pipe, Antenna mast, Pipe run, Rainwater outlet (a civil block keeps 300 mm from it), Column stub, Walkway, Lift room, Masonry tank; Pots is Planters. **Overhead power line**: no table under it or nearer beside it than the horizontal clearance of the CEA safety regulations of 2023 (**his electrical contractor to confirm: 501**). **Mounting** of an AC unit, a cooler, a dish, a mast: On the roof, On the parapet, On a wall face. **Build 158**: the picture of an object starts from a picture emptied by a drawing (on the build machine's emulator each picture kept three quarters of the ones drawn before it, since 6.17.1: 512). **Build 160** (159 not released): the share of the PDF and the video, its short message, the switch Send message, room at 360 px | 501 to 524 |
  | not here | 6.18.3 | The Owner's account: company settings for the Owner alone and kept in Arka, Team (new account, Active, SuryaX access), a plan limit (24 Dec, 03:28). Arka first (477, 520 to 523) | |

- **Before it, the redesign in six builds, 6.17.0 to 6.17.5** (builds 144 to 151; 145 and 149 each failed one check
  on the build machine and were not released), on his word of 23 Dec, 03:25 ("build"), from the eighth, ninth and
  tenth papers: 6.17.0 the layout without commands and the Solar tab; 6.17.1 the words and the icons; 6.17.2 Models
  1; 6.17.3 Training; 6.17.4 the larger 3D view and the measurement run; 6.17.5 Home by today's visits. Each build's
  row: `versions-3.md`; as built: `app-redesign.md`; open points 401 to 474; his test of each: `next-3.md`. Not built
  in that run: company settings from Arka (373, 473), Practice mode, Models 2. **Nothing of either run was measured
  on a phone.**
- **The STG project** gets the files a build changed after each build; the lines under the map say which copies are
  current and which are older. The repository is always the current copy.
- **Before those**: **6.16.0** (build 143, 22 Dec) Best position, the Sun map, tables of 4 to 20 panels, Column spacing,
  the units by kW x 1,310, the shade by the half cells, the Sun tab made new, the facing by the sun (345 to 366).
  **6.15.1** (139) the quiet guide, the module's back, the trade's words, Design page address (335 to 343). **6.15.0**
  (138) look A, nine worked examples, the sample site (325 to 334). **6.14.3** (137) guides and samples S1 to S8
  (313 to 324). **6.14.2** (136) every card in one order, Structure types, App settings in five groups (296 to 308).
  **6.14.1** (135) things stay on the roof, true steel sections (274 to 290). **6.14.0** (134) the roof measured inside
  the parapet, tables named by panels. Each version's row: `versions-2.md`; from 6.17.0: `versions-3.md`.
- **Releases**: the release's title and the APK's name carry the version and the build
  (`SuryaX-6.18.2-build-160.apk`), and from 6.15.1 the folder `web/` as `SuryaX-design-page-6.18.2.zip`. `test-latest`
  is the newest build; from 6.17.0 each build also stays under its own tag, `v<version>-build-<n>` (6.17.0 to
  6.17.5: 144, 146, 147, 148, 150, 151; 6.18.0: 152; 6.18.1: 153; 6.18.2: 157, 158, 160). Android
  installs an older build only after the app is removed from the phone.
- **The papers of 11 to 16 Dec** (each proposed; nothing of them is built but 6.14.1 to 6.16.0; his messages with his own words
  are in `decisions-2.md`): `docs/look-accuracy-proposal.md` (11 Dec: the 3D look and the accuracy of measuring and
  shade, as a hard critic), `docs/look-design-proposal.md` (11 Dec, 21:40), `docs/look-real-proposal.md` (12 Dec),
  `docs/best-of-proposal.md` (13 Dec: what Aurora Solar, OpenSolar, ARKA 360 and Reslink say they do, twelve things
  worth taking, B1 to B12), `docs/fixes-plan-proposal.md` (15 Dec, the fifth: his test of 6.14.0, each fault traced),
  `docs/flow-pdf-proposal.md` (16 Dec, 00:28, the sixth: the flow of the app, the design PDF as a customer design and
  a site sheet, Approve the design, the look with every part real, accuracy checked again),
  `docs/critic-proposal.md` (16 Dec, 01:42, the seventh: 6.14.0 walked through with every tap counted, twelve
  proposals, the quiet guide, the customer's PDF as 8 pages, the design page for his Next.js, samples S1 to S12 and
  guides H1 to H10). **`docs/build-notes.md`**: every coming version with its scope, data, functions, numbers, tests
  and what counts as done. **Code from the build notes.**
- **Decided by him in those days**: the 3D look is the architect's (look A: ours in colour and as it is made, the rest
  white); the worker stays in colour; no windows on the neighbours; the sun's path kept; the PDF's side view as 6.14
  draws it; the terms of the fifth paper everywhere; back to back is front to front (22 Dec: the trade's terms, **frame span** and **bay spacing**); the annual shade analysis and the
  Project details table stay in the customer's PDF, the Roof dimensions page by a tick; nothing about done and missing
  on the working screen (the guide made quiet); the site sheet after the booking; a copy for approval and a signed
  copy, the paper site assessment form kept, signing on the phone optional; New structure type from scratch or from a
  copy; the 4-panel table offered, also in ZAM; galvalume without a note; no photo of the house yet; the units by
  SolarSquare's formula, not from the weather (22 Dec). Two notes for the Arka thread (he likes SuryaX's look; Arka's Roof
  design section to be reworked) are in the STG project's memory.
- **16 Dec, 14:45**: a design is approved **with the booking**; one row "SuryaX design: version, code" in the next print
  of his form; **the design page automatic** from its first version (Arka's database as the store, Netlify's free plan
  as the host, the Next.js project in `web/` with `netlify.toml` at the root; a starter page there checks his setup);
  **his word to build 6.14.2** (open points 292 to 295).
- **17 Dec, 17:10**: the design page as he means it: he sets up the site, the source is `web/` (Netlify builds it
  from the repository), **the domain in App settings, Documents, Design page address** (or given to Claude), the app
  makes each link; the setup check is a screenshot of the address; Arka's code is free; his types' sources confirmed
  (296); a mumty over the walls below (274, built); no wall numbers on a house merely picked (280); **his word to build
  6.14.3** (open points 309 to 314).
- **17 Dec, 21:07**: the design page needs nothing built by him (`web/` is the Next.js project; Vercel's free plan is for
  non-commercial use only, Netlify's free plan allows business sites: open point 325); 315 confirmed; the worked examples
  and the sample house to show what the app does, planned into 6.15.0 and built; **his word to build 6.15.0**.
- **17 Dec, 22:46**: he likes look A as the board drew it; the module's back must not look like a plain (mono) backsheet;
  the terms professional; the domain typed in App settings; how to download the web folder alone; **his word to build
  6.15.1** (open points 339 to 342).
- **18 to 22 Dec, the design page's host**: Netlify failed him three times (the permalink 404 after the repository was linked);
  **Cloudflare Pages** in its place. The page as a static export waits on the branch `web-static`, **pull request 1, not merged,
  not approved**; his steps are sent (project `suryax-design`, branch `main`, root `web`, build `npx next build`, output `out`,
  variables `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `NODE_VERSION` 22). His answers for 6.15.2: links on arka-test for
  testing only, links never expire, a changed plan keeps the old version on the old link and Share offers a new one.
- **22 and 23 Dec, the three papers of the redesign** (his words in `decisions-2.md` and `decisions-3.md`): "im not liking
  the ui/ux experience of the best position like its just confusing using auto layout or best position ... propse me the
  ui/ux redesign first"; "no ai slop terms proper terms professional all over the ui and no ai slop ui too professional
  ui"; "yes to all the proposed ui till yet"; "more steel ... we don't need to worry more about that for now"; "the icons
  of the app they look like ai slop icons". **The eighth, `docs/ui-redesign-proposal.md`** (boards 1 to 8, agreed): a
  standard for words and screens (its section 2), Layout without commands, Layout options and Size comparison by result,
  a tray that lowers, a measurement run, Home by today's visits, a table of terms. **The ninth,
  `docs/solar-training-proposal.md`** (boards 9 to 13): the rule of Auto layout without steel, the Solar tab whole, the
  icons (Material Symbols Rounded, seven trade icons, objects by their picture), Training with nine sample plans and six
  guides. **The tenth, `docs/models-proposal.md`** (boards M1 to M3): trees with leaves, palm, water heater, dish, AC,
  pole, the road. Boards: the canvas "SuryaX UI redesign proposal", https://claude.ai/artifact/URovDbnJSNmReFJ2keNoHA,
  `docs/ui-redesign/`, `docs/models/`.
- **After this run**, on his word: **6.15.2** the design link, after his Cloudflare setup ("we'll do design link
  after setting up cloudflare workers") and his yes to pull request 1; **6.16.1** the design PDF and the approval;
  Presentation; Models 2; approval on the link, the agreement signed in Arka, Hindi, money.
- **Waiting for Bharat**: **his test of build 160** (`next-3.md`: the PDF with its message and the video after it in WhatsApp, whether the video follows by itself, the words of the messages, the switch, Design queries; 513 to 524) and **his answers on the Owner's account (521 to 523)**; his tests of 6.18.2, 6.18.1 and 6.18.0 (`next-3.md`: the new objects and their sizes,
  Mounting, the outlet's 300 mm, **the power line's rule read by his electrical contractor (501, 502)**; the opening,
  Home, the search and the filters,
  the pictures of the plans on his phone, the mark of work in progress; the names of the structures, the availability,
  the existing panels, the tab icons; open points 487 to 512); his tests of 6.17.5 to 6.17.0 (`next-3.md`), above
  all how the 3D view moves with trees in leaves on his phone and on the team's oldest (432), how the view moves
  when the tray is lowered (457, 458), how long a layout and
  Size comparison take (403, 409), the pictures of the kinds after an update (424) and of the sample plans (449); the
  wall colours (436); the nine households (388, 444); **the texts read**: the six guides (`training-6.17.3.md`) and
  the changed texts (`words-6.17.1.md`, `words-6.17.1-2.md`); his word on Claude's picks (401, 402, 404 to 408, 417,
  418 to 474), first of all what a site visit of today is (468) and whether Next may keep a number that was not typed
  (461); what he means by "wall which can be added on a wall or anywhere" (413); his tests of
  6.16.0 to 6.14.1 (`next-2.md`);
  his column spacing typed in App settings; ASK's word on joined tables (345); **his Cloudflare setup** and his yes to
  pull request 1; the generation figures of three of his plants (363); one number for the units in SuryaX and in the
  Quote Maker, 1,310 or 1,533 (356); the sixth paper's section 10 (241 to 262); open point 318; the repository back to
  private and GitHub's billing put right; the fourth paper (211 to 220); the measurements of 162 to 176.
- **Not to start without his word**: anything in the Electrical layout (10 Dec, 19:13: "don't focus on the electrical
  section or wiring section"), the Roof outline editor, the Order (PO), site-cut structures in the Structures form,
  6.15.2, 6.18.3 (asked for on 24 Dec, 03:28: Arka's change and his answers 521 to 523 come first), and every version after the three of this run: each starts on his "build the app" ("note these things for now
  don't build"; 13 Dec: "propose these things again"; 15 Dec: "don't code just yet"; 22 Dec: "propse me the ui/ux
  redesign first"). **Pull request 1 (`web-static`) is not approved for merging.**

## 1. What it is

A phone app (Android) for ST Green Energy, a rooftop solar installer in Agra. The site executive stands on
the customer's roof, builds the house and everything around it as blocks in 3D with sizes in millimetres,
lets the app place the panels on the company's prefabricated structure, sees the sun and the shade worked
out from the geometry, and shares a design document (PDF) from the phone.

The goals behind it, in the owner's words: the business should run on systems, not on people; and the
customer experience must beat SolarSquare at every stage. For this app that means:

1. A semi-trained employee makes a correct plan in 5 to 10 minutes, on the phone, with no network.
2. The model looks like what will be built: the real steel, real heights, real shadows.
3. The app says before anyone promises a size whether it fits, with the reason and the mm.
4. The customer gets a design document better than SolarSquare's: every view, to scale, with shade shown.
5. (6.0) One record: each plan belongs to a lead of Arka, is made by a person with an Arka login, and is
   kept in Arka's database as well as on the phone.

The app's name is **SuryaX: Solar Roof Planner** (7 Dec 2026). For now no screen of the app shows the name
(section 10, 7 Dec 00:20). It appears under the icon on the phone ("SuryaX"), in the one credit line on
page 1 of the design PDF ("SuryaX Solar Roof Planner, Developed by Shravan Chaudhary"), in share texts and
on the release. ST Green Energy stays the company in the app and on the document. App settings, at its
foot: "Version X, build N. Developed by Shravan Chaudhary." Copyright header on every file.

## 2. The owner and how he wants the work done

Bharat Tyagi, founder. He tests every build on his phone and sends feedback in plain, fast messages. On
7 Dec 2026 he wrote "im shravan so i already have my admin account of this app": he signs as Shravan
Chaudhary, the CEO, whose Arka login has the Owner role (Arka's notes, R52, say the same). He is SuryaX's
admin: he makes the accounts, nobody else.

- Reply in the language of his message. Concise, structured, practical. Tables and short lists.
- **Never an em dash or an en dash** anywhere: replies, app text, code comments, docs, commit messages.
- Challenge his ideas honestly. Ask when something is unclear. "Don't hallucinate": a number that is not
  measured or given is marked as an assumption and listed under open points.
- Staff are semi-trained: everything must work on a phone, with few taps, in simple words.
- **App headings and labels are professional terms** (he rejected "Panels we fit"). No cute or filler lines.
  7 Dec, 14:52: "use proper terms professionals terms all across the apps": Synced, Sync pending, Sync
  failed, Linked lead, Select lead; not "Send to Arka", "Pick the lead", "Not sent" (section 9). He has asked
  eleven times between 6 and 22 Dec (the decisions files: 6, 7, 9, 10 three times, 11, 15, 17, 22 twice); 22 Dec, 22:32: "no ai slop terms proper terms professional all over
  the ui and no ai slop ui too professional ui". **The plain sentences of these notes are for the notes only.
  A screen takes terms of the trade** and data, never a sentence in this register ("Undo brings it back", "what
  it stands on", "placed by hand"): the standard proposed in `docs/ui-redesign-proposal.md`, section 2, and its
  table of terms, section 6.
- **What can happen by itself, happens by itself.** A button that asks the person to do the app's own work
  ("Send to Arka now") reads as a fault: "shouldn't it happen automatically?". A status says what the app
  did; a button shows only when something failed.
- **Nobody changes their own password** (7 Dec, 14:52): only Shravan, the CEO, sets passwords, in Arka's
  People. No app asks anyone to choose one.
- Never make the 3D working window smaller. Keep the screens simple.
- All measuring in mm, with feet shown beside. Structure widths in mm in every document.
- Units a year and savings always carry an asterisk and a clear estimate note.
- Leg counts of site-cut structures are not shown (not accurate). Kit columns are exact and are shown.
- He wants the solution written and agreed before large changes, then "build the app".
- The site assessment form is **not** part of the app: he prints his own format as a book.
- He rejects work that looks machine made. He likes a glossy finish with real depth (the "Sunlit" look of
  the ST Green logo work) and word logos like the S7 logo.

## 3. Where everything is

| What | Where |
|---|---|
| Source | GitHub **`shravanships2/suryax`**, branch `main` (private). Until 5.5.0 the code was in `shravanships2/ark`, branch `roof-planner`, folder `roof/`, now frozen. Arka, ST Green's CRM, is the `ark` repository: SuryaX's tables and functions in Arka's database are made there (`supabase/migrations`), by Arka's rules. |
| Build | `.github/workflows/suryax.yml` (workflow "SuryaX"), runs on every push to `main` except Markdown, `docs/` and `design/`: engine tests, finger tests, Android build, release, emulator pictures. `ROOF_VERSION` in that file is the version. The build number is the run number plus 100 (Android updates only to a higher number; the last build from `ark` was 25). A commit message with `[skip ci]` builds nothing. Secrets of the repository: `ARKA_KEYSTORE_BASE64` and `ARKA_KEY_PASSWORD` (the ST Green signing key, the same as Arka's), and from 6.0 `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` (Arka's database address and its publishable key, the same as Arka's build; `ARKA_SUPABASE_URL` and `ARKA_SUPABASE_ANON_KEY` are read too). Without all four nothing is released (a warning on the run says which). The build also tries the link first (the login server answers to the key, the SuryaX functions are in the database) and releases nothing if it fails: a wrong link would keep everyone out. This session cannot read the secrets: the run's warnings tell. |
| Arka's side | The ark repository: `supabase/migrations/20261207100000_suryax_roof_plans.sql` (request R94 of Arka's log: the right `suryax.use`, the table `roof_plans`, the functions `suryax_me`, `suryax_leads`, `suryax_lead`, `roof_plan_save`, `roof_plan_get`, `roof_plans_mine`), described in Arka's `supabase/SCHEMA.md`, "SuryaX on the leads", tested in `supabase/tests/run.mjs`. Applied to `arka-test` on 7 Dec 2026 (Database workflow, run 47718856279). Arka has no live use yet: everything runs on `arka-test`. Request R95 (7 Dec, 2:52 pm), `20261207150000_coordinator_and_roof_design.sql`: the role named Project Coordinator and its person Rajkumar; site access (the technical surveyor) in `suryax_leads` (`survey_at`), `suryax_lead` (`survey`, `works`), `roof_plan_save`, `roof_plan_get`, `roof_plans_mine`; the PDF's link (`roof_plan_pdf_ready`, `roof_plan_pdf_set`, columns `pdf_file`, `pdf_version`, `pdf_by`). The server function `drive` takes the PDF (`drive?action=roof_pdf&plan=<id>&version=<n>`, the PDF as the body) and gives it to Arka (`roof_pdf_get`); `staff-admin` makes standing passwords. Arka's app: `app/lib/modules/leads/roof_design.dart` (the Roof design section, the PDF page, `suryax://` links). |
| Test build | Releases page of `suryax`, tag `test-latest`, titled **SuryaX <version>, build <n> (latest test build)**, file `SuryaX-<version>-build-<n>.apk` (from build 132, the first released so; to build 126: title SuryaX (phone): latest test build, file `suryax-android.apk`). Bharat downloads it there himself. Builds up to 5.5.0: the `ark` repository's release `roof-test-latest`. |
| Design page | `web/`: a Next.js project (16.5.2) for the customer's design page, hosted on Netlify under his account (`netlify.toml` at the root sets the base `web`, the command and Node 22; the app's GitHub build ignores both). Environment variables in Netlify: `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`. Until 6.15.2 it holds the setup check at `/` (the two values set, Arka's database answers; never their values). Run here: `cd web && npm install && npm run dev`. From 6.15.1 its address is typed in App settings, Documents, Design page address (`S.designPage`), and every release carries the folder as `SuryaX-design-page-<version>.zip`. |
| Emulator pictures | Branch `shots`, from the screens listed in `tools/screens.txt`. Since 6.2 also what the app wrote to the folder on the emulator (`folder/SuryaX`: the plan's copy and the short video made by the real encoder). |
| Design docs | `docs/arka-link-solution.md` (7 Dec 2026: SuryaX on Arka's database, the ST Green ID from the lead, plans kept in Arka and in a folder on the phone, the Order (PO), the repository of its own; steps A and B built in 6.0, section 8 there), `roof/docs/blocks-solution.md` (version 5.0), `roof/docs/structure-solution.md` (5.1: kit, Draw, fit, document design). The Claude project holds copies as `claude/roof-planner-blocks-solution.md` and `claude/roof-planner-structure-solution.md` (the second as of 5.1.1; the file here is the newer one). **`docs/outline-electrical-solution.md`** (9 Dec 2026, proposed, not built: 1 the Roof outline editor with the compass reading first; 2 Electrical layout, laid by hand, optional on a plan, with Inside view, See-through and Wall view (the first proposal, cable routes worked out by the app, was dropped the same day: its 2.13); 3 the looks of the 3D model; 4 the camera; 6 the UI check; 8 the questions for Bharat; the project's copy is `claude/suryax-outline-electrical-solution.md`), with its trials in **`docs/prototypes/`** (`sketch.js`: a finger stroke to a clean outline; `lay.js`: a cable laid by hand, its points joined along the building and measured; `route.js`: the dropped router; each with a test to run in node). **`docs/settings-proposal.md`** (10 Dec 2026, proposed, not built: the Outline and Roof edge rows of the Build cards, Redraw outline, Start over, railings and raised parts, the shed, the duct's shade, the tank's air vent pipe and clearances, the accuracy found on a tight mumty; the project's copy is `claude/suryax-settings-proposal.md`). **`docs/roof-structure-proposal.md`** (11 Dec 2026, built in 6.14.0 with the defaults of its section 8: the roof measured inside the parapet, a parapet or railing on the chajja edge, tables named by panels, the structure back to one Structure kit page drawn as ASK's PDFs, purlin joints, purlin materials; its section 7 is what 6.13.1 built; the project's copy is `claude/suryax-roof-structure-proposal.md`). **`docs/look-accuracy-proposal.md`** (11 Dec 2026, proposed, not built: the 3D look (trees, our house's front wall, the glass, sky shade, light, the steel close-up), the accuracy of the shade (per half cell with the panel's wiring, the sky light, What if) and of measuring (north by the sun, an hourly year, a laser meter), wall numbers; its pictures in `docs/look-accuracy/`, its trials and checks in `docs/prototypes/look-accuracy/`; the project's copy is `claude/suryax-look-accuracy-proposal.md`). **`docs/look-design-proposal.md`** (11 Dec 2026, 21:40, proposed, not built: the second look paper, the site as a studio model on a slab, the rest in white, true cell gaps, edge lines, callouts, the sun path, the sun map, before and after, an HD cover; pictures 5 to 10 in `docs/look-accuracy/`; its trials `look2-page.js`, `run-look2.cjs` in `docs/prototypes/look-accuracy/`; the project's copy is `claude/suryax-look-design-proposal.md`). **`docs/look-real-proposal.md`** (12 Dec 2026, 22:38, proposed, not built: the third look paper, detail where it is true and nothing where it is not: true steel sections and the module as it is made, the shadow box fitted to the picture, light gathered over many frames, no windows on neighbours, the parallel model view, the measured drawing, the section, the parts named, Presentation; pictures 11 to 19 in `docs/look-accuracy/`; its trials `look3-page.js`, `run-look3.cjs`, `look3-proposed.json`, `look3-now.json`, `look3-boards.py` in `docs/prototypes/look-accuracy/`; the project's copy is `claude/suryax-look-real-proposal.md`). **`docs/best-of-proposal.md`** (13 Dec 2026, 18:02, proposed, not built: the fourth paper: the best of Aurora Solar, OpenSolar, ARKA 360 and Reslink as their own pages describe them, the twelve things worth taking and how each would work, the 3D look decided as C (our house real, the rest quiet), the versions 6.15.0 to 7.2, one number for the units before any rupee; pictures 20 to 27 in `docs/look-accuracy/`; its trials `look3-page.js` (extended), `look4-proposed.json`, `look4-now.json`, `look4-optb.json`, `look4-boards.py` and the mock-up pages `mock/` in `docs/prototypes/look-accuracy/`; the project's copy is `claude/suryax-best-of-proposal.md`). **`docs/fixes-plan-proposal.md`** (15 Dec 2026, 22:38, proposed; its first version, 6.14.1, is built, the rest is not: the fifth paper: his test of 6.14.0 as a list of faults, each tried and traced; one check for every change of an outline, the duct's sheet, the parapet on the chajja edge by what was typed, no chajja against a building, wall marks as numbers, the hat purlin, the cards in one order, Column distances and a blank structure type, App settings, the Sun tab, the terms, the versions 6.14.1 to 6.17.0, what waits and why, seven suggestions; boards 1 to 6 in `docs/fixes-plan/`; its trials in `docs/prototypes/fixes-plan/`; the project's copy is `claude/suryax-fixes-plan-proposal.md`). **`docs/flow-pdf-proposal.md`** (16 Dec 2026, 00:28, proposed, not built: the sixth paper: his answers to the fifth; the structure form of 6.14 and Parts and sizes; whether the flow needs a rework and the guided plan; the design PDF as a customer design and a site sheet; Approve the design on the phone; the architect's look with the plant real; accuracy checked again; the versions; boards 1 to 4 in `docs/flow-pdf/`; its trials in `docs/prototypes/flow-pdf/`; the project's copy is `claude/suryax-flow-pdf-proposal.md`). **`docs/build-notes.md`** (16 Dec 2026: the build notes of 6.14.1 to 6.17.0, written to code from; the project's copy is `claude/suryax-build-notes.md`). **`docs/critic-proposal.md`** (16 Dec 2026, 01:42, proposed, not built: the seventh paper: 6.14.0 walked through as a critic with the taps counted, twelve proposals, the quiet guide, the customer's PDF as 8 pages, two documents without Arka, a copy for approval and a signed copy with the paper form kept, the design page for his Next.js, samples and guides; its trials in `docs/prototypes/critic/`; the project's copy is `claude/suryax-critic-proposal.md`). **`docs/ui-redesign-proposal.md`** (22 Dec 2026, the eighth paper, agreed on 22 Dec, 23:39; its parts A and B built in 6.17.0: what was measured on build 143, a standard for words and for screens, Layout without commands with locked tables, Layout options and Size comparison by result, the tray that lowers, the measurement run, Home and company settings, the table of terms, four stages, five questions; its boards in `docs/ui-redesign/` and on the canvas "SuryaX UI redesign proposal", https://claude.ai/artifact/URovDbnJSNmReFJ2keNoHA; its trials in `docs/prototypes/ui-redesign/`: `numbers.js`, `measure.cjs`, `mock.js`, `run.cjs`, `boards.py`, `words.py`; the project's copy is `claude/suryax-ui-redesign-proposal.md`). **`docs/solar-training-proposal.md`** (23 Dec 2026, the ninth paper; its sections 2 and 3 built in 6.17.0, the rest in 6.17.1 and 6.17.3: the rule of Auto layout without steel, the Solar tab whole, the icons, Training with nine sample plans and six guides; boards 9 to 13 in `docs/ui-redesign/` and on the same canvas; its trials in `docs/prototypes/solar-library/`: `rule.js`, `plans.js`, `plans-run.js`, `plans.json`, `lineup.js`, `icons.js`, `mock.js`, `run.cjs`, `sheets.cjs`, `boards.py`; the project's copy is `claude/suryax-solar-training-proposal.md`). **`docs/models-proposal.md`** (23 Dec 2026, the tenth paper, to be built as 6.17.2: every model as build 143 draws it, the new tree, palm, water heater, dish, AC guard, pole and road tried on the app's scene, what more can be done; its boards in `docs/models/` and on the same canvas as M1 to M3; its trials in `docs/prototypes/models/`: `models.js`, `run.cjs`, `boards.py`; the project's copy is `claude/suryax-models-proposal.md`). **`docs/structure-types-proposal.md`** (10 Dec 2026, proposed; built in 6.13.0, its section 14 says what differs: structure types of prefabricated kits, the steps with questions and pictures, a form a part with its drawing, code and weight, the frame and the sets as drawings, checks, his two types filled in, App settings in four groups, what is fitted in India; the screens in `docs/structure-types/`; the mock-up code in `docs/prototypes/structures/`: `prof.js` draws the sections, the frame, a set and the real-look pictures and is meant for the build; the project's copy is `claude/suryax-structure-types-proposal.md`). |
| Page for the owner | Claude artifact "Roof Planner Structures", https://claude.ai/artifact/12s3wQ2eVUP9URrX5iZ8Wq |
| Design canvas of the PDF | Claude artifact "Design PDF: proposed new layout", https://claude.ai/artifact/Vhdf3bQL9jNR6vyBQ98AFe: page "Design PDF, 6 and 7 Dec" (the 11 pages as proposed then, and the SuryaX logo concepts dropped on 7 Dec; the app now makes these pages itself) and page "6.3.2 proposals, 8 Dec" (the menus, the worked examples, the floor height, generation, the tolerance line, the video's last card, each now and proposed), and page "Outline and Electrical, 9 Dec" (`#page-p9dec`, 25 boards in five rows: outlining in 6.6.1 in four screens; the Roof outline editor proposed in five; Electrical as proposed first, in three screens and a PDF page, kept as a record; **Electrical layout, laid by hand** in seven, `R9Hand...`: the switch, the tab, laying a cable, the arrester, Inside view, Wall view, the PDF page; **the 3D look** in five, `R9Look...`: two views now, with step 1, one with step 2). The pictures were made with the app's own styles; the PDF pages from a copy of `doc.js` changed outside the repository; the boards of 9 Dec are the app's own page with the view and the tray replaced by a script, the Electrical ones its real 3D view of the sample site with the parts and cables drawn into the scene (the cables of the second proposal are the legs `lay.js` joined), the look ones the same scene with the changes switched on. |
| Design files | `design/`: the ST Green logo, S7 Sketch Stack (`stg-logo.svg`; `stg-logo-with-line.svg` with the SOLAR ENERGY line; `stg-logo-white.svg` for dark), taken from the Claude canvas "ST Green Logo Concepts", https://claude.ai/artifact/4CEmQVaz98UVBvcevFZk7H, board `SunlitS7`. The app icon: `app-icon.py` draws it (every Android size, the 128 px copy in `www/img/`, and the SVG copies `app-icon.svg`, `app-icon-foreground.svg`, `app-icon-background.svg`). The app's own copy of the logo is `www/img/stg-logo.svg`. |
| Supplier drawings | ASK Solar Structures: side view 1800-2400 (5 Dec 2026), 2Px4 top view, 2Px5 top view; two purchase invoices (hot dip, ZAM). Their numbers are in `www/js/engine/kit.js` (the kit of plans made before 6.13.0) and in his two structure types in `www/js/engine/types.js` (6.13.0; read again from the PDFs on 10 Dec: the purlins of both top views lap 150 over the middle frame, centred on it; 75 past the end frames on the 8-panel table (2x4), 725 on the 10-panel table (2x5); no hole is drawn on either). |

Rules of the repository: keys and passwords never in code, docs or chat (they are repository secrets).
English only, plain and short.

### Working on it

```
node tools/serve.mjs            # http://localhost:8770/ in Chrome, phone view
node --test test/*.test.js      # engine tests (209, the words test with them); about 135 s: in the background, or with a limit of 3 minutes
WORDS=1 node test/words171.test.js   # every text that is not in the standard for words, with its file and line
node test/ui/fingers.cjs        # finger tests in a phone-size Chrome, about 25 minutes alone (two runs at once make the phone flow time out), printed only at its end (875 checks); on a copy of the folder, never while files are edited (`traps-2.md`); the pictures of the kinds are made once before the flows and given to each session; `FINGERS_FRAME=800` in front makes every frame of a glide take 800 ms, and `FINGERS_HINT=full` draws text as wide, as the build machine does (a check that fails only there shows here with them)
node test/ui/fingers.cjs kit more   # chosen flows only: blocks phone panels kit more camera build63 build631 build632 build65 build66 build662 build67 build68 build69 build610 build611 build613 build614 build6141 build6142 build6143 build615 build6151 build6160 build6170 build6171 build6172 build6173 build6174 build6175 build6180 build6181 build6182 rest picture late arka
```

In Claude's cloud session playwright is installed in `/opt/node-tools/node_modules`: run the finger tests
with `NODE_PATH=/opt/node-tools/node_modules` in front. `FINGERS_SHOTS=<folder>` makes the flow `build6175` save
pictures of Home with today's visits and of App settings (the emulator's build opens on the login screen).

On a computer the app opens without a login: `www/js/config.js` is empty in the repository (the build
writes Arka's address into it). The flow `arka` of the finger tests runs the app against a fake Arka
(the same paths, bodies and refusals as the migration; keep the two in step).

`index.html?demo=1` opens the sample site, with no login even in a build linked to Arka (the emulator's
pictures need it); Back from it goes to the login screen, never to the plans. More on the link (see `www/js/main.js`): `&tab=solar`,
`&sel=t:1`, `&sel=b:mumty`, `&view=top`, `&kw=6`, `&example=tight` (a plan of the checks, `engine/examples.js`, in place of the sample),
`&sheet=doc|details|fits|sets|kit|panels|structure|panel|add|menu|homemenu|generation`
(6.3.2: the plan's menu, Home's menu, Generation once the shade is counted),
`&sheet=settings` (App settings; or `settings-company`, `settings-pdf`, `settings-panels`, `settings-structures`,
`settings-inverters`, `settings-place`, `settings-defaults`, `settings-sun`, `settings-elec`, `settings-phone` for one part;
`settings-equip` opens Structure types, `settings-build` Defaults for new plans; 6.18.2: `&objects=1` (the sample site with the new objects, a dish on the parapet, an AC unit on a wall face, a power line), `&thumbprobe=1` (build 158: two pictures of objects drawn one after the other, and what is left of the first when the second begins, said to the log as `ROOFAPP thumbprobe`); 6.18.1: `index.html?opening=0` (Home without the opening; a demo link never has it); 6.18.0: `&sheet=train-a2&brief=0` (a sample plan without its brief; `&view=top` with it: the Plan view); 6.15.1: `settings-designpage`; 6.16.0: `settings-spacing`), 6.15.1: `&sheet=tomeasure` (To measure,
once the shade is counted), `&sheet=quick` (Quick start over the plan), `&view=under` (under the first table, its panels' backs),
6.17.4: `&tray=low` (the tray lowered to the line of results), `&sheet=run` (the measurement run of To measure, started),
6.17.3: `&sheet=training` (Training; `training-guides`, `training-intermediate`, `training-advanced`), `&sheet=train-<id>`
(a sample plan with its brief: `b1` to `b3`, `i1` to `i3`, `a1` to `a3`), `&sheet=howto-<id>` (a guide: `first`, `measure`,
`facing`, `layout`, `shade`, `view`); gone with How to use: `sheet=guide`, `guide-<id>`, `samples`, `sample-<id>`,
6.17.2: `&road=1` or `&road=1%2C2` (the walls with a road; a comma is written `%2C`), `&wall=peach` (the wall colour),
`&view=street` (from the street at the front left), `&sheet=wallcolour`, `&sheet=road`,
6.17.1: `&sheet=licences` (Open-source licences), `&sheet=add` asks for the pictures of the kinds at once,
6.17.0: `&sheet=options` (Layout options; `sets` still opens it), `&sheet=compare` (Size comparison), `&lock=1` (the first
table moved 1.6 m to the rear and locked: the manual state), `&example=house&kw=6` (the standard house at 6 kW),
6.16.0: `&map=1` (the Irradiance map, once worked out), `&path=1` (the sun's path), `&best=1` (Optimise taken), `&sheet=whatif`,
`&tool=sun` (the facing from a shadow at 11 am of 21 December),
6.14.2: `&sheet=partslist` (the plan's parts list), 6.13.0: `&sheet=structures`, `&sheet=type` (the default
type's page, `type-<id>` another), `&sheet=part-<part>` (column, rafter, purlin, side, rear), `&sheet=sx-<form>` (6.14:
partsList, basics, plate, bolts) and `&sheet=sx-set-2x4` (a table's page; open 6 to 7 s after the start), `&steel=1`, `&draw=1`, `&shape=1`, `&score=1`,
`&video=quick` (the phone app only: makes a short video of the plan at once and logs `ROOFAPP videocheck`;
the emulator check uses it; `&video=1` makes the whole video).

The flow `phone` of the finger tests runs the app against a fake phone (`fakePhone` in `fingers.cjs`: the
encoder, the folder, the share of several files, as `MainActivity.Bridge` has them; keep the two in step).

Push with `git push origin main`. Then the release has the APK within about 10 minutes. With the
`gh` tool in Claude's cloud session the GraphQL calls are blocked: use REST, for example
`gh api repos/shravanships2/suryax/releases/tags/test-latest` and download the asset with
`gh api -H "Accept: application/octet-stream" repos/shravanships2/suryax/releases/assets/<id>`. A Claude
session reaches the repository only after it is attached (`add_repo`, push access).

## The map of the handover

The sections keep their numbers from the single file of 6.11, so "section 5, Build" or "open point 142" still lead to
the right place. Each file is kept in the STG project (claude.ai) under the name in the third column.

| Section | File | In the STG project | What |
|---|---|---|---|
| Now, 1 to 3 | `CLAUDE.md` | `claude/roof-planner-handover.md` | This file. |
| (story) | `docs/handover/story.md` | `claude/roof-planner-handover-story.md` | The old version line, the story from 6.0 to 6.11. Not updated. |
| 4 | `docs/handover/versions-1.md`, `versions-2.md`, `versions-3.md` | `...-versions-1.md` to `...-versions-3.md` | Each version and what it brought: 1 to 6.4.1; 6.5.0 to 6.16.0; from 6.17.0 (a new version is a row at the end of `versions-3.md`). |
| 5 | `docs/handover/app-build.md` | `...-app-build.md` | The app: sheets of options, Arka, Home and New plan, Build (the cards, the roof edge, the tank, the shed, the duct, Start over, the door, Draw, the gate). |
| 5 | `docs/handover/app-solar.md` | `...-app-solar.md` | Solar (the system and its tables, the LA), moving round the 3D view (the camera), the 3D models, Sun, Electrical. |
| 5 | `docs/handover/app-share.md` | `...-app-share.md` | Share, the trays, Video, the SuryaX folder, How to use (to 6.17.2; Training since: `app-redesign.md`), App settings (in groups), Structures. |
| 5 | `docs/handover/app-guide.md` | `...-app-guide.md` | **6.16.0**: Best position, the Sun map, tables of 4 to 20 panels, Fit check, the Sun tab, the facing by the sun, Column spacing. 6.15.1 on every screen: the quiet guide (Before you share, To measure, Draft, the Checklist as six steps, Guide mode, the state), Quick start, a neighbouring building by its wall, numbers after Add, Standard size, the module's back, the Design page address. Started because `app-build.md` reached its 50 KB limit. |
| 5 | `docs/handover/app-redesign.md` | `...-app-redesign.md` | **The redesign, 6.17.0 to 6.17.5, as built**: the layout without commands and the Solar tab (6.17.0); the words, the icons, the view's bar, objects by their picture (6.17.1); the models, the road and the wall colour (6.17.2); Training (6.17.3); the tray's two positions, the number pad with the dimension on the model and the measurement run (6.17.4); Home by today's visits, the plans' statuses, Pending setup (6.17.5). Where an older file of section 5 describes a screen as it was, this file wins. |
| 5 | `docs/handover/app-home.md` | `...-app-home.md` | **The eleventh paper as built, 6.18.0 to 6.18.2**: structures by their height and their availability, existing panels, the two-tone icons of the tabs (6.18.0); Home and motion (6.18.1); objects, the power line and Mounting (6.18.2). Where an older file of section 5 describes a screen as it was, this file wins. |
| 6 | `docs/handover/engine-1.md`, `engine-2.md`, `engine-3.md` | `...-engine-1.md`, `...-engine-2.md`, `...-engine-3.md` | The engine: the plan, the kit, sets, the fit, shade, units, to 6.6.2; 6.7 to 6.15.1; from 6.16.0: joined tables, the shade by the cells, the best position, the units (a new build adds its section at the end). |
| 7 | `docs/handover/pdf.md` | `...-pdf.md` | The design document, page by page. |
| 8, 9 | `docs/handover/files-words.md`, `files-words-2.md` | `...-files-words.md`, `...-files-words-2.md` | The files of the repository (a new file is a row of the first); the words to use on the screen, and the words not to: to 6.16.0; from 6.17.0 (the words of a new build go at the end of `files-words-2.md`). |
| 5 | `docs/handover/training-6.17.3.md` | `...-training-6.17.3.md` | **For his reading**: the nine sample plans as their cards say them and the six guides, word for word. Made by `node tools/training.mjs md`, not edited by hand. |
| 9 | `docs/handover/words-6.17.1.md`, `words-6.17.1-2.md` | `...-words-6.17.1.md`, `...-words-6.17.1-2.md` | **For his reading**: every text 6.17.1 changed, as it was and as it is. Made by `node docs/prototypes/words/apply.cjs md`, not edited by hand. |
| 10 | `docs/handover/decisions-1.md`, `decisions-2.md`, `decisions-3.md` | `...-decisions-1.md`, `...-decisions-2.md`, `...-decisions-3.md` | His decisions with his words: 2 to 8 Dec; 9 to 22 Dec; from 22 Dec, 23:39 (a new decision is a row at the end of `decisions-3.md`). |
| 11 | `docs/handover/open-1.md` to `open-5.md` | `...-open-1.md` to `...-open-5.md` | Open points and assumptions: 1 to 99; 100 to 220; 221 to 343; 345 to 500; from 501 (a new point takes the next number, in `open-5.md`). |
| 12 | `docs/handover/next.md`, `next-2.md`, `next-3.md` | `...-next.md`, `...-next-2.md`, `...-next-3.md` | `next.md`: not built yet, in the order planned. `next-2.md`: his tests of 6.16.0, 6.15.1 and 6.15.0, not gone through yet. **`next-3.md`: the run of six builds, where it stands, and his test of each build of 6.17.x.** |
| (build) | `docs/build-notes.md` | `claude/suryax-build-notes.md` | The coming versions, each with its scope, data, functions, numbers, tests and what counts as done. A built version's section becomes one line. |
| 13 | `docs/handover/traps.md`, `traps-2.md` | `...-traps.md`, `...-traps-2.md` | Traps met in the code and the tests: to 6.17.0; from 6.17.1 (a new trap goes at the end of `traps-2.md`). |

`...` is `claude/roof-planner-handover`. Older design papers are in `docs/` (section 3, "Design docs").

**The project's copies on 24 Dec 2026.** As of 6.18.2, build 160: this file, `next-3.md`, `versions-3.md`,
`traps-2.md`. As of the work of build 159 (unchanged since): `app-home.md`, `open-5.md`, `decisions-3.md`,
`engine-3.md`, `files-words-2.md`, `docs/build-notes.md`. As of build 154: `files-words.md` (the repository's has
two rows more). As of 6.18.1: `open-4.md`, `pdf.md`, `training-6.17.3.md`. As of 6.17.5: `app-redesign.md`, the
eleventh paper (`claude/suryax-home-structures-proposal.md`). **This file's copy is made last in a session: a copy
whose Now does not name the repository's build is older.** Older (22 Dec, before 6.17.0): `traps.md`, `next.md`.
Not in the project: `words-6.17.1.md`, `words-6.17.1-2.md`.

## With every build

The handover changes in the same push as the code (Markdown and `docs/` start no build):

1. `CLAUDE.md`: the version line of **Now** and its few lines (the build, what waits for him). Short: the story goes to
   the files.
2. `versions-3.md`: the version's row at the end.
3. The feature where it belongs: for the builds of the eleventh paper `app-home.md`, of the redesign `app-redesign.md`; else `app-build.md`, `app-solar.md` or
   `app-share.md` (section 5); the engine at the end of
   `engine-3.md`, the PDF in `pdf.md`, a new file in `files-words.md`, new words in `files-words-2.md`.
4. `decisions-3.md`: a row for each message of his that decides something, with his own words; `open-5.md`: the
   assumptions and open points, numbered on; `next-3.md`: where the run stands and his test of the build (`next.md`:
   what comes after the run); `traps-2.md`: a trap met. `docs/build-notes.md`: the built version's section cut to
   what was learnt, and the notes of the build that comes next. A text of the app that changes is written in the
   standard for words (`node --test test/words171.test.js`).
5. A file that grows past 50 KB: start the next number (`open-6.md`, `decisions-4.md`), say so in its first lines,
   and add it to the map.

Then **the STG project copy**, only of the files this build changed: for each, `Read` the local file whole (one
call: every file is under the 25,000 tokens a read takes), then `project_write` with `local_path` set to it. A doc
whose text in the project was not seen in the session is refused once, and the refusal carries that text: the same
write again then replaces it (so a changed file costs its old text and its new one; a file that only grew at its end
goes through at once). A file new
to the project: `Read` it whole, then `project_write`. A build touches four to six files: a few small reads, never the
whole handover.


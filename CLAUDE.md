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

Version **6.14.0** (11 Dec 2026), build 134. Repository `shravanships2/suryax`, branch `main`. On 11 Dec, about 16:54,
he made the repository **public for a few hours** so that GitHub runs the builds free while his billing is blocked
(`next.md`: switch it back to **private** once the builds are out).

- **6.14.0**: the 6.14 proposal (`docs/roof-structure-proposal.md`), built on his word of 16:52 and 16:54 with the
  defaults told him for its section 8 (open points 183 to 190). **The roof measured inside the parapet** (house, floor,
  part floor; `w.ins`, `PL.toInside` takes a plan made before in, nothing moves); **a parapet or a railing on the chajja
  edge** (Roof edge, Stands on; `w.body`, `PL.peOf`; no column on the chajja, a cantilever); **tables named by panels**
  (`K.setName`: "6-panel table (2 × 3)", "12-panel table (two 6-panel sets joined)"); **Structures back to one page a
  type** (Frame, Steel, Tables, Other) with **where two purlin pieces meet** (`K.jointOf`: one piece, lapped, spliced);
  **the 3D steel plain** as in 6.12, each purlin line one length. The 6.13.0 steps, part drawings, holes and Checks page
  are gone.
- **6.13.1** (build 133) before it: the duct and the tank cards in parts, the shade over the duct clear of its wall, Wall
  n marks, the locked house without dots.
- **Releases**: the release's title and the APK's name carry the version and the build (`SuryaX-6.14.0-build-134.apk`).
  Runs 32 (6.13.0) and 33 (6.13.1) were held by GitHub's billing; run 33 was re-run once the repository was public.
- **11 Dec, 18:53**: his answers to those defaults, noted for the next build, not built (`next.md`): the mumty inside its
  parapet too, the 4-panel table offered, galvalume without a note, wall numbers as small marks shown only while a wall
  is set. And **`docs/look-accuracy-proposal.md`**, proposed, not built: the 3D look and the accuracy of measurements and
  shade reviewed as a hard critic, with pictures (`docs/look-accuracy/`) and checks run on the nine examples (six points
  a panel miss edge shade; the wiring and the sky light are not counted; a compass 5 degrees off can turn the 21 Dec
  result; What if a neighbour builds a floor).
- **11 Dec, 21:40**: his answers noted, not built: the order 6.15 (look), 6.16 (accuracy), 6.17 agreed; a room inside its
  parapet; the 4-panel table in ZAM; New structure type from scratch or from a copy; truer numbers and the units a kW
  from the weather, checked against real data; the measurement accuracy checked with 6.16; no photo of the house yet.
  And **`docs/look-design-proposal.md`**, a second look paper: the studio model, our house in colour and the rest white,
  true cell gaps, edge lines, callouts, the sun path, the sun map, before and after.
- **12 Dec, 22:38**: noted, not built: **no windows on the neighbours**; the sun's path kept. And
  **`docs/look-real-proposal.md`**, the third look paper (pictures 11 to 19): the true steel sections and the module as
  it is made in the 3D, shadows that touch what throws them (the shadow box fitted to the picture), light gathered over
  48 to 64 frames for pictures, the site as a model in a parallel view, the measured drawing, the section, the parts
  named, and Presentation (the plan shown as a story at the site visit).
- **13 Dec, 18:02**: decided: **the worker stays in colour** in every picture. And **`docs/best-of-proposal.md`**, the
  fourth paper (pictures 20 to 27), proposed, not built: what Aurora Solar, OpenSolar, ARKA 360 and Reslink say they do,
  read on their own pages; twelve things worth taking (B1 to B12: Presentation, the roof's sun map, two sizes side by
  side, the design link the family opens, one tap to WhatsApp, opened and approved, money by the Quote Maker's method,
  a draft before the visit, the material list, what happens next, Hindi) and six not worth taking; **the 3D look
  decided as C: our house real, the rest quiet** (the neighbours pale and plain, a real sky and ground, the architect's
  look kept for the drawings; the white studio model of the second and third paper dropped); and **the versions**:
  6.15.0 the real look in the app, 6.15.1 pictures and drawings, 6.16 accuracy, 6.17 Presentation, 7.0 the design link,
  7.1 opened and approved, 7.2 Hindi and money.
- **15 Dec, 22:38**: **his test of 6.14.0**, with six screens of the Sample site: a list of faults and wishes, worked
  out and **not built** ("don't code yet"). **`docs/fixes-plan-proposal.md`**, the fifth paper (boards 1 to 6 in
  `docs/fixes-plan/`): each fault tried on 6.14 with fingers and found in the code (a thing leaves the roof by a
  stretch dot, a typed size or distance, Turn, Copy, a long slide, and the duct's sheet; the parapet on the chajja edge
  moves a mumty's walls in and leaves the bands, the gate and the door on the old line; no rule for a chajja against a
  neighbour); the fixes with the functions to change; every card in one order; Column distances and a blank structure
  type; App settings regrouped; the Sun tab with the sun's path; the trade's terms; seven suggestions; and **the
  versions, which replace those of 13 Dec**: 6.14.1 things stay on the roof (with the chajja edge, wall marks as
  numbers, the hat purlin and the true sections), 6.14.2 cards and settings, 6.15.0 the 3D model, 6.16.0 the Sun tab
  and accuracy, 6.17.0 Presentation; the PDF, the design link and the rest later. Two notes for the Arka thread (he
  likes SuryaX's look; Arka's Roof design section to be reworked) are in the STG project's memory.
- **16 Dec, 00:28**: **his answers to the fifth paper and five new asks**, noted and proposed, **not built** ("don't
  code yet"). Decided: **the 3D look is the architect's** (look A of 13 Dec: ours in colour and as it is made, the rest
  white; it replaces C); **the PDF's side view stays as 6.14 draws it**, the worker in colour; **a mumty and a room are
  typed inside the parapet**, like the house (the house's rule on the chajja edge confirmed); the terms of the fifth
  paper, everywhere; back to back is front to front; **the civil block is 250 × 250 × 140**.
  **`docs/flow-pdf-proposal.md`**, the sixth paper (boards 1 to 4 in `docs/flow-pdf/`): where the part forms and the
  parts list are in 6.14 (six taps deep, without their drawings) and Parts and sizes on one page; **the flow of the
  app** (yes for the flow, no for the look and the tabs: the guided plan, G1 to G8: the Next line, six steps, To
  measure, type in a run, Quick start, unusual numbers, a fault said one way, the plan's state); **the design PDF** as
  a customer design of 6 pages and a site sheet of 5, with the numbers that matter to a family; **Approve the design**
  by a finger on the executive's phone with the signed copy on WhatsApp, and what the law says as read that day; the
  look with every part of the plant real; **accuracy checked again** (the sun within 0.011°, a shadow's edge exact;
  the typed numbers are the weak part: a floor counted wrong moves a shadow 630 mm, the facing 5° off 586 mm).
  **`docs/build-notes.md`**: every coming version with its scope, data, functions, numbers, tests and what counts as
  done. **The versions now**: 6.14.1 things stay on the roof, 6.14.2 cards, structures, settings, 6.15.0 the
  architect's look, 6.15.1 the guided plan, 6.16.0 the Sun tab and accuracy, 6.16.1 the design PDF and the approval,
  6.17.0 Presentation.
- **16 Dec, 01:42**: his points on the sixth paper, noted, and **his word to build 6.14.1** ("then build the first
  version from the list"). **`docs/critic-proposal.md`**, the seventh paper: 6.14.0 walked through with every tap
  counted (a usual plan is about 215 taps for 30 numbers; the app shows units and "no shade" before anything round the
  house is in; a facing set by a chip counts as set; a neighbour is put on its side by a slide), twelve proposals,
  **the guide made quiet** (nothing about done and missing on the working screen: Before you share, Draft on the
  document, Guide mode off by default), the customer's PDF as 8 pages (the annual shade analysis and the Project
  details table stay, the Roof dimensions page by a tick), the site sheet after the booking, a copy for approval and a
  signed copy with the paper form kept, **the design page for his Next.js (6.15.2)**, samples S1 to S12 and guides H1
  to H10 (open points 263 to 273).
- **Waiting for Bharat**: his word on the sixth paper (its section 10, open points 241 to 262): the look as board 4
  shows it, with a pale sky at eye level; the mumty's card with both sizes; the PDF as two documents; where the
  agreement is signed, and his lawyer or CA on the finger signature; the guided plan; his text for the warranty and
  What happens next; the order of 6.15.1 and 6.16.0; **"build the app" for 6.14.1**. Also: the sun's path in the video,
  on or off; his new column distances; the generation figures of three of his plants; the repository back to private
  (still public on 16 Dec) and GitHub's billing put right; his word on the fourth paper (open points 211 to 220); the
  measurements asked in open points 162 to 176.
- **Not to start without his word**: anything in the Electrical layout (10 Dec, 19:13: "don't focus on the electrical
  section or wiring section"), the Roof outline editor, the Order (PO), site-cut structures in the Structures form; the
  items noted at 18:53, 21:40 and 12 Dec 22:38, and the six papers of 11 to 16 Dec ("note these things for now don't
  build"; 13 Dec: "propose these things again"; 15 Dec: "don't code just yet"; 16 Dec: "don't code yet"). Each version
  of `docs/build-notes.md` starts on his "build the app".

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
  failed, Linked lead, Select lead; not "Send to Arka", "Pick the lead", "Not sent" (section 9).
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
| Emulator pictures | Branch `shots`, from the screens listed in `tools/screens.txt`. Since 6.2 also what the app wrote to the folder on the emulator (`folder/SuryaX`: the plan's copy and the short video made by the real encoder). |
| Design docs | `docs/arka-link-solution.md` (7 Dec 2026: SuryaX on Arka's database, the ST Green ID from the lead, plans kept in Arka and in a folder on the phone, the Order (PO), the repository of its own; steps A and B built in 6.0, section 8 there), `roof/docs/blocks-solution.md` (version 5.0), `roof/docs/structure-solution.md` (5.1: kit, Draw, fit, document design). The Claude project holds copies as `claude/roof-planner-blocks-solution.md` and `claude/roof-planner-structure-solution.md` (the second as of 5.1.1; the file here is the newer one). **`docs/outline-electrical-solution.md`** (9 Dec 2026, proposed, not built: 1 the Roof outline editor with the compass reading first; 2 Electrical layout, laid by hand, optional on a plan, with Inside view, See-through and Wall view (the first proposal, cable routes worked out by the app, was dropped the same day: its 2.13); 3 the looks of the 3D model; 4 the camera; 6 the UI check; 8 the questions for Bharat; the project's copy is `claude/suryax-outline-electrical-solution.md`), with its trials in **`docs/prototypes/`** (`sketch.js`: a finger stroke to a clean outline; `lay.js`: a cable laid by hand, its points joined along the building and measured; `route.js`: the dropped router; each with a test to run in node). **`docs/settings-proposal.md`** (10 Dec 2026, proposed, not built: the Outline and Roof edge rows of the Build cards, Redraw outline, Start over, railings and raised parts, the shed, the duct's shade, the tank's air vent pipe and clearances, the accuracy found on a tight mumty; the project's copy is `claude/suryax-settings-proposal.md`). **`docs/roof-structure-proposal.md`** (11 Dec 2026, built in 6.14.0 with the defaults of its section 8: the roof measured inside the parapet, a parapet or railing on the chajja edge, tables named by panels, the structure back to one Structure kit page drawn as ASK's PDFs, purlin joints, purlin materials; its section 7 is what 6.13.1 built; the project's copy is `claude/suryax-roof-structure-proposal.md`). **`docs/look-accuracy-proposal.md`** (11 Dec 2026, proposed, not built: the 3D look (trees, our house's front wall, the glass, sky shade, light, the steel close-up), the accuracy of the shade (per half cell with the panel's wiring, the sky light, What if) and of measuring (north by the sun, an hourly year, a laser meter), wall numbers; its pictures in `docs/look-accuracy/`, its trials and checks in `docs/prototypes/look-accuracy/`; the project's copy is `claude/suryax-look-accuracy-proposal.md`). **`docs/look-design-proposal.md`** (11 Dec 2026, 21:40, proposed, not built: the second look paper, the site as a studio model on a slab, the rest in white, true cell gaps, edge lines, callouts, the sun path, the sun map, before and after, an HD cover; pictures 5 to 10 in `docs/look-accuracy/`; its trials `look2-page.js`, `run-look2.cjs` in `docs/prototypes/look-accuracy/`; the project's copy is `claude/suryax-look-design-proposal.md`). **`docs/look-real-proposal.md`** (12 Dec 2026, 22:38, proposed, not built: the third look paper, detail where it is true and nothing where it is not: true steel sections and the module as it is made, the shadow box fitted to the picture, light gathered over many frames, no windows on neighbours, the parallel model view, the measured drawing, the section, the parts named, Presentation; pictures 11 to 19 in `docs/look-accuracy/`; its trials `look3-page.js`, `run-look3.cjs`, `look3-proposed.json`, `look3-now.json`, `look3-boards.py` in `docs/prototypes/look-accuracy/`; the project's copy is `claude/suryax-look-real-proposal.md`). **`docs/best-of-proposal.md`** (13 Dec 2026, 18:02, proposed, not built: the fourth paper: the best of Aurora Solar, OpenSolar, ARKA 360 and Reslink as their own pages describe them, the twelve things worth taking and how each would work, the 3D look decided as C (our house real, the rest quiet), the versions 6.15.0 to 7.2, one number for the units before any rupee; pictures 20 to 27 in `docs/look-accuracy/`; its trials `look3-page.js` (extended), `look4-proposed.json`, `look4-now.json`, `look4-optb.json`, `look4-boards.py` and the mock-up pages `mock/` in `docs/prototypes/look-accuracy/`; the project's copy is `claude/suryax-best-of-proposal.md`). **`docs/fixes-plan-proposal.md`** (15 Dec 2026, 22:38, proposed, not built: the fifth paper: his test of 6.14.0 as a list of faults, each tried and traced; one check for every change of an outline, the duct's sheet, the parapet on the chajja edge by what was typed, no chajja against a building, wall marks as numbers, the hat purlin, the cards in one order, Column distances and a blank structure type, App settings, the Sun tab, the terms, the versions 6.14.1 to 6.17.0, what waits and why, seven suggestions; boards 1 to 6 in `docs/fixes-plan/`; its trials in `docs/prototypes/fixes-plan/`; the project's copy is `claude/suryax-fixes-plan-proposal.md`). **`docs/flow-pdf-proposal.md`** (16 Dec 2026, 00:28, proposed, not built: the sixth paper: his answers to the fifth; the structure form of 6.14 and Parts and sizes; whether the flow needs a rework and the guided plan; the design PDF as a customer design and a site sheet; Approve the design on the phone; the architect's look with the plant real; accuracy checked again; the versions; boards 1 to 4 in `docs/flow-pdf/`; its trials in `docs/prototypes/flow-pdf/`; the project's copy is `claude/suryax-flow-pdf-proposal.md`). **`docs/build-notes.md`** (16 Dec 2026: the build notes of 6.14.1 to 6.17.0, written to code from; the project's copy is `claude/suryax-build-notes.md`). **`docs/critic-proposal.md`** (16 Dec 2026, 01:42, proposed, not built: the seventh paper: 6.14.0 walked through as a critic with the taps counted, twelve proposals, the quiet guide, the customer's PDF as 8 pages, two documents without Arka, a copy for approval and a signed copy with the paper form kept, the design page for his Next.js, samples and guides; its trials in `docs/prototypes/critic/`; the project's copy is `claude/suryax-critic-proposal.md`). **`docs/structure-types-proposal.md`** (10 Dec 2026, proposed; built in 6.13.0, its section 14 says what differs: structure types of prefabricated kits, the steps with questions and pictures, a form a part with its drawing, code and weight, the frame and the sets as drawings, checks, his two types filled in, App settings in four groups, what is fitted in India; the screens in `docs/structure-types/`; the mock-up code in `docs/prototypes/structures/`: `prof.js` draws the sections, the frame, a set and the real-look pictures and is meant for the build; the project's copy is `claude/suryax-structure-types-proposal.md`). |
| Page for the owner | Claude artifact "Roof Planner Structures", https://claude.ai/artifact/12s3wQ2eVUP9URrX5iZ8Wq |
| Design canvas of the PDF | Claude artifact "Design PDF: proposed new layout", https://claude.ai/artifact/Vhdf3bQL9jNR6vyBQ98AFe: page "Design PDF, 6 and 7 Dec" (the 11 pages as proposed then, and the SuryaX logo concepts dropped on 7 Dec; the app now makes these pages itself) and page "6.3.2 proposals, 8 Dec" (the menus, the worked examples, the floor height, generation, the tolerance line, the video's last card, each now and proposed), and page "Outline and Electrical, 9 Dec" (`#page-p9dec`, 25 boards in five rows: outlining in 6.6.1 in four screens; the Roof outline editor proposed in five; Electrical as proposed first, in three screens and a PDF page, kept as a record; **Electrical layout, laid by hand** in seven, `R9Hand...`: the switch, the tab, laying a cable, the arrester, Inside view, Wall view, the PDF page; **the 3D look** in five, `R9Look...`: two views now, with step 1, one with step 2). The pictures were made with the app's own styles; the PDF pages from a copy of `doc.js` changed outside the repository; the boards of 9 Dec are the app's own page with the view and the tray replaced by a script, the Electrical ones its real 3D view of the sample site with the parts and cables drawn into the scene (the cables of the second proposal are the legs `lay.js` joined), the look ones the same scene with the changes switched on. |
| Design files | `design/`: the ST Green logo, S7 Sketch Stack (`stg-logo.svg`; `stg-logo-with-line.svg` with the SOLAR ENERGY line; `stg-logo-white.svg` for dark), taken from the Claude canvas "ST Green Logo Concepts", https://claude.ai/artifact/4CEmQVaz98UVBvcevFZk7H, board `SunlitS7`. The app icon: `app-icon.py` draws it (every Android size, the 128 px copy in `www/img/`, and the SVG copies `app-icon.svg`, `app-icon-foreground.svg`, `app-icon-background.svg`). The app's own copy of the logo is `www/img/stg-logo.svg`. |
| Supplier drawings | ASK Solar Structures: side view 1800-2400 (5 Dec 2026), 2Px4 top view, 2Px5 top view; two purchase invoices (hot dip, ZAM). Their numbers are in `www/js/engine/kit.js` (the kit of plans made before 6.13.0) and in his two structure types in `www/js/engine/types.js` (6.13.0; read again from the PDFs on 10 Dec: the purlins of both top views lap 150 over the middle frame, centred on it; 75 past the end frames on the 8-panel table (2x4), 725 on the 10-panel table (2x5); no hole is drawn on either). |

Rules of the repository: keys and passwords never in code, docs or chat (they are repository secrets).
English only, plain and short.

### Working on it

```
node tools/serve.mjs            # http://localhost:8770/ in Chrome, phone view
node --test test/*.test.js      # engine tests (110)
node test/ui/fingers.cjs        # finger tests in a phone-size Chrome, about 12 to 18 minutes (438 checks)
node test/ui/fingers.cjs kit more   # chosen flows only: blocks phone panels kit more camera build63 build631 build632 build65 build66 build662 build67 build68 build69 build610 build611 build613 build614 rest picture late arka
```

In Claude's cloud session playwright is installed in `/opt/node-tools/node_modules`: run the finger tests
with `NODE_PATH=/opt/node-tools/node_modules` in front.

On a computer the app opens without a login: `www/js/config.js` is empty in the repository (the build
writes Arka's address into it). The flow `arka` of the finger tests runs the app against a fake Arka
(the same paths, bodies and refusals as the migration; keep the two in step).

`index.html?demo=1` opens the sample site, with no login even in a build linked to Arka (the emulator's
pictures need it); Back from it goes to the login screen, never to the plans. More on the link (see `www/js/main.js`): `&tab=solar`,
`&sel=t:1`, `&sel=b:mumty`, `&view=top`, `&kw=6`, `&example=tight` (a guide example in place of the sample),
`&sheet=doc|details|guide|guide-tight|fits|sets|kit|panels|structure|panel|add|menu|homemenu|generation`
(6.3.2: the plan's menu, Home's menu, Generation once the shade is counted),
`&sheet=settings` (App settings; or `settings-company`, `settings-pdf`, `settings-panels`, `settings-structures`,
`settings-inverters`, `settings-place`, `settings-build`, `settings-sun`, `settings-elec`, `settings-phone` for one part;
`settings-equip`, the part of before 6.13.0, opens Structures), 6.13.0: `&sheet=structures`, `&sheet=type` (the default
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
| 4 | `docs/handover/versions-1.md`, `versions-2.md` | `...-versions-1.md`, `...-versions-2.md` | Each version and what it brought: 1 to 6.4.1; from 6.5.0 (a new version is a row at the end). |
| 5 | `docs/handover/app-build.md` | `...-app-build.md` | The app: sheets of options, Arka, Home and New plan, Build (the cards, the roof edge, the tank, the shed, the duct, Start over, the door, Draw, the gate). |
| 5 | `docs/handover/app-solar.md` | `...-app-solar.md` | Solar (the system and its tables, the LA), moving round the 3D view (the camera), the 3D models, Sun, Electrical. |
| 5 | `docs/handover/app-share.md` | `...-app-share.md` | Share, the trays, Video, the SuryaX folder, How to use, App settings (in groups), Structures. |
| 6 | `docs/handover/engine-1.md`, `engine-2.md` | `...-engine-1.md`, `...-engine-2.md` | The engine: the plan, the kit, sets, the fit, shade, units, to 6.6.2; from 6.7 (a new build adds its section at the end). |
| 7 | `docs/handover/pdf.md` | `...-pdf.md` | The design document, page by page. |
| 8, 9 | `docs/handover/files-words.md` | `...-files-words.md` | The files of the repository; the words to use on the screen, and the words not to. |
| 10 | `docs/handover/decisions-1.md`, `decisions-2.md` | `...-decisions-1.md`, `...-decisions-2.md` | His decisions with his words: 2 to 8 Dec; from 9 Dec (a new decision is a row at the end). |
| 11 | `docs/handover/open-1.md`, `open-2.md`, `open-3.md` | `...-open-1.md`, `...-open-2.md`, `...-open-3.md` | Open points and assumptions: 1 to 99; 100 to 220; from 221 (a new point takes the next number, in `open-3.md`). |
| 12 | `docs/handover/next.md` | `...-next.md` | Not built yet, in the order planned; his tests waiting. |
| (build) | `docs/build-notes.md` | `claude/suryax-build-notes.md` | The coming versions, each with its scope, data, functions, numbers, tests and what counts as done. A built version's section becomes one line. |
| 13 | `docs/handover/traps.md` | `...-traps.md` | Traps met in the code and the tests. |

`...` is `claude/roof-planner-handover`. Older design papers are in `docs/` (section 3, "Design docs").

## With every build

The handover changes in the same push as the code (Markdown and `docs/` start no build):

1. `CLAUDE.md`: the version line of **Now** and its few lines (the build, what waits for him). Short: the story goes to
   the files.
2. `versions-2.md`: the version's row at the end.
3. The feature where it belongs: `app-build.md`, `app-solar.md` or `app-share.md` (section 5), the engine at the end of
   `engine-2.md`, the PDF in `pdf.md`, new words in `files-words.md`.
4. `decisions-2.md`: a row for each message of his that decides something, with his own words; `open-3.md`: the
   assumptions and open points, numbered on; `next.md`: what comes next and the tests waiting; `traps.md`: a trap met.
   `docs/build-notes.md`: the built version's section cut to one line, what was learnt moved to the versions after.
5. A file that grows past 50 KB: start the next number (`open-4.md`, `decisions-3.md`), say so in its first lines,
   and add it to the map.

Then **the STG project copy**, only of the files this build changed: for each, `project_read` its project name (the
third column; a doc can be replaced only after its text was seen in the session), `Read` the local file whole (one
call: every file is under the 25,000 tokens a read takes), then `project_write` with `local_path` set to it. A file new
to the project: `Read` it whole, then `project_write`. A build touches four to six files: a few small reads, never the
whole handover.


# SuryaX: Solar Roof Planner, handover

Everything needed to continue this app from a new thread: what it is, who it is for, how the owner wants
the work done, where every part is, every feature, the rules of the engine, what is decided, what is open,
what comes next. Until version 5.4 the app was called **Roof Planner**. Until 5.5.0 its code lived in the
`ark` repository (branch `roof-planner`, folder `roof/`); since 7 Dec 2026 it has a repository of its own,
**`shravanships2/suryax`**, with its history. The Android application id keeps the old name.

**Read this file first. Update it with every build**: the version line, section 5 for a new or changed
feature, section 10 for a decision, sections 11 and 12 for what is open and what is next. The same text is
kept in the Claude project "STG" as `claude/roof-planner-handover.md`; write it there after each change here.
(`claude/roof-planner-app.md` in that project describes version 5.0 only.)

Version now: **6.11.0** (10 Dec 2026). Repository `shravanships2/suryax`, branch `main`. SuryaX logs in with
the Arka login, keeps its plans on Arka's leads, opens from Arka's lead page and sends the shared design PDF
to the lead as a link (section 5, "Arka"). 6.2 added the video of a plan (made on the phone, never uploaded),
the PDF and the video shared together, and the folder Documents/SuryaX on the phone, which keeps the plans,
PDFs and videos when the app is removed (section 5, "Video" and "The SuryaX folder"). 6.3 answers Bharat's
test on the phone (7 Dec, 20:13): panels taken off and put on one place at a time, cards and trays that fit
a phone, a balcony and a chajja that hang on a wall, a hoarding on legs, thin things picked by a touch
beside them, a smoother 3D view, and Back pressed twice to leave a plan (section 5). 6.3.1 answers his
next message (22:17): a sheet of options (Parapet, Chajja, Structure) comes back after one of its values
is changed, a balcony on any floor and on a neighbour's wall, a chajja by its floor, the worker 5 ft 6 in
(1,676 mm), and the design PDF without its clutter (section 7). The three steps
Bharat set on 7 Dec (05:16) were built as 6.0.0 (build 103), 6.1.0 (build 105, with Arka's request R95),
6.2.0 (build 107). 6.3.2 (8 Dec, his yes at 00:33 to the designs of 00:04) is built: existing panels on any
roof, raised by an arrow and listed; the menus of Home and of a plan; worked examples and the sample site
not saved, Back to where they came from, Save as a new plan; generation as SolarSquare works it out (1,310
units per kW a year for Uttar Pradesh, month by month, in the app always and on page 10 when App settings
says so); the floor height of the plan and of one building; the tolerance line on page 5; the video's new
last card (section 5, 6, 7). 6.3.3 read his question of 8 Dec (09:56) the wrong way round and showed the
300 mm civil block added under the columns. 6.4.0 (his message of 12:30) is what he meant: the base plate
is anchored on the roof and the civil block is cast round the foot of the column, so the block raises
nothing (columns 1,800 and 2,400 from the roof, panels 1,687 to 2,725 with the 580 W panel); an Extra
column height in App settings (0 by default) and per plan; the worker 5 ft 8 in (1,727 mm); and the
video with music, Brand New Beginning by Öman, its own ending on the last card (section 5, 6, 7). 6.4.1
(his message of 13:37) lets the columns be shorter too: the setting is now the **Column height
adjustment**, None by default, from 600 shorter to 3,000 longer, with a +/− key on its pad; page 8 stays
as it is (his word). A solution for the table's card (his message of 19:05: a table added is hardly
configurable) was proposed; he found it confusing (22:15) and asked for a robust concept of a system in
two or three tables, a check that things stand on each other and not inside each other, the days of shade
over the year, and a 2 kW set from one purlin of the 4 kW set. A second proposal followed; on 9 Dec (04:10)
he chose the order: 6.5 the system and its tables with one placement rule, 6.6 the annual shade analysis
and the 2 kW set, 6.7 the cable route; one panel model per system; the house locked by default, with a
switch; things around the house in metres. **6.5.0** is built (section 5, "Solar" and "Build", section 6,
"6.5"): the tables under the system's numbers with Add table in free space, a table's own structure set,
panels and column height (standard 1,800 and 2,400), a table that does not fit says why and offers longer
columns or free space, a panel moved from one table to another, nothing placed by hand replaced without a
question; two solid things never share the same space (a slide stops against a wall or a thing, a thing
added goes on free space, overlaps are red and named); the house locked (App settings, Buildings, House
position); a tree, a pole, a tower, a hoarding by its distance from our house in metres and its direction.
On 9 Dec (09:39) he asked for the measuring of things round the house in How to use (where to stand on
the roof, the distance in any direction), for proper terms in place of "columns 300 mm longer than
standard", and for 6.6. **6.6.0** is built (section 5, "Sun", "Build", "How to use", section 6, "6.6",
section 7): the **annual shade analysis** (every day of the year, every 10 minutes, by object: the Sun
tab's sheet, the PDF's shade page with a Generation page after it, page 1, the video's last card, the
message); the **2 kW set** in the hot dip kit, offered only by a setting until ASK confirms its purlin;
**Measuring around the house** in How to use, with the distance now the gap from our house to the
nearest side of the thing; the column heights as a specification in mm. **6.6.1** (his message of 10:26,
"we should have separate page for shade analysis lets not squeeze the shade photo page"): the analysis has a
page of its own after Sun and shade, which is back to its full pictures with its numbers; design checks
that do not fit on it go to the approval page (section 7). On 9 Dec (14:01) he said ASK has not confirmed the
purlin of the 2 kW set (it stays Not offered) and asked, before any code, for two proposals and a UI check:
one **Roof outline** editor with the compass reading first, and **Electrical** (the inverter, the meter,
earthing, the cables worked out from the model, as a fifth tab). Both are proposed with screens and tried as
prototypes; **nothing of them is built** (`docs/outline-electrical-solution.md`, section 12). On 9 Dec (18:49) he
rejected cable routes worked out by the app ("we decide it according to use not by the computer") and asked for
the Electrical section to be optional, for a view of what is inside the house, and for better looks of the 3D
blocks; at 19:14 for real ways of wiring in Indian houses, not only the ones he named, and for the camera to move
"like google maps". Proposed again as **Electrical layout, laid by hand** with Inside view, See-through and Wall
view, tried as a prototype; the 3D look and the camera are proposed too; nothing of these is built (section 12).
**6.6.2** (the same message, 19:14: "where is the 4k.w set in the table section only 3 and 5 when im doing the 4kw
system it's automatically fetching 5 k.w set", "where is the ... option or adding and removing panels ... in the
table we should have this na why you removed it (imp)"): the ZAM kit has the 4 kW set as the hot dip kit has, in
plans made before too; the table's card says **Add or remove panels** across its width, with the places drawn
small, and among its actions; in that mode one tap makes the panels placed the system size (section 5, "Solar",
section 6, "6.6.2"). On 9 Dec (22:46) he chose, and said "make now code it": a **gate** only (double or single
door), the **lightning arrester** in the panel model without the Electrical layout (on a purlin by default, moved
to the end of any purlin of any table, or on a pillar moved anywhere; 1, 2 or 3 m; its shadow as in the real
world), the colours of the listed panel models and of ZAM and hot dip, the sizes of the inverters of the brands he
named with a default, and "first let me try and use this electrical tab" (the cable rule later). **6.7.0** is built:
the LA with its worked-out thin shadow (it counts in the shade, the annual analysis, the units, the PDF and the
video), the gate, the sky and true-colour tone mapping (the 3D look, step 1), each panel model in its own look,
the steel in its coating's colour, and App settings, Inverters (section 5, "Solar", "Build", "The 3D models",
section 6, "6.7"). **6.8.0** is built, the first of the two builds of the **Electrical layout, laid by hand** (his
"first let me try and use this electrical tab"): a switch on the plan (its menu, This plan, off by default), a fifth tab
Electrical, the inverter (the model of App settings, Inverters) with its DCDB and ACDB, the meter board and three
earthing pits placed by a tap on a wall or the ground, every cable laid by taps and joined along the building (on the
structure, across the roof, over or through the parapet, on a wall face, across the ground, a typed run), its length
and the cable to order, its way in words, See-through, a PDF page Electrical layout, page 2's inverter location and
cable lengths, six keys in Arka's summary (section 5, "Electrical", section 6, "6.8", section 7). Inside view, Wall
view, the duct, the video's shot and the checks are the second build (section 12). **6.9.0** is that second build
(his message of 10 Dec, 11:41: "build 6.9 okay do it by your assumptions you took and what will be better for the
cables view"; section 5, "Electrical", section 6, "6.9"): **Inside view** (one storey cut open from above), **Wall
view** (one wall drawn flat, square on, to scale, close up or whole), a cable picked drawn bold with the others faint
and **Show the route**, length tags on the view, cables on one path drawn side by side, a cable **down a duct**, the
**checks** of the layout (an inverter outside in the hot sun, a cable across a keep free area or a gate, a part on a
wall a neighbour stands against, what is not placed or laid), **App settings, Electrical layout** (on new plans, the
cable to order rule), a **shot of the wiring** in the video, the inverter and cable lines in the message; and **nine
worked examples** in How to use, Easy, Medium, Tough and big, three each (his "create good examples ... in order of
difficulties ... so we can show right away to someone"; section 5, "How to use"). His question of the same message, a
Windows app that continues a plan made on the phone through the cloud, is answered (yes, later: section 12). His
message of 10 Dec (14:46) asked for three things in order, "don't touch anything else", "don't go for the electrical
section": a proposal for the look of the 3D models ("is there anything we can learn from unreal"), then build 1 (the
drawing, the gate, the mumty door), then build 2 (the camera, from a video he made; the video did not arrive). The
**look** is proposed with pictures, tried on the local branch `look-proposal` (pushed, not merged; section 12): contact
shade, plaster, a roof finish of 300 mm tiles with a choice on the house card, windows on the neighbours, the ground fading
into the sky. **6.10.0** is build 1 (section 5, "Draw", "Gate", "Mumty door"): in Draw a tap on corner 1 closes the outline
and walls that come back to it close by themselves (it made a fifth wall of no length: "when im joinging or tapping on the
first point after coming round it makes 5th wall it's not joining"); a gate closes an opening in the wall (dark behind its
bars, a lintel, jambs: "when we put front gate there is wall behind it"); the door of the mumty is set on its card (its
wall, from the corner, width, which way it opens, hinges), the floor it sweeps is drawn on the roof while the mumty is
picked, and a check names what stands in its way (a column, a table too low, a thing on the roof, the parapet, the LA's
pillar). His message of 10 Dec (16:33) asked, before any code, for a proposal: an outline redrawn and a plan started over,
the Build cards in categories (the Solar tab and the tables not touched), a railing on any wall of the roof edge, a tin
shed on posts or fixed to a wall and sloped, a shade over a duct, an air vent pipe beside a tank, a Wall inside the parapet,
the accuracy on a tight mumty with one or two tanks. Proposed with 8 screens (`docs/settings-proposal.md`); **nothing
built**; after his yes one build (6.11.0) with these settings and the 3D look of `look-proposal`, then the camera after his
video. Found while trying it: the overhang of a table on a mumty at the house's edge is measured from the mumty (open
point 142). His answers of 10 Dec (17:40): a civil block 15 to 20 mm from a tank ("then give warning till 0"); "almost
100% accurate" for the team, the 300 mm tolerance for the customer; the door's swing shown only when asked or blocked; Clear
the roof takes the electrical parts too ("don't work on electrical for now"); a parapet on the mumty, one or two courses of
brick or any thickness, counted in the fit; tanks may stand under the panels; one plan or several plans on a lead,
categorised, and plans without a lead; the pipe moved to any side, any gap or anywhere; "don't start workiing camera after
this build". **6.11.0** is that build (section 4; section 5, "Build", "Roof edge", "Tank", "Tin shed", "Duct", "Start over",
"Home"): the Build cards in sections (Outline and Roof edge rows first), the roof edge wall by wall (parapet, railing, none,
sections taller or lower), a low parapet on the mumty, the roof finish, the tank's measured size, its air vent pipe and
its clearances, the civil block 20 mm from a tank in Auto layout and a warning nearer, a tin shed on posts or fixed to a
wall and sloped, the duct's shade, things keeping their distances from their walls, Start over, the plan name and Home by
lead, the overhang measured from the house, and the 3D look of `look-proposal`.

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
| Test build | Releases page of `suryax`, **SuryaX (phone): latest test build** (tag `test-latest`), file `suryax-android.apk`. Bharat downloads it there himself. Builds up to 5.5.0: the `ark` repository's release `roof-test-latest`. |
| Emulator pictures | Branch `shots`, from the screens listed in `tools/screens.txt`. Since 6.2 also what the app wrote to the folder on the emulator (`folder/SuryaX`: the plan's copy and the short video made by the real encoder). |
| Design docs | `docs/arka-link-solution.md` (7 Dec 2026: SuryaX on Arka's database, the ST Green ID from the lead, plans kept in Arka and in a folder on the phone, the Order (PO), the repository of its own; steps A and B built in 6.0, section 8 there), `roof/docs/blocks-solution.md` (version 5.0), `roof/docs/structure-solution.md` (5.1: kit, Draw, fit, document design). The Claude project holds copies as `claude/roof-planner-blocks-solution.md` and `claude/roof-planner-structure-solution.md` (the second as of 5.1.1; the file here is the newer one). **`docs/outline-electrical-solution.md`** (9 Dec 2026, proposed, not built: 1 the Roof outline editor with the compass reading first; 2 Electrical layout, laid by hand, optional on a plan, with Inside view, See-through and Wall view (the first proposal, cable routes worked out by the app, was dropped the same day: its 2.13); 3 the looks of the 3D model; 4 the camera; 6 the UI check; 8 the questions for Bharat; the project's copy is `claude/suryax-outline-electrical-solution.md`), with its trials in **`docs/prototypes/`** (`sketch.js`: a finger stroke to a clean outline; `lay.js`: a cable laid by hand, its points joined along the building and measured; `route.js`: the dropped router; each with a test to run in node). **`docs/settings-proposal.md`** (10 Dec 2026, proposed, not built: the Outline and Roof edge rows of the Build cards, Redraw outline, Start over, railings and raised parts, the shed, the duct's shade, the tank's air vent pipe and clearances, the accuracy found on a tight mumty; the project's copy is `claude/suryax-settings-proposal.md`). |
| Page for the owner | Claude artifact "Roof Planner Structures", https://claude.ai/artifact/12s3wQ2eVUP9URrX5iZ8Wq |
| Design canvas of the PDF | Claude artifact "Design PDF: proposed new layout", https://claude.ai/artifact/Vhdf3bQL9jNR6vyBQ98AFe: page "Design PDF, 6 and 7 Dec" (the 11 pages as proposed then, and the SuryaX logo concepts dropped on 7 Dec; the app now makes these pages itself) and page "6.3.2 proposals, 8 Dec" (the menus, the worked examples, the floor height, generation, the tolerance line, the video's last card, each now and proposed), and page "Outline and Electrical, 9 Dec" (`#page-p9dec`, 25 boards in five rows: outlining in 6.6.1 in four screens; the Roof outline editor proposed in five; Electrical as proposed first, in three screens and a PDF page, kept as a record; **Electrical layout, laid by hand** in seven, `R9Hand...`: the switch, the tab, laying a cable, the arrester, Inside view, Wall view, the PDF page; **the 3D look** in five, `R9Look...`: two views now, with step 1, one with step 2). The pictures were made with the app's own styles; the PDF pages from a copy of `doc.js` changed outside the repository; the boards of 9 Dec are the app's own page with the view and the tray replaced by a script, the Electrical ones its real 3D view of the sample site with the parts and cables drawn into the scene (the cables of the second proposal are the legs `lay.js` joined), the look ones the same scene with the changes switched on. |
| Design files | `design/`: the ST Green logo, S7 Sketch Stack (`stg-logo.svg`; `stg-logo-with-line.svg` with the SOLAR ENERGY line; `stg-logo-white.svg` for dark), taken from the Claude canvas "ST Green Logo Concepts", https://claude.ai/artifact/4CEmQVaz98UVBvcevFZk7H, board `SunlitS7`. The app icon: `app-icon.py` draws it (every Android size, the 128 px copy in `www/img/`, and the SVG copies `app-icon.svg`, `app-icon-foreground.svg`, `app-icon-background.svg`). The app's own copy of the logo is `www/img/stg-logo.svg`. |
| Supplier drawings | ASK Solar Structures: side view 1800-2400 (5 Dec 2026), 2Px4 top view, 2Px5 top view; two purchase invoices (hot dip, ZAM). Their numbers are in `www/js/engine/kit.js`. |

Rules of the repository: keys and passwords never in code, docs or chat (they are repository secrets).
English only, plain and short.

### Working on it

```
node tools/serve.mjs            # http://localhost:8770/ in Chrome, phone view
node --test test/*.test.js      # engine tests (102)
node test/ui/fingers.cjs        # finger tests in a phone-size Chrome, about 10 to 15 minutes (396 checks)
node test/ui/fingers.cjs kit more   # chosen flows only: blocks phone panels kit more camera build63 build631 build632 build65 build66 build662 build67 build68 build69 build610 build611 rest picture late arka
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
`&sheet=settings` (App settings; or `settings-company`, `settings-pdf`, `settings-equip`, `settings-place`,
`settings-build`, `settings-sun`, `settings-phone` for one part), `&steel=1`, `&draw=1`, `&shape=1`, `&score=1`,
`&video=quick` (the phone app only: makes a short video of the plan at once and logs `ROOFAPP videocheck`;
the emulator check uses it; `&video=1` makes the whole video).

The flow `phone` of the finger tests runs the app against a fake phone (`fakePhone` in `fingers.cjs`: the
encoder, the folder, the share of several files, as `MainActivity.Bridge` has them; keep the two in step).

Push with `git push origin main`. Then the release has the APK within about 10 minutes. With the
`gh` tool in Claude's cloud session the GraphQL calls are blocked: use REST, for example
`gh api repos/shravanships2/suryax/releases/tags/test-latest` and download the asset with
`gh api -H "Accept: application/octet-stream" repos/shravanships2/suryax/releases/assets/<id>`. A Claude
session reaches the repository only after it is attached (`add_repo`, push access).

## 4. Versions

| Version | What |
|---|---|
| 1 to 3.7 | Windows app (Electron), 2D roof and items, PDF, video. Not in this folder. Its plan files are still read (`www/js/v4/`). |
| 4 | First phone app with a map picture. |
| 5.0.0, build 16 | **Blocks**: everything is a block standing on a block, sizes in mm, free camera, shade from rays. |
| 5.1.0, build 18 | The prefabricated kit with real steel, panel models by size, Fit check, Draw any shape, parapet per wall, chajja, house facing in three places. |
| 5.1.1, build 19 | Professional labels on all new screens, Sets (combination picked by hand), plain card for existing panels. |
| 5.2.0 | Sets joined by their purlins (6 kW as two 3 kW sets on one table), tree shapes and leaves, mobile tower and overhead tank with partial shade, the design document (11 pages, preview, PDF), project details, the guide with five worked examples, this file. |
| 5.3.0 | The best view worked out by the app (opening a plan, Fit, Play, every 3D picture of the document); the document's pictures no longer follow the screen; a worker figure for scale (document and Steel view); better 3D models; empty places in the middle of a set by default (Settings, Panel layout). |
| 5.4.0 | The name **SuryaX: Solar Roof Planner** (under the icon, on the PDF's credit, the release; not on the app's screens). The app icon redrawn in the Sunlit finish. The ST Green logo on Home and at the head of every PDF page. The design PDF reworked: page 2 with every row of SolarSquare's page and numbered additional notes, true plan top views, "Structure layout plan", plain signature boxes, the credit on page 1 only, no tag line, nothing repeated on every page. Settings in six parts; the approval page in the PDF, as a separate PDF or left out; the additional notes edited as a list. Top is a flat plan. Floors to G+5. 6 kW of 600 W and up on one 5 kW set. Empty places in the middle of the front row by default. |
| 5.5.0 | **App settings** apart from the plan: on Home only, in seven parts, Company first, with the company's own logo (a picture from the phone); a plan holds only its Project details (the Share tab and the plan menu have no settings). Page 2 of the PDF as SolarSquare's page: boxed tables with their row names (ST Green Id in place of SolarSquare Id), the charges under "In Rupees/-", "Additional Note" with SolarSquare's points 1, 3 and 5 word for word as the default, the cable table. The 5.4 icon approved. |
| 5.5.1, build 101 | The same app from its own repository, `shravanships2/suryax`, with its history (45 commits from 12 Nov); builds count from 101; the Inter fonts are in `www/fonts` (they came from Arka's `app/assets/fonts`). |
| 6.0.0, build 103 | **On Arka's leads**: the Arka login (only with Use SuryaX), the temporary password changed first (dropped in 6.1), Forgot password asks Shravan; New plan from a lead (today's visits first, the facts and the size asked filled in); every plan kept on the phone and on its lead in Arka, with an outbox for no network and no overwriting between phones; Plans in Arka; Prepared by is the person logged in; the ST Green ID is the lead code. |
| 6.1.0, build 105 | **Opened from Arka, and the PDF on the lead**: `suryax://lead/<id>` and `suryax://plan/<id>` from Arka's lead page and technical survey (a new plan with the lead's details filled in, or the plan itself); the leads of the technical surveys asked of the person in the lead list ("Survey 2:30 pm"); the shared design PDF uploaded through Arka to Google Drive and linked on the plan; the sync told as a status (Synced, Sync pending, Sync failed), no button to send; no Choose your password (only Shravan sets passwords); professional terms on every 6.0 screen. |
| 6.11.0, build 125 | **His message of 10 Dec (17:40) on the proposal of 16:33**: **the Build cards in sections** (a building: **Outline** row with Edit corners and Redraw outline, **Roof edge** row with its words and a small drawing, then Length, Width, Height, House facing, Door, From wall, Chajja, **Roof finish**, Panels on it; actions Turn, Copy, Delete); **Roof edge** sheet (each wall Parapet, Railing or None, with its height; Parapet height in courses of brick, thickness; Railing height, base wall, steel bars or pipes; **Sections of another height**, taller or lower, 0 a gap); a parapet started on a **mumty** 200 high and 115 thick ("1,2 layers of bricks ... any thick"), counted in the fit; the **tank** card (Diameter and Height first, amber "typical: measure it"; **Air vent pipe** None or Beside the tank, 75 mm, 1,500, 100 from the tank, its size, height, gap, side by compass, top, **Place the pipe by a tap** anywhere; **Clearances** to the structure: civil block, steel over the lid, the pipe); the civil block keeps **20 mm** from a tank or pipe in Auto layout (App settings, Placing the panels), nearer by hand is a warning for the team down to 0 ("take it like 15-20mm gap from the tank.(then give warning till 0)"); a **tin shed** On posts or Fixed to a wall (Fix to the nearest wall), Tin, Polycarbonate or Bamboo, sloped 10° by default, its height at the wall below the wall's top if so; the **duct**'s **Shade over the duct** (None, Tin, Polycarbonate) on four posts; **things keep their distances from their walls** when an outline is typed, stretched, a corner moved or the same walls redrawn; **Start over** (the plan's menu: Redraw the house outline, Clear the roof, Clear the whole site; Undo brings it back; the Electrical layout's parts come off their walls too); the **mumty door's swing** shown only while its Door sheet is open or when something stands in its way, its check not in the customer's PDF; **Plan name** and **Home by lead** (a lead with one plan as that plan, several under the lead's code with New plan, Plans not linked to a lead apart; Make a copy names the copy Option N and keeps the customer); the **overhang** of a table on a mumty measured from the house's own walls (open point 142); the **3D look** of `look-proposal` (contact shade, plaster, terrace tiles, windows on the neighbours, the ground fading into the sky). The camera is not touched. |
| 6.10.0 | **Build 1 of his message of 10 Dec (14:46)**: **Draw closes on corner 1** ("when im joinging or tapping on the first point after coming round it makes 5th wall it's not joining ... it won't go next coz the 5th wall does not have length"): a tap within 36 px of corner 1 (ringed in gold once two walls are drawn) closes the outline and never starts a wall; walls that come back to corner 1 (within 30 mm) close by themselves on Next, an arrow or Slanted, their last wall being the closing wall, with no wall of 0 mm after it; square walls that would close along wall 1 or along the last wall name the sides that differ ("Walls 1 and 3 differ by 100 mm, so the outline does not come back to corner 1. Check the lengths.") in place of a short fifth wall; a slanted last wall tapped on corner 1 with a length typed is the closing wall as measured; the closed outline is drawn and numbered as worked out; "Shape closed. Every wall is as typed." **The gate closes an opening** ("when we put front gate there is wall behind it"): the wall behind it dark, a lintel over it and a jamb each side (drawing only). **The door of the mumty** ("either we can rotate mumty or move it's gate which ever is easy ... show warning that if mumty door is clashing with our column or panel or pillar"): a cell **Door** on the mumty's card and its sheet (the wall, with the way it faces; From the corner, as one faces the door from the roof; Width; Opens: Out onto the roof or Into the mumty; Hinges: Left or Right); the door drawn there with its handle away from the hinges; while the mumty is picked the floor the door sweeps is drawn on the roof, green or red, with the leaf standing open; the **check** "The door of the mumty cannot open fully: ..." names a column of a table in the swing, a table whose lowest steel or glass over the swing is lower than the door (2,100) and 50, a thing on the roof, the parapet or the edge of the roof, the pillar of the lightning arrester. Without a door set, the door is where it was drawn before (`PL.doorOf`). |
| 6.9.0 | **The Electrical layout, second build; nine worked examples** (his message of 10 Dec, 11:41: "build 6.9 okay do it by your assumptions you took and what will be better for the cables view", "create good examples and situations typical hard and simple medium ... in order of difficulties ... 3 examples in easy medium and tough situation or big"): **Inside view** (the Electrical tab, View: one storey of our house cut open 2,100 above its floor and seen from above, the walls with their thickness and dark cut tops, the floor, everything above taken away, the neighbours faint; the storeys G, G+1, ... to choose; a tap on a wall of the storey is on its inside face, so a part or a cable point goes inside there; off on any other tab); **Wall view** (a sheet: one face of one wall drawn to scale, square on, as the electrician stands before it: floors, parapet, gate, each part with its height above its floor and its distance from the end of the wall, each run of each cable with its length on that face, where a cable goes through the wall or over the parapet; Close up or Whole wall; the wall before and after, Outside or Inside; from the View row, a part's card and a cable's card); **a cable picked**: drawn bold, the others faint, its tag alone; **Show the route** frames its whole route (the house as glass when it goes inside); **length tags** on the view ("DC 13.7 m"), the same size on the screen at any distance, none on the flat plan; **cables on one path side by side** (each its own shift across its runs, every run still straight and square; runs on a roof or the ground sit on it); **down a duct** (a tap on a duct, then a wall inside below: down the duct to 300 under the ceiling of that floor, square along the ceiling, down the inside face); **the checks** (in To look at, and in the design PDF when the layout is in it): the inverter outside with more than an hour of direct sun between 11 am and 4 pm in April to June, a cable across a keep free area or a gate, a part on an outside face where a building stands against it; notes for the team: parts not placed, cables not laid or broken; a tap opens the part or the cable; **App settings, Electrical layout** (On new plans, Off by default; Cable to order: extra 10%, at each end 1,000 mm; Inverters); a **shot of the wiring** in the video when the layout is on, in the PDF and laid (`make` 5); the **message** says where the inverter hangs and the cable lengths; **How to use: nine worked examples in three levels** (Easy: a simple roof, 6 kW on one 5 kW set, two 3 kW sets joined; Medium: an L-shaped roof, a tight roof, over the mumty with longer columns; Tough and big: neighbours, a tree and a tower, 10 kW on two roofs, the full electrical layout), built in `engine/examples.js`. |
| 6.8.0, build 121 | **The Electrical layout, laid by hand, first build** (his message of 9 Dec, 22:46: "first let me try and use this electrical tab"; the proposal of 18:49 and 19:14, `docs/outline-electrical-solution.md`, section 2): **optional on a plan** (the plan's menu, This plan, **Electrical layout**, Off by default; off: no tab, no page; what was laid is kept); a fifth tab **Electrical**: the parts (**Inverter** with its DCDB and ACDB beside it, **Meter board**, **Earthing pits** 1 to 3 for the structure, the inverter and the LA), each placed by a tap on a wall (outside or Inside face, 1,500 above the floor tapped) or on the ground; the **cables** the plan asks for (DC from each table to the DCDB, 2 runs; AC from the ACDB to the meter board; the structure's and the inverter's earthing; the LA's down conductor), each laid by taps: the app joins each tap to the one before along the building (on the structure, square across the roof round what stands on it, up the inside of the parapet, over it and down the outside, along a wall face and round its corners, across the ground), **Through the wall**, **Typed run**, **Flip**, **Undo point**, a tap on the end part or **Finish**; where it cannot join simply it says so and guesses nothing; each cable's route, the **cable to order** (route + 10% + 1 m each end, an assumption until his rule) and its way in words; **See-through** (the buildings as glass); a run behind a wall dashed; the **PDF page Electrical layout** (the house as glass with every part and cable, the key, each cable's way and lengths, the parts, the line that they are confirmed on site) before Notes and approval, when Included; page 2's Inverter Location and cable table from it unless typed; Arka's summary keys `inverter_location`, `dc_m`, `ac_m`, `earth_m`, `la_m`, `conduit_m`. The inverter of the size of the system: DC to AC up to 1.25 (`EQ.pick`). The tab bar holds five tabs. |
| 6.7.0, build 118 | **His message of 9 Dec, 22:46** ("you can put gate only for now double gate setup or likr single door gate setup only for now", "put the la on purlin and on pillar option we can put pillar anywhere by moving it, or on purlin by default and let me move the la on the purlin side like on any purlin on the side of it without electirical setup let the la be there in the panel model and keep it very accurate real world shadow of it and have option of 1m(default), 2 and 3m", "the color of listed panels ... some are bit more black some are less", "the color of zam and hotdip ususally", "the sizes of inverter ... and the default", "make now code it"): **the lightning arrester** (`engine/la.js`): every plan has one by default, a copper LA of 1 m clamped at the end of the top purlin of Table 1, at its left end (west on a table facing south); its card in the Solar tab (Mounting: On a purlin end or On a pillar; Height 1, 2 or 3 m; Position, or Pillar height and its distances from two walls; Tip above the roof; Move to another purlin end, Remove); held and slid it goes to the purlin end nearest the finger on any table, or the pillar slides on the roof; **its shadow worked out** as the shadow of a rod 25 mm thick (`SH.rodBand`): a thin line, dark near the rod and fading with distance as the sun is a disc, counted in the 21 December check, the annual shade analysis (an object of its own, "Lightning arrester") and the units (a line across a panel takes up to about a quarter of that panel's direct sun), and drawn on the glass and the roof in the 3D view, the PDF and the video; when it is the only thing that shades, the year says "Only the thin shadow line of the lightning arrester". **A gate** (Build, Add, House: Double gate 3,000 or Single door gate 1,000, both 2,100 high): on the outside of a wall on the ground, moved along the walls, its own card; drawing only. **The 3D look, step 1**: a sky deeper blue overhead, glass and steel reflecting it, true-colour tone mapping. **Panels by model** (`K.lookOf`): every listed model is a silver-framed bifacial panel with glass on both sides (the gaps between its cells show the roof through clear glass); TOPCon cells dark blue, HJT a deeper blue-black with cut corners; 24 half cells down a 144-cell panel, 22 down a 132-cell one; App settings, Panel models, Look. **Steel by coating**: hot dip a bright silver with a faint spangle, ZAM a dark smooth grey, the hat purlins galvalume. **App settings, Inverters**: on-grid and hybrid models with their sizes, Havells and Deye by default (`engine/equip.js`, for 6.8). Videos are made again once (`make` 4). |
| 6.6.2, build 117 | **His message of 9 Dec, 19:14** ("where is the 4k.w set in the table section only 3 and 5 when im doing the 4kw system it's automatically fetching 5 k.w set", "where is the ... option or adding and removing panels like in a 3k.w structure set i can have 5 panels how do i rearrange it ... in the table we should have this na why you removed it (imp)"): **the ZAM kit has the 4 kW set** (it had the 3 and 5 kW sets only, so 4 kW of 580 W, 7 panels, went on the 5 kW set): in the app's kit, in settings saved before (settings version 10) and, read where the sets are listed (`K.setSizes`), in every plan made before, whose own kit is left as it is; 8 kW on ZAM is now two 4 kW sets joined, as on hot dip. **Add or remove panels** on a table's card: the Panels cell takes the whole width, says "Add or remove panels ›" and draws the places small as seen from the front (a panel dark, an empty place a ring); the chip is back as the first of the card's actions. In that mode the card says how a panel is moved (take it off, tap the + where it should go), and when the panels placed are not what the size needs, **Set the system size to N panels** makes them the system size in one tap. Solar, Structure names the sets of the steel ("Sets: 3 kW, 4 kW, 5 kW."). |
| 6.6.1, build 116 | **His message of 9 Dec, 10:26** ("we should have separate page for shade analysis lets not squeeze the shade photo page"): page 10, Sun and shade, has its three plans of 21 December at full size again (420 tall, as before 6.6) with the numbers, the months and the note; page 11, **Annual shade analysis**, has the analysis alone (a larger chart, more rows for the objects); the Generation page of 6.6.0 is gone (12 pages, 11 without the approval page). **Design checks** that do not fit under the numbers go to the Notes and approval page, before the approval ("Design checks, continued" when some were printed on page 10), or to the end of the analysis page when the approval page is not in the PDF; with neither page, the heading counts what is printed ("Design checks, 1 of 4"). With the analysis Not shown, the PDF has no year at all (no line on page 1, no Days with shade row). |
| 6.6.0, build 115 | **The annual shade analysis** (his question of 8 Dec, 22:15: "on which days it's getting the shade"): every day of the year, every 10 minutes, every panel, the thing that shades it named (`SH.yearShade`); the Sun tab's row and sheet **Annual shade analysis** (one statement, the months by the hours of the day, each object with its period, time of day, panels and longest a day; a tap sets the Sun tab to its worst day and hour); the PDF's shade page carries it and a page **Generation** follows (12 pages; App settings, Design PDF and video, Annual shade analysis); page 1, the video's last card and the message say the shade over the year; the sentence "If the panels are clear on this day they are clear all year" is gone. **The 2 kW set** (one bay of the 4 kW set, hot dip) as data, offered only when App settings say so (ASK is to confirm its purlin), alone and never joined. **Measuring around the house** (9 Dec, 09:39): a page of How to use with a drawing (where to stand, the distance from a wall or a corner); the distance of a thing round the house is now the shortest gap from our house to its nearest side, as a tape or Google Maps measures it; the phone's compass with its own title. **Column heights** stated in mm: "Column height 1,800 mm (front) and 2,400 mm (back)" on pages 1, 2 and 8; on a table's card "This table: +150 mm" or "System: +150 mm". Page 2's long values take a second line. |
| 6.5.0, build 114 | **The system and its tables** (his choices of 9 Dec, 04:10): the Solar tab lists the tables right under the numbers ("This system: 2 tables · manual layout"; a tile each with its set and panels) and **Add table** (a tile), which puts a table in free space on the roof in view: the set that covers the panels still missing, else the smallest, facing as the tables there (`addKitTable`, `layout.fitsHere`); the panels number is amber when what is placed is not what the size needs, and a check says so. The card of a kit table: **Structure set** (3, 4, 5 kW, **Join two sets**), **Panels** ("5 on 6 places", Add or remove), **Column height** (this table's own, else the system's; Standard is 1,800 and 2,400; "Same as the system"), Panel height, Faces, Blocks to wall, **Columns and civil blocks** (the civil block's height there now); a table that does not fit says why in mm with **Increase column height by N mm** (`SO.raiseToFit`) and **Move to free space**; Add or remove panels works on all our tables at once ("10 of 11 panels placed"), so a panel goes from one table to another; a system size, a panel, a set combination or Auto layout on a manual layout **asks first** (Auto layout, or Keep the manual layout). **One placement rule**: two solid things never share the same space (`PL.clash`): a slide stops against a wall or a thing and goes along it, a thing pointed at a top goes up onto it where the finger points, ground things stop at walls, a thing added goes on free space (`PL.freeSpot`), what still overlaps is red and named ("The AC overlaps the mumty. Move it clear."). **The house locked** (App settings, Buildings, House position; locked by default): a finger on it moves the view. **Things around the house** by **Distance from our house** (metres, typed in metres) and **Direction from our house** (compass, the phone's compass, or degrees). PDF: the column heights in words, per table when they differ (pages 1, 2, 8, 9). |
| 6.4.1, build 113 | **His message of 8 Dec, 13:37** ("let us decrease a little bit height also if we wanna ... by default no increase no decrease"): the **Column height adjustment** (was Extra column height) makes both columns longer or shorter, from 600 shorter to 3,000 longer, None by default; its pad has six chips on one line (−300, −150, None, +150, +300, +600, the value marked) and a **+/−** key (`signed` on the number pad); page 2's structure line and page 8's caption say "shorter" too. Page 8 otherwise unchanged ("nahh it's fine the page 8"). |
| 6.4.0, build 112 | **His message of 8 Dec, 12:30**: the civil block is cast round the foot of the column and raises nothing (the base plate is anchored on the roof): columns 1,800 and 2,400 from the roof, panels 1,687 to 2,725 with the 580 W panel (1,676 to 2,736 with the 2,382 panel), 300 lower than before, in the engine, the fit, the shade, the PDF and the video; **Extra column height** (App settings, Panels and structure, for new plans, 0 by default; a plan's own in Solar, Structure), both columns longer by it; page 8 draws the column on its plate with the block round its foot; the worker 5 ft 8 in (1,727 mm); **music under the video**: Brand New Beginning by Öman (Epidemic Sound), its own ending on the last card, AAC in the MP4 (App settings, Design PDF and video, Video music). |
| 6.3.3, build 111 | **The civil block on page 8** (his question of 8 Dec, 09:56, read the wrong way): the block was counted under the columns (column tops 2,105 and 2,705); the side drawing showed the block's height, the column's length along it and the column's top from the roof. Undone in 6.4.0. |
| 6.3.2, build 110 | **The designs of 8 Dec** (his yes at 00:33): existing panels stand on whatever roof is under the finger (a neighbour's roof, its mumty, our roof), an arrow raises or lowers the whole set, they are listed in the Solar tab and under Around, their card says where they stand, on our roof they take their space (our tables cannot stand over them) and page 5 lists them; the plan's menu (the outputs as tiles, the plan's rows with their state, Make a copy, Delete apart) and Home's menu (Plans, Learn, App settings; Check this phone moved to App settings, This phone); worked examples and the sample site open unsaved, Back returns to where they were opened, Save as a new plan, the old copies cleared once; generation as SolarSquare (1,310 units per kW a year for Uttar Pradesh, their month shape, our tilt, facing and shade month by month), a Generation sheet from the units, the months on page 10 as a setting; the floor height of the plan (Build tray) and of one building (Height pad: six short chips and one line); the tolerance line on page 5 (±300 mm, a setting); the video's last card redesigned with the shade line. |
| 6.3.1, build 109 | **His next message** (7 Dec, 22:17): a sheet of options (Parapet, Chajja, the Structure, the Panel's custom size, the legs of a site-cut table) stays open under the number pad of a row and comes back with the new value, Back too (the app went one step too far back, to the card); a balcony slid onto the wall of another building (a neighbour), its floor any floor of its building; a chajja by its Floor and its Height above that floor; the worker figure 1,676 mm (5 ft 6 in) everywhere; the design PDF: the tables shown larger on the Structure layout plan with a key plan, the column distances only from walls the table stands in front of (an L-shaped roof printed a minus), roof items only on page 5, their numbers clear of each other, only what rises above the roof lettered on page 6, no worker in the plans of pages 3 and 10, one asterisk on the units, no shade line repeated under Design checks. |
| 6.3.0, build 108 | **His test of 6.2 on the phone** (7 Dec, 20:13): Add or remove panels, with a + on every empty place and the count on the card (the empty place of a set can be moved); the table card laid out for a phone (the set picked from a full-width row, two cells a line, nothing cut at the edge); every tray wraps instead of scrolling sideways (a half-shown chip read as an empty white button); no empty message pill; a balcony and a chajja hang on the outside of a wall and slide along the walls; things around the house set down on free ground in sight; a hoarding stands on legs, counted for the shade; a thin pole picked by a touch beside it, with a move handle; handles kept on the screen; the 3D view: no wobble in a pinch, a glide after a flick, zoom limits, a tap on the Turn pad turns a quarter, the gestures in How to use; Back twice to leave a plan; the side edges of the view kept from the phone's Back gesture; the plan open when the phone closed the app opens again. |
| 6.2.0, build 107 | **The video and the SuryaX folder**: a video of the plan for the customer (about 20 seconds: round the roof, the structure, the sun of 21 December, a last card with the numbers), made on the phone by its own encoder, never uploaded; Share in the PDF preview sends the PDF alone or the PDF and the video together; the folder Documents/SuryaX (Plans, PDF, Videos) keeps a copy of every plan, shared PDF and video, stays when the app is removed, and gives the plans back after a reinstall. |

## 5. The app, feature by feature

Four tabs under the 3D view: **Build, Solar, Sun, Share** (6.8: a fifth, **Electrical**, before Share when the
plan's Electrical layout is on). A tap picks a block or table and its card replaces the tray. Hold to lift and move. Undo and redo in the top bar. Every change is saved on the phone.

**Sheets of options** (6.3.1): a sheet with several rows (Parapet, Chajja, Structure, Panel, the legs of a
site-cut table) stays open under the number pad or list opened from one of its rows; Done or Back there
comes back to the sheet, drawn again with the new value (`back` of `pad` and `pick`, `api.refresh()` of
`sheet` in `ui.js`; a sheet over another lies above its scrim). Its chips change in place. Only a final
choice (a panel model, a set combination, a direction, Remove parapet) or the X closes it. In 6.3 a value
changed from such a sheet closed it and the app landed on the card: "it goes back one more step".

### Arka (6.0, `arka.js`)
- **Log in** (a screen of its own before Home): phone number and password of the person's Arka login
  (`<phone>@staff.stgreenenergy.in`, as Arka). Only a login whose person has **Use SuryaX** switched on in
  Arka (People, the person, the right `suryax.use`) gets in; others are told why. The password is the one
  Shravan set in Arka's People: nobody chooses or changes their own (6.1; the Choose your password form of
  6.0 is gone, and a login marked temporary just logs in). **Forgot password?** sends Arka's request to
  Shravan (`ask_password_reset`), button Send request. The login
  stays on the phone: the app works on a roof with no network. Each start and every return to the app
  (at most every 10 minutes) checks the login; switched off in Arka, the app goes back to the login
  screen with the reason, and the plans stay on the phone. **Log out** is in App settings.
- **New plan** first lists the person's leads in Arka (sheet **Select lead**; **today's visits first**,
  with the visit time, then the technical surveys asked of the person, tag "Survey" with the time or the
  day (6.1: the Project Coordinator's leads come this way, by site access); search by code, name or phone). The list, and the facts of today's visits, are kept on the phone, so a
  lead can be picked with no network ("Your leads as on ..."). A lead that already has plans in Arka
  offers them first ("Open the plan saved ..."), then **Make a new plan**. The New plan form is filled
  from the lead: name, mobile, address, floors (Arka's floors read as storeys: 3 is G+2), and its newest
  requirement: the panel model when one of the Panel models has the requirement's make and watt, then
  the number of panels it offers (8 × 620 W stays 8 panels, not 5 kW worked out again), else its kW;
  and the steel (hot dip or ZAM). **Continue without a lead** stays possible (a quick check):
  such a plan stays on the phone only until it is linked.
- **Opened from Arka** (6.1, `K.open`): Arka's lead page and its technical survey screen open
  `suryax://plan/<plan id>` (the plan opens; brought from Arka when this phone does not have it) or
  `suryax://lead/<lead id>` (the lead's saved plan is offered, else New plan with the lead's details filled
  in; a plan of that lead still only on this phone opens, so no second plan is made). The Android shell
  takes only these two forms (`MainActivity.takeLink`), hands the link over once (`RoofNative.takeLink`),
  and before the login the link waits for it.
- The plan carries its lead (`plan.lead`): the **ST Green ID** is the lead code (page 1 and 2 of the
  PDF; Project details shows it, not typed). Prepared by is the person logged in.
- **Sync** (automatic; nobody sends anything): every save on the phone puts a plan on a lead in the outbox; it goes to Arka
  at most 15 seconds after the first change, at once when the plan is left (Home), when the app goes to
  the background, when the network comes back, and every minute while something waits. The plan on the
  screen goes once its panels are placed and its shade counted (so the summary is whole). A new
  version is made only by a change to the plan: not by opening it, not by the sun's hour on the screen.
  With no network it waits: Home says "1 plan pending sync. It syncs automatically when the phone is
  online." and the plan's tag is **Sync pending**.
- **Two phones**: a save from an older version is refused by Arka (`stale_version`); nothing is
  overwritten. This phone's work becomes a second plan on the same lead (the plan on the screen takes
  the new id), and the other phone's plan comes back under its own id. A message says so.
- **Refused** (not this person's lead any more, too big): the plan stays on the phone, tag **Sync
  failed**, Home says so, the plan's menu says why (6.3.2: the tag at its head and the Linked lead row) and
  Linked lead offers **Retry sync** (the only time a sync button shows).
- **Plans in Arka** (Home, Menu; and on an empty Home, **Restore plans from Arka**): the plans of the
  person's leads, "On this phone" or "Update available"; a tap brings one and opens it, **Download all**
  brings the rest (after a reinstall or on a new phone).
- **Linked lead** (the plan's menu; 6.3.2: a row "Linked lead" with the sync under it and the lead code
  beside it, and the code and the sync as tags at the head of the menu): the lead with the sync's status ("Synced with
  Arka. Version 3, ...", "Sync pending. It syncs automatically.", "Sync failed: ..."), the **Design PDF**'s
  status, and Change lead (a plan already in Arka on another lead stays there; this phone's plan goes to
  the new lead as a plan of its own). No Send button (Bharat, 7 Dec: "shouldn't it happen automatically?").
  On Home a plan with no lead has the tag **Not linked** and its menu **Link to lead**.
- **The design PDF on the lead** (6.1, option A of 7 Dec): Share PDF also hands the PDF to `K.pdfShared`.
  It waits on the phone (`arka.pdf.<plan id>`) until the plan itself is synced, then goes to Arka's
  `drive` function, which keeps one PDF per plan in Google Drive (folder "Roof designs", private to the
  Drive account) and writes its link on the plan; a later share replaces the file. Arka's lead page opens
  it inside Arka. With no network it uploads later by itself. When Google Drive is not connected in Arka
  the PDF is dropped and Linked lead says why. A video is never uploaded.
- Deleting a plan deletes it on the phone only; the question says whether Arka keeps it.
- Without Arka's address in the build (a computer, the tests) none of this shows and the app opens
  without a login, as in 5.5 (App settings then keep "Your name").

### Home and New plan
- The company's logo at the top (5.4: no app name; 5.5: the logo of App settings, Company, else the ST
  Green logo). List of plans (6.0: each with its lead code, and a tag when it is not in Arka); a tap opens
  a plan, its dots offer Make a copy and Delete (6.3.2: no Open there).
- **Home by lead** (6.11; Bharat, 10 Dec 17:40: "for a lead we can have single plan that opens directly or we can make
  mulitple plans for a lead categorized properly and we can have plans of a non lead"; `A.drawHome`): once any plan is on
  a lead, Home lists **Plans by lead** (newest first): a lead with one plan shows that plan as before (a tap opens it); a
  lead with several shows a head row "AG1042 · Ramesh Kumar", "3 plans", and **New plan** (with the Arka login: New plan
  with the lead's details filled in, `RP.arka.newFor`), its plans under it, oldest first, each by its **Plan name**
  (else "Plan 1", "Plan 2"); then **Plans not linked to a lead** (Link to lead on a plan's dots, as since 6.0). With no
  plan on a lead, "Plans on this phone" as before. The **Plan name** (`plan.site.title`, optional) is typed in the
  plan's Customer sheet ("Plan name (optional, for several plans of one customer)"), shown on Home and under the plan
  menu's title, and goes to Arka in the summary (`title`), where the Open plan list of a lead names it. **Make a copy**
  (the plan's menu and its dots on Home) keeps the customer's name and names the copy **Option N** (N: the plans of that
  lead, or of that customer without a lead, plus one); before 6.11 it added "(copy)" to the customer's name.
- **Home's menu** (6.3.2, `H.homeMenu` in `share.js`): its title is the person logged in ("Logged in with
  Arka · phone"), then three groups, each row saying what it does: **Plans** (Plans in Arka, Import a plan
  file), **Learn** (How to use, **Sample site**), **App settings**. Check this phone moved to App settings,
  This phone.
- New plan (6.0: after the lead, above): house size (or "Start with a custom outline", or from a map
  picture), floors **G to G+5** (5.4), house facing.
- **Back** (6.3): it closes a sheet, a tool, a mode, then lets go of the picked thing; with nothing open it
  says "Press Back again to close the plan" and leaves the plan only when pressed again within 2.5 s
  (`A.back`). The phone's Back gesture is a swipe in from the edge of the screen and was easily made while
  the view was moved: the middle of the left and right edges of the 3D view (200 dp, as Android 10 and later
  allow) are kept from it (`A.edges`, `RoofNative.gestureEdges`). The top bar's arrow leaves at once.
- **The plan comes back** (6.3, the phone app only): the open plan is kept (`open.plan` in the key store);
  if the phone closes the app while it is behind another (low on memory), the next start opens that plan,
  not the list. Going to Home clears it.
- **The plan's menu** (6.3.2, the dots in the top bar, `H.planMenu`): the customer as its title with the
  size and address under it; with Arka the lead code and the sync as tags; the outputs as tiles (Design
  PDF, Video on the phone, Picture, Plan file; the Share tab is one tap away too, on purpose); **This plan**:
  Customer, Project details ("5 to fill" or "Filled", `RP.doc.detailsLeft`), Linked lead or Link to lead
  (with its sync), Check list ("3 of 5 done"), 6.8: **Electrical layout** (On or Off, `data-m="elec"`, a tap
  switches it); then Make a copy and How to use; Delete this plan apart, red.
- **Worked examples and the sample site are not saved** (6.3.2, `A.openTemp` in `app.js`; Bharat, 8 Dec:
  "if i open any worked example or sample plan it does not go to the list"). Opened from How to use
  ("Open this example") or Home's menu (Sample site), the plan is shown as **Worked example** or **Sample
  site** with "<title> · Not saved" in gold under it. Nothing of it is saved, synced, copied to the SuryaX
  folder or kept as the open plan; a PDF shared from it is not kept either. Back twice (or the top bar's
  arrow) goes back to where it was opened: the plan that was open, else Home, and an example opens its
  page in How to use again (`A.leave`). Its menu: **Save as a new plan** (a copy with its own id, in the
  list, prepared by the person logged in; `A.saveTemp`), the example's page, All worked examples, and Try
  the outputs (Design PDF, Video, Picture, Message). Once after the update to 6.3.2 the examples and sample
  copies the app had saved (ids `demo` and `example-...`, and every "Divesh Gupta" sample copy) left the
  list, unless linked to a lead (`A.cleanOnce`, key `clean.632`; his yes, 8 Dec 00:33).

### Build
- **Add**: House (Floor, Part floor, Room, Mumty, Wall, Chajja, Balcony), On the roof (Duct, Tank, Tank on
  a stand, AC, Water heater, Dish, Tin shed, Pots, Keep free, Other thing), Around (Neighbour, Neighbour
  with mumty, Tree, Mobile tower, Pole, Overhead tank, Hoarding), Solar (Our panels, Existing panels).
- A block's card: Length, Width (or Shape for an outline that is not a rectangle), Height (floors G to G+5
  or mm), distance from two walls, Lift, Parapet, Chajja, Draw, Copy, Delete. Typed values are marked measured.
- **One placement rule** (6.5; Bharat, 8 Dec: "if we put something on something it goes above it not inside
  it if it works in real world"): two solid things never share the same space (`PL.clash`). Things on a
  surface take its space: a thing on a roof stays inside the inside face of the parapet (a room, a floor or
  a mumty up to the outer face), and away from every other solid thing on that roof; a tree takes only its
  trunk; a keep free area, a duct, a tin shed or bamboo shade (over things) and a balcony or chajja on a wall
  take none. Touching is allowed (10 mm). **Held and slid** (`dragMove` in `edit.js`): against a wall or a
  thing it stops, flush, and goes along it as the finger moves on ("Against the mumty" on the label); pointed
  at a top that can carry it, it goes up onto it where the finger points, kept inside it (before 6.5 it was
  held at the height it was grabbed at, went past the top and dropped to the roof inside the mumty); where it
  cannot stand it stays at the last place it could. A block that starts in another's space (an old plan)
  moves freely until it is clear. Trees, poles, towers, hoardings, overhead tanks and neighbours stay on the
  ground and stop at walls; a neighbour may touch our wall. **Added** (`freePlace` in `build.js`,
  `PL.freeSpot`): on the free place nearest to where it was put, on the surface in view. **What still
  overlaps** (an old plan, a typed distance, a block stretched by its dots) is red where it stands (the
  marks of `E.refresh`) and named in the checks: "The AC overlaps the mumty. Move it clear." (`res.clash`).
- **The house is locked in place** (6.5; Bharat, 9 Dec: "make a switch in the settings for this by default
  house doesn't move"): App settings, Buildings, **House position**: Locked (default) or Can be moved
  (`S.lockHouse`). Locked, a hold or a slide on the house moves the view; the first time a message says
  "The house is locked in place. To move it: App settings, Buildings, House position."; it has no turn
  handle. Its size, its height and its walls still change by its dots and its card. (The message shows once
  a session.)
- **Floor height** (6.3.2; Bharat, 8 Dec: "can we chagne the floor height from the plan itserlf ours and
  neigbours without cluttering the ui??", then "looks a bit cluttered fix it smartly"). The Build tray's
  Floor height is **this plan's** (`plan.floorH`, every building counted in floors, ours and the
  neighbours; 10', 10' 6", 11' or typed). A new plan takes it from App settings, Buildings; a plan made
  before 6.3.2 has none and follows App settings as before. One building can have its own: its Height pad
  shows the floors as six short chips on one line (G to G+5) and under them one quiet line, "Floor height
  3,200 · Change" (or "Floor height 3,353, this building only · Change"); Change opens the floor height of
  that building over the pad (with "Same as the plan" when it has its own), and the Height pad comes back
  with the new height. A height typed in mm stays as typed. `A.floorH()`, `A.fhOf(b)` in `app.js`;
  the pad's `grid`, `link` and `valueOf` in `ui.js`.
- **Parapet**: one height for all walls, or per wall, or none on a wall. 6.11: on a building with an outline, the Roof edge
  row and its sheet below; the old Parapet sheet stays for a balcony and a wall.
- **The cards in sections** (6.11; Bharat, 10 Dec 16:33: "properly in their respective categories ... easily seeable ...
  not hidden"; `buildingCard`, `tankCard`, `shedCard`, `ductCard` in `build.js`): as the table's card, full rows first,
  then the cells two to a line, the actions at the end. A **building** (house, floor, part floor, room, mumty,
  neighbour): **Outline** ("Rectangle · 4 walls · 96.0 m²", **Edit corners** "type a wall, move a corner" and **Redraw
  outline** "wall by wall, from corner 1", the Shape and Draw chips of before), **Roof edge** (its words, "Parapet 900 ·
  walls 1, 3, 4", "Railing 1,000 · wall 2", "Section 1,500 on wall 1", "No parapet"; a small drawing of the outline with
  each wall by kind; **Edit walls ›**), Length, Width, Height, House facing (the house), Door (a mumty), From wall twice,
  Chajja, **Roof finish** (our buildings: Terrace tiles, Terracotta tiles, Mosaic chips, Plain concrete; drawing only;
  `b.finish`, a mumty plain by default), Panels on it; Turn, Copy, Delete. Other blocks keep their card, the chips now
  **Edit corners** and **Redraw outline**.
- **Roof edge** (6.11; Bharat, 10 Dec: "option for parapet to change it to railing one like first we do parapet normally
  and then choose any wall or walls to convert it into railing"; `roofEdge`, `sectionSheet`): a sheet "Roof edge, house":
  the outline from above, each wall drawn by its kind and numbered (FRONT under wall 1 of the house; key: Parapet,
  Railing, Section, None); for **each wall** ("Wall 2 · faces E · 12,000 long") the chips **Parapet**, **Railing**,
  **None** and its height (a parapet's height a link to its pad); **Parapet**: Height (chips "1 course of brick · 100",
  "2 courses · 200", 300, 600, 900, 1,050 or typed) and Thickness (115, 150, 230, 250 or typed); **Railing**: Height,
  from the roof (900, 1,000, 1,100, 1,200), Base wall under it (0, 100, 150, 230, 300), Type (Steel bars, Steel pipes);
  **Sections of another height**: each "Wall 1, 300 from its corner, 2,300 long, 1,500 high", **Add a section** (a
  sheet: the wall, From the corner, Length, Height: taller (a raised part by the stairs) or lower (a step down), 0 a gap
  in the parapet; Remove this section); **No edge on any wall**. A parapet started on a **mumty** or a room is 200 high
  and 115 thick (Bharat, 10 Dec 17:40: "parapet on the mumty too ... small 1,2 layers of bricks in height or maybe more
  or they can be any thick if we are putting panels there we gotta take that too"); on the house and a floor, App
  settings' 900 × 150. Kept as `b.par.ks` (a wall each, 'rail' or none), `b.par.rail` ({ h, base, type }),
  `b.par.secs` ([{ i, at, len, h }]); Edit corners keeps them with their walls (a new corner splits a wall into two of
  the same kind; a removed corner drops the sections of its two walls).
- **Tank** (6.11; Bharat, 10 Dec: "air pipe beside the tank have that in tank settings with adjustments and placement
  have default no pipe", 17:40: "we can move this pipe line on which side or anywhere or distance from tank and all"):
  **Diameter** and **Height** first, amber with "typical: measure it" until typed (Litres fills the typical size of that
  many litres and marks them typical again); **Air vent pipe**: **None** (the default) or **Beside the tank** (75 mm, its
  top 1,500 above the roof, 100 from the tank, on the side nearest the edge of the roof with room: `PL.pipeSpot`); its
  cells **Pipe** (50, 75, 110 or typed), **Height**, **Gap from the tank**, **Side** (eight compass points; the gap kept),
  **Top** (Cowl, Bend, Open); **Place the pipe by a tap** (mode `pipe`: a tap on the roof puts it there, anywhere, beside
  the tank or away from it; no handles meanwhile); **Clearances** when a table of ours stands on that roof near it: "Civil
  block B2 of Table 1: 25 mm from the tank" (red under the setting), "Steel over the lid: 941 mm" (amber under 450, said
  only: tanks may stand under the panels, his word of 17:40), "Civil block B1: 230 mm from the pipe", "Air vent pipe: 413
  mm under the steel" (150 needed). Kept as `b.pipe` ({ dx, dy, d, h, top }). The pipe is drawn grey PVC with its cowl,
  casts the thin shadow of a rod (as the LA's) and is named "Air vent pipe" in the shade over the year.
- **Civil block to a tank or pipe** (6.11; Bharat, 10 Dec 17:40: "take it like 15-20mm gap from the tank.(then give
  warning till 0)"): App settings, Placing the panels, 20 mm by default (`S.tankGap`); Auto layout and Add table keep it
  (`fit.near`, `layout.js`); placed by hand nearer, the table still fits and the Check list warns, for the team only (not
  in the design PDF): "Civil block B2 of Table 1 is 12 mm from the tank 1000 L; 20 mm is kept to cast it." A tank or
  pipe is measured by its true circle (before 6.11 by its 24-sided outline).
- **Tin shed** (6.11; Bharat, 10 Dec: "the teen can be individual or can be attached to wall of anything like wall or
  mumty or roof wall like parapet ... could be lower than the height of that wall ... mostly at small angles"; `shedCard`):
  **Type** On posts ("stands on its own") or **Fixed to a wall** ("posts on the open side": **Fix to the nearest wall**
  turns it square to the nearest wall, the inside of the parapet or a wall of a mumty or room on that roof, its high side
  against it, and says which); **Sheet** Tin (GI, corrugated), Polycarbonate (lets light in: 30% of the sun stopped),
  Bamboo (tattar); **Height, high side** or **Height at the wall** ("200 below its top" when lower than the wall);
  **Slope** (Flat, 5°, 10° the default of a new shed, 15°, 20°; the low side worked out); **Slopes toward** (a side, on
  posts); Length (along the wall) and Width (Projection); **Posts** (4 on posts, 2 fixed to a wall, 75 square). A shed
  made before 6.11 stays flat. Its shade is the sheet in four strips at their heights (`PL.sheetOf`); the posts take no
  room (open point 147).
- **Duct** (6.11; Bharat, 10 Dec: "we have teen shades on duct too"; `ductCard`): Opening, Width; **Shade over the duct**
  None (the default), Tin or Polycarbonate, on four posts at the corners of the opening, with **Height** (1,000, its high
  side above the roof), **Slope** (10°), **Slopes toward** (a wall of the duct), **Overhang** (150 past the opening);
  **Cover on the opening** (Tattar, Tin sheet, Open: as before); Kerb. Kept as `b.shade`; a block of its own for the
  shade (`W.extra`, kind `dshade`).
- **Things keep their distances from their walls** (6.11, `PL.followWalls`): a wall's length typed, a wall stretched by
  its dot, a corner moved, or the same walls drawn again (as many, each the same way round): what stands on that building
  moves with the two walls it is measured from, with all that stands on it; a balcony, chajja or gate stays at its place
  on its wall; the tables and an LA's pillar on it too. With other walls, things stay where they stand and what no longer
  fits turns red, as since 6.5.
- **Start over** (6.11; Bharat, 10 Dec: "if we wanna start over everything is gone"; `H.startOver`): the plan's menu,
  This plan, **Start over** ("Redraw the house, clear the roof, or clear the whole site"): **Redraw the house outline**
  (Draw on the house; things keep their distances when the same walls are drawn), **Clear the roof** (the house stays with
  its floors, part floors, roof edge and what hangs on its walls; everything on its roofs goes, our tables, the LA), **Clear
  the whole site** (every block and table goes; a house of 9,000 × 12,000 with the floors of the old one is put down and
  picked). Each is one change: Undo brings it back. The customer, the lead and Project details stay; the parts of the
  Electrical layout come off their walls (his "yes", not more on the Electrical layout: "don't work on electrical for now").
- **Chajja** on any building: projection, thickness, drop below roof level, all walls or chosen walls.
- **House facing**: on the house card, on the north arrow (tap it), on New plan. Compass or degrees.
- **Draw**: an outline wall by wall. Pick a direction, enter the length. Slanted: tap where the wall ends.
  Close calculates the last wall. Where the shape is not square the app asks for the last wall and one
  diagonal; an angle is never asked. Calculated values are gold. (`draw.js`, `engine/shapefit.js`)
  6.10 (his message of 10 Dec, 14:46: tapping corner 1 "after coming round it makes 5th wall it's not joining"):
  once two walls are drawn **corner 1 is ringed in gold** and a tap within 36 px of it closes the outline, as Close
  does (a pending arrow wall with its length is kept first); it never starts a wall. Walls that come back to corner 1
  (within 30 mm) close by themselves on Next, on an arrow or on Slanted: their last wall is the closing wall and no
  wall of 0 mm follows (`SF.walk`: `back`; the last wall's first corner is put square onto the line through corner 1).
  Square walls whose closing would run along wall 1 or along the last wall are a gap, not a wall: "Walls 1 and 3
  differ by 100 mm, so the outline does not come back to corner 1. Check the lengths." A last slanted wall with no
  length tapped within 600 mm of corner 1 is dropped (the closing is worked out); with a length typed it is the
  closing wall as measured. Closed, the outline is drawn and numbered as the app worked it out; with every wall typed
  it says "Shape closed. Every wall is as typed." The hint: "Close, or a tap on corner 1 (ringed in gold), works out the
  last wall."
- **Tree** (5.2): Height, Crown width, Trunk (where the leaves begin), Shape (Round, Tall and narrow,
  Wide and spreading, Palm), Leaves (Dense: stops 85% of the direct sun; Thin: 45%).
- **Mobile tower** (5.2): Height, Base, Top, Type (Lattice on four legs: a thin net of shadow counted as
  25% shade; Single pole: full narrow shadow). Antennas at the top count 60%.
- **Overhead tank** (5.2): a big tank on legs beside the roof.
- **Balcony** and **Chajja** (6.3): they hang on the outside of a wall (`b.att`, kind `wall: true`). Added on
  the wall of the building in view (else the house) that faces the camera, in its middle; a balcony goes
  on a neighbour when the neighbour is in the middle of the view. A balcony: 3,000
  long, 1,200 out, a 150 slab whose top is the floor level of the top floor (G+1 on a G+1 house), a railing
  of 1,000 on its three open sides. A chajja: 2,500 by 600, 100 thick, its underside 2,100 above the floor of
  its building. Their height counts from the foot of the building (`w.base` is the building's base, not its
  top). Held and slid, they move along the walls and round the corners, flush with a corner or the middle of
  a wall by a click (`wallMove` in `edit.js`); 6.3.1: slid near the wall of another building that stands at
  their height (a neighbour, a floor on the house), they go onto it at the same height above the ground
  (that wall must be 400 nearer than the old one). The arrow sets the height: a balcony's floor clicks to
  the floors, a chajja to 2,100 above the floor of each storey. Card of a balcony: Length, Projection,
  Floor level (G+1 up to the top storey of its building), Railing, Slab, From the corner. Card of a chajja
  (6.3.1): Length, Projection, **Floor** (G to the top storey), **Height above the floor** (2,100 at first;
  any height), Slab, From the corner. The head says "Wall 2 of the house" or "Wall 1 of Neighbour 2". Not a fault that they stand outside the house. A balcony or chajja
  made before 6.3 (no `att`) keeps its old rule: on the roof, its lift above it. The building card's own
  Chajja (per wall) is unchanged.
- **Distance and direction** (6.5; Bharat, 9 Dec: "if i wanna put like the mobile tower or the things how do
  i measure it is how much distance ?? let's do that one in meters by default these big distances"): the card
  of a tree, a pole, a mobile tower, a hoarding or an overhead tank (not a neighbour, whose gap to our wall
  stays in mm) has **Distance from our house** ("12.2 m", feet under; the pad opens in metres) and
  **Direction from our house** ("325° NW", from north; the eight directions, **Use the phone's compass**,
  or the degrees typed). A typed distance keeps the direction, a new direction keeps the distance. Held and
  slid, the label says "18.4 m from our house" and under it "135° SE". 6.6 (Bharat, 9 Dec 09:39: "where to
  stand on the roof ... and to count distance in any direction"): the distance is the **shortest gap from
  our house to the nearest side** of the thing (a tree: its trunk), square to the wall it faces or from the
  corner when it stands off a corner, as a tape or Google Maps measures it (6.5 counted to its middle along
  the line from the middle of the house); the direction is the compass bearing from the **middle of our
  house**, where the person stands on the roof (`PL.fromHouse`, `PL.atFromHouse`). The pad says so ("The
  shortest gap from our outer wall to the nearest side of the mobile tower: square to the wall it faces, or
  from the corner when it stands off a corner.") with a link **How to measure**; the Direction sheet says
  "Stand in the middle of our roof" and has **How to measure** too; the phone's compass opens as
  "Direction of the mobile tower" (it said "Which way the house faces" in 6.5).
- **Things around the house** (6.3: tree, mobile tower, pole, overhead tank, hoarding) are set down on the
  ground where the middle of the view meets it, and if that is inside a building, on the free ground nearest
  to it on the camera's side, 800 clear of every building and in sight (`clearOf` in `build.js`; a pole
  added while the view looked at the roof stood inside the house).
- **Hoarding** (6.3): the board up on steel legs: Board length, Board height, Height to the board (the
  legs), Legs (two up to 7 m long, three up to 12 m, then four; or typed), Top above the ground. The legs
  are 200 square, under the middle of the board's depth, drawn on base plates and counted for the shade as
  solid columns (`PL.legsOf`).
- **Gate** (6.7; Bharat, 9 Dec 22:46: "you can put gate only for now double gate setup or likr single door gate
  setup only for now"): Add, House, **Double gate** (two leaves, 3,000 wide, 10 ft) or **Single door gate** (one
  leaf, 1,000 wide), both 2,100 high (7 ft): on the outside of the wall of the building in view that faces the
  camera, on the ground (`addOnWall` with `b.leaves`). Mild steel, painted: each leaf a frame of square tube, a
  sheet below its middle rail, bars above it, a handle. Its card: **Type**, **Width**, **Height**, **From the
  corner**; held and slid it moves along the walls as a balcony does; no arrow, stretched only along the wall.
  Drawing only: it takes no space and throws no shade (`shade.js` skips it). 6.10 (Bharat, 10 Dec 14:46: "when we put
  front gate there is wall behind it"): it closes an **opening in the wall**, as a gate to the parking or the porch
  does: behind it the wall is dark (`gateIn`, with a floor line), a lintel 160 high over it and a jamb 120 wide each
  side, in the colour of the bands (`gate()` in `scene.js`, from `PL.wallOf`). Drawing only.
- **Mumty door** (6.10; Bharat, 10 Dec 14:46: "the gate of mumty either we can rotate mumty or move it's gate which
  ever is easy for you and that gate opens if the structure is near that we can see like if it is opening or not ...
  show warning that if mumty door is clashing with our column or panel or pillar"): the mumty's card has a cell
  **Door** ("Wall 1, opens onto the roof"; amber when something is in its way) and its sheet (`doorSheet` in
  `build.js`): a note (green "The door opens clear of everything on the roof.", or the check in red), **Wall, and the
  way it faces** (a chip a wall of 1,000 or more: "Wall 1 · S"), **From the corner** (facing the door from the roof,
  from the left corner of its wall to the door frame), **Width** (750, 900, 1,000, 1,200 or typed), **Opens** (Out onto
  the roof, the default, or Into the mumty), **Hinges, as you face the door from the roof** (Left, the default, or
  Right). The sheet stays open with the new values. Kept on the mumty as `b.door`; a mumty with none keeps the door
  where it was drawn before (the longest wall looking onto the roof, in its middle, 900 wide). In 3D the door has its
  handle on the side away from the hinges. While the mumty is picked, the floor the door sweeps when it opens out (a
  quarter circle round the hinge, as wide as the door) is drawn on the roof, green when clear, red when something is in
  its way, with the leaf standing fully open over it, see-through, so a table it would hit cuts into it (`E.refresh`;
  `SC.mark` draws an item's `leaf`). 6.11 (Bharat, 10 Dec 17:40: "don't show the opening of door thing in all of the pdf or
  normally viewing only when we wanna check it ... and give warning if it is colliding otherwise don't show it by
  default"): the swing shows only while the Door sheet is open (`st.doorOpen`) or while something stands in its way; the
  check is in the Check list, not in the design PDF. The **check** (warn, in the Check list; 6.10 also in the PDF's design checks): "The door of the mumty
  cannot open fully: column B1 of Table 1 stands in its swing. Move the door (the mumty, Door) or what is in the way."
  (also: "Table 1 is 1,615 mm above the roof over its swing; the door is 2,100 mm high", "the tank stands in its
  swing", "the parapet of the house at wall 3 stops it", "it opens past the edge of the house", "the pillar of the
  lightning arrester stands in its swing"; two at most, then "and n more"). Only our mumty is checked. Turning the
  mumty (Turn) is still there; moving the door was the easier way and covers it.
- **Picking and moving** (6.3): a touch within 22 px of a thin upright thing (a pole, a dish, a single-pole
  tower) picks it unless something solid stands in front there (`thinNear` in `scene.js`). A thin block, or
  one under 16 px on the screen, has a **move handle** beside it (drag it; a tap says what it is). A tap on
  any handle says what it is for. Handles are kept on the screen, clear of the view's buttons (a big block
  put them past the edges), and are not drawn again while a finger is on one. The card ends with how to
  move the block. A round block's size is its **Diameter**.
- **Trace** (Build tab): tap the corners of a building in a flat plan of the house with 6 m of ground all
  round (5.4), or on the map picture when there is one.
- Measuring with the phone: heights by camera and tilt, compass (`tools.js`). Map picture and tracing
  (`picture.js`).

### Solar
- System size chips (2 to 10 kW, Maximum, or a number of panels). Numbers: panels, kW, units a year*, sun score.
- **Generation** (6.3.2, a tap on the units, which carry a small arrow; `P.generation` in `solarui.js`):
  "Estimate for 3.48 kWp at <address>", the units of each month as bars with the number on each (the
  months under 70% of the best lighter), "with the shade on this roof"; then Units a year*, Units a day*
  (lowest month to best month), Best months, Lowest months; the estimate note. Always in the app (Bharat,
  8 Dec: "the geenration in the app keep it"). How the numbers are made: section 6, "Units".
- **Panel**: models grouped by size. Custom size possible.
- **Structure**: Prefab kit (Material: Hot dip or ZAM; civil block size; 6.4: **Columns**, the column height
  adjustment and the column lengths, with a line that the civil block, cast round the base plates, raises
  nothing) or a site-cut structure (raised, low). The adjustment is the plan's own
  (`solar.structure.extra`): a new plan takes it from App settings, a plan made before 6.4 has none (0).
  6.6.2: under Material the sheet names the sets that steel is sold in ("Sets: 3 kW, 4 kW, 5 kW.").
- **Column height adjustment** (6.4 as Extra column height; 6.4.1, Bharat, 8 Dec 13:37: "let us decrease
  a little bit height also if we wanna like but by default no increase no decrease"): both columns longer
  or shorter than the kit's, None by default. Its pad (`RP.kitui.columnPad`, the same in App settings and
  in a plan): six chips on one line, −300, −150, None, +150, +300, +600, the value now marked; any number
  from 600 shorter to 3,000 longer typed; the **+/−** key at the bottom left makes it shorter (the pad's
  `signed`). The row shows None, +300 mm or −150 mm (`RP.kitui.adjustText`, a minus sign, not a dash).
- **Sets**: how the system is made from the kit's sets. Automatic, or any listed combination, joined into
  one table or as separate tables.
- **Auto layout**, **Fit check** (every set and two of each joined, per facing: fits with the margin in mm,
  or does not fit with the reason, or fits with an overhang in mm). 6.5: Add table is a tile of the system.
- **The system and its tables** (6.5; Bharat, 8 Dec 22:15: "these multiple table concept is for like if we
  are putting a single system in 2 or 3 parts on the roof", "we will only implement this only if it is
  robust"). A system is the sum of its tables. System size, panel model (one for the system: 9 Dec, "lets
  keep the panel model same") and structure are set once; each table has its own structure set, panels and
  column height. Right under the numbers: "This system: 2 tables · manual layout" and a tile a table (its
  name, set and panels, red when it does not fit; a tap opens its card), then **Add table** ("In free
  space"). The panels number is amber when what is placed is not what the size needs ("12 panels of 6"),
  and a check says "12 panels placed; 6 needed for 3 kW.".
- **Add table** (6.5, `addKitTable` in `solarui.js`): a table of the kit in free space on the roof in view
  (`layout.fitsHere`: the middle of the biggest free pocket, no glass past the house): the set that covers
  the panels still missing, else the smallest; if it does not fit, the next smaller set; facing as the
  tables on that roof. Only the panels still missing are put on it (the rest of its places empty, as App
  settings say). When no set fits it is put in the middle of the view, red, and a message says why. The
  layout becomes manual. About 0.7 s on a computer (geometry only: the sun is not weighed, open point 88).
- **Nothing placed by hand is replaced without a question** (6.5, `askRelayout`): on a manual layout a new
  system size, a new panel model or size, a set combination or the facing asks first: **Auto layout** (Undo
  restores the tables) or **Keep the manual layout** (the tables stay; for a size, only the size asked
  changes). The Auto layout button asks "Replace the manual layout?". A prefab kit for a site-cut structure
  (or back) can only be laid out again. On auto layout nothing is asked, as before.
- A kit table's card (6.5): the head "Table 2 · 5 panels · 2.9 kW", under it the set and its state; **Structure
  set**, a full-width row of the kit's sets ("3 kW, 6 places") with **Join two sets ›** at its top right (a
  list of the joined tables the kit allows; on a joined table the link names it, "2 × 3 kW joined ›");
  **Panels** (6.6.2: across the card, under the set: "5 on 6 places", the words **Add or remove panels ›** at
  its top right, and the places drawn small as seen from the table's front, the front row at the foot, a
  panel dark, an empty place a ring; `placeMap`, not drawn for more than 14 columns or 4 rows; 6.5 had only
  a small grey "Add or remove" under the number, which he did not find); **Column height** ("1,800 · 2,400", under it Standard, "This
  table: +150 mm" in green, or "System: +150 mm" (6.6; 6.5 said "+150 mm, this table" and "+150 mm, as the
  system"); a tap opens the pad of 6.4.1 for this table, with
  "This table: +150 mm · Same as the system" when it has its own; a value equal to the system's is not
  kept as its own); **Panel height** (low · high, feet under; a tap opens the same pad); Faces; Blocks to
  wall (two); **Columns and civil blocks** (wide: "4 columns · block 300 high", a sheet with this table's
  civil block height at its head, then every block from two walls and the marking checks). Actions: **Add or
  remove panels** (6.6.2: back as the first action, as in 6.3), Move all, Rotate 180°, Copy, Delete (Auto
  layout is in the Solar tab). The card of a site-cut table and of existing panels has the same Panels cell.
- **A table that does not fit** (6.5): its card says why in mm ("5 kW set · Too low over the mumty: 83 mm
  short") and offers, each one tap: **Increase column height by 100 mm** (`SO.raiseToFit`: the least, in
  steps of 50, that makes it fit where it stands with no glass past the house; not offered when longer
  columns do not help: a block off the roof or on a thing, another table in the way) and **Move to free
  space** (the middle of the biggest free pocket for its set on its roof, as it faces; or a message that
  there is none). The app itself never moves a table or lengthens its columns.
- **Existing panels** (a neighbour's, or rarely on our roof): Columns, Rows, Low edge, High edge, Faces, Panels
  (6.5: a cell, "8 on 8 places", in place of the chip), Copy, Delete. Shade only, no structure. 6.3.2 (agreed 8 Dec, 00:04): held and slid, they go
  onto whatever roof is under the finger (a neighbour's roof, its mumty, our roof, a floor), at its height
  (`edit.js`: the pick of the top under the finger; before, a set slid onto a mumty sank into it); an
  **up and down arrow** on the view raises or lowers the whole set, the low and the high edge together
  (`theirRaise`); listed as tiles **Existing 1, 2** (with the count and the building) in the Solar tab under
  "Existing panels · shade only" and in Build under Around; a tap picks them and turns the view to them
  with the roof they stand on (`P.showTheirs`); the card's head: "Existing panels 1 · 8 panels", under it
  "On the mumty of Neighbour 2 · shade only" (`P.where`). On our roof they take their space: our tables keep
  300 from them ("Over the existing panels", in the fit, Auto layout and Fit check), and page 5 lists them.
- **The table card** (6.3; 6.5 above): the cells two to a line; the actions wrap; a hint how to move and turn it.
- **Add or remove panels** (6.3, was Remove panels): a tap on a panel takes it off, a tap on the **+** shown
  on every empty place (or on the place itself) puts a panel there; the card shows "5 panels on 6 places ·
  2.9 kW". Off one place and on another moves the empty place of a set. A table keeps one panel at least.
  The plan goes to manual layout, as with any change by hand. 6.5: on our tables it works on all of them at
  once: a + on the empty places of every table of ours (`E.panelTables`, the handles carry `data-t`), the
  card says "10 of 11 panels placed · on 2 tables · 5.8 kW" (amber when not what the size needs), so a panel
  taken off one table can be put on another's empty place. On existing panels, only that set. 6.6.2 (Bharat,
  9 Dec: "in a 3k.w structure set i can have 5 panels how do i rearrange it"): the card says how a panel is
  moved ("To move a panel, take it off and tap the + where it should go."; with no place empty: "its place
  stays empty with a +, and a tap on the + puts a panel back. Every place has a panel now."); and when the
  panels placed are not what the size needs ("6 of 7 panels placed", amber), **Set the system size to 6
  panels** makes them the system size in one tap (the target becomes that number of panels, the tables stay,
  the check about the count goes).
- **Lightning arrester** (6.7, `engine/la.js`, `P.laCard` in `solarui.js`; Bharat, 9 Dec 22:46: "put the la on
  purlin and on pillar option ... on purlin by default and let me move the la on the purlin side like on any purlin
  ... let the la be there in the panel model and keep it very accurate real world shadow of it and have option of
  1m(default), 2 and 3m"). Every plan has one: a plan with no `la` gets the default, a copper LA of 1 m clamped at
  the end of the top purlin of Table 1, at its left end as seen from the front of the table (west on a table
  facing south). The Solar tab lists it under the tables (tile "LA · 1 m", "Table 1, top purlin"; with none,
  **Add LA**). Its card: **Mounting** (On a purlin end, On a pillar), **Height** (1 m standard, 2 m, 3 m: the LA
  itself, foot to tip), **Position** (the table, which purlin, which end; a tap is **Move to another purlin end**:
  a gold mark at every purlin end of every table in sight, a tap clamps it there) or, on a pillar, **Pillar
  height** (by default its top level with the highest edge of the panels on that roof, "Level with the panels")
  and **From wall** twice (typed: the pillar moves square to that wall), **Tip above the roof**; **Remove** (Undo
  brings it back). A tap on it in the view picks it (an unseen column 300 across round the rod); held and slid, on
  a purlin it goes to the purlin end nearest the finger on any of our tables, on a pillar it slides on the roof,
  inside the parapet and clear of what stands there (the label gives the distances from two walls); a move handle
  beside it does the same. A table moved by a finger takes its LA with it; Auto layout gives an LA whose table is
  gone to the first table, at the same purlin end. The card says, from the annual analysis, when its shadow
  crosses the panels. What it is: a copper rod of 25 mm with a five-point spike head 300 tall, clamped 45 mm out
  from the purlin's end with its foot 120 below the purlin's middle; on a pillar a GI pipe of 50 mm on a base
  plate of 200 × 200 (assumptions, open point 113). **Its shadow** (section 6, "6.7"): worked out, not from the
  shadow map (a rod of 25 mm is finer than its texels): a line on the glass of every panel and on the roof it
  stands on, dark near the rod (all of the sun stopped up to about 2.7 m from it), softer and wider further away
  (half the sun up to about 6.6 m), only where that spot is in the sun at all (`laShadow` in `scene.js`). On the
  sample site, the LA at the west end shades one panel of the top row on afternoons all year (about 12:50 to 2:50
  pm), about 0.7% of the year's units; at the east end in the mornings, a little more.
- Round buttons on the view: **Fit** (the best view, see below), **Top**, **Steel** (panels see-through,
  with a worker standing under the panels for scale).
- **Top** (5.4): a **flat plan**, straight down with no perspective (an orthographic camera), the front
  of the house at the foot, the house with 3.5 m of ground all round (`A.topBox`). One finger slides it
  (the point under the finger stays under it), a pinch zooms, a tap picks, a picked block moves as in 3D
  (the finger tests check these). Two fingers up tilt it and the 3D view is back. Tilting the 3D view all
  the way up also gives the flat plan.
- **Best view** (5.3, `views.js`): opening a plan and Fit put the camera where the app works out it is best:
  from the side the panels face, turned about 35° to the side that shows more of the house front, about
  45° down (the document's pictures about 50°). A building, tree or tower in the line of sight moves it to
  the next angle, then higher. The roof with a storey of wall and the panels fill the screen (`CAM.frame`).

### Moving round the 3D view (5.0; polished in 6.3, `camera.js`)
- One finger slides the view (the point under it stays under it); a quick flick glides on for a moment,
  slowing, and any touch stops it (the finger's speed over its last 0.1 s, from the touches' own times;
  under 0.35 px a ms, no glide). Above the horizon a finger still slides the view.
- Two fingers: pinch zooms on the point between them; a twist turns the view, once the fingers have turned
  7° (a pinch no longer wobbles it); both up or down together tilt it. Zoom in stops 0.9 m from the point
  under the fingers; zoom out stops at four times the size of the site (at least 150 m).
- The **Turn pad** (the round button at the foot of the view): a tap turns the view a quarter round the
  middle of the screen (the first tap says so); a slide turns and tilts, and a flick sideways glides on.
- Double tap comes closer; Fit, Top as before. How to use lists the gestures ("Moving round the 3D view").

### The 3D models (5.3)
- Panels as half-cut mono modules (6 × 24 cells, backsheet lines, busbars) with an aluminium frame on all
  four sides; houses with a plinth, a band at each floor slab and at the roof slab, a coping on the
  parapet; a mumty with its door (on the wall facing the roof) and a projecting slab; moulded tanks with a
  dome, ribs and a lid; an AC with its fan grille; neighbours each in a quiet colour of their own; trees
  with leaf clumps on the crown shape, palms with fronds; a pole with a cross arm and insulators.
  Drawing only: the engine and the shade use the measured shapes.
- 6.7, the look, step 1 of the proposal of 9 Dec (his "yeah" of 22:46): a **sky dome** deeper blue overhead and pale
  at the horizon, its colours following the sun's height (`makeSky`, `skyTo`); the glass, the steel and the copper
  reflect a sky made once (a PMREM environment map on shining materials only, so the walls keep their colour);
  **true-colour tone mapping** (`NeutralToneMapping`), a little more sun and a little less sky light to match.
- 6.7, **panels by model** (Bharat: "the color of listed panels we have already in the app like some are bit more
  black some are less"; `K.lookOf`, `panelTex(look)`, `lookMats`): from the makers' sheets and sellers' pages read
  on 9 Dec, every listed model is a bifacial panel with glass on both sides and a silver anodised frame, so the gaps
  between its cells are clear glass that shows the shaded roof under it (not a white backsheet); TOPCon cells dark
  blue with fine busbars; HJT cells (Reliance 710, Waaree 705) a deeper, more even blue-black with the cut corners
  of their cells; 24 half cells down a 144-cell panel (2,278 long), 22 down a 132-cell one; the underside dark
  through the glass. Existing panels keep the older look (a white backsheet). App settings, Panel models, a model:
  **Look, as in the 3D view** (Frame Silver or Black; Between the cells Clear glass, White backsheet or Black
  backsheet; Cells TOPCon or HJT), kept on the model (`look`).
- 6.7, **steel by coating** (read on 9 Dec): hot dip galvanised steel looks bright silver with a faint spangle when
  new and weathers to matte grey; ZAM (zinc, aluminium, magnesium) is a naturally dark, smooth grey without
  spangle; the hat purlins are galvalume, a fine spangled silvery matt. The kit's members keep the coatings of the
  supplier's list (`KIT.sets`: on both kits the side bracing hot dip, the rear bracing ZAM, the purlins galvalume;
  the columns and rafters by the kit): before 6.7 the two colours were the wrong way round.

### Sun
- Day and time slider with play, shadows in the 3D view, sun score colours per panel, the shade zone.
- **Play** (5.3) first glides the camera to the best view, a little higher (about 53° down), so the
  shadows on the roof show; a finger on the view takes over at any time.
- **Annual shade analysis** (6.6; Bharat, 8 Dec 22:15: "on which days it's getting the shade coz i saw they
  were getting shade in december but not in march and may"): a row under the Sun tab's numbers with the
  statement ("Shade between 9 am and 3 pm for about 3.5 months a year", "No shade between 9 am and 3 pm on
  any day of the year"; "Working out every day of the year…" the first time) and a sheet: the statement
  with the periods (gold, or green with no shade), the chart (the months by the hours of the day, 7 am to
  5 pm by the half hour, each cell the share of the panels in shade; the check hours framed; the key: Sun
  below 10°, No shade, Part of the panels in shade, All panels in shade), **By object**: each thing with its
  periods ("10 Feb to 2 Apr, 10 Sep to 31 Oct"), its time of day, the most panels it reaches on a day and
  the longest it stays in a day; a tap sets the Sun tab to its worst day and hour (the day gets a chip of
  its own, "27 Feb") and says, in the worked example, "Mobile tower, 27 Feb, 11:50 am: 6 panels in its
  shade." (the instant with the most panels at once; on a day it reaches all 9); **Possible
  shade: heights not measured**: a thing whose height was counted in floors, by phone or traced (`HOW_ERR`
  300 or more) that would shade the panels only if it is that much taller ("Measure its height"). Worked
  out in the background, in short slices, for the plan as it is (`A.year`, `A.yearNow` in `app.js`), and
  again after a change to the site or the panels. The worked example with the tower: no shade on 21
  December, the tower around noon from 10 Feb to 2 Apr and 10 Sep to 31 Oct.

### Electrical (6.8, `elecui.js`, `engine/elec.js`)
Optional on a plan (Bharat, 9 Dec 18:49: "keep this optional this electrical section", "we decide it according to use
not by the computer ... we are the one who put this not the app"; 22:46: "first let me try and use this electrical
tab"). The plan's menu, This plan, **Electrical layout** switches it on: the tab Electrical shows and opens; off again,
the tab and the PDF page go and what was laid is kept (`plan.elec.on`). The app proposes no place and no route.
- **The tray**: **Parts** as tiles (Inverter, Meter board, Earthing pit 1, 2, 3; under each "Not placed" or "G+1, wall
  1, outside"); **Cables** as rows (DC cable "Table 1 to the DCDB · 2 runs", AC cable "ACDB to the meter board",
  Earthing "Structure to earthing pit 1" and "Inverter to earthing pit 2", LA down conductor "Lightning arrester to
  earthing pit 3"; one DC cable for each table of ours, the LA's when there is an LA), each with "Place its ends",
  "Not laid", "Laying", "Check this cable" or "12.2 m · 32 m to order"; **Cable to order** (DC, AC, LA, Earthing,
  Conduit); **See-through** and **Design PDF: Included / Not included** (laid for the team only).
- **Placing a part**: a tap on a tile not placed (or **Move to another wall** on its card) asks for a tap: the
  inverter and the meter board on a wall of any of our buildings, **Outside face** or **Inside face** (the inside of
  that outer wall, on the floor tapped; See-through switches on); a pit on the ground. A wall part goes 1,500 above
  the floor tapped (kept below the slab, or under the parapet's top on a parapet). Its card: **Model** (the inverter:
  every model of App settings, Inverters, its kind and size; by default the make of App settings for the size of the
  system), **Face**, **Floor** (G to the top storey), **Height above the floor**, **From the corner** (along that
  wall), Move to another wall, Remove (Undo brings it back), and its cables with their state. The DCDB and the ACDB
  hang beside the inverter, left and right as one faces it, 80 from it.
- **Laying a cable**: a tap on a cable row not laid starts it (mode `elec`): its head says from where ("Starts on the
  structure of Table 1"), each tap on the roof, a wall (the face chosen) or the ground adds a point (a tap on a panel
  is the roof under it; on a parapet's top, the roof at its foot; on a parapet's inside face, inside), joined to the
  one before (section 6, "6.8"); the head then says "2 points · 8.4 m so far", or in red why a tap cannot be joined
  ("Below the roof: say how the cable gets inside (Through the wall, or a typed run)."). **Through the wall** (the
  same place on the other face), **Typed run** (a length measured by tape for the next tap: the stairs, a conduit in
  the wall, a false ceiling; dashed on the view), **Flip** (the other square way to the last point), **Undo point**;
  a tap on the end part or **Finish at the DCDB** (or the meter board, the pit) joins the last point to it, if it
  can. **Later** keeps what was laid ("Laying"). A laid cable's card: Route, Cable to order (runs), its way in words
  ("On the structure of Table 1, 4.0 m; across the roof of the house, 3.9 m; up the inside of wall 1, 0.9 m; over
  the parapet of wall 1; down the outside of wall 1, 2.8 m; along the outside of wall 1, 0.4 m."), **Lay again**,
  **Clear the route**.
- **On the view**: the parts as boxes on their walls (the inverter to the size of its model, the boards white, the
  meter board, the pits as covers on the ground); each cable a coloured tube along its runs (DC red, AC blue,
  earthing green, LA copper), dashed where it runs behind a wall or under a roof, and a typed run dashed between its
  ends; a cable not laid a thin grey dashed line from its start to its end; the points tapped while it is laid.
  **See-through**: our buildings as glass, the neighbours fainter. Back ends the placing or the laying.
- Project details says, over the cable lengths, that page 2 takes them from the layout when they are left empty.
- **6.9, the views** (his "what will be better for the cables view"): the tray's **View** row: **See-through**,
  **Inside view**, **Wall view**. **Inside view** (`X.inside`, `SC.storeys`, `insideBuild` in `scene.js`): one storey
  of our house cut open `SC.CUT` (2,100) above its floor, seen from above (the camera at about 69° down over the
  house): the buildings of our house that span that storey drawn again as walls 230 thick with their cut tops dark
  and a floor, the storeys under it whole, everything above taken away (the roof, the parapets, the mumty, the tables,
  the LA, what stands on the roof), the neighbours and the things around faint and casting no shade; the row of
  storeys (G, G+1, ... every storey of our buildings, a mumty's too) under it, "Cut 2,100 above the floor"; it opens
  on the inverter's storey, else the top one. A tap on a wall of the storey is on its inside face (any face that
  shows from inside the outline is inside), so placing a part or laying a cable there puts it inside; a tap on its
  floor is nothing. It is also in the laying tray (by Outside face and Inside face). It ends on any other tab. **Wall
  view** (`X.wallView`, `drawWall`): a sheet with one face of one wall drawn flat, square on, to scale (`EL.onFace`):
  the ground or the roof it stands on, the wall and its parapet, the floor lines named G+1 ..., Roof, the walls it
  meets at its two ends, a gate, each part (the inverter with its DCDB and ACDB, the meter board) with its height above
  its floor and its distance from the end of the wall dimensioned, each run of each cable in its colour with its
  length on this face on a pill, a mark where a cable goes through the wall (a circle with a cross) or over the
  parapet; seen from inside it is drawn mirrored, as one stands in the room; every label is moved until it lies on no
  other; **Close up** (1 m round what is on the face, the default when something is) or **Whole wall**; **‹ Wall n**
  and **Wall n ›**, **Outside** and **Inside**; under it the parts and the cables of that face with their numbers.
  It opens on the inverter's wall, or on a part's or a cable's wall from its card.
- **6.9, a cable picked** (`o.elSel`): drawn bold, the other cables faint and thin with no tag; **Show the route**
  (`X.follow`) frames its whole route from the way the view looks now, and switches See-through on when the cable
  goes inside; **Wall view** on its card opens the wall of its first point on a wall. **Tags**: a pill with the
  cable's colour and its length ("DC 13.7 m", "Earth 16.5 m") at the middle of each laid cable, the same size on the
  screen at any distance (`tagSprite`; none on the flat plan; a tag near another goes higher). **Side by side**: each
  cable has a shift of its own (38 mm a cable, the cables round the middle); each point moves that much across every
  run it ends, so cables on one path lie side by side and every run stays straight and square; a run on a roof or the
  ground sits on it (22 up).
- **6.9, the duct**: a tap on a duct (Add, On the roof, Duct) while laying is a point on it; from the roof to it the
  cable runs square across the roof; from it to a wall inside below, down the duct to 300 under the ceiling of that
  floor, square along the ceiling to the wall, down its inside face. To the outside it asks for the inside face first
  (then Through the wall).
- **6.9, the checks** (`EL.checks`, in `report.issues`, `ref.elec`): **warn** (printed in the design PDF's design
  checks only when the layout's page is in it): "The inverter on wall 1 gets about 5 hours of direct sun between 11 am
  and 4 pm in April. Put a canopy over it, or move it to a wall in shade." (`EL.sunOn`: the 21st of April, May and June,
  every 15 minutes from 11 am to 4 pm, at a point 40 in front of its face, the casters of the shade; more than 1 hour;
  worked out after the shade is counted), "The DC cable (Table 1 to the DCDB) crosses the keep free area. Lay it
  round." (also a gate), "The meter board is on wall 4, where Neighbour 1 stands against it. Move it to a wall that is
  clear."; **notes** for the team: "Electrical layout: place the inverter and earthing pit 2.", a cable that cannot be
  joined, "2 cables not laid yet." A tap on a check in the Check list opens the Electrical tab with the part or the
  cable picked.

### Share
- **Design PDF** (5.2): the design document, section 7. Preview of every page, then Share PDF. With the
  setting "Separate PDF" the approval sheet follows the pages in the preview with its own button,
  **Share the approval sheet** (file `<customer>-approval-sheet.pdf`). In the phone app (6.2) the button
  is **Share** and asks: **Design PDF**, or **Design PDF and video** (both in one message; the video is
  made first when the plan has changed since the last one).
- **Video** (6.2): the second tile. See "Video" below.
- **Project details** (5.2; 5.5: "This customer only"): ST Green ID (6.0: the code of the plan's lead,
  shown, not typed; typed only on a plan without a lead), Inverter location, Payment type, Excess cable consumption, Offering type,
  additional charges (extra cable cost, inverter location charge, convenience fees), cable and conduit
  lengths (DC, AC, LA, Earthing, Conduit), notes, what the customer will arrange. Kept on the plan as
  `plan.doc`. Also on the plan menu (top right).
- Picture of the view, Message with the numbers (WhatsApp), Plan file, Check list, Customer, Report a
  problem. 6.9: with the Electrical layout on, in the PDF and laid, the message says "• Inverter: G+1, wall 3 of the
  house, inside" and "• Cable lengths: DC 34 m, AC 24 m, earthing 33 m, LA 22 m". No settings of the app inside a plan (5.5). 6.6: the message says the shade over the year ("•
  Some shade 9 am to 3 pm: early Nov to early Feb", "• No shade on the panels, 9 am to 3 pm, all year"),
  worked out first when it is not yet.

### The trays (6.3)
Nothing in a tray scrolls sideways or is cut at the edge of the screen: rows wrap onto the next line, cells
are two to a line, the tiles of blocks and tables are a grid, the system sizes five to a line. A half-shown
chip at the edge read as an empty white button, and a sideways swipe from the edge of the screen is the
phone's Back gesture. The message pill on the view is not shown when it has nothing to say.

### Video (6.2, `video.js`, `VideoMaker.java`)
- A short film of the design for the customer, portrait, 720 × 960, 24 frames a second, about 20 seconds,
  MP4 (H.264, and from 6.4 AAC sound). Four shots, each coming in over the one before:
  1. **Round the roof** (6 to 9 s): from a little further at first, then a turn at one distance and one
     height (41° down). Not a full circle: from the side the panels face, to each side as far as the
     panels stay in sight (80%) and no neighbour's building fills the front of the picture, at most 105° a
     side, at least 24° (`VW.watch`: `panels`, `front`). Words: "Solar design for <customer>", "<kWp>
     rooftop solar", "<n> panels of <W> W".
  2. **Structure** (3.2 s): one table from the front at an angle, close, the camera drifting past, the
     worker under the panels. Words: the structure, "Panels <low> to <high> mm above the roof".
  3. **Sun and shade, 21 December** (7.5 s): the camera stays where the day is played (Play's view) and
     the sun goes from its rise to its set; the hour at the right, a line showing how far the day is.
  4. **The last card** (3 s; 6.3.2, his "i like the video last card new one keep it"): the roof at the top
     (a picture of its own at noon of 21 December, from the angle of page 1 of the PDF, `o.roofPic`) under
     the logo plate; a white panel over it with "Solar design for", the customer, the size as the one big
     number with the panels beside it ("6 panels / of 580 W"), the **shade line** (6.6: over the year,
     `R.yearLine`: green "No shade on the panels, 9 am to 3 pm, all year"; amber "Some shade 9 am to 3 pm:
     early Nov to early Feb", "Some shade every day: 9 am to 10:20 am and 2 pm to 3 pm" or "Some shade 9 am
     to 3 pm, about 3.5 months a year"; before 6.6 the line of 21 December, still used when the year is not
     worked out; open point 50), three facts without boxes (Units a year*, the
     asterisk on the label only; Sun score; Tilt and facing), the estimate note; a deep green band with a
     gold line: the company's name, website and two phones, and the credit line inside it.
  The company's logo (App settings, Company) is at the top left of every shot.
- Like the PDF's pictures it never follows the screen: the scene is drawn clean, the sun is 21 December
  (noon for shots 1 and 2), every angle is worked out by the app, and the same plan gives the same video.
  The camera, the hour and the view are put back as they were.
- How: the page draws every frame (`SC.film`: the 3D view at the frame's size, twice over and made smaller
  for smooth edges; the words in 2D over it) and hands it as a JPEG to the phone
  (`RoofNative.videoStart`, `videoFrame`, `videoEnd`), whose own encoder writes the file (`VideoMaker`:
  MediaCodec with an input surface, each frame given its own time, MediaMuxer). Nothing is recorded from
  the screen: a slow phone makes the same video, later. While it is made the screen shows the frames, a
  bar with the share done, and Cancel. About 500 frames; about a minute on a phone (an assumption: not
  timed on a real phone).
- **Music** (6.4; Bharat, 8 Dec: "use the audio i've attached in the video"): **Brand New Beginning** by
  Öman, Epidemic Sound (2:24, 120 BPM), on ST Green's subscription. The app holds its last 32 seconds, from
  1:52 (`www/audio/brand-new-beginning.mp3`, 192 kbps, 770 KB). The song's own ending is used: its beat
  stops at 26.22 s of that clip (2:18.22 of the song; beats at 0.22 + k × 0.5 s) and only its ring is left,
  so that moment is laid on the first frame of the last card, and the video ends as the ring dies away
  (the video starts about 2:00 of the song, in the full groove). A fade of 0.3 s in and 0.6 s out, level
  0.9. The page decodes the clip (`OfflineAudioContext`) and sends 16-bit PCM, 44,100 a second, stereo, in
  pieces of 128 KB (`RoofNative.videoSoundStart`, `videoSound`, `videoSoundEnd`); the phone's AAC encoder
  makes the sound (160 kbps) and, once the picture is written, `SoundTrack.into` writes a new MP4 with both
  in time order and puts it in the video's place; if that fails the video stays silent
  (`sharedHasSound` tells the page). While it is made the screen says "Adding the music". **App settings,
  Design PDF and video, Video music**: Brand New Beginning · Öman (default) or No music. A video is made
  again when it was made before 6.4 or with other music asked for (`make`, `want` on the video's record);
  the Video sheet names the music. 6.6: `make` is 3 (the year's shade line), so a video made before 6.6 is
  made again once.
- 6.9: a **shot of the wiring** after Sun and shade when the plan's Electrical layout is on, in the PDF and laid
  (4 s: the house as glass with every part, run and tag, the camera drifting past the inverter's wall, `X.pose`;
  words "Electrical layout", "Inverter: Wall 3 of the house, inside, G+1", "DC 34 m · AC 24 m of cable"); `make` 5.
- **Video** tile: makes the video, then a sheet: **Share video**, **Share with the design PDF** (opens the
  PDF preview, whose Share sends both), Play (the phone's own player), Make again. With no change to the
  plan since the last video the sheet opens at once: nothing is made twice. Also on the plan menu.
- The file `<customer>-solar-design.mp4` is in the app's share folder and a copy goes to the SuryaX folder.
  **It is never uploaded**: not to Arka, not to Drive (Bharat, 7 Dec 14:52).
- Only the phone app makes it. In a browser the tile says so.

### The SuryaX folder (6.2, `backup.js`, `BackupFolder.java`)
- **Documents/SuryaX** in the phone's own storage, with **Plans**, **PDF** and **Videos**. It is not
  inside the app, so removing the app (or Clear data) leaves it. Nothing in it is uploaded.
- **By itself**: every plan a moment after each save (`<customer> <lead code> <plan id>.json`, the
  plan file as Share gives it; one file a plan, renamed with the customer); every design PDF when it is
  shared (`<customer> <lead code> <kWp>.pdf`); every video when it is made (the same name, `.mp4`). When
  Home shows, and when the app comes back to the front, every plan whose copy is missing or older is
  written again (copies, imports, plans brought from Arka).
- **Asked once**: the first time Home shows, a sheet says what the folder is for and **Allow file access**
  opens the phone's own screen (Android 11 and later: "All files access" for SuryaX; before: the storage
  permission). Not asked again after that; **App settings, This phone, Backup folder** shows On or Off,
  the count of plans, PDFs and videos, and switches it on later. The app reads and writes only inside
  this folder.
- **After a reinstall**: once the folder is allowed again, the plans in it that are not in the app are
  offered ("Plans found on this phone", **Restore**); also **Restore plans from the folder** on the
  folder's sheet. A restored plan on a lead is settled with Arka before anything is sent (`K.restored`,
  `settle` in `arka.js`): Arka does not have it, it goes as a new plan; the same, it is marked synced;
  Arka's is newer, Arka's is kept; the folder's is newer, it goes on top of Arka's version.
- Deleting a plan from the phone deletes its copy from Plans; its PDFs and videos stay.
- Not in the folder: the map picture under a site (as with the plan file and Arka), and the app's settings.

### How to use (5.2, `guide.js`; 6.9: the examples' plans in `engine/examples.js`)
- The work in five steps, and five worked examples. Each example shows the sketch as made on paper at the
  site, the taps in the app, and "Open this example" (a plan built by code, id `example-<id>`; 6.3.2: opened
  unsaved, section 5, "Worked examples and the sample site are not saved").
- **Measuring around the house** (6.6, `GD.measure`; Bharat, 9 Dec 09:39: "put this in the guid properly
  and also where to stand on the roof in the middle of front or like where make proper guide for this and
  to count distance in any direction"): a row under "On site" in How to use, and **How to measure** on the
  Distance pad and the Direction sheet. A drawing of our house from above (north, "Stand here: the middle
  of the roof", a mobile tower off a corner measured from the corner, a tree in front of a wall measured
  square to the wall, the directions drawn from the middle of the roof, a key), then three parts: 1.
  Distance from our house (the shortest gap to the nearest side; near: a tape on the ground to the trunk,
  the pole or the nearest leg, or a laser held level at the roof edge; far: Google Maps in satellite view,
  a pin on the nearest corner of our house, Measure distance, the circle on the near side of the thing; Lite
  mode has no measuring tool; type it in metres), 2. Direction from our house (stand in the middle of our
  roof, not at the front edge: every metre off the middle can move the thing about a metre; beside a mumty
  in the middle, as near as possible; the phone flat at chest height an arm's length from steel; the top
  edge pointed at the middle of the thing; a figure of eight when the number jumps; no compass: the eight
  directions or the degrees), 3. Then check (Top against Google Maps; its height on its card, Measure with
  the phone). The worked example "Neighbours, a tree and a mobile tower" points to it and to the analysis.
- **6.9: nine worked examples in three levels** (his "in order of difficulties ... so we can show right away to
  someone"), each under its level with a coloured dot: **Easy**: A simple roof, 3 kW; **6 kW on one 5 kW set** (new:
  10 panels of 620 W on the 5 kW set, no place empty; a water heater and the mumty behind the table); 6 kW: two 3 kW
  sets joined. **Medium**: A roof that is not a rectangle; A tight roof: what fits; **Over the mumty: longer columns**
  (new: a 6,000 × 9,000 roof with the stair room in its middle; the 3 kW table over it, its columns in front of and
  behind it, +750 on this table, what Increase column height offers). **Tough and big**: Neighbours, a tree and a
  mobile tower; **10 kW on two roofs** (new: a G+2 house with a part floor on its back half, Table 1 two 3 kW sets
  joined on the G+2 roof, Table 2 the 4 kW set on the G+3 roof, 18 of 18 panels, a G+3 neighbour with existing panels
  that shades two panels on winter mornings, a tree, the LA on a pillar of 2 m); **The full electrical layout** (new:
  opens on the Electrical tab; the inverter inside on G+1 on the back wall, the DC cable across the roof and down the
  duct, the AC cable along the inside, through the side wall and down to the meter board beside the double gate,
  three earthing pits, every cable laid). The plans are built in `engine/examples.js` (`RP.examples.build(id, S)`,
  `LEVELS`); the words, the steps and the tab are in `guide.js` (`EXAMPLES`). The five examples of 5.2 keep their ids
  and their plans.
- Examples: a simple roof 3 kW; a tight roof and Fit check (the coordinator's paper roof, 4,380 × 12,810);
  a roof that is not a rectangle (Draw); neighbours, a tree and a mobile tower; 6 kW as two sets joined
  (5.4: with the 580 W panel, 11 panels on 12 places, the empty place in the middle of the front row; the
  steps say that 600 W and up goes on one 5 kW set).

### App settings (5.4: in parts; 5.5: on Home only, seven parts; 6.9: eight)
One set for every plan on this phone, never part of a customer's plan (Bharat, 7 Dec 03:43: "keep the
app settings separate from the plan settings"). Opened only from Home, Menu, **App settings**. At the top
**Your name** ("Printed as Prepared by on the design PDF of your new plans"), then seven rows, each opening
its own sheet over the list (Back returns to the list), and at the foot the version and "Developed by
Shravan Chaudhary". `RP.share.settings(part)` opens one part directly.

| Part | What is in it |
|---|---|
| **Company** | **Logo** (Change logo: a picture from the phone, made a PNG of at most 900 × 360 and kept in the settings; Use the ST Green logo goes back), company name, phone numbers, website. The logo heads every PDF page and Home; the phones and website print at the foot of page 1. |
| **Design PDF and video** (6.4: was Design PDF) | **Additional notes** (the company's standing points, numbered under Additional Note on page 2: one box a point, Add a point, remove with x, Save; empty boxes are dropped and spaces tidied); **Notes and approval page**: Last page of the PDF (default), Separate PDF (its own PDF, to print and sign), Not included (10 pages; the plan's notes and what the customer will arrange then print on page 2); **Generation month by month** (6.3.2: Shown, the default, or Not shown: the bars of page 10; `S.pdfGen`); **Measurement tolerance** (6.3.2: ±200, ±300 the default, ±400, ±500 mm or Not printed: the line of page 5; `S.tolerance`); **Annual shade analysis** (6.6: Shown, the default, or Not shown; 6.6.1: Shown is a page of its own after Sun and shade, Not shown leaves the year out of the PDF, page 1's line and the Days with shade row too; `S.pdfYear`); **Video music** (6.4: Brand New Beginning · Öman, the default, or No music; `S.videoMusic`, `'bnb'` or `'none'`). |
| **Electrical layout** (6.9) | **On new plans** (Off, the default, or On: `S.elecNew`, read by `A.newPlan`); **Cable to order: extra** (10%) and **at each end** (1,000 mm) (`S.cableRule`, `{ slack, ends }` in m; `EL.ruleOf`); **Inverters** (as in Panels and structure). The line under them: "Now: the route plus 10% and 1 m at each end, for each run." |
| **Panels and structure** | Panel models (makes, wattages, sizes; the default panel; 6.7: the Look of each), Structure kit, **Inverters** (6.7: on-grid and hybrid models with W × H × D as they hang, weight and source; a tap on a model makes its make the default of its kind; Havells and Deye at first; `S.inverter`, `RP.kitui.inverters`), **2 kW set** (6.6: Not offered, the default, or Offered: the set in the hot dip kit of new plans; `RP.kitui.twoOffered`, `twoSheet`: '2x2' in `S.kit.sets.hdg.sizes`), Default structure, Civil block (cast round the foot of each column), **Column height adjustment** (6.4 as Extra column height; 6.4.1: longer or shorter, None by default, chips −300 to +600, typed −600 to +3,000, the +/− key; for new plans, `S.structure.extra`). |
| **Placing the panels** | **Empty places on a set**: Middle of the front row (default), Middle of the back row, End with less sun; Wall gap 300, Clearance around objects 300, Clearance above objects and walls 150, Side clearance of the steel 50. |
| **Buildings** | Floor height 3,200 (6.3.2: for new plans; a plan keeps its own, Build, Floor height), parapet 900 × 150, **House position** (6.5: Locked, the default, or Can be moved; `S.lockHouse`). |
| **Sun and generation** | Units per kW per year (6.3.2: 1,310, Uttar Pradesh, as SolarSquare; spread over the months; was 1,500), shade check hours on 21 December (9 to 3). |
| **This phone** | **Backup folder** (6.2, the phone app: On or Off, what is kept, Allow file access, Restore plans from the folder), feet with mm, eye height, 3D quality, **Check this phone** (6.3.2: moved here from Home's menu). |

With the Arka login (6.0) "Your name" gives way to the person logged in (name and phone from Arka) and
**Log out**.

Saved settings are moved to new defaults by `loadSettings` in `app.js` (settings version 7: empty places
from the back row to the front row, the old Standard notes become the points, the tag line field is gone;
version 8: a list of points still exactly as drafted for 5.4 is dropped, so the 5.5 default shows;
version 9: units per kW per year 1,500 becomes 1,310, any other value typed is kept).

## 6. The engine (`www/js/engine/`, no screen code, tested by `test/blocks.test.js`)

Lengths in mm. Plan frame: the house front (wall 1) lies on y = 0 and faces `site.faces` (compass degrees).

### The plan (one JSON, stored on the phone, shared as a file)
```
plan = { v: 5, id, site: { customer, mobile, address, faces, executive, notes },
  blocks: [{ id, kind, on (parent id), pts | cx, cy, d, h | floors, lift, par, ch, m (measured flags),
             form, leaves, trunk, top }],
  tables: [{ id, ours, on, cx, cy, az, size ('2x3' or '2x3+2x3'), skip: [places], civil } | cut: rows, cols, front, back],
  solar: { target: { kw } | { panels } | null, panel, watt, L, W, T, structure: { kind, set, civil }, kit, sets, mode },
  doc: { id, inverter, payment, excess, offering, chCable, chInverter, chFee, dc, ac, la, earth, conduit, notes, must },
  view: { day, time },
  lead: { id (Arka's lead uuid), code (AG1042), name },   // 6.0; none for a plan without a lead
  floorH }   // 6.3.2: the plan's floor height (none on a plan made before: App settings)
// 6.3, on a block: att: 1 (a balcony or a chajja on a wall: its side on the wall is the first of pts, its
// lift counts from the foot of the building `on`); legs: n (a hoarding's legs, else by its length)
// 6.3.2, on a block: floorH (this building's own floor height, else the plan's)
```
The copy saved on the phone also holds `summary` (6.0: `RP.doc.summary`, the keys of Arka's
`roof_plans.summary`: `kwp, panels, panel, structure, sets, tilt, faces, low_mm, high_mm, fits, overhang,
units, score, customer, executive`). The phone's key store holds the Arka state: `arka.session` (the
login), `arka.sync` (per plan: in the outbox, the version Arka has, what was sent, a refusal),
`arka.leads` and `arka.lead.<id>` (the leads for no network), `arka.phone` (the last phone number).
`plan.world()` stacks the blocks (`W.list`, `W.house`, `W.by`), `solar.build()` makes the tables with their
fit, `report.evaluate()` gives `res` (tables, count, kWp, issues), `report.shadeOf()` adds the shade and units.
A new plan takes the person logged in as its executive (6.0), else "Your name" of Settings; the sample
plan has none of its own.

### The kit (`kit.js`), from the supplier's drawings
- One frame: front column 1,800, back column 2,400, standing 2,732 apart; rafter 4,000 (600 past the front
  column); purlin centres at 100, 1,500, 2,500, 3,900 on the rafter; hat purlin 70 high; tilt 12.39°.
  6.4 (Bharat, 8 Dec: "the pillar baseplate is stuck to the roof"): the base plate, 200 × 200 × 5, is
  anchored on the roof, the column stands on it (`g.base` = 5), and the civil block, 300 × 300 × 300, is
  cast round the plate and the column's foot: it raises nothing (`members`: the plate 0 to 5, the column
  from 5, the block 0 to 300). Column tops 1,805 and 2,405 above the roof (if the 1,800 already holds the
  plate, 5 lower: open point 73). The block's size still matters for the fit (its footprint) and the
  concrete. A site-cut raised leg also stands on the roof, its block round its foot.
- **Column height adjustment** (6.4 as the extra column height, `geom(kit, key, P, civil, extra)`): both
  columns longer by it, everything above them that much higher (`colF`, `colB` the columns' lengths,
  `extra`); `bom(..., { extra })` counts the columns as they are. A plan's `solar.structure.extra`; none
  is 0. 6.4.1: below zero the columns are shorter. `K.ADJUST` (−600 to 3,000) and `K.adjust(v)` keep it in
  range everywhere it is read. With the 580 W panel: −150 gives panels 1,537 to 2,575 (columns 1,650 and
  2,250), −300 gives 1,387 to 2,425, −600 gives 1,087 to 2,125. At −600 the low bolt of every rear bracing
  is still 608 to 635 above the roof (2x4 the lowest), clear of a 300 block (a test).
- Sets: **3 kW** (`2x3`): 2 frames 2,180 apart (calculated, not confirmed), purlin 3,630, rear bracing 2,440.
  **4 kW** (`2x4`): 3 frames 2,320 apart, purlins 2 × 2,470, bracing 2,575. **5 kW** (`2x5`): 3 frames 2,250
  apart, purlins 2 × 3,050, bracing 2,500. Purlins lap 150. Hot dip and ZAM have all three (6.6.2; until
  then the ZAM kit had the 3 and 5 kW sets only, as on the ZAM invoice read on 5 Dec).
- Places = 2 rows × floor((purlin line + 25) / (panel width + 25)): 6, 8, 10 for 1,134 wide panels;
  4, 6, 8 for 1,303 wide.
- With a 2,382 panel (6.4, no extra height): panels 1,676 to 2,736 above the roof, overhang 990 past the
  front columns and 956 past the back ones. With a 2,278 panel: 1,687 to 2,725, 940 and 905. (Up to 6.3.3
  they were 300 higher: the block was under the plate.)
- `bom()` reproduces both invoices to the piece (a test).

### Joined sets (5.2)
Bharat, 5 Dec: "for 6 we will joint ... the purlin of 3 kWs ... 150 mm goes in joining ... 3 holes on both
sides of purlin." A table key `'2x3+2x3'` is sets joined end to end: purlins lapped by `kit.lap` (150) at
the joint, so the columns either side of a joint stand lead + lead minus lap apart (lead: purlin past the end
column: 725 for the 3 and 5 kW sets, 75 for the 4 kW). 3 + 3: columns 2,180, **1,300**, 2,180, purlin line
7,110, 12 places. 4 + 4: the two sets share the frame at the joint (5 frames, 2,320 apart). 5 + 5: 2,250,
2,250, 1,300, 2,250, 2,250. No rear bracing across a joint. Only sets whose end overhangs match are joined
(3 + 4 is not offered joined). `K.sizeOf(kit, key)` resolves a single or a joined key.

### Which sets for a system (`K.options`, used by Automatic and the Sets sheet)
The number of panels is kW × 1,000 / watt rounded up (`solar.panelsWanted`). Then:
1. **One set whose places equal the panels exactly** comes first (5.4). This is Bharat's 6 kW rule:
   600 W and up is 10 panels on one 5 kW set (`2x5`, no place empty). Below 600 W, 6 kW is 11 panels and
   no single set holds 11, so rule 2 gives two 3 kW sets joined (12 places). Hot dip and ZAM both have
   the 5 kW set.
2. System asked in kW: sets whose names add up to it (3 → 3 kW; 6 → 3 + 3; 8 → 4 + 4, on ZAM too since 6.6.2;
   10 → 5 + 5), joined into one table before separate tables. Places not needed stay empty: 3 kW with a
   600 W or bigger panel is 5 panels on 6 places.
3. Otherwise, or if those do not fit: fewest empty places, then fewest sets.
4. If the first choice does not fit the roof the next one is tried (for 6 kW of 620 W on a narrow roof:
   two separate 3 kW tables).
`plan.solar.sets` holds a combination picked by hand; a new size, panel or material clears it.

### Empty places (5.3, default changed in 5.4; `layout.emptyPlaces`)
When a set has more places than panels (5 panels of 600 W and up on the 3 kW set; 11 panels below 600 W
on two joined 3 kW sets), the places left empty are, by default, in the **middle of the front (low) row**
of each set (Bharat, 6 Dec 22:00): 5 on `2x3` leaves slot 1 empty; 11 on `2x3+2x3` leaves slot 1 (the
sets take turns, the first set first; `layout.setsOf` splits a joined table where the purlins lap or
where two sets share a frame, and treats it as one set when a panel crosses the joint). Two empty places
on one 3 kW set: the whole middle column. A place in shade on 21 December in the check hours stays empty
before the middle one (a panel there would lose units). Settings, Placing the panels, **Empty places on a
set**: Middle of the front row (default), Middle of the back row (the 5.3 default: slot 4 on `2x3`, slot 7
for 11 on `2x3+2x3`), End with less sun (the 5.2 rule: whole columns from the end with less sun). Slot
numbers: `i = row * cols + column`, row 0 the front (low) row. Changing the setting places the panels
again when the plan is on Auto layout.

### Fit of a kit table (`solar.checkKit`)
Every civil block on the slab inside the walls; no block on a tank, duct, kept free area; things under the
table need 150 below the lowest steel; a wall is passed over only with 150 clearance, else the panels keep
300 from it; nothing in the bracing strips; never over a neighbour's building. **Overhang past the house is
allowed by the geometry, never hidden**: the table is amber and the mm are said. Auto layout never places
a table with an overhang.

### Walls to measure from (`PL.distsFrom`; 6.3.1)
A block or table inside a roof is measured from two walls, not parallel: a wall counts only when the block
stands in front of its own length (300 either side) and on its inner side (down to minus 400: a mumty
flush with the house's outer wall stands over the parapet and shows 0); a wall the whole block faces
comes before a nearer one it faces only in part. On an L-shaped roof the inner corner walls were taken for
columns past their ends and the PDF printed "wall 4: -1,340". Used by the cards (From wall, Blocks to
wall, Column positions), the drags and page 7.

### Shade (`shade.js`)
Rays from six points of every panel to the sun, 21 December every 10 minutes in the check hours and 12
months for the year. Casters: blocks, each parapet wall, chajjas, other panels, trees, towers. A caster
may stop a share of the sun (`op`): tree crown 0.85 dense or 0.45 thin (sliced to its shape), lattice tower
0.25, antennas 0.6. One tree or tower counts once per ray. "In shade on 21 December" means half the sun
or more is stopped.

### Units (6.3.2, `report.js` `shadeOf`; Bharat, 8 Dec: "measure the yearly units by the calculation of solar square bro")
SolarSquare's own way (their blog): the system size in kW times what 1 kW makes in a year where it stands,
**1,310 units per kW a year for Uttar Pradesh** (App settings, Sun and generation; was 1,500), spread
over the months by the shape of their Delhi table for 5 kW (367, 478, 667.5, 732.5, 744, 652, 531, 538,
561.5, 561, 430, 387.5 out of 6,650: `GEN_SHARE`), every figure an indicative estimate. On that SuryaX
puts what SolarSquare's figures leave out, per table and month by month:

  units[m] = kWp × 1,310 × GEN_SHARE[m] × tilt and facing factor[m] × (1 − shade loss[m])

The tilt and facing factor of a month is the sun on the panels' own plane against a plane of 15° facing
south (`SH.directionMonths`; its weighted mean is the year's `directionFactor`). The shade loss of a month
is that month's share of the direct sun stopped (`lossM` of each panel, `BEAM_SHARE`). `res.units` is the
year, `res.unitsMonth` the twelve months, `res.unitsDay` the units a day of the lowest and the best month
(`R.bestMonths`: the months within 3% of the best, within 6% of the lowest). The sample site: about 4,220
units a year (4,840 with 1,500). The Quote Maker still works from its own yield (4.2 units per kW a day,
1,533 a year): Bharat, 8 Dec, "we'll change the quote one to that too later".

### The plan's floor height (6.3.2)
`plan.floorH`, set from App settings by `newPlan`; `world()` uses it for every building counted in floors
(`floorHOf`: the building's own `b.floorH`, else the plan's, else App settings). A plan made before 6.3.2
has none and follows App settings (`normalise` does not add one: that would make a new version in Arka
for every old plan opened).

### 6.5: a table's own column height, and the height that makes it fit (`solar.js`)
`SO.extraOf(plan, t)`: a table's own adjustment (`t.extra`, set on its card) before the system's
(`solar.structure.extra`), every reader through it (`shape` gives it to `K.geom`, so the fit, the shade, the
panels' heights, page 8 and 9 follow). `SO.raiseToFit(plan, g, W, S, others)`: the least increase, in steps
of 50 up to 1,500, that makes a kit table fit where it stands with no glass past the house, or null when a
failure no height solves comes (kind leg, table, kit, neighbour). `SO.othersOf(all, g)`: the tables a table is
checked against. `layout.fitsHere(..., extra)` tries a table with its own height. The plan's version stays 5:
a build before 6.5 reads a plan with `t.extra` but ignores it (open point 89).

### 6.5: two solid things never share the same space (`plan.js`)
`PL.soft(w)` (zone, hole, sheet, a block on a wall), `PL.bodyOf(w)` (a tree: its trunk), `PL.clash(W, poly,
on, skip, { room })` ({ wall: P } past the walls round the roof, { block } another solid block on the same
surface, null; a 10 mm inset lets things touch), `PL.overlaps(W)` (every pair on the same surface, for the
checks), `PL.freeSpot(W, poly, on, skip, o)` (rings of 200 round the spot, nearest first). Things around the
house: `PL.bearingOf(W, v)` and `PL.vecOf(W, b)` (compass bearing and plan direction: the plan's -y is
W.faces + 180, as `doc.js` already drew it), `PL.exitOf(H, u)`, `PL.fromHouse(W, w)` { d, bearing } and
`PL.atFromHouse(W, d, b)`.

### 6.6: the annual shade analysis (`shade.js`, `report.js`)
`SH.yearShade(W, tables, S, o)`: every day of the year (365), every 10 minutes from 7 am to 5 pm with the
sun 3 degrees up or more (`yearSuns`, kept per place), every panel of ours at its six points: a panel is in
shade at an instant when half the sun or more is stopped at one of its points (the rule of 21 December; a
sun behind the glass is not shade), and `blockerAt` names the thing (the solid one, else the thickest of
the partial ones). The check hours (App settings, 9 to 3, both ends, the same instants as the 21 December
check) give the days, the periods (runs of days, gaps of 6 days or less closed, December into January
joined: `runsOf`) and the objects ({ id, days, periods, from, to (to the check hours' end), panels (the most
on a day), minutes (the longest in a day, at most the check hours), worst: { doy, h, n } (the instant with
the most panels) }); the chart is 12 months by 21 half hours from 7 am (the share of the panels in shade,
averaged over the days the sun is 10 degrees up, -1 where it is lower on most days). `dayPanels` (365):
a test checks that 21 December's count equals `res.shade.decPanels`. `o.pause` and `o.cancelled` keep a phone
usable; `o.boost` and `o.only` give the doubt check (the app's `y.may`). About 0.2 s for 6 panels and 0.5 s for
16 in node on a computer. Words (`report.js`): `yearText` (statement and line under it; rough: early, mid,
late in a month, as on the PDF), `yearLine` (one short line: the video, the message), `periodText`,
`periodsText`, `lengthText` ("on 9 days a year", "for about 3 weeks a year", "for about 3.5 months a
year", "every day of the year"), `minText`, `shadeName` ("Mumty of Neighbour 2", "Parapet of our house", "Table 2"), `dayKey`,
`dayText`. The clock is not the sun's time: in mid January the sun at 9 am is lower than on 21 December,
so a neighbour can shade at 9 am in January and not on 21 December (the worked example with the tower).

### 6.6: the 2 kW set (`kit.js`)
`'2x2': { label: '2 kW', kw: 2, J: [2320], K: 75, purlin: [2470], rear: 2575, ask: true, alone: true }`: one bay
of the 4 kW set, 4 places for panels 1,134 wide (2 for 1,303), panels 1,687 to 2,725 above the roof with
the 580 W panel; `bom`: 2 front and 2 back columns, 2 rafters, 4 purlins of 2,470, 2 side and 1 rear bracing,
4 base plates, 16 anchors. Not in `KIT.sets.hdg.sizes` (offered by App settings). `alone`: `mixes` and
`options` take it only as the one table of a system it carries whole, and `sizeOf` never joins it (two
joined are the 4 kW set); a test checks that every other system keeps the sets it had (3 to 10 kW).

### 6.6.2: the sets of a steel (`kit.js`)
`K.setSizes(kit, setKey)`: the kit's own list for that steel, and any set the app's kit gives that steel which
a kit saved earlier does not list (ZAM's 4 kW set), smallest first; a set on trial (`ask`: the 2 kW set) is only
in a list App settings put it into; a set whose numbers the kit does not have is never added. `mixes`,
`options` and `SO.sizesOf` read the sets through it. So a plan made before 6.6.2 offers the 4 kW set on ZAM
and its own kit (`plan.solar.kit`) is not changed: nothing is saved or sent to Arka for it. `loadSettings`
(settings version 10) puts the set into settings saved before. The ZAM 4 kW set has the geometry of the
hot dip one (ASK's 2Px4 top view; "ZAM column on the same holes"); its parts list is the app's own count,
not read from an invoice (open point 107).

### 6.6: things around the house (`plan.js`)
`PL.fromHouse(W, w)`: { d: the shortest gap from our house's outline to the thing's body (`bodyOf`: a
tree's trunk, else its outline), bearing: from the middle of our house to its middle }; `PL.atFromHouse(W, d,
b, w)`: on the line from the middle of the house in the direction b, the first place where the gap is d
(found by halving). It takes the block: the drag label passes a moved copy.

### Existing panels on our roof (6.3.2, `solar.js`)
A table of ours keeps `itemGap` (300) from existing panels on the same roof ("Over the existing panels",
in `check` and `checkKit`; `theirSpace`); Auto layout and Fit check pass them to `SO.fits` (`ctx.theirs` in
`layout.js`). Existing panels on another roof take no part in our fit.

### 6.10: closing a drawing (`shapefit.js`), the door of a mumty (`plan.js`, `report.js`)
`SF.walk(walls, extra, opts)` takes a copy of the walls; a last slanted wall with no length whose tap is within
`opts.snap` (600) of corner 1 is dropped; `back` is true when the walls end within `CLOSE` (30) of corner 1, or the
last is a slanted wall tapped there with a length: then the corners are the walls' own ends (no closing wall added),
the lengths of the walls go to the solver as `{ a: i, b: (i + 1) % n }`, and with square walls only the last wall's
first corner is put on the line through corner 1. Not back and square: a closing along the axis of wall 1 or of the last
wall is `notBack` (the opposite sides named), not a wall. `has` in the search for what to measure looks in every
length, the walls' own and the typed ones.
`PL.doorOf(w, W)`: for a mumty (prism, with pts) the door from `b.door` (`wall` (kept only when that wall is 700 or
more), `at`, `w`, `out`, `hinge`), else the default (the longest wall of 1,100 or more whose outward side looks most
onto the roof it stands on, in its middle, `min(900, length - 400)` wide); its width kept between 600 and the wall less
100, `at` between 50 and the wall less the door less 50; its height `min(2100, h - 300)`; facing it from the roof the
wall runs from left (`e.a`) to right, so the hinge is at `at` (left) or `at + w` (right); `swing`: the hinge and a
quarter circle of 13 points from the closed leaf round to the outward normal, or null when it opens in; `z` the floor
it opens onto (the mumty's foot); `set` when the card set it. `PL.DOOR` { w 900, h 2100, min 600 }.
`doorBlocks(W, res, w, D)` (`report.js`): the swing's points past the inside of the parapet (or the outline) of the
roof by more than 20 (the parapet of that wall, else the edge); each table on that roof: a column whose civil block
square (else 160 square) overlaps the swing, else the swing clipped to the steel's outline and `SO.lowOver` over its
depths, lower than the door's top + 50; every other block on that roof below the door's top (not a zone, a duct or a
thing on a wall) that overlaps the swing; a lightning arrester on a pillar on that roof with its foot in the swing.

### 6.7: the lightning arrester (`la.js`) and the shadow of a rod (`shade.js`)
`plan.la`: none (a plan made before 6.7, and a new plan until its LA is changed): one LA, `LA.DEFAULT` ({ id
'la1', on 'purlin', t: the first of our tables, k −1: the top purlin line, side −1: the left end as seen from the
front of the table, h 1,000 }); a list: the plan's own (`{ id, on: 'purlin', t, k, side, h }` or `{ id, on:
'pillar', at: [x, y], s (the roof it stands on), ph (the pillar, roof to the foot of the LA; none: level with the
highest edge of the panels on that roof, to 50), h }`); `[]`: no LA. `LA.stored(plan)` writes the default into
the plan on its first change, so opening a plan changes nothing (no new version in Arka). `normalise` keeps keys
it does not know: a build before 6.7 keeps `plan.la` and does not draw it. `LA.ends(g)`: the purlin ends of a
table where an LA can be clamped (a kit table: the four purlin lines of its rafter, both ends; a site-cut table:
two purlins a row), the foot 45 mm out from the end of the purlin line and 120 below the purlin's middle.
`LA.resolve(plan, W, tables)` (in `report.evaluate`, as `res.la`): each LA where it stands (foot, tip, the tip
above the roof, in words "Table 1, top purlin, west end", the end by compass when the house's facing is known,
else left or right) and its rods for the shade (`W.rods`, `LA.rods`: the rod of 25 from the foot to the head, the
head 35 across and 300 tall, a pillar 50 across). An LA whose table is gone goes to the first table at the same
purlin end (`moved`); with no table of ours a purlin LA stands nowhere (`none`; its card says to add the panels
first).

**The shadow of a rod.** The sun is a disc 0.0093 radians across (`SH.SUN_R`, its half width): a rod d wide at a
distance t along the sun's ray covers a strip of it d / t wide, so it stops all of the sun up to t = d / 0.0093
(2.7 m for 25 mm) and half of it up to t = d / (2 × 0.404 × 0.004653) (6.65 m; `C50`: a strip through the middle
of a disc 0.404 of its half width each side covers half of it, `SH.cover`). `SH.rodOnPlane` gives the line of the
rod's axis on a plane, `SH.rodBand(p, s, r)` the line on one panel's glass, clipped to the glass grown by the half
width (Liang and Barsky); a line of half the sun or more over 30 mm of glass puts that panel in shade for the 21
December check and the year (the six points of a panel are too far apart to see it), but **apart**: a thin line is
not the shade of a building or a tree, so it stays out of `decPanels` (21 December, the checks, the pill, the
sun score's colour) and is counted in `decThin`, and in `yearShade` it is an object of its own kept out of the
year's days, periods, chart and `dayPanels`, listed after the solid objects; its loss is in the units. The loss: the cells of a
panel are in series, so the line takes the share of one cell it darkens, `f × 2hw / (the cell's size across the
line)`, at most a third of the panel for each string of cells it crosses (its bypass diode). `SH.rodsAt` joins the
rods; in `panelsShade` the loss multiplies the six points' sun (`keep`), in `yearShade` the LA is an object of its
own ("Lightning arrester", `thin: true`, named by `shadeName`) after the solid casters. `R.thinText` says its line
in one sentence, added under the year's statement (`yearText`); when it is the only object, `yearText` and
`yearLine` say so, in green (section 7). The sample site with the default LA: one panel of the top
row, 12:50 to 2:50 pm every day, units 4,187 to 4,159 (0.7%); at the east end 9:10 am to 12:00, 4,145.

### 6.7: the inverters (`equip.js`), the looks of the panels (`kit.js`), the gate (`plan.js`)
`EQ.INVERTERS`: on-grid and hybrid models of the brands Bharat named, each with W × H × D as it hangs (W across,
H up, D out from the wall), its weight, an IP note where it matters and the source read on 9 Dec; a size not found
is null ("Size to measure"). `EQ.DEFAULT` { ongrid 'Havells', hybrid 'Deye' }, App settings change it
(`S.inverter`, by make); `EQ.pick(type, kw, make)`: the smallest model of the brand that carries the system (0.3
kW below the model allowed), else its biggest; `EQ.makes`, `EQ.sizeText`. In 6.7 only App settings show them: the
Electrical layout (6.8) places them. `K.lookOf(p)`: a panel model's look `{ frame, rear, cells, rows }` (the
model's own `look`, else `K.LOOKS` by its id, else silver, clear glass, TOPCon; `rows` 24 under 2,330 long, else
22). The gate: `KINDS.gate` (`wall: true`, `leaves` 2 or 1), on a wall like a balcony, taking no space (`PL.soft`)
and no shade (`casters` skips it).

### 6.8: the Electrical layout, laid by hand (`elec.js`)
`plan.elec = { on, show, inverter: { type, id }, parts: [{ id, kind, for, at }], cables: [{ id, pts, laid }] }`
(`EL.make()`: the five parts, none placed). The cables are not stored as a list of what exists: `EL.cablesOf(E, res)`
makes the ones the plan asks for (`dc:<table>`, `ac`, `e:structure` from Table 1, `e:inverter`, `la:<la>`), each with
what was laid of it (`pts`, `laid`), so a new table brings its DC cable and a table gone takes it away (its record
stays in the plan). A **point** is on a surface: a wall face `{ on, wall, side, s, z }` (s along the wall from its
first corner, z above the ground; on the parapet's inside face when z is above the roof), a top `{ on, at }`, the
ground `{ on: 'ground', at }`; on a point, how the run to it is made: `thru`, `typed` (mm), `flip`, `straight`.
`EL.pointOf(W, hit, side)` turns a tap into a point (the nearest wall of the block hit; the parapet's top to the roof
at its foot, 80 in; its inside face to `in`). `EL.faces` gives the faces (`xyz`, a wall's thickness: 230 below the
roof, the parapet's own above it, `floorOf`: G, G+n or the roof, and the height above that floor).
**Joins** (`EL.joiner(W, plan, S).join(p, q)`, after `docs/prototypes/lay.js`, for every building): roof to roof on
one block, square, round the solid things on it (`flip` the other way); roof to its own wall: square to the wall's
foot, then up its inside face, or up, over the parapet and down the outside to the point; roof to the wall of a thing
standing on it (a mumty): to that wall's foot and up or down; on one face of one wall: up or down first, then level
(`flip`: level first); to another wall of the same block on the same face: level round the corners the shorter way,
then up or down; a wall outside to the ground: down to the ground, then straight; ground to ground straight; `thru`:
the same place on the other face (the wall's thickness and 60); `typed`: as measured. Anything else is `{ need }` in
words (one building to another, a roof to inside below it, a roof to the ground, one face to the other without
Through the wall): nothing is guessed. `J.cable(points, rise)`: the legs `{ from, to, kind, len, at }` (kinds roof,
wall-in, wall-out, over, thru, ground, typed) and the length.
**Ends**: a part's ports (`EL.ports`: the DCDB and the ACDB beside the inverter, 80 from it, their bottoms; the
inverter's bottom for its earthing; the meter board's bottom; a pit's place); a table's (`EL.fromTable`): the foot of
the back column of the end frame nearer the cable's other end, with the run on the structure (`rise`, DC only: along
the top purlin from its middle, down the rafter and the column; not drawn); an LA's: the same column for one on a
purlin (from its foot down the structure), the pillar's foot for one on a pillar (its height). `EL.resolve(plan, W,
res, S)` (in `report.evaluate`, as `res.elec`, only when on): the parts where they are (`xyz`, `where`, `ports`), each
cable with its state (`wait`: an end not placed; `open`: not laid; `laying`; `need`; `laid`), its legs, route `L`,
`rise`, `order` (`EL.order(mm, runs)` = runs × ceil(m × 1.1 + 2)) and way in words (`EL.wayText`: runs merged by kind,
under 100 mm left out, "wall 1" for the house and "wall 1 of the mumty" for others), the totals (route and order of
DC, AC, earthing, LA; conduit: the DC and AC routes off the structure, + 10%), `inv` (the model, `EL.modelOf`: the one
chosen, else App settings' make for the kWp, `EQ.pick` with DC to AC up to 1.25), `size`, `placed`, `laid`, `J`.

### 6.9: the duct, the rule, the checks, a face, the examples (`elec.js`, `examples.js`)
- **The duct**: `pointOf` gives `{ on: duct, at }` for a tap on a block of shape `hole`. `join`: top to top where one is a
  duct on the other's roof, square across the roof (`solids` leaves the duct out, it is soft); top (a duct) to a wall
  (`viaDuct`): only to the inside face (`need` otherwise), only below the roof, only a wall of the duct's roof block or
  of a block under it whose outline holds the duct; the legs `duct` (straight down to `zc` = 300 under the ceiling of
  the wall point's floor, `min(host.top, base + (n + 1) × fh) − 300`, not below the point), `ceil` (square, at `zc`, to
  the wall's inside face at the point's `s`), `wall-in` (down to the point). Wall to duct is the same, turned round.
  Words: "down the duct, 3.5 m", "along the ceiling of G+1, 1.7 m"; a run across the roof to a duct is "across the
  roof of the house".
- **Words of a run along a face** (`wallOfLeg`): the wall it lies on, from its two ends (each within 6 of that wall's
  face line, inside or outside, within the wall's length + 400), so a run round a corner names each wall ("along the
  inside of wall 3, 3.1 m; along the inside of wall 4, 11.1 m"); before 6.9 the whole run took the wall of its point.
- **The rule**: `EL.RULE` { slack 10, ends 1 }; `ruleOf(S)` takes `S.cableRule` (slack 0 to 50, ends 0 to 5 m);
  `order(mm, runs, rule)` = runs × ceil(m × (1 + slack / 100) + 2 × ends); conduit × (1 + slack / 100); `R.rule`,
  `R.ruleText` ("the route plus 10% and 1 m at each end"), printed on the PDF's page and in the tray.
- **The checks** (`EL.checks(R, plan, W, res, S, slow)`, called at the end of `report.issues`, so `res.elec` is now
  resolved before the issues in `evaluate`): each `{ level, text, ref: { elec: true, part | cable } }` (section 5).
  A building against a wall: a point 300 out from the part, at its height, inside the outline of another solid prism
  standing at that height (not the part's own block). A keep free area or a gate across a cable: points every 100 mm
  of each run on a roof, the ground or an outside face (a zone within 200 of its level; a gate within 120 of its
  outline and within its height). The sun (`sunOn`, only `slow`, with `S.location` and the house's facing): in front of
  the face (sun vector · the wall's outward normal > 0.05), 3° up or more, not `SH.blocked` by the casters above the
  point. `doc.js` `checksOf` leaves out `ref.elec` checks when the layout's page is not in the PDF.
- **A face** (`EL.onFace(R, W, w, i, side)`): `{ e, parts (with their boards), runs (the wall-in or wall-out runs
  whose two ends are on that face: s, z and length), marks (thru and over legs across that wall), gates }` in the face's
  own frame (s along the wall from its first corner, z above the ground).
- **The examples** (`engine/examples.js`): `RP.examples.build(id, S)` (a plan with the id `example-<id>`),
  `LEVELS` ([key, word, ids]), `ids()`, `levelOf(id)`. Tables placed by hand (`table()`) make the layout manual
  (`mode: 'hand'`). The engine tests open every example: every table fits, the panels are what the size needs, nothing
  overlaps; "over" needs exactly the 750 that `SO.raiseToFit` offers; the electrical one has 5 parts placed and 5
  cables laid with no check.

### 6.11: the roof edge, the pipe, the sheets, walls followed, start over (`plan.js`, `solar.js`, `shade.js`)
- **The roof edge** (`parOf`): `b.par = { h, t, hs, ts, ks, rail, secs }`; an edge `{ h (its highest part: for the steel
  and the old readers), t, wall (the parapet's own height on that wall, 0 none), rail, base, type, secs }`; a railing's `h`
  is the railing's (`railOf`: `RAIL` { h 1,000, base 150, type 'bars' }); `same` is false with a railing or a section.
  `PL.parPieces(w, i)`: the wall in pieces along it, [{ s0, s1, h, solid, rail }] (a railing: solid to its base, the rest
  bars); `PL.parAt(w, i, s0, s1)`: the highest piece over a stretch. In the fit (`checkKit`, step 4) a wall's height is
  `parAt` over the stretch the steel crosses (a section lower than the parapet lets the steel pass lower there). In the
  shade (`casters`) each piece is a prism: solid to `solid`, then the railing's band with `op` 0.22 (bars) or 0.12 (pipes);
  the scene draws a railing with posts every 1,500, top and bottom rails, bars every 120 or two pipe rails.
- **The pipe** (`pipeOf(w)`: `{ c, d, z0, z1, gap, ang, top }` from `b.pipe` { dx, dy (from the tank's middle), d, h, top
  }; `PIPE` { d 75, h 1,500, gap 100, top 'cowl' }; `pipeSpot(W, w)`: eight sides, the one nearest the edge of the roof
  with room and clear of other things, to a tenth of a mm): a virtual block in `W.extra` (id `<tank>~p`, kind `pipe`), a
  rod in `W.rods` for the shade (as the LA's, its name "Air vent pipe"), a thing under the steel in the fit (150).
- **The gap to a tank** (`checkKit`, step 2): a tank, a tank on a stand and the pipe by their true circles
  (`circleGap`): a civil block on one fails ("... is on the tank"); nearer than `S.tankGap` (20) is `res.near` [{ leg,
  word, w, label, d }] and the table still fits. `layout.js` places no table with a `near` (search and `fitsHere`);
  `report.issues` warns of the nearest, `ref: { table, team: true }` (the PDF leaves `team` and `door` checks out).
- **The overhang past the house** (`checkKit`, step 5): measured from the house's own outline (`housePoly`), the wall
  named by the house's numbers, the largest outward stretch first (open point 142: before, from the mumty's outline).
- **Sheets** (`sheetOf(w)`: { hi, lo, tan, e (the low side), D (across, square to it), z(q), strips (4 bands with z0 and
  z1, 1 when flat), posts ([x, y, z]: all corners on posts; fixed to a wall only those on the open half), op, slope, low,
  form, sheet }; `SHEETS` { tin op 1, poly op 0.3, bamboo op 1 }; `makeBlock` gives a new shed form 'posts', tin, 10°, low
  side 0). The shade: each strip a prism from its z0 − 50 to z1, with `op` under 1. The duct's shade (`DSHADE` { sheet
  'tin', h 1,000, slope 10, low 2, over 150 }): `W.extra` id `<duct>~s`, kind `dshade`, its outline the opening grown by
  `over`, posts at the corners of the opening.
- **Walls followed** (`followWalls(p, id, oldPts)`, same number of walls only): for each block on `id`, its two walls
  (the nearest it stands in front of, then the nearest not parallel to it), the move that keeps both distances (n1 · t =
  the change of that wall's line), applied to it and all on it (`moveBy`); a block on a wall (`att`) keeps its place along
  its wall (`wallOf`, `wallPts`); tables on `id` and an LA pillar on it move as the blocks do.
- **Start over** (`clearPlan(p, 'roof' | 'site')`): 'roof' keeps the house (the first `house` with no `on`) and the floors,
  part floors and blocks on its walls under it, drops every other block on it and its tables; 'site' drops all blocks and
  tables; both drop `p.la` (the default LA comes back with a table), put the Electrical layout's parts back to not placed
  (`RP.elec.make()`, keeping on and show), Auto layout, no sets picked by hand.

## 7. The design document (`www/js/doc.js`)

Modelled on SolarSquare's 3D design document in what it shows, in our own design. A4 upright, 11 pages
(10 when the approval page is left out or made a separate PDF); 6.6.1: 12 (11) with the annual shade
analysis on a page of its own after the shade page (6.6.0 had it on the shade page and a Generation page
after it); 6.8: 13 (12) with the Electrical layout:

1. **Design summary**: 3D picture, customer, address, the ST Green ID (6.0: the lead code; else as typed), date, Prepared by
   (the plan's executive), six tiles (system size, panels, tilt and facing, sun score, units a year*, panel height;
   6.3.1: the asterisk on the label only),
   structure (6.6: wrapped, with its column heights), the shade over the year in one line with a dot (6.6:
   "Shade between 9 am and 3 pm for about 3 months a year: early November to early February", green "No
   shade between 9 am and 3 pm on any day of the year"; 6.6.1: only when the analysis is printed), the
   estimate note. Above the footer rule the **one credit line** of the document: on the
   left the app's icon (36 px), "SuryaX" and "Solar Roof Planner"; on the right "Developed by Shravan
   Chaudhary".
2. **Project details**, as SolarSquare's page (5.5: "the table like them exactly"): tables boxed in black
   with the names in bold. Client Name, ST Green Id, Project Capacity (kWp only: the panels are on page
   1), Structure Type, Inverter Location, Payment Type, Excess Cable Consumption, Overhang Possibility
   ("Not Overhang", or the mm past which wall), Offering Type; then Additional Charges with "In Rupees/-"
   (Extra Cable Cost, Inverter Location Charge, Convenience fees, Total Additional Charges in bold), plain
   numbers, zeros too; **Additional Note**, the company's standing points of App settings, numbered (by
   default SolarSquare's points 1, 3 and 5 word for word); the cable table DC, AC, LA, Earthing, Conduit.
   A detail nobody typed prints "To be confirmed" in grey; 6.6: a long value (the structure with its
   column heights) takes a second line in its box (`linesOf`), not an ellipsis. With the approval page left out or separate,
   the plan's Notes and "Before installation, the customer will arrange" print here, so they are never lost.
3. **Top view**: a **true plan** (`SC.shot(w, h, setup, plan)` with an orthographic camera looking straight
   down, the front of the house at the foot), north, a scale bar; no worker (6.3.1: from above he was a dot
   with a long shadow). The list of tables only with more than one
   table. Why: the perspective picture of 5.3.0 drew high things further out, so the panels looked as if
   they reached over the wall.
4. **3D views** from two more sides (the other side; from behind the panels), not the picture of page 1.
5. **Roof dimensions** (every wall, parapet, each item numbered with size and distance from walls). 6.3.1:
   only what stands on the roof (a balcony or chajja on a wall is below it); a duct has no "× 0 h"; each
   number goes where it is clear of the others and of what stands on its item (`placeTags`: inside the
   item, else beside it with a short line), so the tank no longer hides the mumty's number. 6.3.2: under
   the roof area line, **"All dimensions are from the site survey (tolerance ±300 mm) and are verified on
   site before installation."** (Bharat, 8 Dec: "say that these measurements can have error margin upto
   300 or 400mm"; the number is App settings, Design PDF, Measurement tolerance; Not printed leaves the
   line out; `marks.tolerance`). Existing panels on our roof are drawn dashed and listed ("Existing panels",
   their size and high edge, their walls). 6.11: the roof edge in words (`edgeText`): "Parapet 900 high on walls 1, 3,
   4; railing 1,000 high on wall 2 (mm). Parts of another height: wall 1, 1,500 high for 2,300 from 300 along it."
6. **Shadow objects** (3D, plan, table: height above our roof, gap, side). 6.3.1: only what rises above our
   roof is lettered and listed; anything lower is drawn plain and named in one line under the table.
7. **Structure layout plan** (SolarSquare's "TSM view": columns named, column spacing, distance to two
   walls, the diagonal). 6.3.1: when the tables take a small part of the roof (shown larger by at least
   1.35 times), the plan shows only that part (the tables, their columns and the walls they are measured
   from, 900 round them) cut at a frame, the walls in it named, and a **Key plan** (the whole roof, the
   tables in green, the part shown in a dashed box) in a corner where it covers no column or dimension.
   Column names have a white edge. The two walls are ones the table stands in front of (section 6).
8. **Side view** (two 3D views and one frame to scale with every height, a worker 1,727 mm (5 ft 8 in) tall
   under the panels). 6.4: each column stands on its plate on the roof, its own length along it in white
   ("Column 1,800", "Column 2,400"; with a column height adjustment the adjusted length), and the civil
   block is drawn over its foot with its height in it (300). The caption: "The base plates are anchored on
   the roof and a civil block of 300 is cast round the foot of each column" (and, with a column height
   adjustment, "The columns are 150 shorter than the kit's (column height adjustment)", or longer). The
   panel edges from the roof: 1,687 and 2,725 with the 580 W panel. 6.3.3 had dimensioned the column tops at 2,105 and 2,705 (block under the plate): gone.
   `marks.tops` (1,805 and 2,405) and `marks.block` for the tests.
9. **Structure colour coding** (steel by colour, sections and lengths; 6.7: the lightning arrester in copper, a
   row with its rod, its height and where it stands, "Copper, 25 mm rod, clamped on the purlin", "1,000, Table 1,
   top purlin, west end"; 6.4: the columns' lengths with the
   column height adjustment; 6.5: each table's when they differ, "Table 1: 1,800 front, 2,400 back; Table 2:
   2,100 front, 2,700 back"). Page 1 and 2's Structure line gives the column heights as a specification
   (6.6; Bharat, 9 Dec: "use proper terms", of 6.5's "columns 300 mm longer than standard"): "Prefab kit, hot
   dip · 3 kW set · Column height 1,800 mm (front) and 2,400 mm (back)", always, or per table when they
   differ ("Column height: Table 1 1,800 mm (front) and 2,400 mm (back); Table 2 2,100 mm (front) and 2,700
   mm (back)", `columnsText`, `colHeights`). Page 8's caption gives "Column height ... (front) and ...
   (back)" when the columns are adjusted, and the other tables' column heights and panel heights when they
   differ from the table drawn.
10. **Sun and shade** (true plans of 21 December at 9, 12 and 3, 420 tall, no worker; sun score; units* with
    the full note; design checks, without the shade line already in the table above them). 6.6: the caption
    "21 December has the longest shadows of the year: the shade of this day is checked on every plan." in
    place of "If the panels are clear on this day they are clear all year" (not true: the worked example's
    tower shades in spring and autumn and not in December). The table Sun and shade: Sun score, Panels with
    shade on 21 December, 6.6: Days with shade in a year (when the analysis is printed), Generation lost to
    shade in a year*. 6.6.1 (Bharat, 9 Dec 10:26: "lets not squeeze the shade photo page"): the plans are
    always full size (6.6.0 made them 300 tall to fit the analysis under them). **Design checks**
    (`checksOf`, six at most, `checksBlock`): the heading and as many as fit above the foot; the rest go
    to the Notes and approval page before the approval, "Design checks, continued" when some were printed
    here (`x.carry`, the context the pages of one build share), else to the end of the analysis page when
    the approval page is not in this PDF, else the heading counts them ("Design checks, 1 of 4"). With the
    months and four rows, no check fits on this page: they are on page 12. 6.3.2: **Generation,
    month by month*** (App settings, Design PDF, Generation month by month: shown by default; Bharat, 8 Dec:
    "keep it optional"): the twelve months as bars with their units, then Units a year*, Units a day*
    (lowest month to best month), Best months · lowest months (`generation()`, `marks.months`); not shown,
    the table keeps one row, Estimated generation*. The note: "*Indicative estimate: 1,310 units per kW a
    year, spread over the months, then corrected for the tilt and facing of the panels and the shade found
    on this roof. ..." (`D.estimate`; the short form on page 1 and the video, the months form without the
    sun score in the app's Generation sheet).
11. **Annual shade analysis** (6.6.1, a page of its own, `yearPage`, `yearBlock`; App settings, Design PDF and
    video, Annual shade analysis, shown by default; `marks.year`): the statement with its dot and its periods
    as early, mid or late in a month, the chart (`yearChart`, the same drawing as the app's sheet, larger
    here), "Shade between 9 am and 3 pm, by object" (`yearTable`: Object, Period of the year with one period
    a line, Time of day, Panels, Longest a day; the rows that fit, then "And N more, each with less
    shade."), "Possible shade: Neighbour 1, if it is 500 mm taller than set, ... Its height is to be
    measured.", and the note (every day, every 10 minutes; half the direct sun on any part; 300 mm of height
    moves a period by a few days). The page's title names it: no heading of its own. Not shown: no page.
    6.7: the lightning arrester is the last of the objects ("Lightning arrester", "Thin shadow line" on the app's
    row), and its line is said in a sentence of its own under the statement, "The lightning arrester's thin
    shadow line crosses one panel, 12:50 pm to 2:50 pm, every day."; the statement, the periods and the chart
    are of the things round the panels only. When it is the only one, the statement reads, in green, "Only the
    thin shadow line of the lightning arrester between 9 am and 3 pm, every day" with "Nothing else shades the
    panels on any day of the year." (also page 1's line and the Sun tab), and the video's last card and the
    message "Only the lightning arrester's thin shadow line, 12:50 pm to 2:50 pm". Page 10's row Panels with
    shade on 21 December: "None; the lightning arrester's thin line crosses one panel".
12. **Electrical layout** (6.8, `elecPage`; 6.9: the picture from `RP.elecui.pose`, with the length tags; the closing
    line says the rule of App settings; the layout's checks print in the design checks only when this page is in the
    PDF; only when the plan's Electrical layout is on and Included): the house as
    glass with every part and cable (a picture of its own, seen from outside the inverter's wall and framing the
    house from the ground up with every part and run), the key (DC, AC, Earthing, LA; dashed: behind a wall, or a
    run measured by tape), **Cables** (each with its route and the cable to order, or Not laid, and its way in
    words), **Parts** (the inverter's make, model and size and where it hangs, with the DCDB and the ACDB; the
    meter board; the pits), and "Positions and routes as decided at the site survey with the client. They are
    confirmed on site before installation. Cable to order: the route plus 10% and 1 m at each end, for each run."
    (`marks.elec`). With it in the PDF, page 2's Inverter Location ("G+1, wall 1 of the house, outside") and its
    cable table (DC, AC, LA, Earthing, Conduit, the lengths to order) come from the layout unless typed in Project
    details (a typed length comes first).
13. **Notes and approval**: the plan's notes, what the customer will arrange, (6.6.1) the design checks
    that did not fit on page 10, and two plain boxes to sign with the name in bold under each, "Design done
    by" and "Client signature" (as on SolarSquare's site form). No names or credit printed in them.

6.7: every 3D picture of the document (and of the video) has the sky, the panels in their model's look, the steel
in its coating's colour, the lightning arrester and its shadow line (drawn at the hour of the picture); pages 5
and 6 do not list the LA (open point 120).

Every page: the company's logo (the S7 ST Green logo, or the one of App settings, Company) at the head left, the page title at the right, a green rule. At the
foot: page 1 the website and the phones, the other pages the customer's name; "Page n of N" on the right.
The tag line "Solar Done Right" is printed nowhere. The separate approval sheet has the customer, the
project ID and the date at its foot. The PDF names "SuryaX Solar Roof Planner" as its producer.

How: each page is drawn on one canvas (1,240 × 1,754), 3D pictures by `scene.shot()` at a size of their
own, drawings in 2D. Each page is kept as a JPEG. The preview (`RP.doc.open()`) shows them all; **Share
PDF** joins them with a writer of our own (`RP.doc.pdf`, one JPEG a page) and hands the file to Android's
share sheet. No library. About 1.6 MB. Capacity, structure and overhang are taken from the design; the rest
from Project details and Settings. Each page object carries `marks` (logo drawn, credit drawn) for the tests.

**3D pictures never follow the screen (5.3).** While the document is built the scene is drawn clean (no
sun colours, no see-through panels, no zone, nothing picked), every 3D picture is lit by the sun of
21 December at noon (the sun page: 9 am, 12 noon, 3 pm) and seen from an angle `views.js` works out:
`VW.best` tries angles from the front of the panels and keeps the first that sees them all, else the one
that sees most; `CAM.frame` places the camera so the house and panels fill the picture with a 5% margin.
The second 3D view is from the other side (`avoid` the first angle). The side views look at one table
(named From the front, From the side, or From the front, at an angle when taller neighbours block the
side). The whole-site picture fits the corners of every block (`VW.sitePoints`), not an empty box. Pictures
are drawn at twice their size and made smaller (smooth edges); the shadow map is 4,096 while the document
is built. A finger test builds the document twice with the camera, the time and the Steel view changed in
between and checks the pictures are the same.

**The worker (5.3; 6.3.1: 1,676 mm; 6.4: 1,727 mm).** A site worker 1,727 mm (5 ft 8 in; Bharat, 8 Dec: "put
the person height to 5.8 feet (convert it into mm)"; 6.3.1 had 1,676 for "5.6 feet") to the top of the helmet, modelled 1,700 and drawn smaller (`SC.PERSON_H`) (yellow helmet, blue jacket with two
light bands, dark trousers, boots): in 3D (`scene.js`, `SC.setPerson`) on the roof beside the first table
in the 3D views (or under the low edge of the panels when the table fills the roof), under the panels
between two frames in the side views, the colour coding and the app's Steel view (`VW.personSpot`); and
drawn to scale under the panels in the side drawing, behind the frame, with its 1,727 dimension. Not in
the plans straight down (pages 3 and 10).

## 8. Files

| File | What |
|---|---|
| `www/index.html`, `css/` | The one page and its styles (the Arka look: Inter, green `#2E7D32`, gold `#F9B233`). |
| `www/img/` | `stg-logo.svg` (Home and every PDF page, unless App settings, Company holds another logo), `app-icon.png` (128 px, the PDF's credit). |
| `www/js/engine/` | `units`, `geo`, `sun`, `kit`, `shapefit`, `plan` (blocks, kinds, trees, towers, settings), `solar` (tables, fit), `shade` (6.7: the shadow of a rod), `layout` (auto layout, `fitsHere`), `report` (evaluate, issues, message), `la` (6.7: the lightning arrester), `equip` (6.7: the inverters and their sizes), `elec` (6.8: the Electrical layout: points, joins, lengths, words). |
| `www/js/scene.js`, `camera.js`, `views.js` | The 3D site (three.js in `vendor/`), the free camera (`CAM.frame`: a box or points fill the view exactly; `CAM.go`; the flat plan through `SC.setFlat`), the best view and the worker's place. 6.7 in `scene.js`: the sky (`makeSky`, `skyTo`), the panels by look (`panelTex`, `lookMats`), the steel by coating, the gate, the LA (`laBuild`) and its shadow line (`laShadow`, `laStrip`, `laQuad`). |
| `www/js/app.js`, `edit.js` | State, undo, flow, settings and their migration; fingers on the view. |
| `www/js/build.js`, `solarui.js`, `sunui.js`, `share.js` | The four tabs and the cards; App settings in parts (`share.js`). |
| `www/js/elecui.js` | 6.8: the Electrical tab: the tray, placing a part, laying a cable (the mode `elec`), the cards of a part and of a cable, the switch of the plan's menu (`X.toggle`), See-through. In `scene.js`: `elecBuild` (the parts, the cables, dashed through walls) and `seeHouse`. 6.9: the View row, Inside view (`X.inside`, `X.storeys`), Wall view (`X.wallView`, `drawWall`), Show the route (`X.follow`), the layout's view for the PDF and the video (`X.pose`). In `scene.js`: `insideBuild`, `SC.storeys`, `SC.CUT`, the tags (`tagSprite`, `SC.elecTags`), the cables side by side and the one picked (`o.elSel`). |
| `www/js/engine/examples.js` | 6.9: the plans of the nine worked examples, in three levels (`RP.examples`); the words are in `guide.js`. |
| `www/js/draw.js`, `kitui.js`, `doc.js`, `guide.js` | Draw; App settings for panels and kit (6.4.1: `columnPad` and `adjustText`, the column height adjustment's pad and value for App settings and the Structure sheet); the design document, Project details, the Company sheet with the logo, additional notes; the guide. |
| `www/js/video.js`, `www/js/backup.js` | 6.2: the video of a plan (the shots, the words over the picture, the last card, the making screen, the Video sheet; 6.4: the music); the SuryaX folder (the copies, the first ask, restore). |
| `www/audio/brand-new-beginning.mp3` | 6.4: the last 32 seconds of Brand New Beginning by Öman (Epidemic Sound, ST Green's subscription), from 1:52, 44,100 a second, 192 kbps: the music of the video. Not for any other use. |
| `docs/arka-link-solution.md` | The plan for SuryaX on Arka's database and the Order (PO); steps A, B and C and his step 3 built (6.0 to 6.2); step D, the Order, is not. |
| `docs/outline-electrical-solution.md`, `docs/prototypes/` | 9 Dec 2026, proposed, not built: the Roof outline editor, Electrical layout laid by hand, the 3D look, the camera, the UI check; the trials (`sketch.js`, `lay.js`, and `route.js` of the proposal that was dropped, each with a test for node). Not part of the app: the build takes only `www/`. |
| `www/js/arka.js`, `www/js/config.js` | 6.0: the login, the leads, the outbox to Arka, Plans in Arka, Linked lead; 6.2: plans restored from the folder settled with Arka; `config.js` is Arka's address, empty in the repository, written by `tools/build.mjs` from the secrets. |
| `www/js/picture.js`, `tools.js`, `ui.js`, `store.js`, `main.js`, `v4/` | Map picture and Trace, measuring, sheets and number pad (6.4.1: `signed`, a +/− key for a number below zero), storage, start-up and demo links, old plan reader. |
| `android/` | A small Android app showing `www/` with camera, file picker, sharing (`RoofNative.shareFile`; 6.2: `shareFiles` for several files, `openShared`). 6.2: `VideoMaker.java` (frames to MP4), `BackupFolder.java` (Documents/SuryaX), the permissions for the folder in the manifest. 6.4: `SoundTrack.java` (PCM to AAC, then the picture and the sound into one MP4). No libraries. Label under the icon: "SuryaX". Application id `in.stgreenenergy.roofplanner` (kept: a new id would install as a second app). |
| `design/` | The ST Green logo files and the app icon's drawing (`app-icon.py`). |
| `test/blocks.test.js`, `test/v4.test.js`, `test/ui/fingers.cjs` | Engine tests; old engine; finger tests by flow. |

## 9. Words to use on the screen

Fit check, margin, set, joined, Panel models, Equipment, Clearances, overhang, Auto layout, Remove panels,
Rotate 180°, Existing panels, House facing, Per wall, Projection, Column positions, Design PDF, Project
details, Empty places on a set, Panels and structure, Placing the panels, Additional notes, Notes and
approval page, Structure layout plan, Design done by, Client signature, Share the approval sheet, App
settings, Company, ST Green ID. 6.1 (professional terms, 7 Dec): Log in, Forgot password?, Send request,
Select lead, Continue without a lead, Linked lead, Link to lead, Change lead, Synced with Arka, Sync
pending, Sync failed, Retry sync, Not linked, Plans in Arka, Restore plans from Arka, Download all, Update
available, Design PDF, Use SuryaX (the right in Arka), Project Coordinator (Rajkumar's role). 6.2: Video,
Making the video, Share video, Share with the design PDF, Design PDF and video, Play, Make again, Backup
folder, Allow file access, Restore plans from the folder, Plans found on this phone. 6.3: Add or remove panels,
Set (with "6 places"), Panel height, low · high, Projection, Floor level, Height above the floor, Railing, Slab,
From the corner, Board length, Board height, Height to the board, Legs, Diameter, Press Back again to close
the plan. 6.3.1: Floor (of a chajja), Height above the floor, Key plan, "Wall 1 of Neighbour 2". 6.3.2:
Generation, Units a month, Units a year, Units a day, Lowest month to best month, Best months, Lowest months,
Generation month by month, Measurement tolerance, Floor height of this plan, Floor height of the house,
Same as the plan, "this building only", Change, Existing panels · shade only, Existing 1, "On the mumty of
Neighbour 2", Worked example, Sample site, Not saved, Save as a new plan, This example, The sketch and the
steps, All worked examples, Try the outputs, This plan, Make a copy, Delete this plan, Plans, Learn,
"5 to fill", "3 of 5 done", Press Back again to close the example. On page 2 SolarSquare's own row names (Client Name, Overhang Possibility,
Additional Note and the rest). For the Arka link: Requirement, Quote, Roof design, Order (printed as the
PO), Order specification, Order revision, Job. Not: what fits, play, table size, panels we fit, glass,
place again, leave out, their panels, TSM view, Settings inside a plan; and not the 6.0 words Pick the lead,
Lead in Arka, Send to Arka now, Not sent, Not saved in Arka, Bring, Choose your password; and not (6.3)
Remove panels, Set (places), Size (of a round block), Lift (of a hoarding, a balcony or a chajja); and not
(6.3.2) Open the sample site, Floor height here, "Floor height, this plan". 6.4: Column lengths, Columns (a
heading), "Civil block round the foot of each column", Columns in civil blocks (page 7's key), Design PDF and
video, Video music, No music, Adding the music, "Music: Brand New Beginning · Öman"; not "Civil block under
each column", not "on a civil block". 6.4.1: Column height adjustment, None, +150 mm, −150 mm (a minus
sign), +/−, "longer or shorter than the kit's", "The columns are 150 shorter than the kit's"; not Extra
column height (6.4's name, before the columns could be shorter). 6.5: This system, "2 tables · manual
layout", Add table, In free space, Structure set, Join two sets, Panels, "5 on 6 places", Add or remove,
Column height, Standard, "+150 mm, this table", "+150 mm, as the system", Same as the system, Panel height,
Columns and civil blocks, Civil block height, Increase column height by 100 mm, Move to free space, Manual
layout, Auto layout, Keep the manual layout, Replace the manual layout?, "10 of 11 panels placed", "12 panels
placed; 6 needed for 3 kW.", "columns 300 mm longer than standard", House position, Locked, Can be moved,
"The house is locked in place.", Distance from our house, Direction from our house, from north, Use the
phone's compass, Type the degrees, Against the mumty, "The AC overlaps the mumty. Move it clear."; not
Column positions (now Columns and civil blocks), Set (the card's row is Structure set), "Fits with columns
+150 on this table", "columns −150 mm" on the PDF, Gap to wall for a thing around the house. 6.6: Annual
shade analysis, "Shade between 9 am and 3 pm for about 3 months a year", "No shade between 9 am and 3 pm on
any day of the year", "Working out every day of the year…", Checked hours, Sun below 10°, No shade, Part of
the panels in shade, All panels in shade, By object, Period of the year, Time of day, Panels, Longest a day,
"And 2 more, each with less shade.", Possible shade, Measure its height, Generation (a page), Days with
shade in a year, Generation lost to shade in a year*, "Some shade 9 am to 3 pm: early Nov to early Feb",
"Column height 1,800 mm (front) and 2,400 mm (back)", "This table: +150 mm", "System: +150 mm", Measuring
around the house, On site, "Stand here: the middle of the roof", How to measure, "Direction of the mobile
tower", 2 kW set, Offered, Not offered; not "columns 300 mm longer than standard" (his word, 9 Dec: "use proper
terms"), "+150 mm, this table", "+150 mm, as the system", "If the panels are clear on this day they are clear
all year", "From the outside of our wall to the middle of the tower". 6.6.1: Annual shade analysis (a page of
the PDF), Design checks, "Design checks, continued", "Design checks, 1 of 4"; not Generation as a page of
the PDF (6.6.0; the app's Generation sheet keeps its name). 6.6.2: "Add or remove panels ›" (on the Panels
cell), "7 on 8 places", Set the system size to 6 panels, "Sets: 3 kW, 4 kW, 5 kW.", "To move a panel, take it
off and tap the + where it should go."; not a bare "Add or remove" in small grey under a number. 6.7: Lightning
arrester, LA (on tiles and in short lines), Add LA, Mounting, On a purlin end, On a pillar, Height (1 m, 2 m, 3 m),
Position, Move to another purlin end, "Table 1, top purlin, west end", Pillar height, Level with the panels, From
wall, Tip above the roof, "Lightning arrester removed. Undo brings it back.", "Only the thin shadow line of the
lightning arrester", Gate, Double gate, Single door gate, Type, Width, From the corner, Inverters, On-grid,
Hybrid, "default Havells", Size to measure, "Look, as in the 3D view", Frame (Silver, Black), Between the cells
(Clear glass, White backsheet, Black backsheet), Cells (TOPCon, HJT); not lightning rod, LA pole, earth rod (an
earthing pit is another part, 6.8). 6.8: Electrical layout, Electrical (the tab), Parts, Inverter, DCDB, ACDB, Meter
board, Earthing pit 1, Not placed, Place the inverter, Tap the wall where it hangs, Outside face, Inside face, Model,
Face, Floor, Height above the floor, From the corner, Move to another wall, Remove, Cables, DC cable, AC cable,
Earthing, LA down conductor, "Table 1 to the DCDB", "ACDB to the meter board", "2 runs", Place its ends, Not laid,
Laying, Check this cable, Through the wall, Typed run, Flip, Undo point, Finish at the DCDB, Later, Route, Cable to
order, Lay again, Clear the route, See-through, Included, Not included, "Down the outside of wall 1", "over the
parapet of wall 1", "across the roof of the house", "Below the roof: say how the cable gets inside"; not wire, wiring
path, route suggested, auto route, Send to the PDF. 6.9: View, Inside view, "Cut 2,100 above the floor", Wall view,
"Seen from inside", "Seen from outside", Close up, Whole wall, "‹ Wall 1", "Wall 3 ›", Outside, Inside, "m on this
face", "from the end at wall 1", Through, Over, Show the route, "DC 13.7 m", "down the duct", "along the ceiling of
G+1", Electrical layout (a part of App settings), On new plans, "Cable to order: extra", "Cable to order: at each end",
"crosses the keep free area. Lay it round.", "where Neighbour 1 stands against it", "Put a canopy over it, or move it
to a wall in shade.", Cable lengths (in the message), Easy, Medium, Tough and big, Worked examples; not cutaway, X-ray,
section view, elevation (the drawing is Wall view), auto route. 6.10: "Close, or a tap on corner 1 (ringed in gold), works
out the last wall.", "Shape closed. Every wall is as typed.", "Walls 1 and 3 differ by 100 mm, so the outline does not come
back to corner 1. Check the lengths.", Door, "Door of the mumty", "Wall, and the way it faces", "Wall 1 · S", From the
corner, Width, Opens, Out onto the roof, Into the mumty, "Hinges, as you face the door from the roof", Left, Right, "The door
opens clear of everything on the roof.", "The door of the mumty cannot open fully: ...", "stands in its swing", "Move the
door (the mumty, Door) or what is in the way."; not gate (for the mumty's door), swing area, door clash. 6.11: Outline,
Edit corners, Redraw outline, "Rectangle · 4 walls · 96.0 m²", Roof edge, Edit walls, "Roof edge, house", Parapet, Railing,
None, "faces E", "1 course of brick · 100", "2 courses · 200", Thickness, "Height, from the roof", Base wall under it, Steel
bars, Steel pipes, Sections of another height, Add a section, "Section of the roof edge", Remove this section, No edge on
any wall, FRONT, Roof finish, Terrace tiles, Terracotta tiles, Mosaic chips, Plain concrete, Diameter, "typical: measure
it", Air vent pipe, Beside the tank, Pipe, Gap from the tank, Side, Top, Cowl, Bend, Open, Place the pipe by a tap,
Clearances, "Steel over the lid", "Civil block to a tank or pipe", Type, On posts, Fixed to a wall, "posts on the open side",
Fix to the nearest wall, Sheet, Tin, Polycarbonate, Bamboo, "Height at the wall", "Height, high side", Slope, Slopes toward,
Projection, Posts, Shade over the duct, Overhang, Cover on the opening, Start over, Redraw the house outline, Clear the roof,
Clear the whole site, Plans by lead, Plans not linked to a lead, "3 plans", New plan, Plan name, "Option 2", "Another option
for the same customer"; not raised part (a section can be lower), air pipe, vent, roof boundary, Shape and Draw (the chips),
"(copy)" in a customer's name, standalone plan.

## 10. Decisions

| Date | Decision |
|---|---|
| 2 Dec 2026 | Blocks model, mm everywhere, phone first then Windows. |
| 5 Dec | Prefab kit first; cutting structure later. Hot dip and ZAM sets. Civil block 300 cube, changeable. |
| 5 Dec | Overhang past a wall is shown as it would be in real life, never done on purpose, never hidden. |
| 5 Dec | No prefab column on a duct. |
| 5 Dec | Purlin is 0.9 mm (the drawing prints 0.6). Foot: chemical anchors. ZAM column on the same holes. |
| 5 Dec | Professional labels, no filler lines. Existing panels kept plain. |
| 5 Dec | 3 kW with 600 W and up is 5 panels. 6 kW is two 3 kW sets joined by the purlins; separate tables stay an option. |
| 5 Dec | Design document like SolarSquare's with every view and the same project details; preview before export. |
| 5 Dec | No site assessment form in the app. |
| 5 Dec | Guide inside the app with several worked examples from the paper sketch to the model. |
| 5 Dec | Trees with real shapes; towers; each with its kind of shadow. |
| 6 Dec | The document's pictures take the best angle by themselves, never the screen's camera or time. The view takes the best angle by default (open, Fit, Play). |
| 6 Dec | A worker figure like SolarSquare's (helmet, jacket) shows the scale, in the document and the Steel view. |
| 6 Dec | Empty places in the middle of a set by default, not at the side. Back row, per set, shade first: assumptions to confirm (changed at 22:00: front row). |
| 6 Dec, 22:00 | Bharat: empty places in the middle of the **front** row by default; a place in winter shade stays empty first (kept). |
| 6 Dec, 22:00 | Bharat: "6 kW can be set on 5 kW structure right? if the panels are 600 W": 6 kW with panels of 600 W and up goes on one 5 kW set (10 places), not two 3 kW sets joined. |
| 6 Dec, 22:15 | The 6 kW rule in full: 600 W and up is 10 panels on one 5 kW set; below 600 W is 11 panels on the 6 kW structure (two 3 kW sets joined, 12 places). |
| 6 Dec, 22:15 | Design PDF: the Notes and approval page goes (10 pages). "Solar Done Right" on the first page only. The structure plan page is headed "TSM view" as SolarSquare does. The credit moves off every page to the first and the last page. (Changed later: the approval page stays with a setting, 22:41; not "TSM view", 22:41; the credit on page 1 only and no tag line, 23:43.) The top views become a true plan but must keep their look ("don't make it ugly it looks good right now"). |
| 6 Dec, 22:15 | The app will be renamed with a Sanskrit name or one from the stories of the Hindu gods, to sell it to others later. The company on the app and on the document stays ST Green Energy. |
| 6 Dec, 22:41 | The Notes and approval page stays, as the last page, with a Settings choice: in the PDF, as a separate PDF, or left out. The customer's signature is also taken in the site book he prints himself. |
| 6 Dec, 22:41 | Not "TSM view": a proper professional heading. Taken as "Structure layout plan" (Claude's words, to confirm). |
| 6 Dec, 22:41 | The Top button of the app: "keep whatever is better for the app". Decided by Claude: Top shows a flat plan (orthographic); tilting the view goes back to 3D. |
| 6 Dec, 22:41 | He rejected the six names and the three credit designs proposed at 22:15. A second round of both was proposed. |
| 6 Dec, 22:41 | Later, not now: accounts, organisations and a database; "Prepared by" on the document will be the person logged in. |
| 6 Dec, 23:19 | The two signature boxes are named as on SolarSquare's site form: "Design done by" and "Client signature". Not "For ST Green Energy" with Shravan under it: "i developed the app i won't be always making the design". The developer is the credit only; the person who made the design is the plan's executive. |
| 6 Dec, 23:19 | "don't clutter the pdf pages with repeated info": a detail is printed once, not on every page. |
| 6 Dec, 23:43 | The credit: "only on front page and minimal". No credit on the last page. |
| 6 Dec, 23:43 | The app's name: "suryax: solar roof planer", written as **SuryaX: Solar Roof Planner**. |
| 6 Dec, 23:43 | "put the st green logo properly in the app bro our latest new logo design": the S7 Sketch Stack logo in the app and on the document, in place of the gold dot and the name in letters. |
| 6 Dec, 23:43 | "remove solar done right line from first page too": the tag line is printed nowhere. |
| 6 Dec, 23:43 | "this time let me see the whole pdf": all 11 pages were built by a test copy and sent to him as a PDF and on the canvas, before the build. |
| 7 Dec, 00:05 | Page 2: "keep it like solar square all the things they like the list and also the additional points too". Every row of SolarSquare's Project details page, in their order. Payment type stays. This page is the exception to "no repeated info". |
| 7 Dec, 00:05 | Last page: "keep it like solar square the signature boxes": two plain boxes with the name under each. |
| 7 Dec, 00:05 | "on the list page of the app remove suryax from there we'll design that later": Home carries the ST Green logo and no app name. |
| 7 Dec, 00:05 | He rejected the first SuryaX logo (the X as a roof under the sun): "redesign from scratch a new concept of logo in sunlit style". Round 2 had three concepts (dropped at 00:20, see open point 16). |
| 7 Dec, 00:20 | "just improvise our roof planer icon whatever the icon was for the roof planer app improvise that with sunlit style": the app icon is the Roof Planner icon (a house with panels and the sun's path) redrawn in the Sunlit finish. The SuryaX logo concepts of rounds 1 and 2 are dropped. |
| 7 Dec, 00:20 | "keep the name suryax: solar roof planer and don't put the name in the app for now": no screen of the app shows the name. Claude's reading, to confirm: the label under the icon on the phone is "SuryaX" (Android needs one), and the credit line of page 1 keeps the name (decided 6 Dec 23:43). |
| 7 Dec, 00:20 | "make option till g+5": floors G to G+5 everywhere a number of floors is picked. |
| 7 Dec, 00:20 | "for additional notes i can put them through settings the points and the list for now keep this one": the additional notes are edited in Settings as a list of points; the five drafted points are the defaults for now. |
| 7 Dec, 00:20 | "make the settings organized so that it doesn't make confusion": Settings in six parts, each on its own sheet. |
| 7 Dec, 00:20 | "now build the app": version 5.4.0 with every item agreed from 6 Dec 22:00 on. |
| 7 Dec, 03:43 | "the company details ... it should be in the app settings ... like logo and details ... the settings of pdf and all should be in the app settings not while designing the client plan", "keep the app settings separate from the plan settings": App settings on Home only, with Company (and its logo) as a part; a plan holds only its Project details. |
| 7 Dec, 03:43 | "for additional note keep point no.1 from solar square, point 3 and point 5 for now exact word to word and no blanks and all just like them and the table like them exactly": the three points word for word as the default; page 2's tables as theirs. The additional notes are changed in App settings, not per lead. |
| 7 Dec, 03:43 | "keep this logo you made right now 5.4 logo": the 5.4 app icon is approved. |
| 7 Dec, 03:43 | "for st green id it will fetch from the lead page of crm app arka from it's database", "this plan will be attached in our arka crm", "the app saves the plans on the phone too along with database", exported videos only on the phone in a chosen folder that a reinstall finds again, the PO's final details kept in one place with a proper term, "make a github repo for this app and use the arka database". Answered with a solution, not built: `docs/arka-link-solution.md`. The paper format (like SolarSquare's site assessment form) comes later. |
| 7 Dec, 04:56 | "done with the repo and keys yeah connect the plan with the lead lets not do the org thing for now just let it be for st green only for now. and i can download the apk from the releases directly": SuryaX works on Arka's leads, for ST Green only (no organisations). APKs are not sent in chat. |
| 7 Dec, 04:56 | His answers: the lead page in Arka shows the design ("their pdf or the link idk whatever is best"); "for now only the plan we'll see about pdf later coz i think it's taking space": Arka keeps the plan only, no PDF; "save the plans on the phone which have suryax, not arka, arka will fetch from database the plan but the suryax saves the video pdf and plans as a backup in the phone in a particular path that doesn't get deleted when the app is uninstalled". |
| 7 Dec, 05:04 | "i'll be the admin of this app ... ill add the employees by making their account for them only then they can use this app", later a Windows version: the app opens only with an Arka login that has Use SuryaX (the solution's "works with no login" is dropped). He makes the logins in Arka (People). |
| 7 Dec, 05:10 | A link to view the PDF from Arka "without taking space or extra cost": proposed A (the PDF in ST Green's Google Drive through Arka's Drive connection, the link on the lead) or B (Open in SuryaX only). **His answer is awaited** ("A" or "A later"). |
| 7 Dec, 05:12 | The video: SuryaX does not make one yet; proposed for 6.1, saved on the phone only, made again from the plan any time, shared with the PDF. |
| 7 Dec, 05:16 | "split all the work ... don't make more than 3 splits": 1, the plans on the lead (Arka's database and SuryaX 6.0: login, leads, the outbox); 2, the Arka app's Roof design card on the lead page with Open in SuryaX (and the Drive PDF link if "A"); 3, SuryaX 6.1: the SuryaX folder that survives a reinstall, the MP4 video, the PDF and the video shared together. Part 1 is 6.0. |
| 7 Dec, 14:52 | The three choices of 6.0: floors as storeys "okay looks fine"; "Start without a lead" "okay good". The secrets are added (6.0.0 released as build 103). |
| 7 Dec, 14:52 | **"A"**: the shared design PDF is kept in Google Drive through Arka and linked on the lead. On Arka's lead page "keep the button as secondary coz primary is opening the pdf directly in the app": a tap opens the PDF in Arka, the SuryaX button is the second action. "smartly put the suryax button or pdf in lead details very smart ui without cluttering": one Roof design row, first on the lead's Details tab, shown only when there is a plan or SuryaX to open. |
| 7 Dec, 14:52 | "the employees can't change password by themselves only shravan ceo can change": no Choose your password in SuryaX or Arka; Arka's `staff-admin` makes standing passwords; Change password shows only to whoever manages people. |
| 7 Dec, 14:52 | "use proper terms professionals terms all across the apps": the words of section 9 (6.1). |
| 7 Dec, 14:52 | "instead of saurav we have Rajkumar and in short Raj he is project coordinator ... put project coordinator as his role": Arka's role `installation_lead` is named Project Coordinator, its person Rajkumar (technical surveys with the roof plan, AMC, the installation's quality); he has Use SuryaX. A telecaller or a sales executive asks him for a technical survey from the lead (this was in Arka since Build 16); he opens SuryaX from the survey or the lead with the customer's details filled in. His login is made by Shravan in Arka's People (a password is never made in a chat or in code). |
| 7 Dec, 14:52 | "wtf is lead in arka send to arka now ?? shouldn't it happen automatically?": it always was automatic; the button and the words said otherwise. The sheet is Linked lead with a status; a button only after a refusal (Retry sync). |
| 7 Dec, 14:52 | "dont push the video on the cloud just export it on the phone and we can send that video from suryax directly": the video (step 3) stays on the phone and is shared from SuryaX. |
| 7 Dec, 14:52 | His question, "should we do the same visit trip thign for rajkumar too": answered yes in the reply; Arka's technical survey already has Start the trip and I have reached with the site's pin (Build 16). Not asked to build anything more. |
| 7 Dec, 14:52 | "now start working on step 2 and 3 in proper steps", "do all this for now according to yourself": step 3 (6.2) built without a solution paper first. Everything in it that he did not say himself is Claude's choice and is listed in section 11 (open points 40 to 49). |
| 7 Dec, 17:28 | A note for the video, not to be built yet: "in video when the video ends put the line that no shade or shade on how many panels or what small non cluttered simple line", "don't code yet design if you wanan". Designed and sent as a picture (one line on the last card, between the panels line and the tiles; section 12); it waits for his yes. |
| 7 Dec, 17:28 | He sent the paper PO (front "B, equipment icons" and the back with the terms). His questions, answered with a recommendation, **his answers awaited**: who signs when (recommended: the PO with the sales executive at booking, the site assessment form with the Project Coordinator after the technical survey, a revised PO when the survey changes a commercial detail); the ST Green ID in place of the PO number (recommended: yes, with a revision number beside it). "i wanna change terms and condition thats for later". |
| 7 Dec, 20:13 | His test of 6.2 on the phone: "how do i remove panels ... like 5 panels in 3k.w set i wanna see by removing one panel and adding to another place", "the ui of panels i not right it's squeezing", "once we add things in the house tab ... it comes back to the home again", the pole ("so thin thats why couldn't move", "i can move the pole by holding it got it"), "what is this taller building shade thing just explain it??", "work on camera zooming and all in 3d like polish it", "i didn't get the concept of balcony coz i can't move it properly fix it", "for hoarding ... it's legs also right?", "that white button is there without anything and the ui of table is so squeezed fix these things now and build new version". Built as 6.3.0 without a solution paper first (he said "fix these things now"). The taller building shade is the Sun tab's switch "Where a taller building shades": explained in the reply, not changed. "Comes back to the home" is read as Back (the phone's edge gesture while moving the view) and the phone closing the app: open point 52. |
| 7 Dec, 22:17 | His next message: "im in like house tab and there are multiple options there and when i change something from those options going inside them and changing something it changes it and instead of going back to the options of the house there it goes back one more step": a sheet of options stays open and comes back after a value (6.3.1). "the pole spawns inside the house instead of outside or around it": the 6.2 behaviour, fixed in 6.3 (checked from five views). "can we add that to any floor and also on the neighbour house too?": yes (any floor; on a neighbour by Add with the neighbour in view, or slid onto its wall). "can we change the 2100mm thing??": yes, the chajja's Floor and Height above the floor. "put his height to 5.6 feet in mm": 1,676 mm (read as 5 ft 6 in). "if there is any clutter in the pdf fix it smartly": section 7, 6.3.1. Built as 6.3.1. |
| 7 Dec, 17:28 | "i wanna have that solar sqaure site assement form printed for my technical guy so yeah gimme solution for this": a printed two page form for the Project Coordinator, in the PO's look, with SolarSquare's rows in ST Green's words; the solution was given in the reply, the form is not drawn yet. It stays paper (5 Dec: no site assessment form in the app). |
| 7 Dec, 23:45 and 23:48 | Existing panels, from his test of 6.3.1: on a neighbour's mumty "they are goind inside the neigbour house ... not coming on top of it", "i wannd adjust it's heigh", "this system does not show up in the list ... how we distinguish which one is which???", "don't make it complicted first show me the solution. don't code yet"; then "the existing panels can also be on our roof also is that possible ?". Solution given, not built: existing panels stand on whatever roof is under the finger (a neighbour's roof, its mumty, our roof); an up and down arrow on the view raises or lowers the whole set; a list of them in the Solar tab and in Build under Around ("Existing 1", its building and roof, its size; a tap picks it and turns the view to it); the card head "Existing panels 1" with "On the mumty of Neighbour 2 · shade only". On our roof they take their space (300 clear), a table cannot be put over them ("Over the existing panels"), and page 5 lists them. His balcony question ("can we move the balcony on that same floor here or there?? and on neighbours too?"): already so in 6.3.1 (slid along the walls and onto a neighbour's wall). |
| 8 Dec, 00:04 | "keep this rare case if we already have existing panels on our roof too", "the ui you made for existing panels is okay by me": the existing panels solution is agreed for 6.3.2. Then, design first: "propose me the design first and note the things i told you we'll build after the design don't code yet". (1) "the app othe menu ui is not so good i mean the ux of it fix it smartly". (2) A worked example opened from How to use, then Back, "goes back again two steps back to home" and the example "shows in the list": "if i open any worked example or sample plan it does not go to the list", only "go to dots of that worked example and then add to the list". (3) "do the generation like solar square the units like them how they calculate those numbers". (4) "can we chagne the floor height from the plan itserlf ours and neigbours without cluttering the ui?? i know we can set default from the settings". (5) "say that these measurements can have error margin upto 300 or 400mm now write this in professional smart way somewhere in the pdf". (6) "the video last info looks a bit cluttered like i wanna see that info but better design propose me the design first". The designs: canvas "Design PDF: proposed new layout", page "6.3.2 proposals, 8 Dec" (section 12, open points 63 to 68). Nothing built. |
| 8 Dec, 09:56 | "just saying your'e not adding the 300mm of civil in the 1800 and 2400mm of the structure height??": read as a fault (that the block was left out). Claude answered that the block was added and built 6.3.3 to show it on page 8. He meant the opposite: see 12:30. "suggest me music i have epidemic sound suggest me music from that we can put on video that goes well with it": six picks and a way to put it in, sent (Above the Horizon, A Step Ahead, Hope, Brand New Beginning, Desert Bloom, Masala Nights). |
| 8 Dec, 12:30 | "bro don't add that 300mm that's what i meant coz that 300mm of civil does not add up to that height ... the 300mm of civil does not count as the pillar baseplate is stuck to the roof on top of civil fix that": the base plate is anchored on the roof and the civil block cast round the column's foot; the block raises nothing (6.4.0). "in app settings make a setting or adding more height to these pillars like extra height but right now by default no extra height": Extra column height, App settings (for new plans, None by default) and the plan's own in Solar, Structure (Claude's addition: a per site choice). "put the pers on height to 5.8 feet (convert it into mm)": 1,727 mm (5 ft 8 in, as 5.6 was read 5 ft 6 in). "use the audio i've attached in the video": Brand New Beginning by Öman (his file from Epidemic Sound), its own ending laid on the last card (Claude's choice), with a Video music setting to turn it off. His Epidemic Sound plan is still not known (open point 72). "build this version now": 6.4.0. |
| 8 Dec, 13:30 | "in the side vidw iwth the person the 1800mm pillar is feels shorter than the panels downside height of 1687mm am i wrong", "don't do anything yet": answered, nothing changed. The numbers hold: the front column's top is 1,805, the panels' front edge 1,687, 118 lower, since the glass reaches about 940 in front of the column, down the 12.4° slope (−201), with the rafter and purlin on top (+83). On page 8 the column also looks short because its bottom 300 is inside the grey block. Asked of him: measure an installed ASK table, roof to the panels' front edge (open point 77). Found while checking: page 8's 940 + 2,732 + 905 = 4,577, its total says 4,562 (open point 76). Two fixes of page 8 proposed: the column's hidden foot dashed in the block, the plan lengths made to add up. |
| 8 Dec, 13:37 | "yes this seems nice just one thing let use decrease a little bit height also if we wanna like but by default no increase no decrease": the column height adjustment, longer or shorter, None by default (6.4.1); renamed from Extra column height (Claude's: "extra" read wrong below zero). "nahh it's fine the page 8": the two fixes of page 8 are not made. "build it now": 6.4.1. |
| 8 Dec, 19:05 | His test of 6.4.1: "if im adding an another table on the house, it's only 3,4 5 kw and i can't change the panels and all anything at all of that table", "did you put the -150mm heigh in the project details or that 150mm is the width of the structure?", "table is is not configurale that much ... don't clutter the ui/ux experiencee and propose me a solution", "also i wanna adjust the height of existing panels and can remove and put the panels in a structure not much but yeah this much first ... dont code yet smart solution". Answered: "columns −150 mm" on pages 1 and 2 is the column height adjustment, printed only when a plan has one (the −150 was Claude's example), not a width; its wording is to change. A solution was proposed with two pictures ("Table card today and proposed", "Add table proposed"), not built, and dropped at 22:15 (the next row); open points 78 and 79. |
| 8 Dec, 22:15 | "so in the table form we don't controle the panels and all right?? like what type of panel and all", "what is this +150 on this table and again you're using ai slop words not proper terms", "from our pi we attach 2 purlins horizontally right for 4k.w structure ?? can we use that single purlin for 2 kw structure according to maths??", "im not satisfied with your proposal. it's just confusing to me these multiple table concept is for like if we are putting a single system in 2 or 3 parts on the roof ... can we control all the tables like what goes on that table?? which type of panels or if i wanna add or remove panel if that table have space of one panel and i wanna rearrange it ... we will only implement this only if it is robust", "check if the simulation of things are proper or not like if we put something on something it goes above it not inside it", "on which days it's getting the shade coz i saw they were getting shade in december but not in march and may ... some estimate in the shade page of the pdf properly", "what else do you think is missing in the app that can be star thing or feature". The proposal of 19:05 is dropped. A second proposal was sent with two pictures ("System and tables proposed", "Annual shade analysis proposed"), nothing built: section 12, "Proposed on 8 Dec (22:15)"; open points 80 to 86. |
| 8 Dec, 22:56 | "by default keep our pre fabricated structure height 1800 and 2400 or whatever it was in pi is that the plan right?? and can we do that 2k.w site from the small purlin or not?": yes to the first (the kit's columns, 1,800 and 2,400 as on ASK's drawing, are the default of the system and of every table, as since 6.4.1; a table differs only when it is changed on its card; the app never lengthens a column by itself). The 2 kW set: yes by its dimensions, but ASK is to confirm the purlin as a single span first (open point 80); until then a 2 kW system stands on the 3 kW set with 4 panels, as the app does today. |
| 9 Dec, 04:10 | His answers to the proposal of 22:15: "Our house fixed against a finger: yes or no? make a switch in the settings for this by default house doesn't move": App settings, Buildings, House position, Locked by default. "if i wanna put like the mobile tower or the things how do i measure it is how much distance ?? let's do that one in meters by default these big distances right?": the distance of a thing around the house in metres, with its direction (Claude's addition: two numbers fix where it stands; answered how to measure: a tape or a laser, Google Maps' Measure distance, the phone's compass). "lets keep the panel model same": one panel model for the system. "let's do the 2k.w thing in 6.6", "we will do this cable route thing after 6.6", "first start working on 6.5 then in 6.6 add the 2k.w thing with annual shade analysis and for 6.7 we will work on the calbe router thing. right now code 6.5": 6.5.0 built (section 4). |
| 9 Dec, 09:39 | He quoted the measuring table of the reply on 6.5: "put this in the guid properly and also where to stand on the roof in the middle of front or like where make proper guide for this and to count distance in any direction": How to use, Measuring around the house, with a drawing; stand in the middle of the roof (the direction is counted from there, Claude's answer to "middle of front or like where"); any direction: the distance is the shortest gap from our wall or corner to the nearest side, and the app counts it so (Claude's choice: what a tape and Google Maps give; 6.5 counted to the middle). "now start building 6.6": the annual shade analysis and the 2 kW set (the 2 kW set off by default until ASK confirms its purlin: Claude's choice, structural). "idk where you are putting this but use proper terms just saying "columns 300 mm longer than standard"": the column heights as a specification in mm on the PDF ("Column height 1,800 mm (front) and 2,400 mm (back)"), and on the table's card "This table: +150 mm", "System: +150 mm". 6.6.0 built. |
| 9 Dec, 10:26 | "i think we should have separate page for shade analysis lets not squeeze the shade photo page": 6.6.1, the analysis on a page of its own after Sun and shade, the plans of 21 December full size again with their numbers; the Generation page of 6.6.0 is gone. Claude's additions: the design checks that do not fit under the numbers go to the approval page (or the analysis page), as no check fitted any more; with the analysis Not shown, no year in the PDF at all. |
| 9 Dec, 14:01 | To "Has ASK confirmed the single 2,320 mm purlin span for the 2 kW set?": "no it's not confirmed yet": the 2 kW set stays Not offered. Then two things to propose, "don't code yet propose me the best robust smart solution for these ... how youll implement it note that too for yourself": (1) "the drawing on phone the outlining im just confused doing it can we build more robust system which is smarter for that and also i wanna put the degree of the house first coz he will draw on paper so he will have the degree already ... make it more robust like anything or anyhow with the ease"; (2) "propose the design or process of putting wires and inverter how will it look and in which system we should do it like after making the whole design ? and how robust it will be using it after which step? and how will be seeing inverter?? ... some screen also"; and "also run a test for ui/ux if you find any robust improvment we can do after these 2 things". Answered with `docs/outline-electrical-solution.md`, 13 pictures on the design canvas and two prototypes (section 12, "Proposed on 9 Dec (14:01)"). Nothing built; his answers to its questions (now its section 8) are awaited. |
| 9 Dec, 18:49 | On the Electrical proposal of 14:01: "the main thing about wiring paths and inverter is that we decide it according to use not by the computer coz it's done according to use shortest path without interuppting the way or it's done according to client", "we are the one who put this not the app": no route and no position is worked out by the app. "the la right now goes on the purlin maybe in some site well have pillar for la": the lightning arrester on the structure by default, a pillar of its own as the other choice. "keep this optional this electrical section", "keep this section separated we can switch it on or off in the plan so that it gets in the pdf and video or not": a switch on the plan, off by default. "it can be going from anywhere ... inside of wall throug the wall or like parapet ... through duct ... from insdie walls outside walla and where on the wall", "how do we see the inside wall inverter or the wiring that is inside is there any view for that??", "is there any improvement in the 3d blocks ?? like the looks of it?? propose that too", "don't code yet". On the sketch of the outline editor: "i still didn't get it but yeah okay i'll try it". Answered with the proposal Electrical layout, laid by hand (section 12); nothing built. |
| 9 Dec, 19:14 | "don't just take my words of wire path it could be any path don't literally take mine ... consider practical real world thing and indian household typically or posh": the proposal is checked against the ways a real house is wired (the solution paper, 2.3), any path possible. "where is the 4k.w set in the table section only 3 and 5 when im doing the 4kw system it's automatically fetching 5 k.w set": his plan was on the ZAM kit, which had no 4 kW set (Claude's reading: on hot dip the set was always there; the app cannot see his plan); the ZAM kit now has it. That ASK sells a ZAM 4 kW set is taken from his words (open point 107). "where is the ... option or adding and removing panels like in a 3k.w structure set i can have 5 panels how do i rearrange it bro fix these. in the table we should have this na why you removed it (imp) make thsi panels tables thing robust and smart": 6.5 had moved Add or remove panels into the Panels cell as a small grey line; it is back in words, on the cell and among the actions. Built as 6.6.2 without a solution paper first ("fix these"). "also like the camera moving like google maps properly 3d moving or maybe like camera we can move anywhere": read two ways (the gestures of the 3D view; a camera that can go inside the house); answered with a proposal and one question, nothing changed in the camera (section 12). |
| 9 Dec, 22:46 | "you can put gate only for now double gate setup or likr single door gate setup only for now": a gate, double (3,000) or single door (1,000), 2,100 high, drawing only (6.7.0). "put the la on purlin and on pillar option we can put pillar anywhere by moving it, or on purlin by default and let me move the la on the purlin side like on any purlin on the side of it without electirical setup let the la be there in the panel model and keep it very accurate real world shadow of it and have option of 1m(default), 2 and 3m": the LA in the Solar tab without the Electrical layout, by default at the end of the top purlin of Table 1 (which end: Claude's choice, the west end, open point 114), moved to the end of any purlin of any table or on a pillar moved anywhere on the roof; 1, 2 or 3 m; its shadow worked out as a rod's, on the panels and in the units (section 6). "no it's not confirmed yet" (the 2 kW set): stays Not offered. "yes ill tell you that later first let me try and use this electrical tab": the cable rule later; the Electrical layout laid by hand is built next (6.8.0) so he can use it. His "like yeah" read as yes to the 3D look, step 1 (Claude's reading). Research asked: the colours of the listed panels ("some are bit more black some are less"), of ZAM and hot dip, the sizes of the inverters of Polycab, Sungrow, Havells, Luminous, Deye and Waaree (on-grid) and Deye, V-TAC, Cellcronic and Su-Kam (hybrid) "and the default": read on the web and put in the app (open points 121 to 123). "make now code it": 6.7.0. |
| 10 Dec, 11:41 | "okay build 6.9 okay do it by your assumptions you took and what will be better for the cables view": 6.9.0 built on Claude's assumptions of the paper (2.11) and open points 125 to 128, the cables view as Claude judged best (Inside view, Wall view, a cable picked bold, Show the route, tags, side by side). "can we have this system where we have windows app with this shadow and measurements plus the electrical thing and the system is like our plans are saved on cloud so this guy can make the whole system on phone then if he wanna go ahead with wirings he can see that plan in the windows app and can continue from right there ( this is what im thinking for future not now )": answered yes, later, not built (section 12). "create good examples and situations typical hard and simple medium situattions that we can tackle or how flexible and good this app is show that in the how to use in order of difficulties have these plans. and also up the example one too and have like 3 examples in easy medium and tough situation or big": nine examples in three levels, the five of 5.2 kept (Claude's reading of "up the example one too": update the examples), four new (section 5, "How to use"). The sample site (Home, Sample site) is unchanged: many checks rest on it. |
| 10 Dec, 14:46 | Three things in order, "don't touch anything else", "don't go for the electrical section": (1) "is there anything we can learn from unreal or something on the 3d models of house of floor or roof propose me that solution too": proposed with pictures (now and proposed, the roof finishes), nothing merged (section 12); (2) build 1: the drawing ("when im joinging or tapping on the first point after coming round it makes 5th wall it's not joining ... fix it or we need more robust soution"), "when we put front gate there is wall behind it", the mumty door ("either we can rotate mumty or move it's gate which ever is easy for you ... show warning that if mumty door is clashing with our column or panel or pillar"): built as 6.10.0 (Claude's choices: the door moved, not the mumty turned; it opens out onto the roof by default; the gate's wall read as an opening into the house, a parking or porch); (3) build 2: the camera as in his video ("i wanted to move it it zoom and we can move the place where it zooms that axis but i can loo upwards while zooming"): waits for the video, which did not arrive. |
| 10 Dec, 16:33 | "first propse me this don't build it yet": redraw "the mumty or house if we draw it once", "start over everything is gone", and redraw with things placed on the roof kept, "without making it complicated and use proper terms not ai slop terms"; options "in their respective categories ... easily seeable ... not hidden"; "im very satisfied with solar system setting and the tables setting ... don't interfere with that"; a parapet turned into a railing on chosen walls; a tin shed "individual or ... attached to wall of anything ... could be lower than the height of that wall", "mostly at small angles"; a tin shade on a duct; "a air pipe beside the tank ... by default no pipe"; a Wall inside the parapet; "is it right now ???" for tight mumties with one or two tanks. Order: the proposal; after his yes one build with these settings and the 3D look ("save the roof 3d blocks texture thing we will build it with these settings"); then the camera "after i upload the video and tell you to do so". Proposed on 10 Dec (`docs/settings-proposal.md`, 8 screens); his answers awaited. |
| 10 Dec, 17:40 | His answers to the proposal of 16:33, and "yes go ahead with this build now don't start workiing camera after this build and list the main things we are building in this build": "take it like 15-20mm gap from the tank.(then give warning till 0)": 20 mm (the upper end, Claude's reading) kept by Auto layout, nearer by hand a warning down to 0, a setting. "i want the mesasurement and tightness of this app to be real accurate ... almost 100% accurate with like less to less error margin for us but for clients we will say 300mm error margin": the engine stays to the mm, the customer's PDF keeps the tolerance line of ±300; the team's checks (the gap to a tank, the door) stay out of the customer's PDF. "don't show the opening of door thing in all of the pdf or normally viewing only when we wanna check it ... and give warning if it is colliding otherwise don't show it by default": the swing only with the Door sheet open or when blocked. "Should Clear the roof also remove the electrical parts on the walls? yes but don't work on electrical for now". He asked what "raised parts only taller than the parapet, or lower too" meant (answered: a stretch of the parapet at another height; built as sections, taller or lower). "we can have parapet on the mumty too like on the chajja can be on all side with small 1,2 layers of bricks in height or maybe more or they can be any thick if we are putting panels there we gotta take that too": per wall on any building, brick courses, any thickness, in the fit. "tanks can be under the panels in case": the steel over a tank's lid is said, not refused. "for railings that example was bad it was on the side of neighbour and with no space who put railings like that": no railing beside a neighbour in examples. "for a lead we can have single plan that opens directly or we can make mulitple plans for a lead categorized properly and we can have plans of a non lead who is not a lead and we can also connect that standalone plan to a lead too use proper tems also professional": Home by lead, Plan name, Option N on a copy. "we can move this pipe line on which side or anywhere or distance from tank and all": Side, Gap, Place the pipe by a tap. Built as 6.11.0. |
| 8 Dec, 00:33 | "i like the video last card new one keep it": the redesigned last card, built. "the units things in the pdf keep it optional to show units month by month graph keep it optional but the geenration in the app keep it": the months on page 10 are a setting (Claude's default: shown), the Generation sheet always in the app. "the floor heigh ui/ux looks a bit cluttered fix it smartly": the Height pad keeps one row of six short chips (G to G+5) and one quiet line "Floor height 3,200 · Change"; no extra rows. "measure the yearly units by the calculation of solar square bro. not the web one see how solar square measures they do the realistic one" and "1. keep solar square one for up we'll change the quote one to that too later": 1,310 units per kW a year for Uttar Pradesh, SolarSquare's month shape, then the roof's tilt, facing and shade; the Quote Maker later. "2. yes": the old example and sample copies are removed from the list once. "3. idk what should we keep 300 or 400": Claude chose ±300 mm (a measured roof is usually within it; 400 reads as careless), a setting with 200, 400, 500 and Not printed. "now build it": 6.3.2. |

## 11. Open points and assumptions (confirm with Bharat)

1. 3 kW set: columns 2,180 apart is calculated (ASK's 2x3 top view not received).
2. Joint of two sets: lap taken as 150 (his "I guess"), so 1,300 between the sets' columns. To measure once.
3. 8 kW taken as 4 + 4 (on ZAM 5 + 3 until 6.6.2, now 4 + 4 too), 10 kW as 5 + 5. He only stated 6 kW.
4. Chemical anchors per base plate: 4.
5. Panel sizes are from web datasheets. Waaree 605 to 630 taken as 2,382 long (a 2,465 version exists and
   does not fit the kit). Reliance 710 HJT size not confirmed.
6. Lattice tower shade 25%, antennas 60%: assumptions. Tree 85% and 45% follow published measurements.
7. The default panel of a new plan is Waaree 580 W.
8. Company lines on the document: 97626 69501 · 97626 69702 and stgreenenergy.in on page 1 only. The logo is
   the S7 Sketch Stack (he calls it "our latest new logo design"; he has not named a final logo, so it may
   change).
9. **The additional notes are SolarSquare's points 1, 3 and 5, word for word** (his choice, 7 Dec 03:43;
   the five drafts of 5.4 are gone). Two of them name a "Design Approval Payment" and a "payment milestone
   following Design Approval": if ST Green has no such payment stage, the words promise one. "16-20
   meters will be added in the Budgets for each floor beyond G+2" is SolarSquare's budget rule. Changed in
   App settings, Design PDF, Additional notes.
10. "Offering type" on page 2 is SolarSquare's product line (theirs reads a product name): what ST Green
    writes there is not known. It prints "To be confirmed" until typed in Project details.
11. Empty places: 6 kW with 11 panels of 580 W on two joined 3 kW sets puts its one empty place in the
    middle of the front row of the first set (slot 1). He has not said which set.
12. 6 kW on one 5 kW set: 10 × 600 W = 6.0 kW, 10 × 620 W = 6.2 kW, only with panels 1,134 wide. 3 frames
    instead of 4, no empty place, purlin line 5,950 instead of 7,110. To ask ASK once: 10 of the 2,382 long
    panels on this set. Other sizes keep their sets (8 kW as 4 + 4, 10 kW as 5 + 5). The rule in the code is
    general (one set with exactly the panels comes first); today it changes only 6 kW.
13. 3D models (5.3) are drawn for the eye only. The engine and the shade use the measured shapes as before.
14. The app's name is **SuryaX: Solar Roof Planner** (the capital X and the spelling Planner are Claude's
    reading of "suryax: solar roof planer"). Two quick web searches found no solar software named SuryaX.
    Near names in solar: Suryatech (AHAsolar's app for rooftop solar work), SuryaLogix (solar monitoring),
    SolarX (a startup challenge of the International Solar Alliance). Trade mark register, Play Store and
    domains are not checked. Rejected before: Mihira, Vishwakarma, Chhaya, Sanjaya, Dhruva, Akshaya (round 1);
    Vyuha, Pushpak, Syamantak, Meru, Shanku, Khaga, Tvashta, Trinetra (round 2). Not Arka, Aruna or Konark
    (taken in solar).
15. **The label under the icon is "SuryaX"** (Claude's choice: Android needs a label, and the full name is
    too long for it). He has not objected; another label (for example "ST Green") is one line in
    `AndroidManifest.xml`.
16. **The app icon is approved** (7 Dec 03:43, "keep this logo you made right now 5.4 logo"). It is the
    5.3 icon (cream house with a mumty, two panel tables, the sun on a dotted gold path, on a green plate
    and a deep green tile) redrawn with gloss, shading and depth. The PDF's credit carries it at 36 px. Logo concepts dropped before it: round 1, an X made of sun
    rays over a roof with panels; round 2 (on the PDF canvas), A Plan sheet, B Roof block, C Words and sun.
17. The credit line of page 1 carries the app's name and icon (Claude's choice: without the name the line
    reads as if Shravan had made the customer's design, which he does not want). Credit designs rejected
    before: a title block, a signature line, a small mark (round 1); a deep green band, a name lockup, a
    design seal (round 2); any credit on the last page.
18. The approval page setting's place (Settings, Design PDF) and its three choices ("Last page of the
    PDF", "Separate PDF", "Not included") are Claude's words. Default: last page of the PDF.
19. "Design done by" is Claude's wording of SolarSquare's "DEV Done By" (what DEV stands for there is not
    known); the other candidate is "Site survey done by". "Client signature" is his word.
20. The list of repeated details cut from the pages is Claude's (footers, the table of page 3 with one
    table, the picture of page 4, the System size row of page 10). He has seen the sample PDF and did not
    object.
21. The flat plan shows the house with 3.5 m of ground all round (Top) and 6 m (Trace): Claude's numbers.
22. Home will be designed later (he said so on 7 Dec 00:05). Splash and About are not drawn.
23. The ST Green ID is the lead code of the plan's lead (6.0); on a plan without a lead it is typed in
    Project details. Left empty, page 2 prints "To be confirmed" and page 1 shows none (5.4 printed the
    plan's own number, `STG-` and the plan id, which is not an ST Green ID).
24. A logo of App settings, Company is any PNG or JPG; it is drawn at most 84 px tall and 520 px wide at
    the head of a page. An SVG may fail to load on some phones: use PNG or JPG.
25. Page 2 drops the panel count and model from Project Capacity (kWp only, as SolarSquare), since page 1
    carries them ("no repeated info").
26. (6.0) Arka's `floors` of a lead is read as storeys: 3 floors is G+2. If Arka means floors above the
    ground floor, New plan picks one storey too few (the chip shows it and can be changed).
27. (6.0) A plan without a lead is still allowed (Continue without a lead). It stays on the phone only
    until linked. He said "okay good" (7 Dec, 14:52).
28. (6.0) Two phones on one plan: the later save is kept as a second plan on the lead, never merged
    (Claude's rule: nothing is ever overwritten). Change the lead of a plan already in Arka: the copy on
    the first lead stays there (Arka has no delete or move for a plan yet).
29. (6.0) A phone shared by two people: the plans on it show to whoever logs in; a change waits in the
    outbox for the person who made it.
30. (6.0) The company's settings (logo, notes, panel models, kit) are still per phone: `settings.suryax`
    in Arka (the solution's step A) is not built.
31. (6.0) The migration gave Use SuryaX to the people with People and roles (Shravan); R95 gave it to the
    Project Coordinator (Rajkumar); everyone else is switched on by him, person by person.
32. (6.0) The panel of a lead's requirement is taken only when one of the Panel models has its make and
    watt (Waaree 620 is the G12R), and then its number of panels is the target (Claude's choice: the
    design holds what the quote offered); else the default panel and the requirement's kW. Arka's
    structure "gi", the mounting and the height are not read.

33. (6.1) **The PDF link needs Arka's Google Drive connection**, which is not made yet (four secrets in the
    `ark` repository, `docs/ACCOUNTS.md`, section 7, his to do). Until then Share PDF works as before and
    Linked lead says "Link not saved: Google Drive is not connected in Arka yet".
34. (6.1) The PDF in Drive is private to the Drive account; Arka reads it through its server for whoever
    sees the lead (Claude's choice: a customer's document gets no public link). Only the newest PDF of a
    plan is kept.
35. (6.1) Rajkumar's name in Arka is "Rajkumar" (he said "in short Raj"): the name prints as Prepared by.
    Shravan can change it in People. His phone number is not known here: his login waits for it.
36. (6.1) Arka's role key stays `installation_lead` (its Jobs rules use it); only its name changed.
37. (6.1) Opening from Arka needs Use SuryaX on the person and SuryaX 6.1 on the same phone; Arka on
    Windows shows no SuryaX button. Not tried on a real phone from here: the finger tests call `K.open`.
38. (6.1) "Ask Shravan" stays in the login help (as in Arka): he is the one admin. To sell the app later
    these lines become "your administrator".
39. (6.1) "Professional terms all across the apps" is done for the 6.0 and 6.1 screens of SuryaX and for
    what R95 touched in Arka. A full reading of every older screen of both apps is not done.
40. (6.2) **The video is not tried on a real phone.** Its frames are checked in a browser (finger flow
    `phone`) and the encoder on the build's emulator, Android 14 (`tools/emulator-check.sh`, `31-video`;
    the MP4 and the plan's copy are in the branch `shots`, folder `folder/SuryaX`). Measured there on 7 Dec
    (run 6): a short video of 47 frames came out as H.264, 720 × 960, 24 frames a second, upright, at 3.5
    million bits a second, so the whole video should be about 9 MB (worked out, not measured). How long it
    takes on his phone, and how it looks in WhatsApp, he has to say. The PDF and the video go in one message as two files; whether WhatsApp then plays the
    video in the chat or shows it as a file is not known from here.
41. (6.2) What the video shows is Claude's choice: the four shots and their lengths, portrait 720 × 960 at
    24 frames a second, no sound and no music (6.4: his music, open point 72), the words on each shot, the
    three tiles of the last card. He said only "the video" and that it stays on the phone.
42. (6.2) The last card carries the credit line "SuryaX Solar Roof Planner · Developed by Shravan
    Chaudhary" (Claude's choice, as on page 1 of the PDF: "only on front page and minimal" was said of
    the PDF). One line in `endCard` (`video.js`) removes it.
43. (6.2) The turn round the roof stops where a neighbour's building would fill the front of the picture
    (`front` below 0.72) or the panels go out of sight (below 80%): Claude's numbers, set on the sample
    site. A roof between two taller buildings gets a short turn.
44. (6.2) The video's sun is 21 December for every plan, as in the PDF. The customer never sees a summer
    day. Units a year on the last card carry the asterisk and the estimate note.
45. (6.2) **The folder needs "All files access"** on Android 11 and later: the only way a folder outlives
    the app and is read again after a reinstall without the person picking it each time. Fine for an app
    installed from the Releases page. Google Play does not allow this permission for an app like this:
    before SuryaX goes to the Play Store the folder must become one the person picks once (a change in
    `BackupFolder.java` and `backup.js`).
46. (6.2) A person who taps away the first ask is not asked again (App settings, This phone switches it
    on). Then nothing is copied, and a plan without a lead is only in the app. Claude's choice, to keep
    Home quiet; a standing line on Home is the other way.
47. (6.2) The folder's files are plain files in Documents: any app with file access on the phone can read
    them, and they hold the customer's name, phone and address, as the plan file always did.
48. (6.2) Two plans of one customer with the same size share one PDF name and one video name in the
    folder (`<customer> <lead code> <kWp>`): the newer one replaces the older. The plans themselves never
    clash (the id is in the name).
49. (6.2) A deleted plan's copy leaves the folder too (Claude's choice: else a reinstall would bring back
    what was deleted). The videos and PDFs made of it stay until someone deletes them in the phone's Files app.
50. (6.3.2, built with the last card he approved) The shade line of the video's last card: "No shade on the
    panels on 21 December, 9 am to 3 pm" (green), or "2 of 6 panels get some shade on 21 December, 9 am to
    3 pm" (amber); the hours are the shade check hours of App settings. The count is the engine's own
    (`res.shade.decPanels`): a panel counts when, at any check time, any of its six points loses half the
    sun or more. So the thin shadow of a lattice tower (25%) or of a thin tree (45%) alone reads "No
    shade", though its loss is in the units. The words and that rule are Claude's. 6.6: the line is over
    the year (`R.yearLine`, section 5, "Video"); the line of 21 December shows only while the year is not
    worked out.

51. The Offering type row (open point 10): proposed on 7 Dec to print the PO's own words, Category and
    Type ("PM Surya Ghar, On-grid"), or to drop the row. His answer is awaited.
52. (6.3) "It comes back to the home again" was not seen here: every card stayed open after adding and
    changing a block. Taken as (a) the phone's Back gesture, a swipe in from the edge, made while moving the
    view or a row (now: Back twice to leave a plan, the view's side edges kept from the gesture, no row
    scrolls sideways), and (b) the phone closing the app behind another (now: the plan opens again). If it
    still happens, his exact steps are needed.
53. (6.3) The balcony and the chajja hanging on a wall are Claude's model: their sizes, the balcony's floor at
    the top floor's level (a G house: at its roof), the railing 1,000 on three sides, the chajja at 2,100.
54. (6.3) The hoarding's legs: two up to 7 m, three up to 12 m, then four, 200 square, solid for the shade:
    assumptions. A hoarding on a neighbour's roof is made as one on the ground with the legs as high as the
    roof plus the legs.
55. (6.3) Claude's numbers: a touch within 22 px picks a thin thing; the move handle for thin things and
    blocks under 16 px on the screen; the glide (from 0.35 px a ms, slowing by half in about 0.14 s, at most
    1.1 s); the twist starts at 7°; zoom in stops 0.9 m from the point, zoom out at four times the site; a tap
    on the Turn pad turns a quarter (anticlockwise seen from above); Back twice within 2.5 s.
56. (6.3) The view's edges kept from the Back gesture, the plan opened again after the phone closed the app,
    and the glide are not tried on a real phone from here (the gesture rects only exist on a phone).
57. (6.3) Things set down around the house go on free ground in sight on the camera's side: a pole may land
    a few metres from where the view looked.
58. (6.4) "5.8 feet" is read as 5 ft 8 in, 1,727 mm (as heights are said in India, and as "5.6 feet" was read
    in 6.3.1). If he meant 5.8 feet in decimals it is 1,768 mm: one number, `PERSON_H` in `scene.js`.
59. (6.3.1) "It goes back one more step" is read as the Parapet and Chajja sheets closing after a value
    was typed in one of their rows (the same in the Solar tab's Structure and Panel sheets). The app
    lands on the card, one step behind the sheet he came from. If he meant something else, his steps.
60. (6.3.1) A balcony slides onto another building's wall when that wall is 400 nearer than the old one,
    only onto buildings standing at its height; it keeps its height above the ground. A balcony on a
    wall shared with a neighbour is not stopped (it would stand inside the neighbour).
61. (6.3.1) The PDF's clutter fixes are Claude's reading of "fix it smartly": the zoomed Structure layout
    plan with a key plan (from 1.35 times larger, 900 round the tables), only things above our roof on
    page 6, roof items only on page 5, no worker in the plans, one asterisk. He has not seen them.
62. (6.3.1) The walls for the column distances changed on L-shaped and other roofs with inner corners
    (now walls the whole table faces). On a rectangular roof nothing changed.
63. (6.3.2) The menus are Claude's design of "fix it smartly" (section 5): the plan's menu with the outputs
    as tiles (they repeat the Share tab on purpose, one tap from any tab), the plan's rows with their state,
    Make a copy (before only on Home), Delete apart; Home's menu in Plans, Learn and App settings; Check this
    phone moved to App settings, This phone; a plan's dots on Home lost Open (a tap opens it).
64. (6.3.2) Worked examples and the sample site open unsaved (section 5). Save as a new plan keeps the
    example's name ("Example: ..." or "Divesh Gupta"); the person renames the customer. The one-time
    clean-up (his yes, 8 Dec 00:33) removed from each phone the plans with the ids `demo` and
    `example-...` and every sample copy (customer "Divesh Gupta", mobile 98765 43210), unless linked to a
    lead, with their copies in the SuryaX folder. The demo link of the tests (`?demo=1`) still saves `demo`.
65. (6.3.2) Generation (section 6, "Units"): 1,310 units per kW a year for Uttar Pradesh (his pick: "keep
    solar square one for up"), SolarSquare's month shape (their Delhi table for 5 kW, the only month table
    they print near Agra; an assumption that UP's months follow Delhi's), then SuryaX's tilt and facing
    factor and the shade month by month (SolarSquare's figures count no shade). The sample site: about
    4,220 units a year (4,840 with 1,500). The Quote Maker still shows 1,533 (4.2 a day): the quote and the
    design differ until it changes too ("we'll change the quote one to that too later"). The months on
    page 10 are shown by default (Claude's choice; "keep it optional"): App settings, Design PDF.
66. (6.3.2) Floor height (section 5): the plan's own (Build tray) and one building's (Height pad, Change).
    A plan made before 6.3.2 follows App settings until its Floor height is set once. A building whose
    height was typed in mm keeps it when the floor height changes (its floors do not count).
67. (6.3.2) The tolerance line of page 5: ±300 mm by default (he said "idk what should we keep 300 or
    400"; Claude's choice, a setting: 200, 300, 400, 500 or Not printed). "Verified on site before
    installation" is Claude's addition (a tolerance alone reads as an excuse): true for his team? Not
    repeated on page 7.
68. (6.3.2) The video's last card as approved (section 5, "Video"). Its roof picture is taken at noon of 21
    December from the angle of page 1 of the PDF, not the last frame of the film (the film's last shot is
    the sun going down). Checked in the browser (a fake phone) and in the build's emulator video (the
    real encoder: branch `shots`, `folder/SuryaX/Videos`, its last frame); not on his phone yet. The
    emulator pictures 32 (the plan's menu), 33 (Generation) and 34 (the house's Height pad, from the next
    build: build 110 opened its Width) show the rest.
69. (6.3.2) Existing panels: the arrow moves both edges by the drag on the screen, so far from the view a
    short drag moves them a lot (as the height arrow of a block); the card's Low edge and High edge are
    the exact way. A set on our roof that overlaps our table makes our table red ("Over the existing
    panels"); the drag of existing panels itself is never refused.
70. (6.3.2) The units tile in the Solar tab carries a small arrow (›) in its corner to say it opens
    Generation: Claude's choice.
71. (6.4) Page 8: the column drawn on its plate from the roof, the block drawn over its foot with its height
    in it, the column's length along the column, no dimension to the column tops (6.3.3's are gone).
    Claude's layout; he saw it as a picture on 8 Dec, not on his phone.
72. **Music for the video** (6.4): Brand New Beginning by Öman, his own file from Epidemic Sound. What his
    Epidemic Sound plan is, is still not known: the Creator plan covers no business use, Pro and Business
    do; whether a video sent to a customer on WhatsApp from many staff phones is covered is for Epidemic
    Sound to confirm. The app holds a 32 second cut of the song (not the whole song) in a private repository
    and its APK; anyone who has the APK can take the cut out, so the APK stays within ST Green. If his plan
    does not cover it, App settings, Design PDF and video, Video music, No music turns it off on a phone.
    The alignment (the song's ending on the last card, the video beginning about 2:00 of the song), the
    level (0.9) and the fades are Claude's choices; not heard by Claude (it cannot listen) but checked by
    numbers: the beat grid, the ring's level after 2:18.22. Not tried on a real phone: the sound is made by
    the phone's AAC encoder and joined to the picture in `SoundTrack.java` (the build's emulator checks it,
    `31-video`). Run 12 (build 112) on the emulator, Android 14: the short video of 47 frames came out with
    its sound, AAC, 44,100 a second, stereo, 161 kbps, as long as the picture (mean level -16 dB, peak -1 dB;
    branch `shots`, `folder/SuryaX/Videos`). A whole video of the sample site made the same way on a
    computer (a fake phone, ffmpeg in place of the phone's encoder): 19.7 s, the music to its last frame;
    sent to Bharat on 8 Dec as a preview.
73. (6.4) The column stands on a 5 mm base plate, so its top is 1,805 above the roof, and the panels are
    5 mm higher than if the 1,800 of the supplier's drawing already held the plate. If ASK's 1,800 is to the
    bottom of the plate, all is as drawn; else 5 mm less everywhere (`f.plate[2]` in `geom`).
74. (6.4) The column height adjustment of a plan is copied from App settings when the plan is made; changing App
    settings later leaves existing plans as they are (like the civil block). A plan made before 6.4 has
    none. The engine changed for every plan, though: an old plan opened in 6.4 has its panels 300 lower,
    its fit checked again (a table that passed over a mumty or a slab by a little may now be red), its
    units and shade counted again. Its summary in Arka (low_mm, high_mm) changes at its next change.
75. (6.4.1) The column height adjustment's limits and chips are Claude's: 600 shorter at most (the front
    column 1,200, the panels' front edge 1,087 with the 580 W panel, the rear bracing's low bolt about 600
    above the roof), 3,000 longer at most, chips −300, −150, None, +150, +300, +600 (+450 of 6.4 left out,
    so six fit one line on a 360 wide phone; it can be typed). The name "Column height adjustment" is
    Claude's (Extra column height read wrong below zero). Shorter columns are cut on site or ordered short:
    whether ASK supplies them, and at what price, is not known here.
76. (6.4.1) Page 8's plan lengths do not add up: 940 + 2,732 + 905 = 4,577, the total says 4,562 (the 580 W
    panel). The two overhangs are measured to the glass's outer corners (`pastFront`, `pastBack` in `geom`),
    the total between the inner ones (`sideDrawing` in `doc.js`); 15 is the panel's thickness on the slope.
    Also, the column's bottom 300 is drawn under the grey block, so the "Column 1,800" bar looks shorter
    than the 1,687 line beside it. Both shown to Bharat on 8 Dec (13:30); "nahh it's fine the page 8"
    (13:37): left as they are until he asks.
77. (6.4.1) The panels' front edge, 1,687 above the roof with the 580 W panel, comes from the kit as read
    from ASK's drawing: the rafter runs 600 past the front column, each row of panels is centred on its
    two purlins, so the glass starts 939 along the slope in front of the column. Asked of him on 8 Dec
    (13:30): measure an installed ASK table, roof to the panels' front edge. About 1,690: the kit is right.
    About 1,800: ASK's 1,800 is the panel height, not the column, and the columns are about 113 longer.
78. (seen on 8 Dec in 6.4.1, on a 360 × 760 phone, for the proposal of 19:05) Add table puts a 3 kW set
    under the middle of the view, often on Table 1 (both red, "On Table 1"). The card's Set row offers the
    single sets only (a joined table only through Solar, Sets). "Panel height" on the card opens Column
    positions and changes nothing (the adjustment is the plan's). Add or remove panels is the first chip of
    the row under the cells: below the fold on our tables, half hidden on existing panels. Panel and
    Structure are in the tray, which the card hides. Since 6.4 lowered the panels by 300, tables pass over
    a mumty less often: on the sample site the 4 kW, the 5 kW and the joined 6 kW sets are "too low over
    the mumty: 82 mm short".
79. (the same) "The height of existing panels" is read both ways: our own tables (new, per table) and
    Existing panels (shade only: the arrow, Low edge and High edge since 6.3.2, Add or remove panels since
    6.3). One panel model for the whole plan is Claude's recommendation (Arka's requirement and the PDF
    hold one model; panels of two wattages on one string lose output): his word is awaited.
80. **The 2 kW set** (asked on 8 Dec, 22:15 and 22:56; tried with a copy of the kit's data, nothing in the
    repository): `'2x2': { label: '2 kW', kw: 2, J: [2320], K: 75, purlin: [2470], rear: 2575 }`, one bay of
    the 4 kW set: 2 frames 2,320 apart, one purlin of 2,470 a line (75 past each frame), 4 places for panels
    1,134 wide (2 across are 2,293 mm, 88 spare at each end), only 2 places for panels 1,303 wide; 2.20, 2.32
    and 2.48 kWp with 550, 580 and 620 W; panels 1,687 to 2,725 above the roof as on the other sets. Parts by
    `bom`: 2 front and 2 back columns, 2 rafters, 4 purlins of 2,470, 2 side bracings, 1 rear bracing of
    2,575, 4 base plates, 16 anchors (the 4 kW set: 3 frames, 8 purlins, 2 rear bracings). The engine takes
    it as data: `options` then offers 5 kW as 3 + 2 and 6 kW as 4 + 2 (joined: 4 frames 2,320 apart, purlin
    line 7,110, 12 places); 2 + 2 joined is the 4 kW set. Hot dip only (the 2 kW set is not in the ZAM kit). Each
    frame carries 1,235 mm of purlin line, as an end frame of the 4 kW set. **Not confirmed by ASK**: the
    purlin is then a single span of 2,320 with 75 past each frame and no lap. By beam maths with an even
    load w its bending at mid span is 0.670 w, against 0.331 w in the 3 kW set (725 past each frame): about
    twice; against the 4 kW purlin up to 1.8 times (if the lap over the middle frame is stiff), else the
    same. Claude's rough check (assumptions, not ASK's figures: wind on the panels about 1.2 kN/m2 for
    Agra, a hat of 70 x 35 x 0.9): about 19 mm of sag at mid span in the design wind, and the strength
    passes only if the purlin is of high tensile steel. So ASK is to confirm the purlin for a single span
    of 2,320, the hole at both ends on the rafter line, the supply and the price. Until then a 2 kW system
    stands on the 3 kW set with 4 panels (the app's choice today). 6.6: built as data and **not offered**
    until App settings, Panels and structure, 2 kW set, says Offered (Claude's default; open point 95).
    9 Dec (14:01), Bharat: "no it's not confirmed yet". Still open with ASK.
81. **Placement of things, checked on 8 Dec** (the sample site in a phone-size browser, real touches;
    scripts outside the repository). Right: a tank slid from the mumty down to the roof; a thing added with
    the view on the roof or on the mumty's top; our table slid onto or into the mumty is refused with the
    reason; existing panels onto our mumty; an AC slid onto a tank lands beside it; a tank under a table is
    allowed with its clearance. Wrong: (a) a tank slid at roof level against the mumty's wall ends inside
    the mumty, no warning; (b) a tank slid up with the finger on the mumty's top, 950 in from its near edge,
    ends on the roof inside the mumty (the block is held at the height it was grabbed at, so it first
    climbs, then drops); (c) an AC added with the view on a tank lands in the tank's place; (d) two tanks
    added from the same view overlap; (e) a pole or a tree slid to our roof stays at ground level, inside
    the house; (f) a neighbour slid into our house overlaps it, no warning; (g) Add table lands on Table 1;
    (h) a hold on the bare roof and a slide moves the whole house against the neighbours (by design; Undo
    brings it back).
82. **Shade over the year, tried on 8 Dec** (every day, every 10 minutes, a sun 10 degrees up or more, 7 am
    to 5 pm; 0.2 to 0.5 s in the browser on a computer, a phone not measured; scripts outside the
    repository). The sample site: Neighbour 2 (east) all year 9:00 to 10:20, up to 3 of 6 panels, up to 80
    minutes a day; Neighbour 1 (west) all year 2:00 to 3:00 pm, up to 4 of 6, 70 minutes; midday clear. The
    worked example with the mobile tower (9 panels): the check of 21 December finds no panel, but the
    tower's antennas shade up to all 9 panels from 10 Feb to 2 Apr and from 10 Sep to 31 Oct, 10:50 to
    12:40, up to 90 minutes a day (104 days). So page 10's sentence "If the panels are clear on this day
    they are clear all year" is not always true. A trial with a building 6.4 m above our roof across a 1.5 m
    lane to the south (the simple example, 6 panels): shade from 3 Nov to 8 Feb (98 days), none from March
    to October, the front row (3 panels) for all the check hours in December, loss 2.3% a year; with its
    height 300 more or less the period moves 2 to 4 days at each end, with 500 more or less 5 to 6 days.
    Periods on the PDF are therefore to be given as early, mid, late month. The engine already has a doubt
    check (`shadeOf`: the heights not sure made taller by `HOW_ERR`, counted floors 500). Built in 6.6: the
    app's own analysis gives the same tower dates (10 Feb to 2 Apr, 10 Sep to 31 Oct, 10:50 am to 12:40 pm, 9
    of 9 panels, 1 h 30 min) and, new, Neighbour 1 at 9 am on 12 to 16 Jan and 17 Feb (one panel, 10 minutes).
83. (22:15) **Terms**: he called "Fits with columns +150 on this table" (the pictures of 19:05) not proper
    terms. Used in the second proposal: Structure set, Panel model, Panels ("5 on 6 places", Add or
    remove), Column height ("1,800 · 2,400", Standard, "+150 mm · this table"), As the system, Join two
    sets, "Does not fit: 137 mm too low over the mumty", Increase column height by 150 mm, Move to free
    space, Annual shade analysis, Period of the year, Time of day, Longest in a day. His word on them is
    awaited. "Margin" (Fit check, 5.1) and "places" (6.3) are in the app: offered to him as "Free space"
    and left as it is.
84. (22:15) Weak points of the model today, named in the proposal: a system size chip places the panels
    again and a manual layout is gone (Undo brings it back; the hint says "Changing the system size runs
    the layout again"); one panel model and one column height for the whole plan; the placed count against
    the wanted one shows only as small text ("panels of 11"); Add table lands on Table 1.
85. (22:15) **The panel model per table**: not built. His answer (9 Dec, 04:10): "lets keep the panel model
    same", one panel model for the system.
86. (22:15) Star features named by Claude, none asked to be built: the annual shade analysis sold by name;
    the cable route and the inverter position on the model (DC, AC, earthing and conduit lengths measured,
    the extra cable cost agreed at the survey; that such disputes happen at ST Green is an assumption); the
    design as a live 3D link for the customer (needs Arka live and one web page); smaller: "Maximum
    capacity of this roof" on the PDF, the design approval signed on the phone, Hindi on the PDF and a
    Hindi voice on the video.

87. (6.5) The house lock is per phone (App settings), locked by default; a house moved before 6.5 stays
    where it is. Claude's reading of "house doesn't move": no slide and no turn by a finger; its size,
    height and walls still change (dots, card), so a wrongly measured house can still be corrected.
88. (6.5) **Add table** weighs geometry only, not the sun: the middle of the biggest free pocket for the set.
    On the sample site it put Table 2 behind Table 1, in its winter shadow (the sun score says so: 9 panels
    in shade on 21 December). Auto layout weighs the sun. If he wants Add table to pick the sunniest free
    place, it is a step of the layout's own search (heavier: a second or more on a phone).
89. (6.5) A table's own column height (`t.extra`) is read only by 6.5 and later. A build before 6.5 opens the
    plan (from Arka or a file) with the system's column height for that table: its panel heights and fit
    differ. Every phone should be on 6.5 before a table is given its own column height. (The proposal said
    an older build would refuse such a plan: that is not possible for builds already on the phones.)
90. (6.5) "Distance from our house" is measured along the line from the middle of our house, from where it
    leaves our outline to the middle of the thing. Google Maps' Measure distance from the nearest corner of
    the house gives a little less for a thing off to one side; for shade a metre either way is small. The
    direction is the compass bearing from the middle of our house. 6.6: replaced by the gap to the nearest
    side (open point 96).
91. (6.5) The placement rule's numbers are Claude's: touching allowed to 10 mm; a tree's trunk a circle of 12% of
    its crown across (300 to 800); a free place searched in rings of 200 (500 for a neighbour with a mumty);
    longer columns offered in steps of 50, at most 1,500 more. A stretch by the dots is not stopped: what it
    makes overlap is red and named.
92. (6.5) On a manual layout the facing chip of the Solar tab (Exact south, Along walls) also asks, as it
    lays the tables out again; Keep the manual layout keeps the tables and the new facing waits for the next
    Auto layout.
93. (6.5) Not tried on a real phone: the slide along walls, the hold on a locked house, Add table's time
    (about 0.7 s on a computer for the sample roof; a big roof checks more places).

94. (6.6) The analysis's numbers are Claude's: the chart 7 am to 5 pm by the half hour; grey where the sun is
    under 10 degrees on most days of the month; gaps of 6 days or less closed into one period; early, mid and
    late a month as days 1 to 10, 11 to 20, 21 on; "about N months" to the half month (days ÷ 30.4), weeks
    under 45 days, days under 14; the objects of the PDF table as many as fit; possible shade only for heights
    with a doubt of 300 mm or more (counted floors 500, by phone 400, traced 300, by finger 600), and only
    things that shade nothing as set. A thing that shades on one day only is listed too ("Mid February (1
    day)"): it is in the model.
95. (6.6) **The 2 kW set is not offered by default**: its purlin spans 2,320 with nothing lapped over a
    middle frame, and ASK has not confirmed it (open point 80). App settings, Panels and structure, 2 kW set,
    Offered: new plans then have it (a plan keeps the kit it was made with, as always); the app takes it by
    itself only for a system it carries whole (2 kW: 4 panels of 550 to 620 W), never joins it, and every
    table can be changed to it on its card. 9 Dec (14:01): he has no answer from ASK yet ("no it's not
    confirmed yet"), so the setting stays Not offered and nobody should switch it on for a client's plan.
96. (6.6) The distance of a thing round the house is now the gap to its nearest side: a plan made in 6.5
    keeps every thing where it stands, only the number on its card changes (a tower 12.2 m to its middle
    reads its gap, a few metres less for a wide base). A tower's base is its outline (the base width); for a
    lattice tower the nearest leg is about there. A tree is measured to its trunk (a 12-sided outline of 12% of
    its crown, 300 to 800 across), not to its crown.
97. (6.6) The direction is counted from the middle of the house's outline (its centroid). On an L-shaped
    roof that middle may fall in the notch, off the roof: stand at the middle of the larger part and accept a
    metre or two. Not handled further.
98. (6.6) Not tried on a real phone: the time the analysis takes (node: 0.2 s for 6 panels, 0.5 s for 16 on a
    computer; a phone a few times slower, worked out in slices in the background), the chart's sharpness,
    the compass's new title. Every video made before 6.6 is made again once (its last card changed).
99. (6.6) Page 1's year line and page 2's wrapped structure fit the sample site and the worked examples;
    a two-line address with a two-line shade line leaves about 30 px above the credit line (worked out).

100. (6.6.1) Where the design checks go is Claude's: page 10 while they fit (with the months shown, none
    fits), then the Notes and approval page before the approval (customer and executive see them before
    signing), else the end of the analysis page, else the heading counts what is printed. A plan shared with
    a customer should have no check: they are for the executive to clear first. With the analysis Not shown
    and the approval page not in the PDF, at most one or two checks print (open: a page for them).
101. (6.6.1) Analysis Not shown now leaves the year out of the whole PDF (page 1's line, the Days with shade
    row): Claude's reading of the setting's "The shade of 21 December only". The video and the message
    still say the year.

102. (9 Dec, proposal A, not built) Roof outline: the tape check spreads a difference up to 50 mm without a
    question (Claude's number); the compass reading is taken at the front wall looking out at the gate (as his
    team reads it); Draw and Shape go once the editor is in (his word awaited). The sketch straightener was
    tried only on strokes from a model of a shaky hand written for the trial (99.9% right for an ordinary
    hand, 97.2% for a rougher one, nine shapes, 1,500 strokes each): not on fingers on a phone.
103. (9 Dec, proposal B, not built) Electrical: every number is Claude's until he answers: the inverter and
    the meter 1,500 above the floor; cable to order = route + 10% slack + 1 m at each end, rounded up; DC as
    two runs for one string; conduit = DC route + AC route; three earthing pits (structure, inverter,
    lightning arrester), after UPNEDA's vendor primer for 3 kW read on 9 Dec; amber above 1 hour of direct sun
    on the inverter; the inverter between 1,000 and 1,800 above the floor. The included cable and the rate
    for an extra metre are not known here. Inverter sizes are from datasheets found on the web (Sungrow
    SG3.0RS, Deye SUN-3K-G04). The route prototype takes a rectangular house and boxes on the roof only; the
    figures of the sample site (DC 28 m, AC 27 m, earthing 44 m, arrester 29 m, conduit 33 m) are its own.
    Nothing inside a house is modelled: a way down the stairs is a typed length.
104. (9 Dec) The UI check found, on 24 screens at three phone sizes, nothing running off the screen and no
    page error, and nine points to improve (the solution paper, section 6): the Solar tray holds about three
    screens (Auto layout below the fold on every size tried); small grey text at 2.8 to 3.1 to 1 contrast; the
    units tile on three lines at 360 px; touch targets of 32 to 34 px (Close, the sun chip, the pill); the Sun
    tab's results under its switches; Project details one long form with Save at its end; New plan's Start
    below the fold; cut text on the top bar and on the plan menu's Design PDF tile; Draw left without a
    question. None is fixed. Which phones the executives use is not known.
105. (9 Dec) On 9 Dec (04:10) he named the cable route for 6.7. The paper proposes 6.7.0 Roof outline with the
    small UI points, 6.8.0 and 6.9.0 Electrical in two parts: his word decides.
106. (9 Dec) "Client" or "customer" on the design PDF: his own papers say client (he said so of the PO); the
    PDF says customer in places. Asked, not changed.

107. (6.6.2) **The ZAM 4 kW set**: added on his word of 9 Dec (19:14) that a 4 kW system should stand on a 4 kW
    set. Claude's reading is that his plan was on ZAM (only there were the sets 3 and 5 kW): the app cannot
    see his phone, and he has not said ZAM. Its geometry is the hot dip 4 kW set's (ASK's 2Px4 top view), its
    steel as the other ZAM sets (column C 160×60×2); its parts list is counted by the app, not read from an
    invoice. If ASK does not sell a 4 kW set in ZAM, one line in `kit.js` takes it out again (and the read in
    `K.setSizes` follows). 8 kW on ZAM became 4 + 4 joined (was 5 + 3): he has not said which.
108. (6.6.2) The places drawn small on the Panels cell are as seen from the table's own front (its low edge),
    left to right, the back row on top; not turned with the view. For a table of more than 14 columns or 4
    rows (existing panels can be 40 by 12) only the number is shown.
109. (6.6.2) **Set the system size to N panels** turns a size asked in kW into a number of panels (the Other
    chip of the Solar tab): the kW chips are then none of them marked. It is offered only in Add or remove
    panels, and only when the count is not what the size needs. Claude's addition, not asked for.
110. (6.6.2) Where the empty places of a set go by themselves is unchanged (App settings, Placing the panels:
    the middle of the front row, a place in shade first). His "how do i rearrange it" is answered by the two
    taps; holding a panel and sliding it to another place is not built.
111. (9 Dec, proposal Electrical layout, not built) Claude's numbers until he answers: the wall 230 thick; the
    inverter 1,500 above its floor; the arrester's rod 1,000; a duct runs straight down through the floors;
    cable to order = route + 10% + 1 m at each end, DC twice; AC and DC in conduits of their own; three pits.
    The ways a real house is wired (the paper's 2.3) are from UPNEDA's vendor primer and installer guides
    read on the web on 9 Dec and from general practice, not from his sites. A build before it keeps `plan.elec`
    when it saves a plan (`normalise` keeps keys it does not know, as for `plan.la` in 6.7), and does not draw it.
112. (9 Dec, the camera) "like google maps properly 3d moving or maybe like camera we can move anywhere" was
    not tried on a phone here; what `camera.js` does differently from a map app is listed in the solution
    paper. Asked of him: what goes wrong under his fingers (the view jumps near buildings, two fingers do
    not turn and tilt as he expects, he wants to go inside or look level).

113. (6.7) **What the LA is made of** is Claude's assumption, as LAs are sold in India (conventional copper LAs of
    1, 2 and 3 m on a rod or pipe of 16 to 25 mm): a copper rod of 25 mm, a head of five spikes 300 tall and 35
    across, clamped 45 mm out from the end of the purlin line, its foot 120 below the purlin's middle; on a pillar
    a GI pipe of 50 on a plate of 200 × 200. Which LA ST Green fits (copper or GI, its diameter, a conventional or
    an ESE head), how it is held (on the purlin, the rafter or the column) and how tall the pillar is, he has to
    say. The shadow's width follows the rod's (dark up to 108 rod widths from it, half dark up to 266).
114. (6.7) **The default end** is the left end of the top purlin of Table 1 as seen from the front of the table
    (west on a table facing south), Claude's choice: on the sample site its line crosses one panel 12:50 to 2:50
    pm every day, 0.7% of the units; the east end 9:10 am to 12:00, about 1%. The top purlin keeps the line off
    the panels most of the day (the card says so in Move to another purlin end). The app does not choose the end
    with the least shade by itself: the person moves it.
115. (6.7) **An LA on every plan**: a plan whose panels were clear all year now reads, in green, "Only the thin
    shadow line of the lightning arrester between 9 am and 3 pm, every day" (page 1, page 11, the Sun tab; the
    video's last card and the message in their short form), and its units are about 0.5 to 1% lower. The line is
    kept apart from the shade of the things round the panels (Claude's choice: counted in with them, every plan
    read "Shade every day" and carried a design check for 21 December): it is never a check, never in the 21
    December count, the year's periods or its chart; its loss is in the units. A plan in Arka changes its
    summary at its next change. If he wants it counted as shade like the rest, or no LA on a new plan, it is one
    rule in `shade.js` or `la.js`: his word.
116. (6.7) The loss of the line: the share of one cell it darkens (the cells of a panel in series), at most a
    third of the panel for each string of cells it crosses (its bypass diode); how the inverter's tracker takes
    one panel's loss in a string is not modelled. Claude's model from the physics; not measured on a roof.
117. (6.7) The LA throws no shadow in the shadow map (a rod of 25 mm is finer than its texels): its line is drawn
    by the app on the glass and on the roof it stands on, not on a neighbour's roof or a wall; far out, the line
    is thinner than a pixel. The numbers count it all the same.
118. (6.7) A pillar's default height: its top level with the highest edge of the panels on that roof, rounded to
    50 (else 1,500); it stands on the roof inside the parapet, clear of what stands there. On the ground beside the
    house it is not offered. Claude's choices.
119. (6.7) The gate: 3,000 or 1,000 wide, 2,100 high, mild steel tube with a sheet below the middle rail and bars
    above, painted dark grey (Claude's drawing: the colour and the pattern of his sites are not known). It takes
    no space and throws no shade on the roof. A build before 6.7 reads a gate as a room (a box 50 thick) that
    takes space: every phone should be on 6.7 before a gate is put on a plan sent to Arka.
120. (6.7) The LA is in the 3D pictures, in the shade (pages 1, 10, 11) and on page 9 (its row); pages 5, 6 and
    7 do not list or measure it (the roof's items, the shadow objects, the structure layout plan). To add when he
    wants its position marked for the team.
121. (6.7) **The looks of the panels**, read on 9 Dec on the makers' and sellers' pages: Waaree Elite BiN-08 and
    Elite R BiN-21, framed dual glass bifacial; Adani ELAN SHINE G12R, dual glass bifacial with an anodised frame;
    Premier G12R, TOPCon bifacial glass to glass; Avaada ENLUME AVN66G12G, glass to glass; Reliance HJT, bifacial;
    Waaree Plexus HJT, dual glass; Waaree G12 DCR, TOPCon bifacial. The frames of the two HJT panels were not
    stated (silver taken). Premier's all-black NeoBlack is not in the list. The colours are drawn, not measured:
    in the sun a panel may look a little different. App settings, Panel models, Look changes a model.
122. (6.7) **Steel colours**, read on 9 Dec: hot dip galvanised steel bright silver with a faint spangle when new
    (matte grey when weathered: the app draws it new); ZAM a darker, smooth grey without spangle; galvalume a fine
    spangled silvery matt. Before 6.7 the app drew ZAM lighter than hot dip.
123. (6.7) **The inverters** (App settings, Inverters): sizes from the makers' datasheets and sellers' pages read on
    9 Dec. Not found: Havells 5 kW and the Su-Kam hybrid ("Size to measure"). Taken: Polycab 5 kW as the larger of
    the two cases of its datasheet; Luminous NXI 150 8.9 kg (an older Luminous catalogue says 11.5); V-TAC 5 kW's
    513 × 370 × 192 upright (the sellers do not say which side is up); Deye hybrid's weight not clear. The defaults,
    Havells on-grid and Deye hybrid, are Claude's assumption ("and the default": his word awaited). Which models and
    sizes ST Green buys (3, 4, 5, 6 kW; single or three phase) is not known here.
124. (6.7) The 3D look, step 1 (the sky, the reflections, true-colour tone mapping) changes the colours of every
    screen, the PDF and the video a little from 6.6.2; every video is made again once (`make` 4). Not tried on a
    real phone: a slow phone may draw a little slower (one sphere for the sky, one reflection picture made once).
125. (6.8) **The cable to order**: the route + 10% + 1 m at each end, rounded up to a metre, for each run (DC two runs
    for one string); conduit: the DC and AC routes off the structure + 10%, AC and DC apart. Claude's rule until his
    ("yes ill tell you that later"). The inverter's size for a plan: the smallest model of the make whose AC size is
    at least the panels' kWp over 1.25 (3.48 kWp on 3 kW; an assumption).
126. (6.8) Sizes taken: the DCDB and the ACDB 220 × 300 × 110, 80 from the inverter on either side; the meter board
    300 × 400 × 150; a pit's cover 300 square; an inverter of unknown size 330 × 330 × 180; every wall below the roof
    230 thick; a cable 30 off a face. A wall part goes 1,500 above the floor tapped.
127. (6.8) Where the cables start: a DC cable at the end of its table nearer the inverter, down the back column of
    the end frame, with its run on the structure counted (along the top purlin from its middle, down the rafter and
    the column) and not drawn; the structure's earthing from Table 1 only (other tables bonded to it, the bond not
    counted); the LA's down conductor from its foot down the structure, or down its pillar. One DC cable a table (one
    string a table): two strings on one table, or two tables on one string, are not modelled.
128. (6.8) **Not in this build** (the second build of the Electrical layout, the paper's 2.11): Inside view (a storey
    cut open from above), Wall view, a point on a wall inside that the model does not have, the duct as a way down
    (a typed run meanwhile), Follow a cable, the video's shot, the checks (direct sun on an inverter outside, a cable
    across a door or a keep free area, a wall a neighbour stands against), App settings' default for new plans, a line
    in the message, moving a part by a finger (its card and Move do it). Inside, today: a part or a point on the
    inside face of an outer wall (Face Inside, Inside face), seen through See-through.
129. (6.8) Arka keeps the summary as it comes (the fake Arka of the tests does): the six new keys reach Arka; its lead
    page does not show them (a change in Arka, when wanted). A build before 6.8 keeps `plan.elec` and shows nothing of
    it; its page 2 prints only the typed lengths.
130. (6.8) Not tried on a real phone: a tap on a wall needs the wall in view (from in front for the outside face);
    See-through's look; the time to lay five cables (estimated 3 to 5 minutes in the paper, not timed).
131. (6.9) Inside view's numbers are Claude's: the cut 2,100 above the floor (`SC.CUT`), the inner walls 230 thick,
    the camera about 69° down. Our house has no rooms inside: a storey opens as one room with its outer walls. A
    partition, a door or the stairs inside are not modelled; a run along them is a typed run.
132. (6.9) The duct: down to 300 under the ceiling of the floor of the wall point, then square along the ceiling. That a
    shaft goes straight down through every floor of the house, and where it opens on each floor, is an assumption.
    A duct on a neighbour, or one that opens on a lower roof, is not joined.
133. (6.9) The inverter's sun check: the hot hours (11 am to 4 pm) of April to June, more than 1 hour on the 21st of a
    month, at a point 40 in front of its face (Claude's numbers; makers' manuals ask for shade, not a number of hours).
    Morning sun is left out. A canopy or a chajja over the inverter counts only when it is in the model.
134. (6.9) The checks print in the customer's design PDF (when the layout's page is in it): the paper's rule that a
    plan shared with a customer has no check holds; the executive clears them first.
135. (6.9) Cables on one path side by side: 38 mm a cable, in the order of the list, the cables round the middle.
    Drawing only: the lengths are those of the route as laid.
136. (6.9) The examples' numbers are Claude's: the "over" roof (6,000 × 9,000, the mumty 3,200 × 2,100 in its middle,
    +750), the "big" house (10,000 × 16,000, G+2, the part floor 5,500 deep, a G+3 neighbour 1 m away, 18 panels of
    580 W), the wiring house (9,000 × 12,000, G+1, the duct by the mumty, the double gate on the front wall). The
    sample site is unchanged.
137. (6.9) Not tried on a real phone: Inside view's speed (the house drawn again for each storey), the Wall view's
    labels on a 360 wide phone, the tags' size on his phone, the video's wiring shot (checked by its shots' list only).
138. (6.10) Claude's numbers in Draw: a tap within 36 px of corner 1 closes; walls within 30 mm of corner 1 have come
    back; a slanted last wall with no length tapped within 600 mm of corner 1 is not a wall. His exact steps that made
    the fifth wall were not seen: taken as a tap on corner 1 after three or four walls (the tap started a slanted wall
    to it, and Close then added a wall of a few mm with no length).
139. (6.10) The mumty door opens **out onto the roof** by default (Claude's assumption: he asked to see "if it is opening
    or not" when the structure is near; Into the mumty is one tap). Its width (900) and height (2,100, at most the
    mumty's height less 300) are assumptions of 5.3 kept. The check counts a table as in the way when its lowest steel
    or glass over the swing is less than 50 above the door's top; the door's frame and handle are not counted.
140. (6.10) The opening behind a gate reads the gate as one to a parking or a porch in the house's wall. A gate in a
    boundary wall in front of the house (with the yard between) is not modelled: a boundary wall is not a block yet.
141. (6.10) The look of 10 Dec is a proposal only (branch `look-proposal`, pushed for safe keeping, never built): his
    three choices are asked (a roof finish on the house card or one look; windows on our house drawn by the app or
    placed by hand; the look with build 1 or after build 2). 10 Dec (16:33): with the settings build, after his yes.
142. **The overhang of a table on a mumty (or any building on the house) past the house's outer wall is measured from
    that building, not from the house** (`checkKit`, step 5: the distance to the nearest edge of `poly`, the surface's
    own outline). A mumty 3,600 × 3,200 flush with the back and side parapet of a 9,000 × 12,000 house, the 3 kW set
    facing south: "panels overhang the house by 685 mm at wall 2" (to the mumty's corner, the mumty's wall number);
    the glass passes wall 3 of the house by 535 mm. Page 2 of the PDF says the same. Fixed in 6.11: "panels overhang the
    house by 535 mm at wall 3" (an engine test).
143. (10 Dec, proposal) The numbers of `docs/settings-proposal.md`, section 9, are Claude's until he answers: railing
    1,000 on a base wall of 150; shed slope 10°; duct shade 1,000 high, 150 past the opening; vent pipe 75 mm, top
    1,500 above the roof, 100 from the tank; civil block to a tank or pipe 150; steel over a tank's lid 450. 6.11: the
    gap to a tank is his (15 to 20 mm: 20 taken); the others are built as proposed and still Claude's.
144. (6.11) The civil block to a tank or pipe: 20 mm, the upper end of his "15-20mm" (a block needs its shuttering;
    15 if he says so, App settings). It is kept by Auto layout and Add table; by hand nearer the table still fits and the
    Check list warns, for the team only. The steel over a tank's lid (450 for the lid to open) and the pipe under the steel
    are said on the tank's card, not refused: "tanks can be under the panels in case".
145. (6.11) A parapet started on a mumty or a room: 200 high (two courses of about 100) and 115 thick (half a brick):
    Claude's numbers for "small 1,2 layers of bricks". A course is taken as 100 with its mortar (a modular brick of 90 and
    10 of mortar; an old brick of 70 makes 80). Typed values are kept.
146. (6.11) The railing: bars every 120, posts every 1,500, 40 square posts, its shade 22% of the sun (bars) or 12% (two
    pipe rails); a section's height is its top above the roof (a section at 0 leaves a gap). Claude's numbers.
147. (6.11) A shed's posts take no room on the roof (sheets are soft since 6.5) and stop no sun; a polycarbonate sheet
    stops 30% of the sun, bamboo all of it (a tattar of bamboo strips: an assumption, some let light through). A shed
    fixed to a wall is put square to the nearest wall by Fix to the nearest wall; held and slid it moves freely (it does
    not run along the walls as a balcony does); Fix to the nearest wall puts it back on a wall.
148. (6.11) The air vent pipe: 75 mm PVC, its top 1,500 above the roof, 100 from the tank, a cowl (Claude's numbers);
    its shade is a rod's (as the LA's), counted in the units and named in the year; it stands on the roof of its tank
    even when tapped onto another roof.
149. (6.11) Things keep their distances from their walls only when the outline keeps its number of walls (and, redrawn,
    each wall the same way round, within about 30°). The two walls a thing follows are the ones its card measures it from.
150. (6.11) Home by lead: plans group by the lead's id (or its code); a lead's plans are numbered "Plan 1, 2" (oldest
    first) when they have no name; Make a copy names it Option N (N counts the plans of that lead, or of that customer
    without a lead, on this phone). Plans in Arka of the same lead on another phone are not counted.
151. (6.11) The 3D look of `look-proposal` is built as it was tried (contact shade, plaster, terrace tiles grey, windows
    on the neighbours, the ground fading into the sky); the roof finish is a choice on our buildings' cards; windows on our
    house are not drawn (his choice of 10 Dec is still asked: by the app or placed by hand).

## 12. Not built yet, in the order planned

**Next: his test of 6.11.0 on the phone** (section 4; section 5, "The cards in sections", "Roof edge", "Tank", "Tin shed",
"Duct", "Start over", "Home by lead"): the house and mumty cards; a railing on one wall and a section; a parapet on the
mumty and a table on it; the tank's pipe on a side and by a tap; a table placed near a tank (20 mm); a shed fixed to a wall;
the duct's shade; a wall's length typed with things on the roof; Start over and Undo; two plans on one lead on Home;
the 3D look. To tell: open points 144 to 151. Then **the camera**, only when he sends his video and says so ("don't start
workiing camera after this build").

**The project copy of this file** (`claude/roof-planner-handover.md` in STG) is still the 6.10.0 text: at 326 KB this
file is past what one session reads in full (25,000 tokens a read) to send it again. To agree with him: keep sections 1,
2, 3, 10, 11 and 12 in the project copy, the rest only here.

**And: his test of 6.10.0 on the phone** (section 4, section 5 "Draw", "Gate", "Mumty door"): draw an outline and tap
corner 1; four walls round and Next; a gate seen from the street; the mumty's Door sheet, a door moved to each wall, the
swing on the roof, the check with a table moved close. Then **build 2, the camera**, from his video ("i wanted to move it
it zoom and we can move the place where it zooms that axis but i can loo upwards while zooming"): the video did not
arrive on 10 Dec; asked again. And his word on **the look** (open point 141): the pictures sent on 10 Dec, the prototype
on the branch `look-proposal` (`scene.js` only: `LOOK`, `plaster`, `roofTex`, `aoBand`, `contact`, `windows`, the fog and
the ground), to be merged into a build once he says yes, with the roof finish as a choice on the house card if he wants it.

**Next: his test of 6.9.0 on the phone** (section 4, section 5 "Electrical" and "How to use"): the worked example
The full electrical layout (it opens on the Electrical tab); Inside view, its storeys, a part placed on an inside
wall; Wall view (Close up, Whole wall, the walls round, Inside and Outside); a cable picked, Show the route, the
tags; a cable down a duct; the checks; App settings, Electrical layout; the video's wiring shot; the message; the
nine examples shown to someone. To tell: his cable rule (App settings now holds it, open point 125), what he wants of
the second build that is still out (partitions and doors inside, open point 131).

**Later (his question of 10 Dec, 11:41, "for future not now"): SuryaX on Windows, continuing a plan made on the
phone.** It can be built from what is there: the app is web code in an Android shell, so the same code runs in a
Windows shell (Electron or WebView2) with mouse and keyboard; plans are already kept on Arka's leads with a version
(Plans in Arka brings one to another device, and the Electrical layout is part of the plan). Needed: Arka live (today
`arka-test`), the Windows shell (mouse controls for the camera and the taps, the PDF saved to a folder, the video made
on the PC), and a rule that one device edits a plan at a time (today a save from an older version becomes a second
plan on the lead: a "being edited on" mark, or Take over). Not started.

**Done in 6.9.0: the Electrical layout's second build** (open point 128): Inside view, Wall view, the duct, Show the
route, the video's shot, the checks, the default for new plans, the message, the rule in App settings (his own rule
still to come). Still out: points on a wall the model does not have (partitions), doors, moving a part by a finger.

**And: his test of 6.8.0 on the phone**: the plan's menu, Electrical layout On; the parts placed by a tap; a cable
laid by taps (over the parapet, down a wall, Through the wall, a typed run, Finish); See-through; the PDF page and
page 2. To tell: the sizes taken (open point 126).

**And: his test of 6.7.0 on the phone** (section 4): the LA (its tile and card, Mounting, Height 1, 2 or 3 m,
Move to another purlin end, a slide to another table, on a pillar, its shadow line in the Sun tab at about 1:30 pm,
"Lightning arrester" in the annual analysis, page 9's row); the gate (Build, Add, House); the sky, the panels and the
steel in their colours; App settings, Inverters and Panel models, Look. To tell: which end and which LA (open
points 113 to 115), the default inverters (123).

**Proposed on 9 Dec (14:01, 18:49, 19:14), waiting for his answers** (`docs/outline-electrical-solution.md`; the
pictures on the design canvas, page "Outline and Electrical, 9 Dec"; of these, 6.7.0 built the LA, the gate and
the 3D look's step 1, and 6.8.0 the first build of B):

- **A. Roof outline** (one build). New plan takes the compass reading first (degrees typed, the phone's
  compass, or eight chips), then the floors, then the roof outline (Rectangle, Other shape, Map picture). One
  editor for every outline in place of Draw and Shape: a flat paper with the front at the foot; step 1 the
  shape (Rectangle, L, U, T, a finger sketch straightened by the app, drag a wall, Add step, Slanted, Turn,
  Flip); step 2 the wall lengths in any order, the walls the app can work out shown in gold (n − 2 typed
  lengths fix a right-angled outline); a tape check that names the walls and offers one tap to measure one
  again or to say a corner is not square (then one diagonal). New: `www/js/outline.js`, `fromStroke` and
  `ortho` in `engine/shapefit.js`; gone: `draw.js`, the shape mode. The plan's data does not change. Of the
  sketch he said (18:49) "i still didn't get it but yeah okay i'll try it": it is tried best in a build.
- **B. Electrical layout, laid by hand** (two builds; the paper's section 2; the first built as 6.8.0, the second
  next). Optional: a switch on the plan
  (its menu, This plan), off by default; off, there is no tab, no PDF page, no video shot. The person places
  every part (the inverter with its boards on any wall face, outside or inside on any floor; the meter board;
  the earthing pits; the lightning arrester on the structure, on the end of a purlin, or on its own pillar)
  and taps every turn of every cable. The app joins two taps along the building (square on the roof, along
  the parapet, over or through it, on a wall face, down a duct), measures, and shows; a stretch the model
  cannot follow (the stairs, an existing conduit) is a typed run; where two taps have no simple join it asks
  and guesses nothing. A point on a wall is two numbers: From the corner, Height above the floor. Three ways
  of seeing inside: **Inside view** (a storey cut open from above), **See-through** (the house as glass),
  **Wall view** (a wall flat, square on); a run behind a wall is always drawn dashed. Lengths: the route as
  laid and the cable to order by his rule. Out: a PDF page Electrical layout with each cable's way in words,
  page 2's inverter location and cable table, a shot in the video, summary keys for Arka. New:
  `engine/elec.js` (from `docs/prototypes/lay.js`), `elecui.js`, `plan.elec`. The first proposal of 14:01
  (every route worked out by the app, `route.js`) was dropped on his word: "we decide it according to use not
  by the computer".
- **C. The 3D look** (the paper's section 3). Step 1, small: a sky that fades to the horizon, glass and steel
  that reflect it, tone mapping that keeps colours true, thin edge lines; nothing new modelled. **Built in 6.7.0**,
  but for the edge lines. Step 2: Door and Window as things on a wall, placed by hand (6.7.0 built the gate
  only: "gate only for now"). Step 3, only if he likes it: windows on the neighbours and
  a road, drawn for the eye. Tried by a script on the app's own page.
- **D. The camera** (the paper's section 4). Read in `camera.js` where it differs from a map app (a two-finger
  move is a tilt or a zoom and turn, never both; the turn point can be far away; the camera is pushed out of
  buildings and jumps; no level look; Hold to move lifts a thing under a slow finger). Step 1 behind a switch
  so he can compare on his phone; step 2 a camera that goes inside with Inside view, looks level and up, and
  Stand here. Not built: how it feels cannot be tried here, and he is asked which of the four it is.
- **The UI points** of open point 104, with A.
- The questions he has to answer are in the paper's section 8 (was his plan on ZAM; build the Roof outline
  now; is Electrical laid by hand the way; how cable to order is counted; the numbers taken until he says;
  the 3D look, step by step; the camera; the phones in use; client or customer).

**Then: his test of 6.6.2 on the phone** (section 4): a 4 kW plan on ZAM stands on the 4 kW set and the
table's card lists 3, 4 and 5 kW; the Panels cell and the action Add or remove panels; a panel taken off and put
on another place; Set the system size to N panels. To tell: was his plan on ZAM (open point 107).

**Then: his test of 6.6.1 and 6.6.0 on the phone** (section 4): the Sun tab's Annual shade analysis (the
row, the sheet, a tap on a thing), the PDF's page 10 (full pictures) and page 11 (the analysis), page 1's
line, the video's last card (made again once), the message; How to use, Measuring around the house, on a real roof (where to stand,
a tape, Google Maps); a tower's distance now to its nearest side; the column heights on pages 1, 2 and 8;
the 2 kW set (App settings, Panels and structure, Offered, then a new plan of 2 kW) once ASK confirms it.

**Then: his test of 6.5.0 on the phone**: the tables under the numbers, Add table, a table's own set,
panels and column height, a table that does not fit and its two ways out, a panel moved from one table to
another, the question before a new layout, a slide against a wall and onto a top, the locked house. Open:
Add table by the sunniest free place, not the biggest (open point 88), asked on 9 Dec.

**The cable route and the inverter position** on the model (he named it for 6.7 on 9 Dec, 04:10): proposal B
above, laid by hand, its first build in 6.8.0 (his word of 22:46), the second next; the Roof outline (A) after it,
when he says.

**Then: his test of 6.4.1 and 6.4.0 on the phone**: the heights (Solar, Structure: Column lengths, panel
height; the table card; page 8 and page 9), the Column height adjustment in App settings and in a plan
(the chips, +/− for shorter), the worker; the video with its music (how it sounds, in WhatsApp too; his
Epidemic Sound plan, open point 72); the panels' front edge measured on an installed ASK table (open
point 77).

**And: his test of 6.3.2 on the phone** (section 4): existing panels moved onto a neighbour's mumty and
raised by the arrow, the Existing tiles, existing panels on our roof; the plan's menu and Home's menu; a
worked example and the sample site opened and left (nothing in the list), Save as a new plan; the units
(about 1,310 per kW less the roof's losses) and the Generation sheet; the floor height of the plan and of
one building; page 5's tolerance line and page 10's months; the video's last card. The Quote Maker's
units to 1,310 when he says so (open point 65).

Waiting for Bharat first: his test of 6.3.1 on the phone (a value changed in the Parapet or Chajja sheet
comes back to the sheet; a balcony on a neighbour and on another floor; a chajja on G+1; the PDF's pages 5,
6 and 7) and of 6.3 (Add or remove panels, the cards, a hoarding, a pole, the 3D view, Back); the Google Drive connection of Arka (open point 33); Rajkumar's phone number
and login (Arka, People); his test of 6.1 with Arka's new build (Arka's `docs/testing-notes.md`, "Roof
design and the Project Coordinator: what to test") and of 6.2 on his phone (the video: its time, its look
in WhatsApp; the folder: allow it, remove the app, install it again, restore); Offering type (open points
10 and 51); his answers on the PO (who signs when, the ST Green ID in place of the PO number) and on the
site assessment form's rows. The paper PO came on 7 Dec, 17:28 (front and back): the Order can be planned
from it.

Asked for, solution given, not drawn (7 Dec, 17:28): **the site assessment form on paper** for the
Project Coordinator: two pages in the PO's look (the S7 logo, numbered parts). Page 1, SolarSquare's rows
in ST Green's words (ST Green ID for SSE ID, the structure choices of the PO, "SuryaX design made" for
"Presales 3D availability", Sales Executive for Solar Consultant, the boxes "Site assessment done by" and
"Client signature"); page 2, the roof sketch with the compass and the boxes for what stands around. Not
part of the app. The paper PO then takes the ST Green ID and a revision number, with its terms, when he
changes them.

His three steps (7 Dec 05:16) are all built: Arka's database and SuryaX 6.0; Arka's Roof design row, the
Project Coordinator, the PDF link and SuryaX 6.1; the video, the PDF and the video together and the
SuryaX folder in 6.2. Nothing of that plan is left.
- Next, when he says so: **D, the Order (PO)** and its revisions (`docs/arka-link-solution.md`), after his
  photo of the paper PO and his word on Jobs (on hold in Arka).
1. Site pack for the team: marking sheet at a larger scale, material list (the count already equals the invoices).
2. The way past check (600 mm); the green margin patch in the top view.
3. Typing a side or a diagonal later in Shape, with the solver.
4. Sun extras: direction from a shadow, shadow check, sun path.
5. The cutting (site-cut) structure in full: free lengths, legs on different levels.
6. Hindi on the document. Windows version.
7. Organisations (to sell the app to other installers): not now (7 Dec 04:56). The accounts are Arka's
   logins since 6.0, and Prepared by is the person logged in.
8. The Home screen, a splash and About with the app's own look, once he designs them.

## 13. Traps met

- The finger tests take minutes: run one copy at a time; wait for the demo to be open before reading state.
- A joined table key is not in `kit.sizes`: always go through `K.sizeOf`.
- `scene.shot()` changes the renderer size: it restores it itself; do not call it while a drag is on.
- The 3D camera can be inside or behind a building: `views.js` checks the line of sight to every panel
  and tries the next angle (`VW.best`); `CAM.go(pose, { keepOut: false })` keeps a framed pose exact.
- The document builds a clean scene and puts the app's back after (`D.build`, `A.rebuild()`); a page that
  rebuilds the scene for itself (colour coding) must build it clean again, not with the app's state.
- A slab band drawn as a solid over a roof fights with the roof's top face (stripes): bands are rings.
- A crown or frond that takes shadows shows stripes on itself: leaves cast shadows but take none.
- `mesh(geo, [a, b])` draws only the groups 0 and 1: a box needs one material, not a list.
- The blocks finger flow puts the camera on the 5.2 street view first: its drags are planned on that view
  (from the best view of 5.3 a table can stand between the camera and the mumty).
- Old plans keep the kit they were made with (`plan.solar.kit`); Settings changes reach them only by
  "Apply to this plan".
- In the Claude project a doc can be replaced only after its present text was seen in the session.
- In `scene.js` the name `flat` is the function that makes a flat slab: the flat plan's state is `flatV`.
- In the flat plan every pick and every screen sum must go through `SC.view()` (the camera in use), never
  the perspective camera directly.
- The flat plan shows only its box: a 3D view shows the ground past the box by itself, a plan straight
  down does not. Top and Trace add a ring of ground on purpose (`A.fitBox({ around })`).
- Saved settings keep the defaults of the day they were saved: a new default needs a step in
  `loadSettings` (`app.js`) and a higher `SETTINGS.version` (`engine/plan.js`).
- A function given straight as a click handler gets the click event as its first argument:
  `onclick: H.settings` opened nothing once `H.settings` took a part name. Write `onclick: () => H.settings()`.
- In Claude's cloud session playwright is in `/opt/node-tools/node_modules` (set `NODE_PATH`).
- The pictures of the PDF are loaded once and kept (`loadArt` in `doc.js`); a logo changed in App
  settings is a new source, so the cache is keyed by the source, not only by the name.
- Plans live in the WebView's IndexedDB: uninstalling SuryaX or Clear data deletes every plan on the
  phone. Since 6.0 a plan on a lead is also in Arka (Plans in Arka brings it back); a plan without a
  lead is not. Since 6.2 every plan is also in Documents/SuryaX, once the folder is allowed.
- (6.0) Arka's database keeps the keys of a saved plan in an order of its own: compare plans with
  `stable()` in `arka.js` (keys sorted), never with `JSON.stringify`.
- (6.0) A new version in Arka only for a change to the plan (`keyOf`: not `view`, `updated` or
  `summary`), else opening a plan or moving the sun's hour would make versions.
- (6.0) The plan on the screen is sent only when `busy` and `shadeDue` are off, else Arka's summary
  lacks the units and the sun score.
- (6.0) `later()` keeps the sooner of two send times; a save must not push a conflict's second plan
  15 seconds back.
- (6.0) After `stale_version` the plan on the screen gets a new id (`conflict` in `arka.js`); undo is
  cleared, since the undo copies hold the old id.
- (6.0) The login screen closes every sheet first (`closeSheets`): Log out from App settings left the
  sheet over it once.
- (6.0) `www/js/config.js` is empty in the repository on purpose: a computer opens without a login and
  the finger tests run as before. The build writes the address; never commit one.
- (6.0) The finger flow `arka` uses a fake Arka (`fakeArka`, `arkaRoute` in `fingers.cjs`): a change to
  the database functions needs the same change there.
- (6.0) Deleting a plan deletes its roof picture only when no other plan (a copy) lies on it.
- A held finger lifts a block after `LONG` and then one more frame, and not at all when the timer comes
  more than 200 ms late (`edit.js`): while the shade is counted again the page is busy, the timer and the
  finger's moves wait together, and a quick slide of the flat plan was twice taken for a hold on the build
  machine (never on a PC). The camera flow also waits for `busy` and `shadeDue` before its slide. The
  finger tests take `FINGERS_SLOW=4` to run the page four times slower.
- The finger tests' own touches wait for the page's answer to each touch (`T.touch`). A double tap sent
  that way came more than 330 ms apart on a busy build machine, because the first tap's work (the pick,
  the card) came in between, and "a double tap comes closer" failed (6.2, run 6). That check now sends
  its touches without waiting (`fire`), as fingers do. The app also tells a double tap by the taps' own
  times (`e.timeStamp` in `tap`, `edit.js`), not by when a busy page got round to them.
- (6.1) Arka's `drive` function answers the browser's preflight (CORS): SuryaX is a web view, and a
  server function, unlike the database's own addresses, must send those headers itself.
- (6.1) A link from Arka is taken only as `suryax://(lead|plan)/<id>`, checked in Java and again in
  `K.open`; anything else is dropped. Before the login it waits in `pendingLink`.
- (6.1) The login screen's DOM stays in the page, hidden: a test asks `#login` is hidden, not that its
  fields are gone.
- (6.1) In Postgres a regular expression's repeat count stops at 255 (`{8,400}` fails at run time): met in
  Arka's `roof_plan_pdf_set`.
- The session's GitHub access reaches only the repositories attached to it and cannot create one.
- (6.2) The encoder shares its bits out by the times of the frames. A frame drawn onto its surface with a
  plain canvas gets the time it arrived, so a video made slower than it plays came out several times the
  size asked: `VideoMaker` draws through EGL and sets each frame's time itself (`eglPresentationTimeANDROID`).
- (6.2) `VideoMaker` leaves the EGL display open (no `eglTerminate`): the web view draws on the same display.
- (6.2) The page's calls reach Java on one thread of their own, but the activity can end on another: the
  video is behind `videoLock`.
- (6.2) `SC.film` stops the screen's own drawing while a film runs (`paused`) and sets `shotSize`, as
  `SC.shot` does; a film and a picture of the PDF never run together (`SC.film` gives null then).
- (6.2) The words of two shots must not lie over each other in the fade between them: a shot's words fade
  in after the picture has come in and out before the next shot (`words(ctx, x, alpha)` in `video.js`).
- (6.2) Two plans of one customer share the video's file name: `video.file.<name>` says whose video the
  file is (`V.current`), else one plan would send the other's video.
- (6.2) The plan on the screen has no `summary` (it goes with the saved copy): a name with the kWp takes
  `D.summary(p, res)` (`keepPdf`, `keepVideo`).
- (6.2) After a reinstall the phone no longer knows which version of a plan Arka has. A restored plan is
  never sent straight away (it would make a second plan on the lead): `K.restored` puts it in `sync.chk`
  and `settle` asks Arka first.
- (6.2) The first ask for the folder waits until no sheet is open (a lead opened from Arka shows New plan
  at once) and is marked asked only when it was shown.
- (6.2) The Java of the phone app is compiled only by the build (no Android SDK in Claude's cloud
  session, and Maven is not reachable from it): read it twice before a push.
- (6.3) A handle that lies under a button of the view (the pill, Add, the Turn pad, Fit, Top, Steel) cannot
  be touched: handles are kept in the area clear of them (`handle()` in `edit.js`). Handles of a block put in
  the middle of the roof (tried for big blocks) covered what stands on it: they stay outside the block.
- (6.3) The handles were drawn again on every redraw; the shade counted again after a change took a handle
  away from under a finger and its tap was lost: `held` keeps them while a finger is on one.
- (6.3) A selected block under a finger moves with it: a camera check that flicks must let go of the
  selection first, or it moves a block.
- (6.3) A glide goes on after the finger lifts: a check that a point stays under the finger holds the finger
  still before lifting it. The flick is measured from the touches' own times (`e.timeStamp`), not from when
  a busy page handled them.
- (6.3) Back leaves a plan on the second press: the finger tests use `T.leave()`.
- (6.3) A glide used to stop only when a finger moved: one put down and held still let the view glide on
  under it. Any finger on the view now stops it (`CAM.stop` in `down`, `edit.js`).
- (6.3) The finger tests' flick gives its touches their own times (`touch(type, pts, ts)`, the `timestamp`
  of the devtools call), as a phone stamps them: without them a busy page took the touches in late and
  measured the flick as too slow to glide.
- (6.3) Playwright's `hasText` with a string is a case-insensitive substring: "Remove panels" matches "Add or
  remove panels".
- (6.3) An `around` thing used to stand on the ground under the middle of the view, which was often inside
  the house: `clearOf` in `build.js`.
- (6.3.1) A sheet of options must draw itself from the plan as it is when drawn (its `content` reads
  `A.block(id)`, not the block it was opened with), or `refresh()` shows the old value.
- (6.3.1) All sheets had one z-index, so a sheet under another lay above the upper one's scrim and took
  its taps: `sheet()` raises the scrim and the sheet by the depth of the stack.
- (6.3.1) A pad's `onDone` runs after it closes: the sheet under it is drawn again a tick later
  (`setTimeout` in `backTo`, `ui.js`), when the change is in.
- (6.3.1) `T.cell()` of the finger tests finds cells in `.cards` only; the Solar tray's cells are in a row.
- (6.3.1) In `doc.js` the worker is hidden while a plan straight down is taken (`personAt`, `snapPlan`)
  and put back after; `SC.setPerson` builds him again.
- (6.3.2) Home saves the plan it leaves (`A.showHome`): leaving a worked example, `A.leave` takes the plan
  off the screen first (`state.plan = null`), else Home saved the example into the list.
- (6.3.2) Opening an example from the guide must close the guide's sheets (`A.openTemp`), else How to use
  stays over the example and Back closes the sheets, not the example.
- (6.3.2) A number pad drawn again (`refresh`) rebuilds its chips and its link line from the plan as it is
  then (`presets` and `link` may be functions; `valueOf` gives the number), else the Height pad came back
  with the old floor height.
- (6.3.2) `A.save` checks `state.temp` when called: a save queued before an example was opened still saves
  the plan it was queued for (the timer keeps that plan), which is right.
- (6.3.2) In the finger tests a touch on a table can land on its turn handle when the table is small on the
  screen: start a drag on the panels away from the handles.
- (6.3.2) Existing panels go onto another roof only by the pick of a top under the finger (`hit.up`);
  a pick on a wall keeps the roof they are on.
- (6.3.2) The video's last card needs its roof picture before the film starts (`SC.shot` inside `V.make`):
  a picture and a film never run together.
- (6.4) The heights of the kit come only from `geom` (`base` is the plate on the roof); the civil block's
  height only sizes the block. A test that put a table just under a mumty's slab or beside a 2,280 mumty
  was set for the old heights: `blocks.test.js` lowered the mumty and checks the east pocket with +300.
- (6.4) The music is decoded by the page (`fetch` of `audio/...` is served by `MainActivity.serve`, and
  the playwright Chromium decodes MP3 too), so the fades and the alignment are tested in the browser; only
  the AAC encoding and the joining are Java. MediaMuxer takes all tracks before `start()`, so the sound is
  joined after the picture is written, in a second file that then takes the video's place.
- (6.4) A video's record keeps `make` (2; 3 since 6.6) and `want` (the music asked for): a video from before 6.4, or one
  made with other music asked for, is made again; one whose music the phone could not add is not made
  again and again (its `music` is 'none' but `want` matches).
- (6.4.1) A signed pad keeps the sign in `neg` and only the digits in `raw` (the unit parser reads no
  sign); +/− on a number not yet typed over changes `o.value` itself, so Done gives it with its new sign.
- (6.4.1) The adjustment is read through `K.adjust` everywhere (engine, cards, PDF): a value outside
  −600 to 3,000, from an old file or typed into a plan file, is brought into range, never refused.
- `node --test test/` fails (it takes `test/ui` in too): run `node --test test/*.test.js`.
- (6.5) In `blocks.test.js` the ids of a sample plan depend on the plans made before it in the same file
  (`b1` only in a fresh process): find its blocks by kind.
- (6.5) A slide is checked against the last place it could stand (`drag.ok`): a block that starts inside
  another (an old plan) has none, so it moves freely until it is clear; going up onto a top changes the
  point it is held by (`drag.off`, put back from `drag.offWas` when it cannot stand there).
- (6.5) `PL.theName` keeps AC in capitals ("the AC"): it names blocks in the checks and on the labels.
- (6.5) A hold in the finger tests is ignored when the page is busy counting the shade (the 6.2 trap): the
  6.5 flow waits for `shadeDue` too before every hold.
- (6.6) `A.year()` gives null while the panels are being placed (`busy`): the PDF and the video wait for it
  (10 s at most); the Sun tab's sheet looks again in a moment. Its result is kept by `yearKey` (the plan's
  blocks, tables, facing, solar, floor height, the check hours, the place): a change makes it again, the
  customer's name does not.
- (6.6) The year and the 21 December check must count the same instants (9:00 to 15:00, both ends, every
  10 minutes): `yearSuns` steps by i / 6 from 7 (no sum of steps), and a test compares the two.
- (6.6) `PL.fromHouse` takes the block (its body), not a point: the drag label passes a moved copy of it.
- (6.6) Playwright's `hasText: 'Offered'` matches "Not offered": the 6.6 flow uses `/^Offered/`.
- (6.6) `periodsText(list).toLowerCase()` would lower the months too: the PDF lowers only the first letter
  (`low` in `doc.js`).
- (6.6) How to use has a row under On site (`data-guide="measure"`) before the worked examples: the flow
  `more` counts the examples as `.sheet .kv:not([data-guide])`.
- (6.6.1) The pages of one build share `x` (`D.build`) and are drawn in order: page 10 leaves the design
  checks it cannot hold in `x.carry` for a later page. Their heights are measured first (`checkH`,
  `linesOf`), so the analysis page keeps room for them (`yearBlock`'s `room`). `marks.end` is where a next
  line would start: up to one line past `BOT`.
- (6.6.2) The sets a steel is sold in are read through `K.setSizes(kit, set)`, never `kit.sets[set].sizes`: a
  plan's own kit, or settings saved earlier, can list fewer sets than the app's kit does now.
- (6.6.2) A card has one `.lk` link (Join two sets): the kit flow of the finger tests reads `.cd .lk`. The
  words on the Panels cell have the class `go`. That cell has its name in a head line: a test that lists the
  cells of a card reads `.cards .cd > small, .cards .cd > .cdh > small`.
- (6.6.2) In a finger test `RP.store.set('settings5', null)` and then `RP.app.loadSettings()` put the
  default settings back.
- (6.7) Every plan has an LA by default: an engine test that wants a site with no shade sets `plan.la = []`.
- (6.7) The LA's line is drawn by the app as triangles with an alpha at each corner (`laQuad`): a strip made only
  of its two edges (alpha 0 at both) shows nothing; it needs a middle line of its own (the `across` offsets of
  `laStrip`).
- (6.7) The LA's group is `la:<id>` and rides with its table in `SC.shift` (the preview of a table moved by a
  finger); its line is hidden while a finger moves and drawn again by `SC.unshift`.
- (6.7) The LA casts nothing in the shadow map (`castShadow` false) and its pick column is unseen (`visible:
  false`): either would draw a blur or a cylinder's shadow.
- (6.7) The sky dome follows the camera and takes no pick (`raycast` empty); the reflections go only on shining
  materials (`std`: metalness over 0.3 or roughness under 0.5), so walls keep their colour.
- (6.7) The default inverters are written as shown ('Havells', 'Deye'): `EQ.pick` and the tick in App settings
  compare in lower case.
- (6.8) The tab bar was a grid of four columns: a fifth tab wrapped out of sight. It is now `grid-auto-flow: column`,
  and a hidden tab needs `.tabs button[hidden]{display:none}` (the `display:flex` of `.tabs button` won over the
  hidden attribute, so a test of `hidden` passed while the tab showed).
- (6.8) The scene draws the Electrical layout only when asked (`o.elec`: the app's view and the PDF's own page):
  the other pictures of the PDF and the video are built without it. The PDF's page builds the scene with `elec` and
  `seeHouse`, takes its picture, and builds it again as the other pages have it.
- (6.8) See-through swaps the materials of the building groups after they are built (`userData.mat0`); every build
  makes them anew, so it is applied again by `sceneOpts` (`seeHouse`) on every rebuild.
- (6.8) From a low view, a tap 1 m behind a parapet lands on the parapet: a tap on its top is the roof at its foot.
  The finger flow aims at the roof 2.2 m in from the wall.
- (6.8) The way in words leaves out runs under 100 mm (round a corner, up to the roof's edge), else "up the inside of
  wall 1, 0.0 m" was printed.
- (6.8) Builds 119 and 120 were not released: on the build machine the first video of the flow `phone` did not
  finish in 180 s, then in 360 s (on a computer it takes 25 s, also after the other flows), the double tap of the
  camera flow came too late, and once the plan's menu took more than 400 ms to open. Now the double tap's touches
  carry their own times (`T.touch(type, pts, ts)`), the flow waits for the menu's Delete row, and the flow `phone`
  runs second, right after `blocks`, before the flows that build whole PDFs. Build 121 is the first release of 6.8.0.
- (6.9) A ray still hits a mesh that is not visible: what Inside view takes away is marked `userData.cut` on its group
  and left out of `pickables` in `SC.build` (the LA's unseen pick column, `visible: false`, must stay pickable, so a
  plain `traverseVisible` is wrong).
- (6.9) Inside view and See-through swap the materials of the groups after they are built and keep the first in
  `userData.mat0`; every build makes fresh meshes, so they are applied again by `sceneOpts` on every rebuild.
- (6.9) A sprite with `sizeAttenuation: false` is sized in screen terms only by a perspective camera: on the flat plan
  (orthographic) it would be a few cm of the world, so the tags are hidden there (`draw`). The tags' materials and
  textures are disposed by hand on each build (`clearGroup` disposes geometry only).
- (6.9) Picking a cable draws the scene again (`A.select`, when the picked cable changes); leaving the Electrical tab
  ends Inside view and draws it again.
- (6.9) `RP.layout.place(plan, S)` places the tables on the plan it is given; its result is not the list of tables.
- (6.9) `X.inside` frames the storey only when it opens; a change of storey keeps the view.
- (6.10) `SC.mark` draws without depth (`m.ok`, `m.bad`): the door's swing behind the mumty shows through it. Kept: the
  marks are meant to be seen.
- (6.10) In Draw a tap reaches `D.tap` before any pick: the test for corner 1 is in screen pixels (`SC.toScreen` of the
  corner against the tap's view coordinates), so it holds at any zoom.
- (6.10) `SF.walk` may return fewer walls than were drawn plus one (`back`, a dropped tap): the closed tray, `setLen` and
  `typeWall` count the walls of the result (`nWalls()` in `draw.js`), not `s.walls.length + 1`.
- (6.11) The handles of a picked block take the taps over them (`down` ignores a pointer on a button): in mode `pipe` no
  handles are drawn, or a tap meant for the roof lands on the tank's move handle and nothing happens.
- (6.11) `pipeOf` keeps the gap to a tenth of a mm and `pipeSpot` gives the offsets so: rounded offsets made "101 from
  the tank" of a typed 100.
- (6.11) `parOf`'s edge `h` is the highest part of the wall (a section, a railing); the parapet's own height is `wall`.
  Readers of 6.10 and before read `h`: the steel stays clear of the highest part, the shade and the drawing go by
  `parPieces`.
- (6.11) `PL.followWalls` runs inside `A.change` with the plan being changed (`setBlock` gives `(b, p)`): calling it on
  `A.state.plan` instead would change the plan behind Undo's back.

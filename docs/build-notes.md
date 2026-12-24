# SuryaX: build notes, 6.14.1 to 6.17.0

16 Dec 2026. Written on his word: "proper version notes to build and their solution so you can code it quickly and
accurately". **Built: 6.14.1, 6.14.2, 6.14.3, 6.15.0, 6.15.1 (sections 1 to 4) and 6.16.0 (section 5). Nothing else here is built.** Each version starts only on his "build the app". The reasons and the trials
are in the papers: `docs/fixes-plan-proposal.md` (fifth, 15 Dec), `docs/flow-pdf-proposal.md` (sixth, 16 Dec) and
`docs/critic-proposal.md` (seventh, 16 Dec, 01:42: it changes sections 2, 4 and 6 here and adds 4a).
A number marked (C) is Claude's and is listed in `docs/handover/open-3.md`.
Kept in the STG project as `claude/suryax-build-notes.md`.

## 0. Every build

1. `ROOF_VERSION` in `.github/workflows/suryax.yml`. A settings change: the next version in `A.loadSettings`
   (`app.js`; now 15, `TY.upgrade15`).
2. `node --test test/*.test.js` (171 today), then the finger tests: the build's own flow first, then all (about 20
   minutes; the suite prints only at its end, so run it in the background with a log).
3. New screens into `tools/screens.txt` for the emulator pictures.
4. The handover in the same push (`CLAUDE.md`, "With every build"), then the STG project copy.
5. No em dash or en dash anywhere. Professional terms. Nothing that asks a person to do the app's own work.
6. A release needs the repository public or GitHub's billing put right. It is public since 11 Dec: his to switch.
7. Not touched without his word: Electrical layout, the Roof outline editor, the Order (PO), site-cut structures.

## 1. 6.14.1 Things stay on the roof

**Built, 16 Dec 2026.** What it holds: its row in `docs/handover/versions-2.md`, the 6.14.1 parts of `app-build.md`,
`app-solar.md` and `engine-2.md`. Where it differs from the notes that stood here: open points 274 to 290
(`open-3.md`). His test list: `next.md`.

## 2. 6.14.2 Cards, structures, settings

**Built, 16 Dec 2026** (build 136). What it holds: its row in `docs/handover/versions-2.md`, the 6.14.2 parts of
`app-build.md`, `app-solar.md`, `app-share.md` and `engine-2.md`. Where it differs from the notes that stood here:
open points 296 to 308 (`open-3.md`). His test list: `next.md`.

**To take along.** A card is made by `frame(t, w, { size, pos, own, more, acts })` in `build.js`: a new kind gives its
cells to it, never its own layout. A refusal is said in the card by `B.say(w, text)`. A number of a structure type is
typed through `numPad(t, path, o)` in `structui.js`, which keeps where it comes from (`TY.srcOf`, `TY.setSrc`). The
parts list of a plan is `RP.solarui.partsOf(plan, res)`; a list as a page is `RP.doc.listPdf`.

## 2a. 6.14.3 Samples and guides

**Built, 17 Dec 2026** (build 137). What it holds: its row in `docs/handover/versions-2.md`, the 6.14.3 parts of
`app-share.md` (How to use), `app-build.md` (the chajja edge), `app-solar.md` (the 4-panel table in a mix) and
`engine-2.md`. Where it differs from the paper: open points 313 to 324 (`open-3.md`). His test list: `next.md`.

**To take along.** A sample is a plan of `engine/examples.js` (`SAMPLE`) and what it shows is `RP.examples.facts(id,
plan, S)`, put in words in `guide.js` (`words`): a new sample adds the three and a test in `test/samples143.test.js`.
A picture of a guide is drawn by `pen()` in `guide.js`. The samples S9 to S12 and the guides H7 to H10 come with the
versions that bring what they show (S10 and S11 with 6.16.0, S12 with 6.15.2 and 6.17.0, H7 with 6.17.0).

## 3. 6.15.0 The architect's look, the plant real (built, build 138)

Built on his word of 17 Dec, 21:07, with the worked examples and the sample site he asked for then: `versions-2.md`, row
6.15.0. **To take along**: the base plate and anchors were already drawn (6.14.1) and needed nothing; the gather is 20 frames
with a time limit of about 1.2 s a picture, not 32 to 64 (open point 330); the shadow box is fitted to the picture only for
pictures; the layout's guard (open point 331) helps every plan of two tables or more, so 6.16.0's accuracy checks should
run on a plan of 25 kW too.

## 4. 6.15.1 The quiet guide (built, build 139)

Built on his word of 17 Dec, 22:46, with the module's back as board 4 drew it, the words of every screen made the
trade's, and App settings, Documents, Design page address: `versions-2.md`, row 6.15.1; `docs/handover/app-guide.md`.
Where it differs from the notes that stood here: open point 343. **To take along**: To measure is `R.toMeasure` and
its order `R.weigh` and `R.measureOrder`; anything new that a person types should set its measured flag (`b.m`) so it
leaves the list; a new kind that rises from the roof goes into `RISE` in `report.js`; a low sheet over the 3D view is
`sheet({ low: true })`; a quiet add (no card opened) is `addHere(kind, { quiet: true, at, on })` and must place the
tables again when one no longer fits (`traps.md`).

## 4a. 6.15.2 The design page, automatic

**Scope** (16 Dec, 01:42: "making an web page too that customer can use and see their design"; 14:45: "let's start
with automatic webpage done just tell me the prerequistes for that ill set it up"; open point 294). Share, **Design
link**: the app saves a copy of the design in Arka's database and puts the link in the WhatsApp message; the customer
opens the 3D design (to turn and zoom, the day and time slider with Play, four numbers, What happens next), the name
and the city only, kept out of search; Share shows when it was opened ("Opened 2 times, last today 6:40 pm"). To look
only: no card, no tool. A plan needs its lead (Link to lead first). No network: the link is made when the phone is
online again, as the sync.

**Already there (16 Dec).** `web/` (Next.js 16.5.2, the setup check at `/`), `netlify.toml` (base `web`, Node 22),
the app's GitHub build ignoring both. His setup: open point 294.

**Arka** (a request in the `ark` repository by Arka's rules, the solution first, no other thread on its code): a
table `design_links` (`code` text, 10 characters nobody can guess; `plan_id`, `version`, `design` jsonb, `made_by`,
`made_at`, `opened` integer, `first_opened`, `last_opened`, `off` boolean); `design_link_make(plan_id, version,
design)` for a person with `suryax.use` and the lead's access (returns the code; the same plan and version give the
same code); `design_links_of(plan_id)` (the openings); `design_page(code)` for `anon` (the design and the company's
lines, and counts one opening; nothing for an unknown or switched off code). Tested in Arka's `supabase/tests/run.mjs`,
described in its `SCHEMA.md`.

**The page.** `web/app/d/[code]/page.js`: the server reads `design_page` with the publishable key (title and preview
for WhatsApp, no customer data in the preview); the viewer's files are made from the app's own code at build time
(`tools/web-bundle.mjs`: the engine, `scene.js`, `camera.js`, `views.js`, three.js, a small page of its own), so the
page draws what the app draws. `netlify.toml` builds also when `www/` changes.

**SuryaX.** `share.js` (Design link in the tray, the openings), `arka.js` (`design_link_make`, `design_links_of`, the
outbox when offline), the address of the page in **App settings, Documents, Design page address** (17 Dec: "i'll put
the domain in the app settings"; **built in 6.15.1** as `S.designPage`, the host alone, open point 341; Design link is
not offered while it is empty, with the reason). The design sent: the plan without `site.mobile`, the full address, `lead`, `doc`.

**Tests.** The fake Arka of the finger tests takes the three functions; the bundle opens the sample plan in a
phone-size Chrome and draws the same picture as the app. **Done when.** He makes a link on his phone, opens it on
another phone, and sees it counted as opened.

## 5. 6.16.0 The Sun tab and accuracy, the best position (built, build 143)

Built on his word of 22 Dec, 14:39, with Best position, the Sun map, the tables of 4 to 20 panels and Column spacing he asked
for then: `versions-2.md`, row 6.16.0; `docs/handover/app-guide.md`; `docs/handover/engine-3.md`. Where it differs from the
notes that stood here: the units are SolarSquare's formula (1,310 a kW a year and their months), no weather data (open point
356); the check against three of his plants still needs his data (363). **To take along**: the units are counted in one place,
`R.unitsOf` (`res.gen` holds the steps); the Sun map of one roof is `RP.sunmap.roofOf`, its colours `RP.sunmap.color`, ready
for the sun page of 6.16.1; the sun's path for a picture is `RP.sunmap.film(day)`; `R.rangeOf` gives the margin of a result;
`doc.js` lists a frame a row (`blockRows`), so the marking page of the site sheet can take it as it is; a search on a copy of
the plan runs through `A.job`.

## 6. 6.16.1 The design PDF and the approval

**Changed on 16 Dec, 14:45**: a design is approved **with the booking** (open point 293): Approve the design is
offered at the booking, the first visit shares the copy for approval. His paper form gets one row "SuryaX design:
version, code": both are shown large in Share and printed on the document.

**Changed on 16 Dec, 01:42** (the seventh paper, 4 to 6): the customer design is **8 pages**: the annual shade
analysis stays (`yearPage`, as today) and the Project details table stays (`details`, as today) on the page before the
approval, so the signature covers it. Pages on request by a tick in the Share sheet, kept on the plan (`plan.doc.add`):
Roof dimensions, Structure layout plan, Electrical layout. Two copies of one version: **For approval** (the approval
box empty, "For approval, version N") and **Signed**. Approval: On the phone, On paper, or Both offered (a setting);
the version and the code shown large on the Share screen, to write on the paper form. Before a signature Share says
what of Project details is empty and offers Fill now. The site sheet is made after the booking; "To the customer" and
"To the team" in Share; the file's name says the kind and the version.

**Scope.** Customer design, site sheet, full document (sixth paper, 4). Approve the design on the phone (5).

**Data**

| What | Change |
|---|---|
| Settings | Which document Share offers first; the options (full Project details, Electrical layout, annual chart); Company: the warranty lines, What happens next with its days |
| `plan.rev` | Grows when the design changes (blocks, tables, solar) |
| `plan.approval` | `{ rev, at, name, phone, by, how: 'visit' or 'whatsapp' or 'link', code, sign }`; `code`: the first 8 characters of a hash of the design; `sign`: the strokes |
| Arka | A request in the `ark` repository, by Arka's rules (the solution first, one thread at a time): the approval's fields on `roof_plans`, taken by `roof_plan_save`; the signed PDF by the route that exists (`drive?action=roof_pdf`) |

**Code**

| File | Change |
|---|---|
| `doc.js` | `PAGES` becomes two lists. Customer: `cover` (four numbers), `yourRoof` new (from `topView` and one eye-level picture), `sunPage` new (the sun map, the path, the day small, four numbers, three rows by object), `generationPage` new (from `generation()`), `structurePage` (today's `sideViews` drawing with five lines of text), `nextPage` (from `notesPage`: next steps, notes, filled rows of details, the approval). Site: `roofDims`, `markingPage` (from `structurePlan`), `partsPage` (from `colourCoding` and the parts list), `objectsPage` (from `shadowObjects` and `yearBlock`), `checksPage`. `D.build(onPage, { doc, signed })` |
| `sign.js` new | The signing sheet: one canvas, the strokes as points, Clear, Approve. No tie to SuryaX, so Arka can use the same file |
| `share.js` | Approve the design in `H.tray`; Send for approval and Approved on WhatsApp; the tag, Ask again and Back to the approved version after a change (the approved plan is kept whole beside the open one) |
| Android | The signed PDF handed to WhatsApp with the customer's chat open, if the phone allows it; else the share sheet as today. To be tried on his phone |

**Tests.** Flow `build6161`: 6 titles, 5 titles; the signed page's marks (name, time, code); a change after the
approval turns the tag; the fake Arka takes the fields.

**Done when.** A customer signs on his phone in under a minute and has the signed design on WhatsApp. No page of
the customer design needs explaining.

## 7. Presentation (planned as 6.17.0; after the redesign of section 9, its number to be given then)

The plan as a story at the visit (B1 of 13 Dec): before and after, the sun map, the day by a slider in the
customer's hand, standing on the roof, two or three sizes side by side (B4: the plan holds up to three layouts),
then Approve the design. Its steps switched on or off in App settings. Needs 6.15.0's pictures and 6.16.0's numbers.

## 9. The redesign, built in one run on his word of 23 Dec, 03:25 ("build")

His question of 03:23: "can you build all of tht in one go without me interfereing doing it one by one??"; the answer
gave the order, two exceptions (company settings from Arka: not built; the leafy tree behind 3D quality, for his phone
to judge) and Claude's picks for the open questions (Training, Sample plans, Guides; Material Symbols Rounded; nine
plans; no Practice yet). Each build is released on its own and also kept under a tag of its own
(`v<version>-build-<n>`), so that any of them can be installed later. The papers are the eighth, ninth and tenth.

| Build | Version | Holds |
|---|---|---|
| 1 | 6.17.0 | Layout and the Solar tab (9.1) |
| 2 | 6.17.1 | The words and the icons |
| 3 | 6.17.2 | Models 1 |
| 4 | 6.17.3 | Training |
| 5 | 6.17.4 | The larger 3D view, the measurement run |
| 6 | 6.17.5 | Home by today's visits |

### 9.1 6.17.0 Layout and the Solar tab

**Built** (23 Dec; `docs/handover/app-redesign.md`, `engine-3.md`, open points 401 to 416). What was learnt, for the
builds after it:

- An option must be compared at its optimised position, not at its first places (`traps.md`).
- The layout weighs up to six options now: a size takes 1 to 3 s on the build machine. Anything that lays out many
  times (Size comparison: eight sizes) shows its rows as they come and keeps them.
- A new part of a screen takes a prefix for its classes (`sv-`): `.hd`, `.w`, `.v` are global in `app.css`.
- A term already settled wins over a board: the boards said "Units a year*" as a table head; the terms of 6.14.2 say
  "Generation*". 6.17.1 reads every board against `files-words.md` before it changes a word.
- A state is said in a cell that stays (the Layout cell, `state.layoutNote`), not in a message that leaves.
- The finger flows read the Solar tab by `data-` hooks (`data-lay`, `data-kw`, `data-act`, `data-table`, `data-cell`,
  `data-opt`, `data-size`): 6.17.1 changes words and icons and must leave the hooks alone.

### 9.2 6.17.1 The words and the icons

**Built** (23 Dec; `docs/handover/app-redesign.md`, `files-words.md`, `words-6.17.1.md`, `words-6.17.1-2.md`, open
points 418 to 431, `traps-2.md`). What was learnt, for the builds after it:

- **A new text is written in the standard from the start**, and `node --test test/words171.test.js` says at once when
  it is not (`WORDS=1 node test/words171.test.js` lists the texts). A label of one word is not read by the test:
  check it against `files-words.md`.
- **A new icon** is a name in `SET` of `tools/icons.mjs` (a Material Symbol) or a drawing in `TRADE` there; then
  `node tools/icons.mjs /tmp/icons/node_modules` writes `www/js/icons.js`. `RP.ui.iconMiss` must stay empty.
- **A new kind of object** needs: its row in `PL.KINDS`, its place in `GROUPS` of the Add sheet (`build.js`), and, where
  it does not stand alone on the roof, its small plan in `sceneOf` of `thumbs.js`. Its picture then draws by itself.
- **The pictures follow the models**: they are kept for the version and build that made them, so 6.17.2 needs no step
  for them. Look at them after the models change (`/tmp/b171/thumbs.cjs` drew them all on one sheet: write it again
  from `RP.thumbs.kinds()`, `RP.thumbs.el(kind, 96)`).
- **Anything new on the view's edge**: `handle()` in `edit.js` must know its rectangle.
- **The finger suite on a copy**, the engine tests with a limit of 3 minutes, and after a restart of the workspace
  everything that ran is started again (`traps-2.md`).
- **Every screen of `tools/screens.txt` is looked at before the release**: `/tmp/b171/screens.cjs` opened each at
  412 by 915 against the local server and wrote a picture a screen; four pictures side by side read well. It took
  8 minutes for the 67 screens. Write it again if `/tmp` is empty (a loop over the list with playwright).

### 9.3 6.17.2 Models 1

**Built** (23 Dec; `docs/handover/app-redesign.md`, open points 432 to 441, `traps-2.md`). What was learnt, for the
builds after it:

- **A model is built from `rod()`, `plainGeo()`, `merge()` and the materials of `M()`**, its parts merged by material:
  the sample site went from 26,600 to 33,254 triangles and stayed at 179 meshes. A part of thin round bars is marked
  `soft`. The pictures of Add follow by themselves.
- **What a plan keeps for the eye lives beside the data it belongs to** (`b.wall` on the house, `site.sides`), is
  optional, and an old plan without it draws as before. An engine test says that the result does not change with it.
- **A link parameter for each new thing** (`road=`, `wall=`, `view=street`, `sheet=wallcolour`, `sheet=road`): the
  emulator's pictures and the checks open it without taps.
- **Not measured on a phone**: his test list asks for it (the leaves). Every build of the run that draws more says so.
- **A build takes 30 minutes on GitHub and its emulator job up to an hour.** The next push ends the emulator job of
  the build before it (from 6.17.2). A check that fails only there costs a build number and half an hour: what can
  differ there (the width of a text, timing) is made safe in the code, not measured once here (`traps-2.md`).

### 9.4 6.17.3 Training

**Built** (23 Dec; `docs/handover/app-redesign.md`, `training-6.17.3.md`, open points 442 to 452, `traps-2.md`). What
was learnt, for the builds after it:

- **A screen that replaces another takes its checks along in the same build**: nine old checks were moved to
  Training by hand, about twenty that tested the old screens themselves left with them, and what those showed stays
  tested on the engine. The plans of the old examples stay as the plans of the checks (442).
- **A number a screen shows without counting it comes from a file a tool makes and a test keeps current**
  (`training-data.js`, `tools/training.mjs`, `test/training173.test.js`). The same tool writes the reading copy of
  the texts, so that he can read them without opening each screen.
- **A sheet's foot that must stay in sight is `position: sticky; bottom: 0`** inside the sheet's body (the brief's two
  buttons), and what explains a number stands right under the number, not at the foot (the estimate note).
- **A name on a card must be true of the plan as it opens** ("Joined tables" was not; "Annual shade analysis" is the
  screen's title, not "shadow"). Each claim of a card has a line in the engine test.

### 9.5 6.17.4 The larger 3D view and the measurement run

**Built** (23 Dec; `docs/handover/app-redesign.md`, open points 453 to 467, `traps-2.md`). What was learnt, for the
builds after it:

- **A board decides what a line of these notes got wrong**: the notes said a selection raises the tray; board 5 shows
  a table selected with the tray lowered. Each scope line is read against its board before it is built.
- **A view that is fitted again for another window keeps its direction** (`make(keep)`); a fit function that picks the
  best side must not be asked again as if for the first time.
- **A change of the window is made in two steps**: in the same instant the picture is held where it was, then the
  camera eases. A check sees the first step by holding the animation frame back for one call.
- **A sheet that leaves the view in sight needs its rules for a touch outside** (a pad of a run is `modal`), and
  everything that closes it on purpose sets `kept` first.
- **What a run asks for is named as the list names it** (`PL.theName`), and a number shown without a count of its own
  (the message at the end) says only what the run itself did.
- **The emulator's pictures need about 70 minutes without a push after the build** (open point 467): the next build
  is pushed after the pictures of the one before it are on the branch `shots`, when the work allows it.

### 9.6 6.17.5 Home by today's visits

**Built** (23 Dec; `docs/handover/app-redesign.md`, open points 468 to 474, `traps-2.md`). The run of six builds is
complete. What was learnt, for whatever comes next:

- **What Arka already gives is used before Arka is changed**: the visits are the two marks `suryax_leads` has had since
  R95 (`visit_today`, `survey_at`) and the list the app has kept since 6.0. No migration was needed.
- **A status on Home is worked out from the plan's last save** (`summary.state`, `summary.to_measure`, `shared`):
  Home never opens a plan to say what it is.
- **A thing that is "not set" needs a way to say "it is set as it is"** (Confirm ASK's values), or it stays pending
  for ever for a person who agrees with the default.
- **The emulator cannot show what needs a login**: such a screen is pictured by its finger flow.

**After the run**, each on his word (`next.md`, `next-3.md`): 6.15.2 the design link (his Cloudflare setup, pull
request 1); 6.16.1 the design PDF and the approval; company settings from Arka (the Arka thread); Presentation;
Practice mode; Models 2; and whatever his tests of the six builds bring.

## 10. The eleventh paper, built in one run on his word of 23 Dec, 14:40

`docs/home-structures-proposal.md`; his words in `decisions-3.md`. D · Two-tone for the tab icons. As the run of
section 9: each build tested and released by itself, the next pushed only after the release of the one before; no
question on the way, Claude's pick where the paper left a choice, as an open point (`open-4.md`, from 487). As built:
`docs/handover/app-home.md`.

### 10.1 6.18.0 Structures by their height, existing panels, the tab icons (built, build 152)

What was learnt:

- **The name of a type is copied into every plan** (`kit.label`, `kit.type.name`, each set's label). A new rule of
  naming is therefore read from the copy (`kitInfo`), never written into it, and `sameKit` must not compare names.
- **One product, two coatings is a matter of the list, not of the data**: the two types stay two types (their
  column sections differ); `products()` puts them on one row.
- **Not offered must never take a structure away from a plan that has it**: every list adds the plan's own.
- **A tag of the 3D view** needs its own list of textures (`exRes`) and its own size under the plan's camera.

### 10.2 6.18.1 Home and motion (built, build 153)

What was learnt:

- **Home needs the 3D drawing for its pictures**, and that began with the first plan opened: `A.sceneStart()` starts
  it for either. Pictures are made one at a time, only while Home is shown and nothing works.
- **Home is drawn again with every sync**: whatever the person set there (the words searched, the filter, the leads
  opened, the focus of the search field) is kept outside the drawing and put back.
- **A cover over the app must take no tap** and must end at a tap: a check that taps right after the page loads, and
  a person in a hurry, both reach what is under it.
- **The stages of a long job must be the job's own**: the document draws its views page by page, so the count is of
  pages; a stage with no count needs something that moves, or it looks stopped.
- **The logo as shapes** is made from the logo's file by a tool, and a test fails when the file changes.

### 10.3 6.18.2 Objects and Mounting (built, build 157; 154 to 156 were not released)

What was learnt:

- **A rule from a law is read whole before it is coded.** The clearance of a power line was first coded from two
  numbers (2.5 m above, 1.2 m beside); the regulation's first sentence (no building under an existing line) makes
  the first of them irrelevant to a new structure. The source's address is fetched, never remembered.
- **A new kind costs little where the engine is generic** (a kind is a row of `PL.KINDS`, its shade, its room and its
  card follow from its shape) and something in each place that names kinds one by one: the Add sheet's groups, the
  numbers asked after Add (`RUN`), To measure (`RISE`), the checklist, the document's short names, the pictures.
  A search for an older kind's name (`'dish'`, `'pots'`) finds them all.
- **Mounting is two old things**: on a wall face a thing hangs as a chajja does (`b.att`), on the parapet it is a
  block whose place the world moves to the wall (`b.mount`). No new shape was needed.
- **What the engine refuses, Auto layout avoids by itself**: the outlet's surround and the line's clearance needed
  no code in the layout.
- **Work in the background that draws must stay out of a touch.** Ten more pictures of kinds made the queue of
  pictures run about a third longer; on the build machine it then met a tap, and a picture begun between a finger's
  touch and its lift turned the tap into a hold (build 154). The queue now waits while a finger is down, for
  1.2 s after a touch and while the view moves by itself. The same holds for anything else drawn in the background.
- **The finger tests start each flow as a phone that was used before.** Each flow is a fresh session, so each drew
  all the pictures of the kinds again, in the background of its checks. They are made once now, before the flows,
  and given to each session's store (`warmThumbs`, `THUMBS` in `fingers.cjs`); only the flow that checks their
  making (`build6171`) starts without them. Here the suite takes 1,652 s in place of 1,727; on the build machine
  2,156 s in place of 2,811.
- **A check waits for a state, not for a time.** With the pictures out of the flows, the flow of the tray failed on
  the build machine (build 156): it read the camera 750 ms after a tap, and a glide of 420 ms takes longer there
  (a frame of a moving view takes most of a second). The pictures in the background had held the check up long
  enough before. `still()` of that flow now waits until the view has settled. `FINGERS_FRAME=800` shows such a
  check here; the whole suite run with it showed two more (`build6180`, `build66`), mended the same way. Build 157
  then passed on the build machine with every flow at its first try.
- **A fault the tests cannot see is found by looking.** The pictures of the objects carried the pictures before
  them on the emulator since 6.17.1; no check counts that, and the emulator's picture of the Add sheet was not
  looked at again after it was first made. From build 158 the picture is emptied by a drawing, the flow `build6182`
  checks that nothing is left of the picture before (`RP.thumbs.probe`), and the emulator says the same of itself
  (screen 73, `ROOFAPP thumbprobe` in `app-messages.txt`). **After every build: `06-add.png` and the new screens
  of the branch `shots` are opened and looked at.**
- **What is not in this build** is in `open-5.md`, 507: a tank lying, the inside face of a wall, a pipe run with
  bends as one object.

### 10.3a 6.18.2, build 159: his first feedback (built, 24 Dec)

The share of the PDF and the video as two messages, the short message (`R.shareText`), the switch Send message,
the contact for design queries in Company, room at 360 px: as built in `app-home.md`. What was learnt:

- **A share is only as good as the app that takes it.** The one share of two files with a text was right by
  Android's rules and was tried against the fake phone; WhatsApp dropped the files. What an outside app does with a
  share is asked of him on the day it is built, in his test list, as a point of its own.
- **A message to a client is his voice, not the app's**: it is written from examples he gives, shown to him word for
  word, and every choice in it is an open point. He corrected two things within the hour (no word of a measurement
  to come; no setting of the company typed by an employee): **what a message says about his process, and who may
  set what, are asked before they are built, not picked.**
- **Pictures for him at 360 px**, and room measured, not only cut words (`traps-2.md`).

### 10.3b 6.18.2, build 161: his test of build 160 (built, 24 Dec)

The message as a share of its own, the kept document with Render again, the video's key, files deleted with their
plan and from App settings, the structure by its coating in the video: as built in `app-home.md`. What was learnt:

- **What an outside app does with a share is found by his test only**, and it differs by the kind of file: the next
  change of a share is written as "one file a share, a text only with media" from the start (`traps-2.md`).
- **A key says when a thing must be made again, so it holds what the thing shows and nothing else.** The video was
  keyed by the whole plan; anything typed anywhere made it again.
- **What takes a minute is kept and says when it was made**; what is kept has a way to be made again and a way to
  be deleted, and goes with the plan it belongs to.
- **When the cause of a fault on his phone is not found here, the screen is made to say it** (the reason a video is
  made again), so that his next test names it.

### 10.3c 6.19.0, build 162: his message of 24 Dec, 22:08 (built, 24 Dec)

One rule for the gestures at every tilt, the folding bar, the shading mark, the customer's chat, the message with a sign for
each line: as built in `app-view.md`. What was learnt:

- **A gesture is measured before it is changed and after**: the size of the house after 110 px of a finger, at five tilts,
  in the build he has and in the new one. "It zooms" was a number (1.84 and 0.16) within the hour, and so was the cure.
- **One fault, looked for in its cousins**: the camera's plane also moved the things on the roof from a low view, and
  placed new ones hundreds of metres away. He had not met those yet.
- **What is written over the 3D view earns its place each time**: a mark that opens, not a line that stands.
- **The way he asked for first (his own examples, the client's own chat) was in open point 518 for a day** as "not
  built, his word first". Said plainly in the report of build 161 it would have saved him a message.

### 10.4 6.18.3 The Owner's account: company settings, team, plan limit (proposed; Arka first)

**On hold in part since 24 Dec, 10:26** (`open-5.md`, 525, "SuryaX Editions"): the accounts made from the Owner's
login and the plan limit were meant for trials of people outside the company, who do not belong in ST Green's
Arka. Rows 4 to 6 of A and points 3 to 5 of B wait for his word on where such accounts live. Rows 1 to 3 of A and
points 1 and 2 of B (company settings for the Owner alone, kept in Arka) stand.

Not built. His words: 23 Dec, 14:03 ("only the ceo (shravan) can ... change logo and all ... option to make new
account both") and 24 Dec, 03:28 ("don't let the employee set company settings and all, but let the ceo do that
only and also from ceo account he can make a new account and activate and deactivate it and also settings to like
how many plans they can make"). The eleventh paper, section 4 (agreed on 23 Dec), with two things more: accounts
from the Owner's login, a plan limit.

**Today**: `suryax_me` answers `staff_id`, `name`, `phone`, `active`, `use`. The app cannot tell the Owner from
anyone else. A login that is not active, or without Use SuryaX, is locked out at the next check with a network
(`lockOut`); accounts and passwords are made in Arka's People.

**A. Asked of Arka** (one migration and one change of the server function `staff-admin`; by Arka's rules: the
solution, his yes, then the code; one thread on Arka's code at a time: 523). The names are proposals.

| # | What | For |
|---|---|---|
| 1 | A right `suryax.manage` (Manage SuryaX settings), given to the Owner role | The Owner told from Staff |
| 2 | `suryax_me` also answers `manage`, `plan_limit`, `plans_used` | The lock in the app, the count on Home |
| 3 | A table for SuryaX's company settings (one row: a body, a version, changed by, changed at); `suryax_settings_get()` for everyone with Use SuryaX, `suryax_settings_set(body, version)` with the right only | The same settings on every phone (373, 473) |
| 4 | `suryax_team()` for the Owner: each person's name, phone, active, Use SuryaX, plan limit, plans counted, last plan | The Team list |
| 5 | `suryax_team_set(staff, use, plan_limit)` for the Owner; a new person and Active on or off through `staff-admin` (it holds the service key and makes a login with a standing password) | New account, Activate, Deactivate, the limit |
| 6 | The plan limit of a person (empty: none); `roof_plan_save` refuses a **new** plan past it, never a change of an existing one | The limit kept by the server, not by a phone alone |

**B. SuryaX, after A**

1. **App settings in two parts.** Company (the Owner edits; Staff reads, each row locked, "Set by the company"):
   Company with Design queries, Design PDF and video, Design page address, Structure types with availability,
   Column spacing, Panel models, Inverters, Clearances, Sun and generation, Defaults for new plans. This phone (3D
   quality, the SuryaX folder, Log out): everyone.
2. **The settings from Arka**: read at login and when online, the last copy used without a network; saved by the
   Owner's phone with the version it read (a newer one on the server: the Owner is shown it before saving).
3. **Team** (the Owner only): the list of people with their plans counted; **New account** (name, phone, a password
   set by the Owner: nobody changes their own); **Active**, a switch; **SuryaX access**, a switch; **Plan limit**.
   A person deactivated is logged out at the next check with a network; their plans stay with their leads.
4. **For Staff**: the role in Home's head (500); with a limit, the count on Home ("Plans this month: 12 of 30");
   at the limit New plan is refused with the reason (521).
5. **A list for the Owner**: plans by person in the month, linked to a lead or not (521).

**To be said to him plainly**: a phone without a network can be neither locked out nor limited until it is online
again (the app works without a network by its first goal); the lock on a phone is the app's, the truth is Arka's
copy.

**His answers first**: 521 (what the limit counts, what happens at it, without a network), 522 (a new account:
SuryaX alone or Arka too), 523 (where Arka's change is planned). **Tests**: the fake Arka of the finger tests with
an Owner and a Staff login, the refusals as the migration words them. **Done when**: on a Staff login no company
setting can be changed and each says who sets it; a setting saved by the Owner is on a second phone after its next
start with a network; a person made in Team logs in; a person deactivated is logged out; a new plan past the limit
is refused by the phone and by the server.

## 8. Later, and on hold

| What | Waits for |
|---|---|
| The design link, approve on the link, What happens next on the page | His website; Arka live |
| The agreement signed in Arka with `sign.js` | Arka's Roof design section reworked; his lawyer or CA |
| Hindi; the bill, the saving and the payback | His text; one number for the units in both apps |
| Company settings the same on every phone | Arka's side (`settings.suryax`) |
| SuryaX Editions: standalone on subscription with trials, and offline on the phone alone, beside the one with Arka (`open-5.md`, 525) | His word; he asked only whether it can be done, nothing is designed |
| A draft before the visit from a picture from above | His word (B9) |
| The fitting team types what was built | After the site sheet |
| Electrical layout, the Roof outline editor, the Order (PO), site-cut structures | His word |

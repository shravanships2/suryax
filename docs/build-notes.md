# SuryaX: build notes, 6.14.1 to 6.17.0

16 Dec 2026. Written on his word: "proper version notes to build and their solution so you can code it quickly and
accurately". **Built: 6.14.1 (section 1). Nothing else here is built.** Each version starts only on his "build the app". The reasons and the trials
are in the papers: `docs/fixes-plan-proposal.md` (fifth, 15 Dec), `docs/flow-pdf-proposal.md` (sixth, 16 Dec) and
`docs/critic-proposal.md` (seventh, 16 Dec, 01:42: it changes sections 2, 4 and 6 here and adds 4a).
A number marked (C) is Claude's and is listed in `docs/handover/open-3.md`.
Kept in the STG project as `claude/suryax-build-notes.md`.

## 0. Every build

1. `ROOF_VERSION` in `.github/workflows/suryax.yml`. A settings change: the next version in `A.loadSettings`
   (`app.js`; now 13).
2. `node --test test/*.test.js` (117 today), then the finger tests: the build's own flow first, then all (about 17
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

**Scope.** Every card in one order (fifth paper, 3.7). Parts and sizes with the drawings, the parts list in front,
where each number comes from (sixth paper, 2.3). Column distances and a blank type (3.8). App settings in five
groups (3.9). The terms. The 4-panel table offered, also in ZAM. Galvalume without the note.

**Added on 16 Dec, 01:42 (the seventh paper).** Sizes first on every card and Add kept beside Done (P7); "Add" for
"Add a block", "Hold a thing to move it" (P11). The samples and guides of that day are 6.14.3 (16 Dec, 14:45).

**From 6.14.1, to take along.**

- Every new way to change an outline asks `PL.misfit` (through `liveBlock` in `edit.js` while a finger drags,
  `B.fitCheck(w, cur, change)` for a pad: it gives the pad's `check`, the red line and the refusal). `PL.settle` finds
  where it stops.
- Left for this version: the mumty's four size cells as two rows ("Roof inside the parapet", "Walls"); the refusal of
  Copy and of the Turn knob as a line in the card in place of a toast; Stands on not offered on a wall a building
  stands against, with the reason (open point 276); wall marks by his word (open point 280).
- `RP.ui.onStack` is called when a sheet opens or closes (the wall marks use it): a card that must redraw then can too.
- Tests: the blocks of a sample plan by kind, never by id (`traps.md`); the flow `build6141` has the helpers `calm`,
  `blk(kind)`, `pick(kind)`, `type(keys)`, `note()` (the pad's red line) to copy.

**Data**

| What | Change |
|---|---|
| A type's `src` | A map from a number's path to `measured`, `drawing`, `invoice`, `photo` or `assumed`. The two ASK types: `parts.purlin.d.B` photo, `anchors.n` assumed, the rest drawing (his to confirm) |
| A set's `diag` | Optional: a diagonal measured on a built table, kept beside the one worked out |
| `TY.blank()` | A type with no numbers. `TY.ready(t)` says what is missing: frame 11, column distances, steel 5 and the base plate, one table. Not offered in Solar until ready |
| Sets | `2x2` offered in both ASK types |
| Settings | No new field. A new part `defaults` gathers what five parts hold today |

**Code**

| File | Function | Change |
|---|---|---|
| `build.js` | `B.card`, `buildingCard`, `tankCard`, `shedCard`, `ductCard`, `wallCard`, `gateCard`, `hoardingCard` | One frame for all: Head; Size in three cells; Position (From wall a, From wall b, Turned); the kind's own block under its heading; More; Turn, Copy, Delete |
| `structui.js` | `Q.type` | At the top one row a table: "8-panel table: 22 steel parts, 144 kg, 6 base plates, 24 anchors, 94 bolts". Steel as a table with a small `SA.section`. The block Column distances: front to back (the type's), front to front (each table's), back to back (follows), the diagonal worked out, a drawing of the four columns from above (new `SA.columns`). Under the name: "Complete" or "To measure: ..." from `src` |
| | `Q.part`, `Q.plate` | The drawing beside the cells: `SA.section(kind, d, { letters })`, `SA.plate`. Redrawn on every number; a letter red where `PF.problems` names it. A source mark on each cell |
| | `Q.partsList` | Share as a message or a page |
| | `Q.start` | Blank type first, then Copy of a type, From a file |
| `solarui.js` | `P.card` | A row Parts list: this plan's tables (`TY.partsList`, `K.bom`, `K.bomSum`), with blocks and concrete (blocks × 0.00875 m³) |
| `share.js` | `H.settings`, `settingsPart`, `partNow` | What we fit; A new plan starts with; Design rules; Documents; This phone |
| Text | `sunui.js`, `doc.js`, `video.js`, `solarui.js`, `engine/report.js` (`message`) | `grep -i "sun score"`: all at once |

**Words**

| Was | Is |
|---|---|
| Sun score | Solar access |
| Shade loss in a year, Generation lost to shade | Shading loss |
| 30° up, SE | 30° high · 144° SE |
| Where a taller building shades | Shade zone |
| Units a year* | Generation*, in units a year |
| (none) | Specific yield*, units per kW a year |

**Numbers.** Front to back 2,732; front to front 2,180 (6-panel), 2,320 and 2,320 (8-panel), 2,250 and 2,250
(10-panel); diagonals 3,495, 3,584, 3,539; a measured diagonal agrees within 5 (C). His new distances are typed
into these cells when he sends them. The 8-panel list: columns 3 × 1,800 and 3 × 2,400, rafters 3 × 4,000, purlins
8 × 2,470, side bracing 3 × 858, rear bracing 2 × 2,575.

**Tests.** Flow `build6142`: the same order of blocks on all twenty kinds; a part's drawing changes with a typed
number; the 8-panel list's counts; a blank type is "To put right" until complete; the five groups; the words Sun
score appear on no screen, no PDF mark and no message.

**Done when.** From a type's page every part's sizes are read without a tap and changed with one. He finds nothing
of the old words.

## 2a. 6.14.3 Samples and guides

**Scope** (16 Dec, 01:42: "great samples and guides list"; moved out of 6.14.2 on 14:45, open point 295). The samples
S1 to S8 of the seventh paper as plans of `engine/examples.js`, each with a card that says its question, its answer and
where to look (the numbers worked out by the engine when the sample is made, and tested); the guides H1 to H6 in
`guide.js`. The list is in `docs/critic-proposal.md`, section 8.

**Tests.** Each sample opens, its numbers are the engine's, its card's taps lead where they say. **Done when.** Each
sample shows something a tape and a paper sketch cannot.

## 3. 6.15.0 The architect's look, the plant real

**Scope.** Look A (sixth paper, 6): ours in colour and as made, the rest white with edge lines, a studio floor
that fades into a pale sky, the worker in colour, no windows on neighbours, shadows that touch.

**Code** (`scene.js`; the trials are `docs/prototypes/look-accuracy/look3-page.js` with the flags `modules`,
`nowin`, `massing`, `edges`, `air`, `light`, `bounce`, `lift`, and `docs/prototypes/flow-pdf/specs-look.json`, the
shots `a-above`, `a-eye-sky` and `a-parts` of board 4)

| Function | Change |
|---|---|
| `lookMats`, `blockGroup`, `details` | A building that is not ours and what stands on it: one white material, plain. `windows` and the plaster only for ours |
| `edges` | Edge lines on every building |
| `makeSky`, `skyTo` | The floor one pale tone that fades into the sky; no horizon line |
| `tableGroup`, `kitSteel` | Base plate with four anchor heads, the block, the bolts; the sections of 6.14.1 |
| `panelTex`, `lookMats` | The module: frame, cells with their true gaps, the junction box under it. A neighbour's panels grey |
| `fitShadow` | The shadow box fitted to the picture |
| `SC.shot` | For pictures only: the light gathered over 32 to 64 frames |
| `SC.quality` | A plain form of the steel (6.14's) for a slow phone |

**Tests.** The document's pictures the same twice (exists). A neighbour's material is the white one, ours is not.
The emulator logs its frame time before and after.

**Done when.** Board 4 of the sixth paper is what the phone shows, and turning the view on his phone is smooth.

## 4. 6.15.1 The quiet guide

**Changed on 16 Dec, 01:42** ("that ui that this is done and what is don'e will be there always?? that kinda
annoying"; the seventh paper, 3): **nothing about done and missing stays on the working screen.** The Next line and the
six segments below are shown only in **Guide mode** (App settings, This phone; off by default). By default: **Before you
share** (the Share tab opens with the plan's state in one card and the list a tap away; nothing blocked), **"Draft: N
numbers not measured"** under the title of the PDF's page 1 and in the message until they are typed, a count on the
Share tab's icon. Added: the facing by a chip stays to measure (measured: degrees typed, the picture from above, the
sun; the line "Approximate is fine" goes from New plan); "Nothing taller around" as an answer, the units and the shade
line marked "Nothing round the house yet" in gold until a neighbour is added or that is said; a landed number grey with
"not measured" until typed; Add, Neighbour asks the side (wall 1 to 4, or apart) and the floors; usual sizes as chips
(a tank by its litres, an AC, a water heater); Share in three groups (Send, This plan, Other); from Solar, Structure a
row Structure types that opens the type's page to read.

**Scope.** G3 to G8 of the sixth paper, 3.3, and the above. No change to the plan's data but `site.facesHow` (chip,
typed, picture, sun) and `site.open` (nothing taller around).

| Part | Where | How |
|---|---|---|
| `R.next(plan, S, res)` new | `engine/report.js` | Six steps (roof, on, around, panels, check, share), each `ok`, `todo` or `bad`, with its lines and where a tap goes (tab, thing, cell). Faults first. It replaces `checks` |
| `R.toMeasure(plan, S, res)` new | `engine/report.js` | Every number that is a default, counted (`b.how`) or traced, with its margin (`PL.HOW_ERR`). Its weight: the 21 Dec check run with the number at both ends of its margin, in the background as `A.year` |
| The Next line, the six segments | `app.js` (the top bar), CSS | The sub line under the customer's name; a 3 px line at the bar's foot. No new row |
| The Check list as steps | `share.js`, `H.checks` | |
| Type in a run, unusual numbers | `ui.js`, `pad` | `next` (the pad stays open and moves on), `usual: [low, high]` with "Unusual for ... Keep, or Change" |
| Quick start | `app.js`, `A.newPlanSheet`, `A.newPlan`; `build.js`, `B.add`, `freePlace` | Roof, edge, on the roof, each side (a neighbour with `how: 'floors'` and its gap), then the sizes that fit (`RP.layout.fitsHere`) |
| A fault said one way | every `toast(` that tells a fault | Into the card, the view and the Next line |
| The state | `R.stateOf` new; Home's rows; Arka's summary | Draft, Measured, Approved, Changed after approval |

**Tests.** Flow `build6151`: a plan of the sample house by Quick start, counted in taps; the Next line's text after
each number; the order of To measure; the unusual-number prompt; the tags.

**Done when.** A person who has not used the app makes a plan of a usual house by following the Next line alone.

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
outbox when offline), the address of the page from the build (`DESIGN_PAGE_URL`, a repository variable, written into
`config.js` as Arka's address is). The design sent: the plan without `site.mobile`, the full address, `lead`, `doc`.

**Tests.** The fake Arka of the finger tests takes the three functions; the bundle opens the sample plan in a
phone-size Chrome and draws the same picture as the app. **Done when.** He makes a link on his phone, opens it on
another phone, and sees it counted as opened.

## 5. 6.16.0 The Sun tab and accuracy

**Scope.** The Sun tab of the fifth paper (3.10), with the sun's path and the roof's sun map. The margin said. The
model: shade by half cell with the panel's wiring, the sky's light, the units from an hourly year, the facing from
the picture or the sun, What if a neighbour builds a floor.

| Part | Where |
|---|---|
| The day's facts, the four chips, At the time shown, This day, The year, By object, Months | `sunui.js` (`N.tray`, `N.slider`), `SH.daylight`, `SH.sunAt`, `SH.blocked`, `SH.blockerAt` |
| The sun's path, the sun map | `scene.js`; `SH.roofMap`; `video.js` (an option); Picture |
| Half cells and wiring | `engine/shade.js`: `samples`, `panelsShade`, `yearShade` |
| The margin | `R.toMeasure` of 6.15.1: the result at both ends, printed as a range |
| The units | A setting: 1,310 a kW as today, or the months from weather data. The data's source is open: PVGIS refused a request from this session |

**Numbers** of the sample to test against: 21 Dec sunrise 7:10, solar noon 12:16 (39.4°), sunset 17:25; solar
access 92%, lowest panel 86%; shading loss 8.2%; generation 4,160 units*, 1,195 a kW; shade free on 21 Dec 10:00 am
to 2:40 pm.

**Tests.** `accuracy2.js` as an engine test (the sun within 0.02°, the edge within 1 mm). The half-cell count beside
the six-point count on the nine examples. The Sun tab's numbers.

**Done when.** Three of his plants drawn in SuryaX give their inverter's yearly units within a margin he accepts.
Needs his data.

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

## 7. 6.17.0 Presentation

The plan as a story at the visit (B1 of 13 Dec): before and after, the sun map, the day by a slider in the
customer's hand, standing on the roof, two or three sizes side by side (B4: the plan holds up to three layouts),
then Approve the design. Its steps switched on or off in App settings. Needs 6.15.0's pictures and 6.16.0's numbers.

## 8. Later, and on hold

| What | Waits for |
|---|---|
| The design link, approve on the link, What happens next on the page | His website; Arka live |
| The agreement signed in Arka with `sign.js` | Arka's Roof design section reworked; his lawyer or CA |
| Hindi; the bill, the saving and the payback | His text; one number for the units in both apps |
| Company settings the same on every phone | Arka's side (`settings.suryax`) |
| A draft before the visit from a picture from above | His word (B9) |
| The fitting team types what was built | After the site sheet |
| Electrical layout, the Roof outline editor, the Order (PO), site-cut structures | His word |

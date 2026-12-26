# SuryaX handover: section 5 (5 of 5), the app: the redesign of 6.17.x

Part of the handover in `docs/handover/`. `CLAUDE.md` is read first and holds the map of all the files and how
to keep them. Kept in the STG project as `claude/roof-planner-handover-app-redesign.md`. Started with 6.17.0: the six
builds of the redesign (his word of 23 Dec 2026, 03:25: "build"), each under its own heading, as the screens are now.
The papers they come from: `docs/ui-redesign-proposal.md` (the eighth), `docs/solar-training-proposal.md` (the ninth),
`docs/models-proposal.md` (the tenth). Where an older file of section 5 describes a screen as it was, this file wins.

## 5. The app, feature by feature (continued)

### Solar (6.17.0): the layout without commands

**The model** (the eighth paper, rules A1 to A6). The layout is automatic: the app chooses the tables and puts each
where the system generates the most, and does so again after every change to the roof, the size, the panel, the
structure type or the orientation. There is no manual layout of the whole plan, and no button Auto layout, Best
position or Fit check.

| Rule | As built |
|---|---|
| A1 | A table moved or turned by a finger, turned 180°, or given a typed distance or azimuth is **locked** where it was put: `t.locked = 'pos'`. Only that table. A table with its own column height, civil block height, legs or its own empty slots is locked as built: `'set'` (not on the boards: without it a new layout would silently drop those settings; open point 404). `solar.mode` stays in the plan as a copy: `'hand'` while a table of ours is locked (`SO.syncMode`, called by `A.change`). A plan saved by 6.16 with the manual layout opens with every table locked `'pos'` (`PL.normalise`). |
| A2 | One **Layout** cell (`P.layoutState`, `data-lay`): `auto` "Auto · optimised" or "Auto · shadow-free alternative" (the layout has panels shaded on 21 Dec and an option weighed has none); `selected` "Selected · 12 panels (8 + 4)" (the sets are the person's: an option taken in Layout options, or tables added and deleted; open point 406); `manual` "Manual · −390 units a year*" with the lock, or "Manual · 1 table locked" while there is no gain; `short` "10 of 11 panels placed" with **Set 5.8 kW**; `unfit` "Table 2 does not fit"; `none` "No table placed" with the layout's reason under it; `busy`. The right end is the one command there is (Optimise, Set), else the link Options. |
| A3 | **Optimise** (`P.optimise`) shows only when there is a gain: `A.gainLater` works it out in the background on a copy 500 ms after a change, whenever a table is locked or does not fit (`RP.layout.best` for those tables, then the report with the shade before and after): `state.gain = { ver, ids, tables, units, dec, fit }`. `A.gainOf()`: 10 units a year or more, or fewer panels shaded on 21 Dec, or a table that does not fit would. Optimise moves the tables and releases their position locks; the tables stay what they are. A `'set'` lock stays. With no lock left the sets become the person's unless they are the ones Auto chose (the Layout cell then reads Auto again). One of several locked tables, from its card, is searched again by itself. Undo restores. |
| A4 | A size, a panel, a structure type, an orientation: the unlocked tables are laid out again, without a question (`A.change(fn, { placeAgain: true })`; `RP.layout.place` keeps every locked table and lays out the panels still wanted round them). The one question (`askLocked`, `RP.layout.lockedOver`): a locked table whose panels are more than the new size takes: "Release Table 1?", "Table 1 is locked with 8 panels. This size takes 4 panels.", Release and lay out, Cancel. As built the locked table stays whenever its panels fit the size (the paper: "if the new layout has a table of its size"; open point 405). After a hand move, a table the app placed that no longer fits is laid out again (`A.change` without `keepPanels`). |
| A5 | A size that does not fit whole is laid out as Maximum (never more than asked), so more asked never places fewer. The Layout cell says "10 of 11 panels placed"; Set 5.8 kW makes the size the panels placed (`target = { panels }`). The sizes that need more panels than the roof took are struck out in the size control (`roofCap`). Nothing is said in a message that leaves. |
| A6 | A table's card opens with the same cell, **Position** (`positionCell`), when there is something to state: "Manual · −390 units a year*" with Optimise; "Manual · placed manually" or "Locked · own settings" with **Unlock** (`P.unlock`); "Does not fit" with Optimise. A table the app placed has no cell: its head says "Fits", and the cell would push Add or remove panels out of sight, which he asked to see without a scroll on 9 Dec (open point 417). The card stays open when its table is laid out again (a new size on the card): `A.placePanels` picks the new table of the same size. |

**What the person does to the tables sets the size** (`SO.sizeFromTables`, called `follow` in `solarui.js`): Add table,
Copy, Delete, a table's size, a panel added or removed. The size becomes the panels on the roof (a size in kW stays
while the tables carry its panels) and `solar.sets` the sizes of the tables, so the next layout makes the same tables.
A site-cut system has no sets: its tables are locked as they stand. A new table (Add table, Copy, the mark of the
Irradiance map) stands at its optimised position and is not locked; with no free position it stands in the middle of
the view, locked, with the reason on its card. A size taken in Sizes that fit is locked on its roof and azimuth.

**The Solar tray** (`P.tray`, the block `.sv` in the tray; the ninth paper, section 3; 611 px of content on the
standard house against 707 px):

| Part | |
|---|---|
| "*Estimate" | At the top right (the handle of 6.17.4 takes it). |
| The result | One strip (`.sv-strip`): panels ("10 of 11" in amber when short), kWp with two decimals, units a year* (a tap: Generation, `data-gen`), solar access (amber with panels shaded on 21 Dec). |
| Surroundings | A row only while nothing is entered round the house: "Not entered · open site assumed", Enter (`data-around`). |
| System size, kW | One control of eight (`.sv-seg`, `data-kw` 2 to 10 and `max`), **Compare** beside the label. A custom size shows in the label: "System size · 5.8 kW · 10 panels". |
| Layout | The cell above. |
| The tables | A table (`.sv-tb`): Table, Panels ("3 of 4" with empty slots), Shaded, 21 Dec (amber when not 0), Generation* (the term of 6.14.2 for a label; the boards said Units a year*, open point 408). A locked table carries the lock (`data-locked`). A row opens the card. Last row: **Add table** (one tap, at the optimised position) and **Sizes that fit**. |
| Lightning arrester | One row: "1 m · Table 1, top purlin"; Add when there is none. |
| Design parameters | Four cells (`.sv-cell`, `data-cell`): Panel, Structure (the structure type; "Prefabricated kit" or "Site-cut · 2 rows · hot dip"), Orientation (Parallel to walls or True south, with the azimuth; a list of the two), Parapet clearance (This plan or Default). |
| Existing panels | Their tiles, as before, when the site has any. |

**Layout options** (`P.layoutOptions`; in place of Sets): Current first (Auto, Selected option or Manual, with its
empty slots, columns and steel), **Auto** when the layout is not the app's own (it releases every lock), the other
orientation on a house that does not face south, then the alternatives: each with its plan from above (`thumb`: the
panels shaded on 21 Dec in amber), "Shadow-free, 21 Dec" or "2 panels shaded, 21 Dec", its empty slots, columns and
steel, its units a year* and the difference to the current one. A joined table says its sets: "1 table · 12 panels
(8 + 4)". At its foot: Table sizes that fit. The options are those the layout weighed (`state.options`, kept for the
roof and size, counted in the background by `P.optionsLater`); when the layout ended at its first option, or the
sets were selected, the sheet weighs them itself (`place(..., { all: true, weigh: true })`, "Calculating alternatives").
An option taken sets `solar.sets` and lays out again.

**Size comparison** (`P.sizeComparison`; in place of the chip Other): 2 to 10 kW and Maximum, each as Auto lays it
out on this roof: Panels, Shaded, 21 Dec, Solar access, Generation*. A size that does not fit: "Does not fit · space
for 10 of 14 panels" (sizes past what the roof takes need no layout of their own). Row after row when it opens
(21 s for the eight on the standard house on the build machine, open point 409), kept in `state.sizes` until the roof
or the system changes. A row sets that size. **Custom size**: kW or Number of panels.

**Table sizes that fit** (`P.fitsHere`; was Fit check): the same sheet, by azimuth, "With the tables placed" (the
default from the tray) or "Empty roof" (from Layout options).

**Link parameters** (`main.js`, for the checks and the emulator's pictures): `sheet=options` (Layout options; `sheet=sets`
still opens it), `sheet=compare` (Size comparison), `lock=1` (the first table moved 1.6 m to the rear and locked),
`sheet=panel` and `sheet=structure` (the cells of the Solar tab). A link with `kw=` waits for its layout (up to two
minutes) before it opens a sheet.

**Terms changed with it** (the eighth paper, section 6; the ninth, 3): Optimise, optimised position; Layout options;
slots (was places); System size; Orientation and azimuth (was Facing); Parapet clearance (was Wall gap); Structure;
"Optimising position" on the pill; "Calculating layout" (was Placing the panels); Peak months, Minimum months, Monthly
generation, minimum to maximum; "Undo to restore". The Sun tab: View layers, Irradiance map, Shadow area, "30°
elevation · azimuth 144° SE", the day without "This day", Shadow-free period, Panels shaded, Average daily generation,
Annual, Shading by obstruction, No shading, Thin shadow line, Monthly generation*, Minimum and maximum, Scenario:
neighbouring building one floor higher, Shadow analysis in progress, of annual generation. The guides of How to use
were renamed where they named a command that is gone; Training (6.17.3) writes them new.

### The words and the icons (6.17.1)

The eighth paper, sections 2 and 6 (the standard for words and the table of terms); the ninth, section 4 (the icons);
boards 8 and 11. No function of the app changed: its words, its icons and how an object is shown.

**The words.** Every text of the app was read against the standard: a label is a term of the trade, a status is a
number with its unit, and no screen holds a sentence in the plain register of these notes. 464 entries, each the text
as it was and as it is, are in `docs/prototypes/words/changes-6.17.1.txt`; `docs/prototypes/words/apply.cjs` applied
them to the source, so the list and the code cannot differ (`check` says what is not applied; an entry holds the
final text, never a step towards it). **For his reading**: `docs/handover/words-6.17.1.md` and `words-6.17.1-2.md`
(494 texts in 19 groups, Was and Now; made by `apply.cjs md`, not edited by hand).

| Was | Now |
|---|---|
| Stands on; Lift above what it stands on | **Mounted on**; **Height above base** (section Mounting) |
| Keep free | **Keep-out area** |
| Make a copy (a plan); Copy (an object, a table) | **Duplicate** |
| Turn, Turned | **Rotate**, **Rotation** |
| Faces, Facing, Tilt and facing (a table, the PDF, the video) | **Azimuth**, **Tilt and azimuth** (House facing stays: it is the house's) |
| Before you share; "N numbers not measured" | **Pre-share check**; "N measurements pending" (the PDF's draft line and the message too) |
| "Not measured yet, in the order to take them" | "Pending measurements, in survey order." |
| To put right; Yes, put them back | **Issues to resolve**; **Restore defaults** |
| Empty places on a set; Wall gap | **Empty slots on a table**; **Parapet clearance** |
| Hold; type; pick; worked out; is in the way | Press and hold; enter; select; calculated; obstructs |
| "can put 2 panels in shade on 21 December" | "may shade 2 panels on 21 December" |
| The PDF's views: From the front; From the front, at an angle; From the side; From the back | Front view; Front view, oblique; Side view; Rear view |
| The video: Making the video; Make again | Rendering video; Render again |

Kept as they were: "Make" as the trade's noun (Makes, wattages and sizes); "House facing"; "Sets joined by their
purlins" (the term of 6.16.0); his standing points on page 2 of the PDF. **Not in this pass**: the Electrical layout
(`elecui.js`, `engine/elec.js`: not to start without his word), and `guide.js` and `engine/examples.js` (How to use,
the worked examples, the sample designs: 6.17.3 writes them new as Training).

**The test for the words**, `test/words171.test.js`: it reads every text in `www/js` (a string with a space in it;
comments and the app's log lines left out) against a list of phrases that are not for a screen (the app, we, you, by
hand, by itself, put, pick, typed, worked out, stands on, what if, and so on: 56 rules) and fails with the file and the
text. `WORDS=1 node test/words171.test.js` prints them. Two texts are exempt as his own (`OWN`). A second test
checks that the named terms are on the screens. A new text that fails is reworded, not exempted.

**The icons.** One family: Material Symbols Rounded, weight 500 (Google, Apache License 2.0). `tools/icons.mjs` copies
the paths of the icons the app uses from the npm package `@material-symbols/svg-500` (0.51.0) into `www/js/icons.js`:
no font in the app, no network call. `RP.icons = { ms, tr, as }`: `ms` 69 symbols (11 with their filled form), `tr`
eight trade icons drawn on the family's grid (plan, structure, irradiance, sunpath, table, keepout, arrester, wall),
`as` the old names that point to one of them (wand is route now; no wand, no sparkle in the app). `icon(name, size,
strokeWidth, fill)` and `ic(...)` in `ui.js` as before, with `fill` for the filled form; a name that is no icon draws
the info symbol and is kept in `RP.ui.iconMiss` (the finger flow checks that it is empty). A new icon: add its name
to `SET` in `tools/icons.mjs` and run the script (its head says how). Filled forms mark a state: the selected tab,
the status on the pill (alert, info, done), a locked table. Icons were removed from choices among like things (the
options of a list all had the same icon); App settings and the menus keep theirs.

**The view's tools are one bar** (`#viewBar.vbar`, top right, 58 px wide, 50 px a tool): **3D** (`#btnFit`), **Plan**
(`#btnTop`), **Structure** (`#btnSteel`), **Irradiance** (`#btnMap`), each with its name. 3D and Plan are the two
views (`viewBar()` in `app.js` marks the one shown); Structure and Irradiance are layers and are marked with either.
The pad at the foot is **Rotate view**. A move or rotate handle is placed beside the bar, never under it (`handle()`
in `edit.js`). **The tabs** show the selected one with its icon filled.

**Objects by their picture.** Each kind of object is shown by a picture of its own 3D model, made by the app:
`SC.thumbOf(W, ids, px, opt)` in `scene.js` draws the named blocks of a small plan of their own into a picture (its
own scene and lights, a clear ground, 168 px), and `www/js/thumbs.js` (`RP.thumbs`) keeps them: in memory and in
`localStorage['suryax.thumbs']`, for the version and build that made them, so a new build draws them again and the
pictures follow the models. `RP.thumbs.el(kind, size)` gives the element: the picture, or the kind's icon until the
picture is drawn (one a frame, never while the app lays out or films). `RP.thumbs.warm()` asks for all of them 3 s
after a plan opens. No picture file is in the repository. Where: **the Add sheet** (`.adds`, four tiles in a row,
`button.adt[data-kind]`, 28 kinds in House, On the roof, Surroundings, Solar; proposed and existing panels by an
icon), **the tiles of Build** (36 px), **a card's head** (38 px).

**Also**: the Height cell of a building says its floors beside the label ("Height · G+1") and the mm alone as its
value (both did not fit a cell at 360 px); the small line under a choice in a card (the three sizes of Standard
size) shrinks until it fits, to 9.5 px, in place of being cut (`fitLabels` in `ui.js`); **Open-source licences** at the foot of App settings (`H.licences`:
Material Symbols with the Apache licence, three.js with the MIT licence, both texts in `www/licences/`; Inter by its
licence's name). **Link parameters**: `sheet=licences`; `sheet=add` asks for the pictures at once.


### Models 1 (6.17.2)

The tenth paper (`docs/models-proposal.md`): M1 to M7 and M15. Drawing only: no size, no shade and no unit changes
with any of it (`test/models172.test.js` says so for what the plan keeps; the flow `build6172` for the result).

| Model | As built (`scene.js`) |
|---|---|
| Tree: round, tall, wide | `leafy()`: cards of leaves (one cut-out picture of six greens, `leafTex`) on the outline the engine shades with, the middle of each card inside it; a dark core inside (0.6 of the outline, 0.42 for a thin crown); five branches. As many cards as cover the crown's surface about four deep (260 to 1,500). The leaves throw shade through their gaps and take none. **3D quality Fast: the plain crown of before.** |
| Palm | `palmFronds()`: eighteen fronds with their leaflets (`frondTex`), every third one upright. Fast: the eleven plain strips of before. |
| Water heater | `heater()`: an insulated tank along the long side away from the south, evacuated tubes at 115 mm down from it (their number follows the typed length: 15 on 2,000 mm), a stand of angle. Four meshes. |
| Dish | `dishModel()`: an offset dish on its mast, the arm and the LNB, aimed at azimuth 150 and 38 up (for the eye). |
| AC | `acGuard()`: three rings, four wires and the hub over the fan. |
| Pole | A street light on an arm 1.6 m below the top, on the side away from our house (a pole over 4 m, which had its cross arm and insulators already). |
| Road | `roadGroup()`: along each wall of the house that the plan says has a road: 6 m wide, 1.5 m off the buildings on that side, its two edges and a broken centre line; where two roads meet, the lines stop. The scene's group `road`; nothing casts from it and the engine does not know it. |
| Wall colour | `wallsOf()`: Cream (as every plan before), White, Light yellow, Peach, Grey (`PL.WALL_COLOURS`), one for the whole house; the band, the plinth and the coping are tones of it. |

**In the plan.** `site.sides = [{ wall, kind }]`, kind road, open or building (`PL.setSide`, `PL.sideOf`): written by
Quick start's question for each wall ("adjoining site": Open plot, Road, Building) and by the house's card. Only a
road is drawn. `b.wall` on the house block (absent: cream). A cleared site loses its sides. A plan made before has
neither and draws as before.

**On the screens.** The house's card, after Roof finish: **Wall colour** (a list of five, each shown as itself:
`pick` takes `swatch` on an option) and **Adjoining road** ("None", "Wall 1", "Walls 1, 2"; its sheet has a chip
for each wall, "Wall 1 · S (front)"). Quick start's question reads as before; its answer is kept now.

**Look A holds**: on a neighbour the new models are white as the rest; a tree keeps its green. A part made of thin
round bars carries no edge lines (`userData.soft`). The contact shade round the heater's foot is gone.

**Cost**: the sample site is 179 meshes and 33,254 triangles (the parts of an object are merged by material). Not
measured on a phone (open points 395, 432). **The pictures of the kinds** follow the models: drawn again after the
update, and when 3D quality changes.

**Link parameters**: `road=1` or `road=1%2C2` (the walls with a road; a comma is written `%2C`), `wall=peach`, `view=street` (from the street at
the front left), `sheet=wallcolour`, `sheet=road`.

### Training (6.17.3)

The ninth paper, section 5 (boards 12 and 13). **Training** is in Home's menu and in a plan's menu, in place of How to
use and Sample site. How to use, its eight guides, the eight sample designs S1 to S8, the nine worked examples and the
sample site are gone as screens and as names (`www/js/guide.js` is removed).

**One sheet, two lists** (`www/js/trainui.js`, `RP.trainui.open(at)`; at: `plans`, `guides`, or a level):

| | |
|---|---|
| **Sample plans** | Nine, in three levels of three (**Basic**, **Intermediate**, **Advanced**; a chip for each with its count, one level on the screen at a time). A card: the picture of the plan's 3D model, its name and size, the plot and the floors, the site in a line, panels and units a year*, and what the plan shows. Under the list the estimate note with the units per kW the numbers were counted with. |
| **Guides** | Six: First design, step by step; Site measurement; Building orientation; Layout and fit; Shadow analysis; 3D view. Each one screen: its drawings, then numbered points under a few heads, **All guides** at its foot. |

**The nine plans** (`www/js/engine/training.js`, `RP.training`: `LEVELS`, `PLANS`, `ids`, `info`, `build`, `facts`): each a
household of Agra built as plan data, with a road at its front and a wall colour. Basic: Independent house 3 kW, Row
house 2 kW, Corner house 5 kW. Intermediate: Obstructed roof 4 kW, Roof in daily use 5 kW, Taller neighbour 3 kW.
Advanced: Seasonal shade 6 kW, Extension of an existing plant 3 + 2 kW, Two roof levels 10 kW. A sample plan is a
finished survey: every size, height and position counts as measured, so its design PDF is no draft; on Obstructed
roof alone the heights of the two neighbours were counted by floors (its exercise is Pending measurements).

**No number on a card is typed.** `node tools/training.mjs` lays every plan out with the engine and the default
settings and writes `www/js/engine/training-data.js` (`RP.trainingData`: `unitsPerKwp`, and for each plan its tables
and `panels`, `kwp`, `units`, `access`, `dec`, `sizes`, `roofs`, `fit`). A sample plan opens with those tables in
place (no layout runs on opening). `test/training173.test.js` lays every plan out again and fails when the file
differs: after a change of the engine, of the default panel or structure, or of a plan, run the tool again. `node
tools/training.mjs md` writes `docs/handover/training-6.17.3.md`, the plans and the guides word for word, for reading.

**The picture of a plan** is drawn by the app when its card is first shown (`RP.scene.thumbOf` with `tables`, `plan`
and `fromY`: the whole site, fitted to the roof of the house and what stands on it, 28° from the front left, 42°
down, 320 px), one after another, and kept for the build in memory and on the phone (`localStorage`,
`suryax.trainpics`, about 120 KB for the nine; drawn again when 3D quality changes). No picture file.

**A plan opened** (`RP.trainui.plan(id)`): unsaved, as a plan of its own (`A.openTemp`, `state.temp.kind` is
`training`; the other kinds are gone). The top bar carries its name ("Taller neighbour, 3 kW") and "Sample plan · Not
saved". Its **brief** opens over the tray (`RP.trainui.brief()`):

| | |
|---|---|
| **Site** | Read from the plan, as an executive notes it: Roof (size inside the parapet, floors), a part floor, Roof edge, House facing with the road, Rooftop objects, Existing panels, Surroundings (each kind once, with its floors or height and its number). |
| **Design** | The result of the plan as it is now, not the card's: System, Generation*, Solar access, Panels shaded on 21 Dec, and the estimate note with this phone's units per kW. |
| **Exercises** | Two a plan. Each opens the one screen it needs (Size comparison, the design document, Table sizes that fit, Orientation, Layout options, the card of the water heater, To measure, Structure at Column height, Parts list, the Irradiance map, Scenario, the Sun tab, the card of a table) and is ticked from then on, for the session ("1 of 2 done"). |
| Foot | **Duplicate as a new plan** (a copy in the plan list, named "Sample plan: Row house, 2 kW") and **View the plan**. |

The name at the top reopens the brief; the plan's menu has **Duplicate as a new plan**, **Brief**, **Training** and the
outputs. Back twice leaves the plan for what was open before, with Training over it at the plan's level. A sample
plan is never saved, synced or copied to the SuryaX folder.

**The guides** are written new in the standard for words, each name in bold being the name its screen carries
(`GUIDES` in `trainui.js`). Their drawings are those of How to use with their labels put into the standard: the site
sketch of the sample plan Independent house (`RP.doc.sketch`, which now writes a rectangle by its front wall and one
side wall), the measuring sequence, the sight line of a height, distance and direction, the house facing and the sun
path. Two are calculated when the guide opens: **Layout and fit** shows the Irradiance map of the sample plan Taller
neighbour with the table at its optimised position, **Shadow analysis** the annual chart of the sample plan Seasonal
shade. The cards of a tree, a pole and a tower link to Site measurement at its part on the surroundings
(`RP.trainui.measure()`).

**The plans of the checks.** `www/js/engine/examples.js` stays in the app: the engine tests and the finger tests are
written on the numbers of its plans, and the emulator's pictures open them by link (`example=`). No screen lists
them (open point 442).

**Link parameters**: `sheet=training` (the sample plans; `training-guides`, `training-intermediate`,
`training-advanced`), `sheet=train-<id>` (a sample plan with its brief: b1 to b3, i1 to i3, a1 to a3),
`sheet=howto-<id>` (a guide: first, measure, facing, layout, shade, view). Gone: `sheet=guide`, `guide-<id>`,
`samples`, `sample-<id>`.

### The larger 3D view and the measurement run (6.17.4)

The eighth paper, section 5, C and D (boards 5 and 6; findings F8 to F10).

**The tray has a handle and two positions** (`app.js`: `trayTo`, `trayDraw`, `A.trayLow(v)`; `index.html`:
`#trayHandle`, `#trayStrip`, `#trayNote`; `app.css`: `.tray-h`, `.tray-strip`, `#edit.low`).

| | |
|---|---|
| Raised | The tray of the tab, or the card of what is selected, as before. The handle (16 px) is taken out of the tray's own height: the 3D view keeps the height it had (396 px of 826). |
| Lowered | One line, the results (`RP.solarui.strip()`: panels, kWp, units a year*, solar access), the same in every tab, with "*Estimate" on the handle's line. The view has the rest (639 px of 826). The line is drawn again with every result, so it follows a table that was moved when the finger lifts. |
| The handle | A tap changes the position; a drag down lowers, a drag up raises (the position changes when the finger lifts: the tray does not follow the finger, open point 455). Nothing while a mode works in the tray (Trace, Draw). Its name for a screen reader: Collapse, Expand. |
| Raised by | A tab (also the tab that is open); a mode; a card asked for from a list, a pill or a step (`A.select(sel)`); the number pad; a plan opened. **Not by a tap on the model** (`A.select(sel, { view: true })`: `edit.js`, the mark of the Irradiance map): board 5, a table is selected and moved with the whole roof in view. |
| The camera | `CAM.window(a0, h0)` (`camera.js`), called after the view was sized again. **It never turns.** In the instant the window changes, the camera stands where the picture stays as it was: what it looks at keeps its size and its place from the top of the window. From there it eases, 420 ms: a view that stands where a fit put it (`CAM.atFit()`: 3D, Plan, a plan opened, no finger since) to that fit in the new window in the direction it has (the fit function takes it: `make(keep)`, `VW.kept` in `views.js`); a view the person set to the middle of the new window, the same width of the site across. Lowered and raised again, the view is back where it was. Never while a finger is on the view. |

**The number pad** (`ui.js`, `pad(o)`; the sheet's class `kpad`, and `run` in a run). As high as the tray and the tabs
together (its least height is set from the view's foot, so the tray's handle never shows above it) with a clear
backdrop: **the 3D view keeps its whole window while a number is entered** (the pad covered 603 px of 826; now 380).
Its head is the title and one line. Then the number with its conversion and, at its right, Measure with the phone (a
button with the camera) and the units. Chips; the chips of the floors take the floor height as their last cell
("Floor 3,200", `link.short`). Keys: the digits, backspace, **00** (for mm and whole numbers), Done two keys wide.
With a lowered tray the pad raises it first.

**The dimension on the model** (`o.dim`: a function giving `{ a, b, frame, wall }` in mm; `RP.edit.dim(d)` in
`edit.js`): a line with end ticks between the two ends of what is being entered, the number on it as it stands on the
pad (red when the pad refuses it). A distance from a wall also draws that wall with its number (From wall 3), so the
wall is known at a distance of 0 too. When an end is out of sight, under the view's bar or under the buttons at the
foot, the view glides to it at the angle it has (and looks again once it stands). While a dimension is drawn the
thing's handles and wall numbers are off the model. The dimensions (`build.js`): `dimSide`, `dimHeight`, `dimDia`,
`dimDist` (on a roof just over the roof; a building beside the house at the top of the lower of the two), `dimGap`.

**The measurement run** (`build.js`: `runOf(steps, o)`, `measureSteps(list)`, `B.runMeasure(list)`). To measure has
**Start · 23 measurements** (the count of the Share tab). Every pending number then opens on its pad, in the order of
the list:

| | |
|---|---|
| Head | The number's name as To measure names it ("Gap from Neighbour 2 to the house", "From wall 3 to the mumty") and "2 of 23 · not measured, ±1,000 mm". The pad's own line of words shows only for a number that has no dimension to draw. |
| Keys (board 6) | **Skip** (the number stays as it is, the next opens); **Next**, two rows high, with the name of the number that follows (the number on the pad is kept, typed or as shown, and counts as measured); **Done** (kept, the run ends); 0 and 00. On the last number the tall key is Done and there is no second one. Feet and inches: one key, the feet mark first and the half inch once the feet are marked. A chip (G+3, Usual 650) is kept and the run goes on. |
| Not on a pad | House facing and the direction of a thing around the house open their own sheets, with Skip. A phone tool opened from a step (height, compass, the facing by the sun) goes on to the next number with its result, and brings the step back when it is closed without one (`onCancel` in `tools.js`). Not in a run: the surroundings not entered (a question, no number), a roof edge that differs wall by wall (its card). |
| Ending | The cross or Back ends the run and keeps nothing of the number on the pad. A touch on the model does not close a pad of a run (it closes a pad that stands alone). A message says what was done: "3 measurements entered, 1 skipped." ("None pending." when nothing is left and nothing was skipped). Gone through to its end, nothing stays selected and the view goes back to the whole roof; ended on the way, the thing in hand stays selected with its card. |
| After Add | The numbers of a new thing (6.15.1) run through the same mechanism: "1 of 5", "Length of AC 2", Skip, Next, Done. |

**Link parameters**: `tray=low` (the tray lowered), `sheet=run` (the measurement run started). Emulator screens 66 to
68.

### Home by today's visits (6.17.5)

The eighth paper, section 5 E (board 7: its first two phones, and the group Pending setup of its third). The last
build of the run.

**Site visits today**, first on Home (`app.js`: `drawVisits`; `arka.js`: `K.visitsToday(cached)`, `K.startFor(l)`).
The leads of the person whose visit is today (`visit_today` of `suryax_leads`) and the technical surveys asked of
this person for today (`survey_at`), by time. The day stands at the head of the group.

| | |
|---|---|
| A row | The time, the name, "AG1042 · Kamla Nagar" (a survey adds "· Survey"; a lead with a plan on the phone adds that plan's status) and one button. |
| **Start plan** | No plan of this lead on the phone: the New plan form of that lead, filled from Arka, as New plan, Select lead and the lead did in two more taps. A lead with plans in Arka made on another phone offers them first, as before. |
| **Open plan** | The newest plan of the lead on this phone. |
| Without a network | The list of leads the app keeps (`arka.leads`, since 6.0) is shown at once, with "Offline. Site visits as of 23 Dec, 9:12 am." With a network the kept list shows while Arka is asked, then Arka's answer. Arka is asked once a minute at most (Home is drawn again with every sync). |
| No visit today | The group is not shown. Without Arka's address in the build (a computer) it never is. |

**Plans, each with its status** (`A.planStatus(r)`, from the plan's last save): **Draft** with "9 pending" (the count of
To measure), **Ready** (measured whole, with its day), **Shared** (its design PDF went out as the plan stands, with
that day); Approved and Changed after approval wait for 6.16.1. The head of the list carries the count ("Plans by lead
· 4 on this phone"; "Plans" when no plan is on a lead). The grouping by lead of 6.11 is as it was; a row under
"Plans not linked to a lead" no longer repeats the tag Not linked. On a narrow phone a visit's second line takes two
lines, so that the button keeps its width.

**The mark Shared** (`doc.js`, `sharePdf`): `plan.shared = { at, of }`, `of` being the plan's own stamp (`updated`) when
the PDF went to the phone's share sheet. A row is Shared while `shared.of` is the plan's stamp: any change of the plan
makes it Ready (or Draft) again. The mark is the phone's own: it is left out of what goes to Arka (`bodyOf`), so
sharing makes no new version of the plan there.

**App settings, Pending setup** (`share.js`: `H.pendingSetup()`), first on the sheet while something is not set, with
the count ("2 items"); a row opens its page. **Column spacing**: "Supplier values in use. Company values not
confirmed.", while the default structure type carries its supplier's values and nobody confirmed them; the Column
spacing page has **Confirm ASK's values** then (`S.spacingOk`), and a changed value ends it as well. **Design page
address**: "Not set. Required for the design link." Not built (open point 373, the Arka thread): the company's
settings from Arka, the row "Company settings · Synced with Arka", the mark Company on a group.


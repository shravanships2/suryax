# SuryaX handover: section 5 (7 of 7), the eleventh paper as built: 6.18.0 to 6.18.2

Part of the handover in `docs/handover/`. `CLAUDE.md` is read first and holds the map of all the files and how
to keep them. Kept in the STG project as `claude/roof-planner-handover-app-home.md`. Started with 6.18.0: the builds
of the eleventh paper (`docs/home-structures-proposal.md`; his word of 23 Dec, 14:40, `decisions-3.md`), each under a
heading of its own. Where an older file of section 5 describes a screen as it was, this file wins.

## 6.18.0: structures by their height, availability, existing panels, the icons of the tabs

### A structure's name (the paper's section 2)

**The rule.** A structure is named as the trade asks for it, its height first: the front column by the rear column
in feet, then the coating. `RP.types` (`engine/types.js`):

| What | Function | Result |
|---|---|---|
| A height in feet, to the half foot | `heightText(front, back)` | 1,800 and 2,400 mm: `6 × 8 ft`; 2,286 and 2,743: `7½ × 9 ft` |
| The product (a supplier's kit at one height) | `productOf(type)` | `ASK 6 × 8 ft` |
| A type's generated name | `madeName(type)`, `nameOf(type)` | `ASK 6 × 8 ft · HDG`, `ASK 6 × 8 ft · ZAM` (a name someone entered stays: `type.named`) |
| The coating short | `COATS[k].abbr` | HDG, ZAM, Galvalume, Pre-GI, Aluminium, Painted (`short`, "Hot dip", stays for a part's coating) |
| A site-cut structure | `siteName({ front, back })` | `Site-cut 6 × 8 ft` (`SO.STRUCTURES` carry these labels) |
| The group | `groupOf(front)`, `GROUPS` | Elevated (the front column 1,500 mm and more, `ELEVATED`), Low; Site-cut is the third |
| The types as a list shows them | `products(S, only)` | By group, then height; the coatings of one product together; a type with an entered name a row of its own |
| A plan's structure | `ofPlan(plan, S)` | `name`, `group`, `front`, `back`, `short`, `named` beside what it had |
| A plan's copy of its type | `kitName(kit, set)`, `kitInfo` | Named by today's rule from the copy's own columns |
| A document's line | `docText(plan, S)` | `ASK prefabricated kit, elevated, 6 × 8 ft, hot-dip galvanised`; `Site-cut structure, elevated, 6 × 8 ft, GI`; a named type: `Prefabricated kit, <name>` |

**A plan made before keeps its copy** (`plan.solar.kit`), and that copy carries the name of its day ("ASK 150 Hot
dip", in `kit.label`, `kit.type.name` and `kit.sets[...].label`). Nothing in a plan is changed: `kitInfo` reads the
copy and, where the old name is the generated one (it ends in the column's depth and the coating's short), makes it
again from the copy's columns; a name that was entered ("ASK 150 Hot dip (copy)") stays. From 6.18.0 a copy says
which it is (`kit.type.named`, `kit.type.short`). **A name is not a number**: `sameKit` leaves the names out, so no
plan is told that its type has changed because the rule of naming did.

**Where the names stand**: the Solar tab's Structure cell, Size comparison's head, the Parts list's head, the type's
page and card, Defaults for new plans, the design PDF's Structure line and Project details (`doc.js`,
`structureText`: `docText` and, as before, the tables and the column heights in mm), the summary text of a plan
(`report.js`).

### Availability

Three states, `STOCK`: **In stock**, **To order**, **Not offered**. A plan offers what is In stock, and what is To
order with its mark; Not offered is not listed, except on a plan that has it.

| On | Kept in | Default | Read by |
|---|---|---|---|
| A structure type | `type.stock` | In stock (a type without the field too) | `stockOf(type)` |
| Each site-cut size | `S.siteCut[key]` | Not offered, all five | `siteStock(S, key)` |
| The column extension | `S.colExt` | To order | `extStock(S)` |

Settings version 16: a phone whose structure of new plans was site-cut keeps that size In stock. The type of new
plans (`defaultType`) is one that is offered; with nothing offered it stays the type that was chosen. Set in App
settings by anyone until Owner and Staff are built (6.18.3).

### App settings, Structure types (`structui.js`, `Q.list`)

By group: **Elevated** (and **Low** when a type is low), each type a card: its name, "Columns 1,800 / 2,400 mm",
"Column section C 150×60×15×2", its tables, and the pills In stock (or To order, Not offered), Default, Issues to
resolve. New structure type. **Site-cut**, "Cut on site": the five sizes, each with its columns in mm and its
availability; a tap opens Availability (In stock: Offered in every plan; To order: Offered in a plan, marked To
order; Not offered: Not listed in a plan). **Columns**: Column extension with its availability. Defaults for new
plans. A type's page: the availability as its first pill and as the first row of Other; its head says its group;
Set as default only for a type that is offered.

### Solar, Structure (`solarui.js`, `structureSheet`)

The chips Prefab kit, Raised 4 × 6 ... are gone. By group, **one row a product**: "ASK 6 × 8 ft", "Columns 1,800 /
2,400 mm", "Column section ...", its tables; at its right **the coatings as a choice** (HDG, ZAM: `.st-coat`, each
a type) and the availability of the one shown. A tap on a coating takes that type; a tap on the row of another
product takes it in the coating the plan has. A plan whose type is not in App settings now (or not offered there):
"Structure of this plan" first, with its own name. **Site-cut**: a chip for each size that is offered (" · to
order" where it is), and this plan's own when the plan is site-cut. Then as before: the type's page, Foot of the
columns, the civil block, Columns.

**Column extension** is the name of what was Column height adjustment (longer columns than the kit's; a minus value
still shortens them): the row in Solar, Structure with its availability under its name; the pad's title; a table's
own (the card's Column height cell, "Kit columns" where it said Standard); the fix on a table that is too low
("Column extension +600 mm"); Defaults for new plans. Where it is Not offered, the rows and the fix show only on a
plan or a table that has one. Training says "column extension +900 mm". No screen says raised or standard of a
column now.

### Existing panels on the customer's own house (the paper's section 5; `scene.js`)

A table that is not ours and stands on a building of the customer's own (`g.surf.own`) is drawn **as panels**: the
look `{ frame: 'silver', rear: 'white', cells: 'poly', rows: 12 }` (`panelTex`: full cells of blue polycrystalline
silicon, wider gaps, three busbars a cell), on plain grey steel. It carries a thin dark-blue outline round its glass
(`existingMark`, a line loop with `userData.part` 'mark'), and **in the Plan view a tag, "Existing · 6 panels"**
(a sprite; `draw()` shows it only while the view is flat and sizes it from the height of the view, since a sprite's
fixed size does not hold under the plan's camera). A neighbour's existing panels stay one quiet grey. No tag in a
picture of the document or in the video (`SC.shot`, the video's `draw`); a table rebuilt while a finger moves it has
neither outline nor tag until the next full build. The PDF's roof page names the row "Existing · 6 panels".

### The icons of the tabs (the paper's section 7, style D)

`RP.icons.tt` (made by `tools/icons.mjs`, `TABS`): the inner markup of five icons on the 24 grid, **two-tone**: an
outline with a light fill of the same colour (`fill-opacity` .26). Build: a flat-roofed house with its mumty; Solar:
a module at its tilt with its cells; Sun: the sun; Electrical (a bolt) and Share (three nodes) drawn the same way.
`RP.ui.tabIcon(key, size)` draws one (`svg.ic.tt`); the tab bar has one drawing a tab, 26 px, grey while off and
green while on (the outline and filled pair of 6.17.1 is gone from the bar).

### For checks and pictures

`index.html?demo=1&sheet=train-a2&brief=0` opens a sample plan without its brief (`&view=top` after it: the Plan
view). Emulator screens 69 and 70. Engine: `test/names180.test.js` (5 tests). Fingers: flow `build6180` (23 checks;
`FINGERS_SHOTS` saves the existing panels in the Plan view and in 3D); the tab icons in `build6171`.

## 6.18.1: Home and motion

### Home (`www/js/home.js`, `RP.home`; the paper's section 3)

`A.drawHome()` is `RP.home.draw()`. One screen, top to bottom:

| Part | What | Code |
|---|---|---|
| Head | The logo (`#homeLogo`). With an Arka login: the sync state as one icon (`#homeSync`: Synced, Sync pending, Sync failed; a tap says it in a line) and the person's initials (`#homeMenu`, `.hm-me`), which open the menu. Without a login: the menu's three dots as before | `head()`, `RP.arka.homeSync()` |
| The menu | Under the person's name: Plans in Arka, Import a plan file, Training, App settings, and **Log out** (it stays in App settings, Device, too) | `share.js`, `H.homeMenu` |
| Greeting | "Good afternoon, Rajkumar" (morning to 12, afternoon to 5, then evening; the first name from Arka, else the name of App settings, else none) and under it the day and the count: "Wed, 23 Dec · 2 site visits today". By the phone's own clock, as today's visits are | `greeting()`, `HM.visits(n)` called from `drawVisits` |
| **Sun today** | "Sun today · Agra" and "Altitude now 31°" (at night "Below the horizon"); the sun's path as an arc, sunrise and sunset at its ends, solar noon marked, the sun where it stands; "Sunrise 7:04 am · Solar noon 12:17 pm · Sunset 5:30 pm". The place is that of App settings, by its own clock | `HM.sunNow()`, `RP.sun.day(loc, y, m, d)` (new in the engine), `arcSvg`, `sunCard` |
| Today | The site visits of 6.17.5, under the head "Today" with their count ("Site visits today" before) | `app.js`, `drawVisits` |
| **Plans** | The head with "7 of 7" (shown of all); **Search plans** (`#homeSearch`: the customer, the plan's own name, the lead's code and name, the address, the phone; every word typed must be found); **filters with their counts**: All, Draft, Ready, Shared, and Not linked where the build has Arka's address; one list, the newest change first | `plans()`, `matcher`, `FILTERS` |
| A plan's row | **The picture of its own 3D model**, the customer's name, "AG1042 · Kamla Nagar · 5.22 kWp" (a plan's own name first where it has one; the line takes a second line on a narrow phone), the status with its day or "5 pending", the sync tag where one is due, the menu | `row()`, `pic()` |
| A lead with several plans | With All and no search: **one row** (the newest plan's picture, the lead's name, "AG1031 · Dayal Bagh · 2 plans") that opens to its plans, the first made first, and to "New plan for this lead". Under a filter or a search every plan is a row of its own | `.c.leadh`, `open` |
| Foot | New plan, as before | |

What the person set (the words searched, the filter, the leads opened) is kept while the app runs; Home is drawn
again with every sync and the search field keeps its focus and its caret. A filter changes the list with a 150 ms
fade. Nothing found: "No matching plans".

**The pictures** are made one at a time while Home is shown and nothing else works (`picStep`): the plan is loaded,
`R.evaluate`d and drawn by `RP.scene.thumbOf` as the cards of Training are (from the front left, 42° down, 132 px),
and kept in `localStorage` (`suryax.home.pics`: `[updated, url]` a plan), so a plan that changed gets a new picture
and a plan that is gone loses its own. **The 3D drawing is started on Home for the first picture**
(`A.sceneStart()`, which a plan's opening calls too): before, it began with the first plan opened.

### Motion (`www/js/motion.js`, `RP.motion`; the paper's section 8)

One set of rules: 150 to 300 ms for a change on a screen, one easing (`M.EASE`), nothing loops unless work is
running, a tap interrupts, and the phone's Reduce motion setting switches all of it off (`M.calm()`).

- **The opening**, on a cold start only. `#splash` (in `index.html`) covers the app from the first paint.
  `M.opening.start({ skip, logo })` is called in `boot` once the settings are read: the ST Green logo with its sun
  and its two words each a shape (`RP.logo`, `www/js/logo.js`, made from `www/img/stg-logo.svg` by `tools/logo.mjs`):
  the sun rises into its place while "ST" and "GREEN" come up (0.72 s); a company logo of its own comes up as one
  picture. `M.opening.reveal()`, when the first screen stands and 0.9 s have passed: the logo moves to the logo in
  the head of Home (or of the login) and the screen comes in under it (0.46 s); then the sun of Sun today moves from
  sunrise to where it stands (`HM.arcPlay()`, 0.7 s). Another first screen (a plan left open): the cover fades. A tap
  ends it at once; the cover takes no tap from the screen under it. Not played for `demo=1`, `opening=0`, or with
  Reduce motion on.
- **Work in progress**: `M.work({ size, stage, text, share })` gives `{ el, set(stage, text, share), done(text) }`.
  The mark is the outline of what is being made: **roof** (the model, a layout), **sun** (shade), **page** (a
  document), **film** (a video); each 72 points on rays from the middle, so one becomes the next point by point
  (0.3 s). While work runs a short stroke runs round the outline; inside it the stage's detail; `done()` puts a tick
  there. A bar under the words where the share done is known. `M.mark(stage, text)` is the small mark for a line.

| Where | Stages and words |
|---|---|
| The design document's viewer (`.docv-work`; `D.build` tells its stage through `o.stage`) | sun "Calculating annual shade"; roof "Rendering the model"; page "Composing pages · 3 of 12" with the bar; "Design document ready" with the tick, then the line gives its place to the pages |
| The video | roof beside "Rendering video" and its percent; film while "Adding music" or "Encoding video" |
| The pill on the 3D view, Layout options, Training | The small mark with the words ("Calculating layout", "Calculating layout options", "Calculating alternatives") in place of the spinner |

### For checks and pictures

`index.html?opening=0`: no opening. Engine: `test/home181.test.js` (3: the sun's day over Agra, a polar place, the
logo's parts against the logo file and the page's script order). Fingers: flow `build6181` (Home without Arka, the
pictures, the mark, the viewer's stages, the opening and a tap, Reduce motion; `FINGERS_SHOTS` saves Home), and in
`build6175` the head with the person, the greeting with the count, Today, the menu with Log out, Not linked as a
filter.

## 6.18.2: objects and Mounting

The paper's section 6 (his word of 23 Dec, 14:03: "go through the list of objects ... what could be there commonly on
indian roofs that could be important and can come in use"). Nothing of a plan made before changes but one name:
**Pots is Planters**.

### The Add sheet (`build.js`, `GROUPS`, `B.GROUPS`)

Six heads in place of four. What stands on a roof is in three groups, by what it is there for:

| Group | Tiles |
|---|---|
| House | Floor, Part floor, Wall, Chajja, Balcony, Double gate, Single door gate |
| **Rooftop structures** | Mumty, Room, **Lift room**, Tin shed, Duct (tattar), **Column stub** |
| **Rooftop services** | Tank, Tank on a stand, **Masonry tank**, Water heater, AC, **Desert cooler**, Dish, **Vent pipe**, **Antenna mast**, **Pipe run**, **Rainwater outlet** |
| **Use of the roof** | Keep-out area, **Walkway**, Planters, Other object |
| Surroundings | Neighbour, Neighbour with mumty, Tree, Mobile tower, Pole, **Overhead power line**, Overhead tank, Hoarding |
| Solar | Proposed panels, Existing panels |

38 tiles, 36 by the picture of their own model (`thumbs.js`). Mumty and Room moved from House to Rooftop structures.

### The new kinds (`engine/plan.js`, `KINDS`)

| Kind | Key | Shape and usual size, mm | What the engine does with it | Model (`scene.js`) |
|---|---|---|---|---|
| Desert cooler | `cooler` | prism 900 × 900 × 1,000 | An object: shade, room, the fit | `coolerModel`: the body on a stand, louvred pads on three sides, the fan's outlet on the fourth |
| Vent pipe | `vent` | round, ⌀ 110, 1,500 high | An object: a thin shadow, no civil block on it | `ventModel`: a galvanised pipe with a cowl; from ⌀ 200 a masonry chimney with a cap |
| Antenna mast | `mast` | round, ⌀ 50, 3,000 high | An object: a thin shadow | `mastModel`: a pole on its foot, an aerial at its top |
| Pipe run | `piperun` | prism 3,000 × 150 × 150 | An object 150 high: an elevated table passes over it, no civil block stands on it | `pipeRunModel`: the pipe on a support every 1.5 m or so |
| Rainwater outlet | `outlet` | round, ⌀ 150, 20 high, `keep: 300` | **A civil block keeps 300 mm from its rim** (below) | `outletModel`: a grating flush with the roof; in the working view a red ring at 300 |
| Column stub | `stub` | prism 300 × 300 × 900 | An object | `stubModel`: concrete to 62% of its height, four bars above |
| Walkway | `walk` | zone 4,000 × 600 | A keep-out area with a name of its own: no table over it | as a keep-out area |
| Overhead power line | `powerline` | prism 12,000 × 1,000 × 100, `lift: 6000`, around | **No table under it or inside its clearance** (below). Takes no room (`soft`), throws no shade (`shade.js`, `casters`), is nothing a block stands on (`solar.js`, `obstacles`) | `powerLineModel`: the conductors (4 up to 650 V, 3 above) between a pole at each end, at the height of the lowest; in the working view the space no structure is built in, as red lines |
| Lift room | preset `liftroom` | a Room named "Lift room", 2,400 × 2,400 × 2,700 | as a room | as a room |
| Masonry tank | preset `mtank` | an Other object named "Masonry tank", 1,800 × 1,200 × 1,200 | as an object | as an object |

A preset (`PL.PRESETS`) is an entry of the Add sheet that makes a kind with a name (`b.name`) and a usual size of its
own; `thumbs.js` draws its picture from that size. The names `pipe` and `line` of the build notes were taken (`pipe`
is a tank's air vent pipe in the world): the kinds are `piperun` and `powerline`. Each kind has `short` ("Cooler",
"Vent", "Mast", "Pipe", "Outlet", "Stub") for the roof drawing of the document, where a small object is named by one
word. A cooler, a column stub and a pipe run ask their numbers one after the other after Add (`RUN`).

**A mark of the working view** (`workMarks`, `workMark` in `scene.js`: the clearance of a power line, the ring of an
outlet) is drawn in red lines in the 3D and the Plan view and is no part of a picture: hidden in a document's
pictures, in the video and in the pictures of the kinds, as the tags of existing panels are.

**The pictures of the kinds wait for the person** (`thumbs.js`, `TH.quiet`): none is begun while a finger is on the
screen, nor within 1.2 s of a touch, nor while the view moves by itself (`RP.cam.gliding()`, new). Drawing one holds the app for up to a second on a slow phone; begun between a
finger's touch and its lift it turned a tap into a hold (build 154, on the build machine: a tap on a + of Add or
remove panels did nothing). The picture of the antenna mast is of a short, stout one (2,000 high, ⌀ 90), so that it
reads at 36 px; the aerial's boom and elements are as thick as the mast makes them.

**A picture starts from an emptied picture, build 158** (`scene.js`, `SC.thumbOf`; the pictures of the kinds, of the
sample plans and of the plans on Home). The picture is multisampled (four samples a point) and was emptied by a clear
before each drawing. On the build machine's emulator that clear emptied one sample of the four: every picture kept
three quarters of what the pictures before it had drawn (a vent pipe with a desert cooler behind it, a tank on a
stand with a balcony behind it), since 6.17.1; never seen in a browser here (`traps-2.md`). Now the picture's own
scene holds a quad over the whole picture (`quads().zero`, `renderOrder` -1e9: drawn first, after the clear) that
writes nothing (no colour, no cover, the far depth) into every sample; the objects are drawn over it in the same
drawing. Where a clear works the picture is the same as before, point for point (tried with
`docs/prototypes/pictures/`: the outline of all 39 pictures of the kinds is the same, their mean colour within 2 of 255).
**`RP.thumbs.probe()`**, and `&thumbprobe=1` on the link: two pictures drawn one after the other and thrown away, and
the points left of the first when the second begins, by a clear, by a clear with a plain state and by the quad; said
to the log as `ROOFAPP thumbprobe {"points":28224,"before":15297,"clear":0,"plain":0,"quad":0}` (here). Emulator
screen 73 asks for it: the emulator of build 158 says `"before":15114,"clear":15087,"plain":15087,"quad":0`, and its
Add sheet shows each object alone.

### A rainwater outlet (`solar.js`, `checkKit`, step 2)

A civil block of a kit table nearer than 300 mm to the outlet's rim: the table does not fit, "Front block 1 is 100 mm
from the rainwater outlet: 300 mm needed"; on it: "... is on the rainwater outlet". Under the glass and clear of the
blocks the table stands over it. Its card: "Civil block clearance 300 mm". Auto layout keeps clear by itself (a table
that is not locked is laid out again). The legs of a site-cut structure are not checked (their places are not exact).

### An overhead power line (`plan.js`, `LINES`, `lineOf`; `solar.js`, `lineCheck`)

Added from Surroundings: put along the road side of the house (the first wall with a road, else wall 1), its
conductors 3 m from that wall, as long as the wall and 2 m past each end, at least 12 m (`lineAlong`). Its card:
Length and Width (the spread of the conductors), Distance and Direction from the house, and the section **Line**:

| Row | What |
|---|---|
| Voltage | Up to 650 V, 11 kV, 33 kV, 66 kV, 132 kV (`b.kv`; none is up to 650 V), each with its horizontal clearance |
| Conductor height | The height of the lowest conductor above the ground (`b.lift`, 6,000 until entered). For the drawing: no check uses it |
| Statutory clearance | "1,200 mm horizontal", and under it: "CEA (Measures relating to Safety and Electric Supply) Regulations, 2023, regulation 62: no structure under an overhead line; 1,200 mm horizontal clearance from the nearest conductor at maximum wind deflection. Measured here from the conductors as drawn. A table under the line or inside the clearance does not fit." Above 650 V: regulation 63 |

**What the regulations say** (read on 23 Dec 2026, twice: open point 501). Regulation 62 (lines and service lines
not exceeding 650 V) and regulation 63 (exceeding 650 V), each in its sub-regulation (1): no building is built
under an existing overhead line, and "building" includes any structure, permanent or temporary. Beside a building:
a horizontal clearance from the nearest point at the conductors' greatest swing in the wind. Above a building
that stands already: a vertical clearance from its highest point at the greatest sag.

| Voltage | Beside (h, used by the check) | Above an existing building (v, kept in `LINES`, used by nothing) | Regulation |
|---|---|---|---|
| Up to 650 V | 1,200 | 2,500 | 62 |
| 11 kV | 1,200 | 3,700 | 63 |
| 33 kV | 2,000 | 3,700 | 63 |
| 66 kV | 2,300 | 4,000 | 63 |
| 132 kV | 2,900 | 4,600 | 63 |

(Regulation 63: beside 1.2 m up to 11 kV, 2.0 m up to 33 kV and 0.3 m for every further 33 kV or part of it; above
3.7 m up to 33 kV and 0.3 m for every further 33 kV or part of it.)

**The check** (`lineCheck`, the last step of `check` and `checkKit`, `fit.kind` 'line'), from the table's steel
outline to the conductors' run as drawn, at any height of the conductors:

| Case | The table |
|---|---|
| Under the conductors' run, a line of any voltage | "Under the LT line: no structure under an overhead line" |
| Beside it, nearer than the horizontal clearance | "800 mm beside the LT line: 1,200 mm needed" |
| Else | fits |

**The first code of this build let a table stand under a line up to 650 V with 2.5 m above it. That was a wrong
reading** (the 2.5 m are for a line over a building that stands already; a new structure is not built under a line
at all), found when the source was read again for its address, and corrected before the build was pushed.

The 3D and the Plan view show the space no structure is built in as red lines (under the conductors and the
clearance beside them, from the ground up to the conductors). Auto layout keeps the tables clear by itself. A
fault in the 3D view's pill is now read whole: three lines (two before cut "1,200 mm needed" after "1,200 m"). To
measure lists "Distance of the overhead power line from the house" until it is entered; a power line is not what
the question about the surroundings asks, so it does not count as the surroundings entered.

### Mounting (`build.js`, `MOUNT`, `mountRow`, `mountTo`, `parCell`, `faceCard`)

On the card of an AC unit and a desert cooler (three ways) and of a dish and an antenna mast (the first two), where
they stand on a building with walls:

| Mounting | In the plan | In the world |
|---|---|---|
| On the roof | nothing | on the slab, as before |
| **On the parapet** | `b.mount = 'par'` | On the centre line of the parapet of the wall nearest to its place (`PL.parSpot`), at the height of that wall there (a section of another height by its own, a railing by the wall it stands on): `w.onPar` the wall, `w.parS` along it. It takes no room on the roof and is no fault past the inside face. A wall without a parapet: not offered, and a thing left so stays on the roof |
| **On a wall face** | `b.att = 1`, as a chajja hangs | Outside the wall on brackets, its underside `b.lift` above the ground (300 mm below the top of the wall until entered). Offered only where no other building stands against that wall there |

The row says the wall with each choice ("Wall 2 · 900 mm", "Wall 2 · outside face"). The card of a thing on the
parapet: its head "Parapet of wall 2 of the house", Position as one number, **From the corner** (to the nearer
corner; typed, the thing is set on the centre line there), no Turn. The card of a thing on a wall face (`faceCard`):
Length, Depth, Height; From the corner, **Height above ground**; Mounting. Back On the roof it is put 300 mm inside
the parapet at the same place along the wall, at the free place nearest to that. A thing on the parapet throws its
shade from there; a thing on a wall face is below the roof and is not in the document's list of what stands on the
roof. An AC unit on a wall face has its fan away from the wall.

### For checks and pictures

`index.html?demo=1&objects=1`: the sample site with a desert cooler, a vent pipe, an antenna mast, a rainwater
outlet, a column stub and a pipe run on the roof, a dish on the parapet, an AC unit on the front wall's face and a
power line along the front (`main.js`); `&view=top` with it for the Plan view. `RP.scene.workMarks()`: how many
marks of the working view the scene carries. Emulator screens 71 and 72, and 73 for the pictures' check
(`&thumbprobe=1`). Engine tests: `test/objects182.test.js` (9); finger flow `build6182` (33 checks).

## 6.18.2, build 159: the share of the design, its message, room at 360 px

His first feedback on the run (24 Dec, 02:28 and 03:28, `decisions-3.md`), built at once. Open points 513 to 524.

### The design PDF and the video go as two messages (`doc.js`, `sharePdf`; `share.js`, `H.next`)

Shared together, WhatsApp sent the message alone: it takes several files in one share only without a text
(`traps-2.md`). Now:

| Step | What goes | How |
|---|---|---|
| 1 | The design PDF with the message (kind `both`: "... 3D video in the next message") | One file with its text, as the PDF alone goes (`RP.share.file`) |
| 2 | The video with one line ("🎥 3D video of your rooftop solar design") | `RP.share.next`: a sheet **Share video**, "Step 2 of 2", stands in the app. Back from the app the PDF went to, the video is shared **by itself, straight to that app** (`RoofApp.shareDone(pkg)` from the phone app, `shareFilesTo`). The sheet's button shares it through the phone's share sheet, for when that does not happen |

The phone side (`MainActivity.java`, `ShareChosen.java`): the share sheet is opened with an answer
(`Intent.createChooser` with an `IntentSender`), a receiver keeps the package of the app chosen
(`ShareChosen.chosen`); when the app was stopped after that (`onStop`: behind the chosen app; the share sheet alone
only pauses it) and is resumed, the page is told once. `shareFilesTo(json, text, pkg)` starts the share with that
package set, and falls back to the share sheet. A share that was cancelled tells nothing.

### Send message, a switch (`share.js`, `H.msg`, `H.msgRow`, `H.words`)

His word of 24 Dec, 03:28: "while sharing we have switch to send message. by default it's on". The first row of
the **Share** sheet of the design document (`D.share`: Send message; Design PDF; Design PDF and video, "Sent one
after the other: the PDF, then the video. The video is rendered first when the plan has changed.") and of the
**Video** sheet (`V.open`): **Send message**, "Sent with the design", a switch (`.c .sw`, `role="switch"`,
`data-act="sendmsg"`). **On each time a sheet opens** (`RP.share.msg = true`); off, the files go without a text
(`H.words(kind)` gives '' and the video's own line with it). Where the phone app cannot make a video the Share
sheet does not show (one choice): the PDF goes with its message.

### The message (`engine/report.js`, `R.shareText(plan, S, res, year, o)`; `share.js`, `H.caption(kind)`)

In the style of the messages he pasted: a greeting, one headline with one emoji, the shade in one line, the
contact, the team. No number of the system (they are in the document), no dash.

| Kind | Text (no shade) |
|---|---|
| `pdf` | Hi Shravan Chaudhary ji, / Your rooftop solar design is ready! ☀️ / ✅ No shade on the panels, 9 am to 3 pm, all year / Questions about the design? Rajkumar Chahar (Project Coordinator): 9811100001 / Team ST Green Energy / www.stgreenenergy.in |
| `both` | the same, with "🎥 3D video in the next message" after the shade line |
| `video` | the headline "Here is the 3D video of your rooftop solar design. 🎥" |
| `video2` | one line: "🎥 3D video of your rooftop solar design" |
| revised | Hi ... ji, / Your revised solar design is attached. ✅ / Questions? Rajkumar Chahar: 9811100001 / Team ST Green Energy (for the video: "The 3D video of your revised solar design is attached. 🎥"; for both: "... ✅ The 3D video is in the next message."); its shade line only when there is shade |

The shade line is the year's own (`yearLine`) when the annual shade is worked out, else the check of 21 December;
with shade it starts "⛅" and ends "Details in the document." (not on the video alone). **No message speaks of a
draft or of a measurement to come** (24 Dec, 03:28: "the design is made after the site measurement not before");
a plan with measurements pending only takes the headline "Here is your rooftop solar design. ☀️" in place of
"... is ready!" (its PDF still carries its Draft mark: that is the document's, not the message's). A title typed
with the name (Mr, Mrs, Shri) is left out and "ji" stands after it. **Revised** (`H.revision`,
`plan.sent { n, of, at }`): a design sent after a change of the plan since the last one sent; kept on the phone,
left out of what Arka compares (`bodyOf`).

**The contact** (`H.contact`) is the company's, not the person's who shares: **App settings, Company, Design
queries**: Contact name, Role, Contact phone (`S.company.askName`, `askRole`, `askPhone`). Without a contact phone
the first of the company's phone numbers stands; with nothing set the line reads "Questions about the design? Call
9762669501". (A part of its own, Message contact, with the logged-in person as the fallback, was written first and
taken out before the build was pushed: 24 Dec, 03:28, "don't let the employee set company settings and all".) A
mobile number is written as ten digits (`R.phoneText`), a plain domain with "www." (`R.webText`).

### Room on a phone of 360 px (`app.css`)

His picture: the four chips of View layers touched their edges (their words 308 px wide in a row of 315). **View
layers is two rows of two** (`.tray .row.onview`, a grid). The Solar tab: a gap of 6 px between the columns of the
table and more width for "Shaded, 21 Dec" (it touched "Panels"); the same for Size comparison; more of the strip's
width for "solar access". The check that no label is cut did not see any of it (nothing was cut): the flow
`build6171` now measures the room of these words at 360 px.

### For checks and pictures

`test/share159.test.js` (5 tests: the texts, with the sample plans b1 and i3). The flow `phone`: the switch on both
sheets, the PDF alone with its message, the sheet Share video, `RoofApp.shareDone('com.whatsapp')`, the sheet's
button, a revised design, the switch off (no text) and on again. Nothing of the phone side runs in a test: WhatsApp
is not on the emulator.

### Asked on 24 Dec, 03:28, and not built: the Owner's account

"don't let the employee set company settings and all, but let the ceo do that only and also from ceo account he can
make a new account and activate and deactivate it and also settings to like how many plans they can make." The app
cannot tell the Owner from anyone else: `suryax_me` answers `staff_id`, `name`, `phone`, `active`, `use` and nothing
of a role. It is 6.18.3 with two things more (accounts from the Owner's login, a plan limit): `docs/build-notes.md`,
10.4; open points 520 to 524. Until then anyone can open App settings, Company on their own phone, and what they
change stays on that phone.

## 6.18.2, build 161: his test of build 160

His message of 24 Dec, 10:41 (`decisions-3.md`), built at once. Open points 526 to 533. Where the section of build
159 above says how the message travels, this section wins.

### The message never goes with the PDF (`share.js`, `doc.js` `sharePdf`)

His test: the PDF arrived without its text, alone and with the video; the video alone arrived with it. WhatsApp
keeps the text of a share on a video and drops it on a document. So a PDF is shared without a text (`shareFile`
drops it for every PDF), and the message is the second share:

| Chosen | First share | Second share |
|---|---|---|
| Design PDF | the PDF | the message, as a text (`{ kind: 'text' }`; the sheet **Send message**, "Step 2 of 2. The message is sent after the design PDF.") |
| Design PDF and video | the PDF | the video with the message on it (`{ kind: 'video' }`; the sheet **Share video**) |
| Video (Share, Video) | the video with its message | none |
| Send message off | the files alone | for the PDF alone: none |

The message of the document is one text, alone or with the video after it (`R.shareText`, kind `pdf`; the kinds
`both` and `video2` and the line "3D video in the next message" are gone).

**The second share starts by itself** when the person is back in the app: the phone app calls
`RoofApp.shareDone(pkg)` on its resume after a share took the person away (`shareAt`, `shareLeft`, 3 s at the
least), with the package of the app chosen in the share sheet, **or '' when the share sheet did not say which**
(build 160 told nothing then). With a package the share goes straight to that app (`shareFilesTo`, `shareTextTo`),
else through the share sheet. The sheet with its button stands meanwhile. **The step is kept** (`share.next` in the
store, 15 minutes): when the phone closed the app while the person was in WhatsApp, it stands again at the next
start (`RP.share.restoreNext`, `main.js`).

### Rendered once, until something changes

**The design document** (`doc.js`): its pages are kept on the phone (`doc.<plan>` and a blob a page,
`RP.store.putBlob`: not held in memory) with the key of what they were made from: the plan (`RP.arka.keyOf`: a
share does not change it), every setting, the person and the build. Opened again with nothing changed it stands at
once: "12 pages · rendered 24 Dec, 10:12 am. Review, then share." **Render again**, at the right of its bar, makes
it new. The pages of the 40 plans opened last are kept (about 3 MB a plan); a sample plan's are not.

**The video** (`video.js`): its key is now what the film shows (the model, the system, the customer's name:
`keyOf`), not the whole plan: a note, a mark of what was measured, the lead or the project details no longer make a
new video. A video made before stays good while the whole plan is unchanged. **While a video is made again the
screen says why**: "Plan changed since the last video", "Video settings changed" or "Video file no longer on this
phone" (`V.why`). Render again was and is a chip of the Video sheet. Why his phone rendered every time is not
known (528).

### Files go with their plan; all of them from App settings

**Delete plan** (`RP.share.dropPlan`, the three places a plan is deleted): with the plan go its video and its
design PDF in the app's share folder (`sharedDelete`, new in the phone app), their copies in the SuryaX folder and
the kept pages of its document. The names come from the records (`video.<plan>`, `pdf.<plan>`, written at each
share) or, for a plan brought back from the folder, from the plan's row. A file a plan that stays goes by too is
left.

**App settings, Device, Videos and design PDFs** (`H.rendered`, `H.purge`; `index.html?demo=1&sheet=rendered`):
Shared files, Backup folder and Design documents with what each holds, and **Delete videos and design PDFs**, which
asks first. It deletes every video and PDF in the app's share folder and in the SuryaX folder and every kept
document. Plans stay.

### The video names the structure by its coating

"in video don't say ask structure say zam or hot dip na with it's height and all": the structure card reads
"Hot-dip galvanised, elevated, 6 × 8 ft" or "ZAM coated, elevated, 6 × 8 ft" (`RP.types.clientText`), never the
supplier or a type's own name. The design PDF still names the kit (532).

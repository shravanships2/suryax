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

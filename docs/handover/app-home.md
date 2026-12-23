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

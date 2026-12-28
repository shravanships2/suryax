# Solar and structure: the tables, the layout, the kit

One of the current files of `docs/now/` (`CLAUDE.md` has the map). How it works **now**. The story: `docs/archive/handover/engine-1.md` to `engine-3.md`,
`app-redesign.md` (Solar without commands), `app-home.md` (names, availability), `app-guide.md` (Column spacing).

## What it is

ST Green mounts panels on a **prefabricated kit** from ASK Solar Structures: tables of 4, 6, 8 or 10 panels on front columns of 1,800 mm and rear columns of
2,400 mm (**6 × 8 ft**, the only height he installs for now: no other height is added without his word). The app knows the kit to the millimetre, places the
tables on the roof where they generate the most, checks every civil block and every edge against the roof, and counts the parts.

## How it works now

### The layout has no commands (Solar tab)

- **The app lays out by itself**, again after every change of the roof, the size, the panel, the structure or the orientation. No button Auto layout. Tables that no longer fit are laid out at once. After any other
  change of the roof, of what stands on it or round it, the layout is worked out again behind the plan (`betterSoon`, `betterNow` in `app.js`) and taken when it has more panels or 0.5% more units a year, with one line: "Layout updated: 9 panels, 3
  more". So a wrong number put right brings the panels back. Not under an open sheet or a finger, not where a table is locked, and a plan that is only opened stays as it was sent.
- **What a person moves or types is kept**: that table is **locked** (`t.locked` 'pos': its place; 'set': its own column height, civil block, legs or empty
  slots) and the others are laid out round it. The Layout cell says Auto, Selected or Manual; **Optimise** shows only when moving the locked tables back would
  gain 10 units a year or more, or a table that does not fit would fit.
- **What a person does to the tables sets the size** (`SO.sizeFromTables`): add, copy, delete, another size, a panel off or on.
- **The units of the tables add up** to the total above them (`P.tens` in `solarui.js`): each is rounded to 10, and what rounding leaves over goes where it cuts most.
- **Layout options**: the ways to make this size, each with its plan, panels shaded, units a year*, the way its tables look where the options differ, and the difference. Where a layout with **panels past the outer wall** makes 3% more units or a panel more (`WORTH`), one
  such layout stands second, with its mm and its clearance ("265 mm past the front wall, clearance 615 mm"; `place` with `out`): a person takes it, it is then locked in its place. Auto never lays one. **Size comparison**: 2 to 10 kW and
  Maximum on this roof, which is never under a size that stands whole. **Sizes that fit**: every table of 4 to 20 panels with its margin, or the reason it does not fit, on the empty roof or beside the tables placed.
- A size that does not fit whole, along any wall, is laid out as far as it goes, and the cell says "10 of 11 panels placed". Where the tables do not run along the wall nearest the south it says where they look: "faces 250° WSW".

### How Auto layout decides (`engine/layout.js`)

1. **Which way the tables run** (7.0.0): along the wall nearest the south, **and all of a system one way**. Where the house stands diagonally (within about 5° of 45°) two walls lie nearly alike to the south: each of the two ways is laid out by itself and the one with more units is taken (`waysApart`; more than 0.5%
   apart, `NEAR`); **both ways together only where one of them leaves panels out**. A table added by hand, and `best`, keep to the way of the tables that stand. Two ways are never silent: the Layout cell and the design PDF say "SW 6 panels, SE 3 panels: one MPPT input each" (`waysNow`, `R.waysText`), for one string over both
   would make less than the app counts. (Until 28 Dec 26 of 320 random houses near a diagonal had two ways for 0.7% more units, unsaid; now none of them, each with all its panels.) Both ways are worked out in full unless the other one could not win even without shade: of 60 such houses at 8 and 9 kW it won 17, by up to 16% of the units. It costs a fifth more time on them
   (5.4 s in place of 4.5 on a computer); to try only the best options of the first way there saved that time and lost up to 9%: dropped.
   **A size that comes short along the wall nearest the south is laid out along the other walls, then true south, and what is still missing is looked for in any of these ways** (`otherWays`;
   none that looks more than 112° from the south, `TURN`): only then is it said that it does not fit. A table that looks west makes about 5% less than one that looks south; a table that is not there makes nothing. Of 80 row houses 8 came short of
   5 kW before and 2 do now (each 8 of 9 panels); Maximum on 20 of them went from 314 to 358 panels. Where the size stands but in much shade the other walls are tried with the option that won, and taken for 3% more units a year (`GAIN`): 4 of 120 houses, up to
   8% more. True south chosen by a person stays. `out.turned` carries it to the Layout cell. `test/ways700.test.js`.
2. **The best place is the one with the most units a year**: the year's light on the strings of cells of every panel, with tilt and facing, less a small amount
   for each panel in shade on the check day (`DEC`, `DEC_MOST`): 21 December, and south of the tropic 21 June too (`RP.cities.south`, `roofs-cities.md`). The customer's old panels count too: a place that shades them is worth less.
3. Up to six ways to make the size (`K.options`: fewest empty slots, fewest tables, fewest sets) are laid out, each moved to its best place, and compared. An
   empty slot costs 5% of a panel's year. Options within 0.5% are equal: then no shade first, then fewest empty slots, then fewest tables.
   What a place costs beside its units, in panels a year (Claude's numbers, `open-points.md`): over our own parapet 0.05; **over one where the next house adjoins 0.25 to its middle, 0.35 to 0.5 past it** (`adjoins`, `wallCost`: from there its owner
   has a say in it, and the app says so); **steel or glass with
   less than 20 mm to a headroom, a room or a tank on a stand 0.25** (`TIGHT`): it goes in only where the tape was right to the mm. Of 60 row houses between neighbours, 5 kW, 21 stood over the shared parapet before, none now, for 0.1% of the units.
4. The search goes over a grid of 100 to 200 mm and then every 50 round the best places; `refine` moves each table in turn. A table that would hang over an edge
   or stand too near a tank is never placed by the app. Where a table can stand at all is asked once for a layout (`maps`), and the two reasons most places are refused for (another table, the end of the area in use) are asked first (`SO.refused`; a million places on an open
   terrace): Mumbai, 8 kW: 4 s on a computer, 12 in build 180; a usual house 1 to 3.
5. **The last two steps.** (`clearDays`, 7.0.0). By the clock the sun stands lowest at 9 am in the first weeks of January and at 3 pm in the first of December, not on 21 December (sun and clock differ by up to 16 minutes over the year). So one layout in ten that
   was clear on the check day read "1 panel shaded, 12 December to 28 January", for ten minutes a day. A table with such a panel goes to the nearest place, a metre at the most, where no panel of ours is in shade on any day, for the same units a year (0.1%);
   where there is none, its empty slot goes to that panel. `test/arrester700.test.js` holds it on five roofs in five cities.
   Then **room beside the blocks and the steel** (`roomier`): a table with a block nearer than 50 mm to a wall or a thing, or with its steel that near to a headroom, a room or a tank, goes a little aside, 100 mm at the most, where that costs no shade on 21 December and no units (0.1%). Of 59 row houses 9 had a
   block nearer than 20 mm, some at 0; now 1. **At the very end every table is checked beside the others once more**; one that does not stand is taken out, and the cell says how many panels are placed.

Steel is not weighed ("we don't need to worry more about that for now", 22 Dec).

### The kit (`engine/kit.js`, `engine/types.js`)

| | |
|---|---|
| Frame | Front column 1,800, rear 2,400, 2,732 apart (**frame span**); rafter 4,000, 600 past the front column; tilt 12.39°; purlins at 100, 1,500, 2,500, 3,900 along the rafter |
| Bays (**bay spacing**) | 6-panel set 2,180; 8-panel set 2 × 2,320; 10-panel set 2 × 2,250; 4-panel set one bay of 2,320. The 2,180 is worked out, not confirmed by ASK |
| Foot | Base plate 200 × 200 × 5 anchored on the roof with **chemical anchors**, the **civil block** (250 × 250 × 140 on new plans, his size of 16 Dec) cast round it: it raises nothing. (A type can stand its columns on a pedestal instead: `foot`) |
| Panels above the roof | 1,676 to 2,736 mm with a panel of 2,382 |
| Joined tables | Any sets joined by their purlins, 150 of lap, to 20 panels: 12, 14, 16, 18, 20. Two frames nearer than 300 become one shared frame |
| Coatings | Hot-dip galvanised (HDG) and ZAM; both have all four sets |
| Column extension | Columns longer (or shorter) than the kit's, the system's or one table's own (`t.extra`), −600 to 3,000; "To order" |

- **A structure type** (`RP.types`) is a supplier's kit with its sections, plate, anchors, bolts, frame and sets. Settings keep them (`S.types`, `S.typeId`); a plan keeps
  **a copy** (`plan.solar.kit`, made by `toKit`), so a type changed later changes no old plan. The plan says so and offers "Apply the type as it is now".
- **Names**: by height, then coating: "ASK 6 × 8 ft · HDG" (`madeName`); a customer never reads the supplier's name (`clientText`: "Hot-dip galvanised, elevated, 6 × 8 ft").
  `anchoring(type)` gives "Chemical anchoring" for the document and the customer page.
- **Availability**: In stock, To order, Not offered, on each type, each site-cut size and the column extension. Site-cut sizes stand at Not offered.
- **Column spacing** (settings): frame span, bay spacing and the diagonal, typed on a drawing of the columns from above.
- **Purlin holes**: worked out from the clamps, or as measured at the supplier (`holes.measured`).
- `K.bom` counts the parts of a plan to the piece (it reproduces both invoices of ASK: a test); `SO.partsOf` the list in the app.

### Does it fit (`engine/solar.js`, `checkKit`)

**Nothing of ours past the end of the area in use**: glass, steel and civil blocks (`outsideUse`); on a shared roof that end is the **dividing line**, as firm as a wall: Auto keeps 50 mm of room before it, nearer than 300 the card says it ("Fits, 66 mm to the dividing line"; `endsOf`,
`fit.end`), it is drawn on the roof, in the marking plan with its mm and on the customer's page. No two tables in one place: `G.overlap` measures the area two outlines share (28 Dec 2026: two shapes flush on both long sides had been "not overlapping", in every version).
Every civil block on the slab and inside the walls (a roof edge without a parapet too); on no tank, duct opening, keep-out area, chajja; things under the table 150 mm under the lowest
steel (`clearance`); a wall is passed over only with that clearance, else the panels keep 300 from it (`wallGap`). **A clearance typed for a plan is kept by every table** (`keptFree`; until 28 Dec it stood in its cell and nothing read it under a raised structure): Parapet clearance by glass, steel and civil blocks, over no
wall; Clearance around objects by the civil blocks with their columns. Nothing typed: the cell says "None, Default", a raised structure goes up to the parapet and over it. What it costs stands on the Layout cell ("8 of 9 panels placed. Parapet clearance 600 mm."); a block nearer than 20 to a tank or its pipe is a warning (`tankGap`); one nearer than 20
to a wall, a headroom or a solar water heater, or steel that near to a headroom, is one where the table cannot be shifted either ("Clearance 10 mm at the staircase headroom": a tape is off by that much; `roomOf`, `shiftable`); no column on
an area of stone or brick slab (`roofs-cities.md`); a
rainwater outlet keeps 300 free; an overhead line its clearance by voltage (`PL.LINES`, the regulation named there). An overhang past the house is never placed by the app and always said in mm. **So is steel that stands over a parapet**: "150 mm over the parapet of wall 2 (right)", on the card, in the document
and on the customer's page, and as a point to review where the next house adjoins and the steel goes past the middle of the wall between them; past our outer face, over a neighbour's roof, it is refused.
`SO.raiseToFit` finds the least column extension that would make a table fit.
**What the customer already has from the sun stays in the sun** (7.0.0): no table of the app's stands over a solar water heater (`fit.sunless`), and one that would shade it from 9 to 3 on 21 December counts as a
loss (`SO.heaters`, `SO.darkOf`; `darkCost` in the layout). By hand it is allowed and said in the checks: "... is under Table 1 and needs direct sun", "Table 1 shades the solar water heater on 21 December, 9 am to 12 pm" from
15% of those hours. **A dish antenna** whose lines to the satellites of the television services in India (83.0 to 108.2 degrees east, `SO.dishes`) pass through the glass of a table loses its signal: a point to review, "Dish antenna under Table 1, to be
moved", in the document too; Auto does not go round it, for it is moved in ten minutes. The same for existing panels on our roof: "Table 1 shades 3 existing panels on 21 December" (`res.oldDark`), only those that are clear of shade without our tables.

**The headroom's door opens** (7.0.0): a table whose column stands in the floor the door sweeps, or whose steel hangs lower over it than the door is high, counts as a loss in the layout (`SO.doors`, `SO.shuts`; `DOOR` in `layout.js`), in the places of a table and in the choice between the options (`worth`; until 28 Dec that choice did not
know of the door: at 8 kW it took the one of five that shut it). Where the roof leaves no other place, or by hand, it is said. **A door that nobody has placed is where nothing stands before it** (`PL.doorOf`): in the middle of the best wall, else beside
it, else in another wall: a lift room put next to the headroom made every screen warn of a door that was only assumed.
**So does a civil block nearer than 20 mm to a wall on a table that cannot be shifted** (`close`): two tables that stand free go before one at 0 mm that makes 2% more.

**A roof the family wants free stays free**: Panels on top No, or a floor planned on it (`noPanels`, `PL.takesPanels`): a table there does not fit, by hand neither, and Add table and Sizes that fit look at the other roofs. With a planned floor Auto places the tables where
they make the most once it stands (`PL.withPlanned`).

**A design with such a fault says so once, where everyone looks** (`R.toReview`: the door, a solar water heater or the old panels in the shade of the new ones, a civil block that cannot be cast, steel without room beside it, steel over a shared parapet, a dish antenna in the way; **the door first**, then what is the customer's already): on the mark over the 3D view, at the head of the Share
tab ("2 points to review", each by its name; a single one leads straight to its thing, a door to its sheet), on each row of **Layout options** what that layout brings, before it is taken, and in the Checklist. It can still be sent. **A table that does not fit cannot be built: while there is one nothing goes to the customer** (`A.unfit`, `A.canSend`): no link, preview, document, video or message; Share has one key, Resolve, which leads to the table.

### Panels, inverters, arrester

`S.panels` the models that are fitted, `S.panel` the one of new plans; `K.lookOf` how a model looks (frame, glass, cells). Panels needed = kW × 1,000 / watt, rounded up. `engine/equip.js`
the inverters with the size they have on a wall (a size not found is null, never guessed). `engine/la.js` the lightning arrester: one by default, clamped to the end of the top purlin, 1 m; its thin shadow is
counted apart (`sun-shade.md`). 7.0.0: until somebody moves it (`auto`) it stands at the **northern** end of the top purlin, of the highest and most northern table: its shadow then falls away from the panels for most of the day (0.3 points more solar access
over 72 random sites, about 25 units a year on 5 kW). In a plan made before 7.0.0 it stays where it stood.

## The code

| What | Where |
|---|---|
| The kit's geometry, sets, joined tables, parts | `www/js/engine/kit.js` (`geom`, `members`, `sizeOf`, `tablesOf`, `options`, `bom`) |
| Structure types, names, texts, checks | `www/js/engine/types.js`; the steel sections `profiles.js` |
| A table on its roof, its fit, its lock, the size, a heater's sun | `www/js/engine/solar.js` (`build`, `shape`, `checkKit`, `refused`, `lock`, `sizeFromTables`, `carried`, `noPanels`, `heaters`, `dishes`, `darkOf`, `doors`, `shuts`, `roomOf`, `endsOf`, `adjoins`, `wallCost`, `shiftable`, `keptFree`, `theirNew`, `holdIn`) |
| Auto layout, best place, options | `www/js/engine/layout.js` (`place`, `waysApart`, `waysNow`, `otherWays`, `placeKit`, `search`, `refine`, `clearDays`, `roomier`, `yearOf`, `best`, `spot`, `fitsHere`) |
| The Solar tab, the table's card, the sheets | `www/js/solarui.js` (`RP.solarui`) |
| Structure types, column spacing in the settings | `www/js/structui.js`, its drawings `structart.js` |
| The steel on the roof | `www/js/look/steel.js`, `scene.js` (`look-3d.md`) |
| A plan's solar data | `plan.solar { target { kw } or { panels }, panel, watt, L, W, T, structure { kind, set, civil, extra, foot }, kit, sets, mode }`, `plan.tables [{ id, ours, on, cx, cy, az, size '2x3+2x3', skip, extra, civil, locked }]`, `plan.la` |

## Why it is so

- **6 × 8 ft only**: "we only have 6x8 height for now in our inventory"; 27 Dec 2026: "Don't add new structure heights."
- **No Auto layout button**: "im not liking the ui/ux experience of the best position like its just confusing using auto layout or best position" (22 Dec).
- **Joined tables to 20 panels**: "we can join or combine this to make upto 20 panels one ... also in zam too" (22 Dec).
- **The empty slot in the middle of the front row**: his word of 6 Dec, 22:00 (`emptyAt`).
- **Terms**: frame span, bay spacing, rear column (not back), civil block, purlin joint, HDG: the trade's (22 Dec: "don't use my terms use proper terms").
- **The app does not check wind strength.** It must never say that a structure is safe for a city's wind (27 Dec). Nothing a customer gets speaks of wind; what the executive answers when he is asked about a storm is Bharat's to say (`open-points.md`).

## Traps

- A plan's kit is a copy: a change in `types.js` reaches new plans only. A test must build its plan from the settings it means.
- `umid`: the middle of the frames is not the middle of the glass on tables of 14 and 18 panels. Everything that places columns uses it.
- `sameKit` leaves names out: a new rule of naming must not tell old plans that their type changed.
- A layout is a tie more often than one thinks: a hair's change of the sun moved one sample table by 325 mm. Numbers of layouts in tests are compared with a tolerance, or the change is explained.
- The settings of a phone are saved: a new default needs a step in `A.upgrade` (`app.js`) and a new `SETTINGS.version`.
- Weighing six options takes 1 to 3 s on a computer, several times that on a phone: never in the way of a tap (`A.job`, `gainLater`, `optionsLater` run behind the screen).

## How to test it

`tools/dev/tests.sh test/blocks.test.js test/layout170.test.js test/engine160.test.js test/names180.test.js test/fifth700.test.js` (kit against the invoices, the rule of the layout, joined tables, names, one way and the typed clearances), the finger flows `kit`, `build6170`,
`build6180`, `corner700`. In the app: a usual house at 3, 6 and 10 kW; move a table and change the size; Layout options; a table of 20 panels on a long roof.

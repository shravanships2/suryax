# SuryaX handover: section 6 (1 of 2), the engine: the plan, the kit, sets, fit, shade, units, to 6.6.2

Part of the handover in `docs/handover/`. `CLAUDE.md` is read first and holds the map of all the files and how
to keep them. Kept in the STG project as `claude/roof-planner-handover-engine-1.md`.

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

# SuryaX handover: section 6 (3 of 3), the engine: from 6.16.0 (tables of 4 to 20 panels, the shade by the cells, the best position)

Part of the handover in `docs/handover/`. `CLAUDE.md` is read first and holds the map of all the files and how
to keep them. Kept in the STG project as `claude/roof-planner-handover-engine-3.md`. Started with 6.16.0 because
`engine-2.md` had reached 44 KB. A new build adds its section at the end.

## 6. The engine (continued; a new build adds its section at the end)

### 6.16.0: any sets joined, up to 20 panels (`kit.js`)

His word of 22 Dec: "we have 4,6 and 10 panels tables like 2x2, 2x3, 2x5 and we can make anything from this the most
commong is 2x4 so yeah and we can join or combine this to make upto 20 panels one so yeah also in zam too".

- **`tablesOf(kit, setKey, panelW)`**: every table a kit makes: the four sets, and the sets joined by their purlins:
  2x2, 2x3, 2x4, 2x5, 2x3+2x3 (12), 2x4+2x3 (14), 2x4+2x4 (16), 2x5+2x4 (18), 2x5+2x5 (20). `MAX_COLS` 10 panels in a
  row, `MAX_SETS` 5. Each `{ key, cols, slots, ways }`; `ways` counts the other ways to make the same length.
- **Where two sets meet** (`sizeOf(kit, key)`: `joints`, `line`, `lead`, `spareFrames`). The panels run on without a gap, so
  the distance between the last frame of one set and the first of the next follows from the overhang of the two: 1,300 for
  6+6 and 10+10, **650** for 8+6 and 10+8. Two frames that would stand closer than `SHARE` (300) are **one frame**, the
  purlins of both sets lapped over it: 8+8 and 8+4 (the 8-panel set has no overhang past its end frames). Never a lap
  shorter than `MIN_LAP` (100).
- **`geom(...).umid`**: the middle of the frames against the middle of the glass, along the table: not 0 where the two ends of
  a joined table differ (14 and 18 panels). Everything that places columns uses it (`solar.js` `blockFoot`, `layout.js`
  `fitsHere`, the PDF).
- **`bom`** counts a shared frame once, as it stands: until 6.16.0 the list of a joined table held two columns, a rafter,
  two plates and two blocks more than the 3D and the marking. `spare`: the frames left over when the supplier sends
  complete sets; `bomSum` adds them up, `SO.partsOf` passes it on.
- **`options(kit, setKey, W, n, ...)`**: the ways to make a size, best first: fewest empty places, then fewest tables, fewest
  sets, one kind of set, fewest frames, more 8-panel sets (his most common one). 8 kW of 620 W: one 14-panel table (13 on
  14 places), before two 8-panel tables. 10 kW of 620 W: one 18-panel table (17 on 18), before two 10-panel tables.
  `mixes`: the same without joined tables.
- **Names**: `setName(key)` "18-panel table (10-panel and 8-panel sets joined)", `{ short: true }` "18-panel"; `setsWords`.
- **`types.js`**: a set's `alone` flag of 6.14 is gone (ignored in an old plan's copy, `sameKit`); the check Joined tables
  reads up to 20 panels. **`upgrade15`** (App settings from before): all four sets offered in both ASK types.
  `SETTINGS.version` **15**.
- **`solar.js`**: the rear columns are named **R1, R2, ...** (B1, B2 until 6.15.1); `movedTo(g, cx, cy)` gives a table moved
  along its roof without working it out again (the search uses it thousands of times).

### 6.16.0: the shade by the cells of the panel (`shade.js`; the look and accuracy paper, section 4)

- **`panelsShade`**: the year by the half cells as they are wired. A half-cut panel has 144 (or 132) half cells in six groups:
  its lower and upper half, three strings each. A string passes the current of its darkest cell; the two halves of a string
  stand side by side; a bypass diode lets the rest pass a shaded one. All our panels are taken as **one line** on one
  tracker: the inverter holds the current that gives the most (at full current a shaded string gives nothing; where most of
  the panels are in the same shade it takes the lower current). So a shadow on one cell costs a third of its panel, and the
  edge of a shadow counts for more than its area. Each row: `{ i, dec, decAt, thinAt, loss, lossM (by month), score, sky }`.
- **The light from the sky** that things round the roof stop is counted (`skyLost`: 192 patches of the sky of equal area,
  an even sky). **`CLEAR` 0.75**: on a clear moment three quarters of the light on the glass comes straight from the sun, so
  a month with `BEAM_SHARE` of its units from the sun has `BEAM_SHARE / CLEAR` of them in clear moments (Claude's; open
  point 346).
- **21 December and every day of the year** (`panelsShade` `decAt`, `yearShade`, `dayShade`): by 15 points a panel
  (`edgePoints`: the middle of the half cells at its corners, along its edges and in its middle), before by six points well
  inside it: the edge of a shadow lay on a panel for up to half an hour before one of them saw it.
- **`reaching`**: only the things whose shadow can fall on a table at that sun are asked. `times 'yearHalf'`: the 21st of
  each month every half hour.
- **`roofMap(W, tables, surf, { S, normal, zLo, zHi, step, pause, cancelled })`**: the share of the year's light at each spot of
  a roof at the height of the panels' low and high edge (`sun[0]`, `sun[1]`), and the shade of the check day there; the
  shadow of each thing is laid on the grid for each position of the sun, so a roof takes a tenth of the time it took. It
  serves the search and the Sun map.
- **`dayShade(W, tables, S, day, from, to, step)`**: one day every 10 minutes: the panels in shade, by what, the longest time
  with none. **`noon(loc, day)`**: the highest sun and its hour.
- What it changed on the examples (Solar access, 6.15.1 to 6.16.0): house 98.3 to 97.4%, 6 kW 99.3 to 99.1, keep-free
  98.7 to 98.3, L-shaped 99.1 to 98.9, obstructions 98.9 to 98.4, narrow roof 98.6 to 95.1 (its best place now has 2 panels
  in shade on 21 December), colony 98.2 to 95.7, school 99.7 to 99.2, two levels 99.1 to 97.5.

### 6.16.0: the best position (`layout.js`)

His word of 22 Dec: "can we have button to put the panels in the best position where they generate the most. or like even
when the structure is spawned it spawns in the best place".

- **What is best**: the most units a year: the light of the year at that place on the strings of cells of every panel, with
  the tilt and the facing, less `DEC` (0.02 of a panel's year) for each panel in shade on 21 December, 9 to 3, all of them
  together at most `DEC_MOST` (1%) of what the system makes. Until 6.16.0 no shade on 21 December came before everything
  else; now it decides between places that make about the same. Against a full count of the shade every 250 mm over the
  roof the place found is within 0.1% on the nine examples (where the grid had 0.7% more, 6 panels stood in shade on 21
  December).
- **`search`**: every place a table fits on the roofs, on a coarse grid (100, 150 or 200) and then every 50 round the best
  ones; `ctx.top` gives the best few at least 400 apart. **`refine`**: each table in turn to the place where the whole system
  makes the most (`yearOf`, the full count of the shade), the others where they are; twice round when one moved.
- **The panels the customer already has on this house** count too (`oldOn`, `yearOf` `kept`): what a place would take from
  them over the year makes it worth less, and `guard` keeps a table from shading them on 21 December as it does our own.
  On the sample Beside an existing plant the new table now stands 1,802 clear and shades none of them on 21 December (4 of
  4 without it). `best` gives `old: [before, after]`, the share of their sun they keep.
- **`place`** (Auto layout) uses both. Where the first way to make the size loses more than 3% to shade, up to four other ways
  with no more empty places are tried, and one that makes 1.5% more is taken.
- **`best(plan, S, { ids, surfs, pause, cancelled })`**: our tables as they are (sets, column height, panels), each moved to its
  best place; `ids`: only these. `{ tables: [{ id, on, cx, cy, az, size, skip }], moved, before, after, dec, why }`; a table
  that does not fit where it stands is placed first; `why` when one finds no place.
- **`spot(plan, S, W, keys, { surfs, azs, like, top })`**: the best place for one more table; the first size of `keys` that
  fits. Add table, Fit check and the Sun map use it.
- With less than 0.2% of the year left to gain nothing is looked for; three tables or more try fewer places and start again
  from an empty roof only while more than 1% is lost.
- Time on a computer: Best position 0.2 to 0.3 s for one table, 1.4 s for 25 kW, 2 s for two tables on two roofs; Auto layout
  0.1 to 0.8 s, 2.4 s for 25 kW. On a page six times slower 4 to 7 s for one table. His phone not timed (open point 352).

### 6.16.0: the units, their range, What if (`report.js`)

- **`unitsOf(plan, S, res)`**: the one place the units are counted (page 1, Solar, Sun, Generation, the video, the message):
  system size x units a kW a year (App settings; **1,310**, the average of Uttar Pradesh that SolarSquare's own page
  gives, and its months), each month times this roof's tilt and facing and less its shading loss. `res.gen`: `{ kwp, per,
  base, dir, units }` for the Generation sheet's calculation. No weather data (his word of 22 Dec).
- **`rangeOf(plan, S, res)`**: the units, the solar access and the panels in shade when every height not measured is at the end
  of its tolerance that is worse, and the one that is better: `{ n, units: [lo, hi], access: [lo, hi], dec }`, null when all
  is measured.
- **`whatIf(plan, S, res)`**: each neighbour one floor taller (its own floor height), then all of them: `{ now, list: [{ id,
  label, floorH, units, dec, access }], all }`. The plan is not changed.
- The parts list, the checks and the message use the new names (rear, frame span, bay spacing).

### Tests

`test/engine160.test.js` (20): the sun against the Astronomical Almanac (within 0.02 degrees all year at Agra), the edge of a
wall's shadow (within 1 mm), the day's facts of 21 December; the six groups of half cells, what a strip of shade takes by the
wiring, the new count beside the six points of before on the nine examples; a spot of the Sun map against the sun and the
sky one by one; the units by the formula, their range, What if; every table of 4 to 20 panels in hot dip and in ZAM, the
shared frame in the parts list, a table whose frames stand off its middle, settings kept before; the best position (no
other place of a 500 mm grid makes more), a table by hand, the customer's old panels, a new table beside others. The
examples' and the samples' tests hold the new numbers. How many panels the tables carry by the width of the panel
(`K.carried`, the headings of the Panel sheet and of Panel models). Two tests of the words: every "App settings, ..." on a
screen names a page that is there, and every link of `tools/screens.txt` is one the phone app takes. **171 engine tests in
all.**

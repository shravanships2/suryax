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

### 6.17.0: the layout rule, locked tables, the size that follows (`layout.js`, `solar.js`, `plan.js`)

**The rule of Auto layout** (`placeKit`; the ninth paper, section 2; his word of 22 Dec, 23:39: steel is not weighed for
now). The option that makes the most units a year. `K.options` still lists the options (the fewest empty slots, then
the fewest tables); up to `MOST` (6) that fit whole are weighed, each laid out (`tryMix`) and moved to its optimised
position by a quick pass of `refine` (`ctx.coarse`: twice the grid step first; one round), and counted by `yearOf`
(the shade by the cells, the customer's old panels with it). An option's worth is `sum + kept - SLOT x spare`: an empty
slot counts as 5% of one panel's year, about 40 units (open point 402; he asked for the fewest empty places on 6 Dec).
Options within `NEAR` (0.5%) of the most are equal; among them: no panel shaded on 21 Dec, then the fewest empty
slots, then the fewest tables, then the order of the trade (`K.options`). The option taken is then laid out again from
its first places with the full `refine`: the same path as an option selected by hand (`solar.sets`), so both give the
same layout. An option whose last table would stand less than half full is weighed only when no other fits whole
(open point 401).

Why each option is moved to its optimised position before it is compared: on the narrow roof of 6,400 mm the first
places of two 6-panel tables lose 8.6% of the year and the refined ones nearly nothing; compared raw, three 4-panel
tables won, with fewer units than the two tables give once placed well.

The search ends at once when the option the rule would take is shadow-free and within 0.5% of the full sun: nothing
after it can be more than 0.5% better and it is ahead in every tie-break (`place` then gives `options: null`).
`o.weigh` (the Layout options sheet) weighs all six. `place` gives back `options: [{ sizes, spare, chosen, tables }]`,
the one taken first with the tables as they stand, the rest in order of worth.

| On the build machine | 6.16.0 | 6.17.0 |
|---|---|---|
| Standard house, 3 kW | 2x3, 4,425 units, 0.34 s | the same, 0.8 s (3 weighed) |
| Standard house, 6 kW | 2x3+2x3, 7,993 units, 2 shaded, 0.16 s | 2x4 and 2x2, 8,047, shadow-free, 1.9 s (6 weighed) |
| Standard house, 8 kW | 2x4 and 2x3, 10,117, 3 shaded, 1.6 s | 2x5 and 2x2, 10,177, 1 shaded, 2.0 s |
| Standard house, 10 kW | 2x5 and 2x4, 12,781, 1.3 s | 2x3+2x3 and 2x3, 12,908, 3.0 s |
| Narrow roof, 3 kW | 2x3, 4,345, 2 shaded | 2x2 and 2x2, 4,432, shadow-free, 0.2 s |
| School roof, 25 kW | 20 + 16 + 8 panels, 1.8 s | the same, 6.9 s (6 weighed) |
| Sample site, 6 kW | 6,453, 7 shaded | 2x4 and 2x2, 6,533, 7 shaded |

The time on a phone is not measured (open point 403).

**Locked tables** (`place`). A table of ours with `t.locked` stays in `plan.tables`; `o.all` lays every table out
again. The locked ones are built (`fixed`), their panels counted (`have`), and the rest of the plan is laid out for
`want - have` round them: they are passed as placed to every `search`, counted in every `yearOf`, and never moved by
`refine` (`ctx.fixed`). The selected sets less the locked tables' sizes are what is still to place; a set chosen for a
bigger size is not put on a smaller one (`total - want < small`). `place` gives `placed` and `want` of the whole system.
`lockedOver(plan, S)`: the locked tables whose panels the size cannot take, the last first.

**A size that does not fit whole** (the eighth paper, A5): when no option fits whole, all that fits is laid out too
(`fill`, the biggest table again and again, cut to the size asked) and the one with more panels is kept.

**`solar.js`**: `syncMode(plan)` (the mode as a copy of the locks), `lock(plan, t, 'pos' | 'set')` (a position lock is
not weakened to `'set'`), `unlock(plan, ids)`, `carried(plan, t)` and `panelsOn(plan)` (panels without building the
tables), `sizeFromTables(plan)` (the size and `solar.sets` from the tables on the roof; a size in kW stays while the
tables carry its panels; a site-cut system: its tables locked). **`plan.js`**, `normalise`: a plan saved with the
manual layout gets every table of ours locked `'pos'`; the mode is set from the locks.

### Tests

`test/engine160.test.js` (20): the sun against the Astronomical Almanac (within 0.02 degrees all year at Agra), the edge of a
wall's shadow (within 1 mm), the day's facts of 21 December; the six groups of half cells, what a strip of shade takes by the
wiring, the new count beside the six points of before on the nine examples; a spot of the Sun map against the sun and the
sky one by one; the units by the formula, their range, What if; every table of 4 to 20 panels in hot dip and in ZAM, the
shared frame in the parts list, a table whose frames stand off its middle, settings kept before; the best position (no
other place of a 500 mm grid makes more), a table by hand, the customer's old panels, a new table beside others. The
examples' and the samples' tests hold the new numbers. How many panels the tables carry by the width of the panel
(`K.carried`, the headings of the Panel sheet and of Panel models). Two tests of the words: every "App settings, ..." on a
screen names a page that is there, and every link of `tools/screens.txt` is one the phone app takes. 171 engine tests to 6.16.0.

**6.17.0**, `test/layout170.test.js` (8): the rule on the standard house at 6, 8 and 10 kW and on the narrow roof at
3 kW; one table where one is as good, and no empty slot for a few units (the sample site at 3 kW); the options given
back and a selected option; a locked table through a change of size; `lockedOver`; a size that does not fit laid out as
Maximum, more asked never fewer; the size that follows the tables; a plan saved by 6.16 with the manual layout.
**179 engine tests in all.** They take about 70 s now (the layouts weigh six options): run them in the background or
with a long limit.

## 6.18.0: a structure's name, group and availability (`engine/types.js`)

Nothing of the geometry changed. Added, all in `RP.types` (the table of `app-home.md` lists them with their
results): `COATS[k].abbr` and `.doc`; `GROUPS`, `ELEVATED` (1,500), `STOCK`; `heightText`, `shortOf`, `productOf`,
`madeName` (now the product and the coating's `abbr`), `oldName` (the name of 6.13.0 to 6.17.5: the supplier, the
column's depth, the coating's short), `groupOf`, `stockOf`, `columnsText`, `siteName`, `siteStock`, `extStock`,
`products(S, only)`, `kitInfo(kit, set)` and `kitName`, `docText(plan, S)`.

- **`toKit`** writes `type.named` and `type.short` into the copy, so a copy made from now on says whether its name
  was entered.
- **`kitInfo`**: no `kit.type` (a plan made before 6.13.0): "ASK", the copy's columns, the coating of
  `structure.set`. `named === true`: the name as it is. `named === false`: made from `short` and the copy's columns.
  Neither (a copy of 6.13.0 to 6.17.5): where `type.name` ends in " <column depth> <coating short>" the words before
  it are the short and the name is made again; else the name was entered and stays.
- **`sameKit`** (`strip`) leaves out `label`, `type.name`, `type.named`, `type.short` and each set's `label`.
- **`ofPlan`** of a site-cut plan: `{ prefab: false, name: siteName(structure), group }`.
- **`defaultType`**: the default when it is complete and offered, else the first type that is; with none offered,
  the default as before.
- **Settings** (`plan.js`, `SETTINGS`, version 16): `siteCut` (the five keys of `SO.STRUCTURES`, each 'none') and
  `colExt` ('order'). `app.js` `loadSettings`, step 16: a phone whose structure of new plans is site-cut keeps that
  size 'stock'.
- **`SO.STRUCTURES`** labels: "Site-cut 4 × 6 ft" ... "Site-cut 1 × 3 ft"; `report.js` `structureText` and the
  message use `siteName` and "elevated".

`test/names180.test.js` (5): the rule and its rounding; a copy made before and `sameKit`; the groups and a named
type; the defaults of availability and `defaultType`; `docText`. **192 engine tests in all**, about 130 s.

## 6.18.1: a day of the sun (`engine/sun.js`)

`RP.sun.day(loc, year, month, day)` gives `{ rise, noon, set, up }` in the place's own clock hours (`loc.tz`, 5.5
where none): solar noon from the longitude and the equation of time, sunrise and sunset where the sun's centre is
0.833° under the horizon (its upper edge on it, with the usual refraction), the declination and the equation of
time taken at the local noon. `up` is false where the sun does not rise that day; where it does not set, the day is
24 hours. Agra: 23 December 7:04, 12:17 and 5:30 pm; 21 June 5:24 and 7:15 pm. Home's Sun today reads it.
`test/home181.test.js` (3). **195 engine tests in all.**

## 6.18.2: objects, a power line, Mounting (`engine/plan.js`, `solar.js`, `shade.js`, `report.js`)

- **Kinds** (`PL.KINDS`): `cooler`, `piperun`, `stub` (prisms), `vent`, `mast`, `outlet` (round), `walk` (a zone),
  `powerline` (a prism around, `lift` the height of its lowest conductor, `b.kv` its voltage). `short` on a kind:
  its one word in a drawing. `keep` on a kind (the outlet's 300): the room a civil block leaves round it.
  `PL.PRESETS` (`liftroom`, `mtank`): `{ kind, label, l, w, h }`.
- **`PL.LINES`, `PL.LINE_KEYS`, `PL.lineOf(b)`**: the clearances by voltage (`h` beside, `v` above an existing
  building, `reg` the regulation), in the order they are offered, and a block's own (`lt` where no `kv`).
  **`lineCheck(g, W)`** in `solar.js`, the last step of `check` and `checkKit`: under the conductors' run, or
  beside it nearer than `h`, the table does not fit (`fit.kind` 'line'); the distance is `G.polyDist` of the
  table's steel outline and the line's outline. A power line is left out of `obstacles`, of the overhang check and
  of `SH.casters`, and is `soft` (it takes no room, `misfit` passes it).
- **The outlet** in `checkKit`, step 2: `circleGap(leg.sq, w)` under 0: on it; under `k.keep`: too near.
- **Mounting.** `b.mount === 'par'`: in `world()` the block is set on the parapet of the wall nearest to its own
  place (`PL.parSpot(P, c)`: `{ i, s, len, at, h, t }`; `h` from `parPieces`, the solid wall there; 0 where the wall
  has no parapet, and then the block stays on the roof): `w.poly`, `w.bb`, `w.c` moved to the centre line,
  `w.base = P.top + h`, `w.onPar`, `w.parS`. Such a block is `soft` and passes `misfit` (its own and its roof's).
  On a wall face: `b.att = 1` with `PL.wallPts`, as a chajja or a balcony (`w.base = P.base`, `b.lift` from the
  ground).
- **To measure** (`report.js`): the new roof kinds in `RISE`; an outlet only by its position (for the fit); a power
  line by its distance from the house (for the fit); a power line is not the surroundings entered; `checks()`
  counts an outlet as needing no height.
- `test/objects182.test.js` (9). **204 engine tests in all.**

## 6.18.2, build 159: the message that goes with a shared design (`engine/report.js`)

- `shareText(plan, S, res, year, o)`: `o.kind` 'pdf', 'video', 'both' or 'video2'; `o.revised`; `o.contact { name,
  role, phone }`; `o.company { name, web }`. The lines, in order: the greeting ("Hi <name> ji,"; no name on a sample
  plan), the headline, the shade line (`shadeLine`: `yearLine` of the year when it is given, else the check of 21
  December; "✅" without shade, "⛅" with, then "Details in the document." unless the kind is 'video'), for 'both'
  "🎥 3D video in the next message", the contact line (left out without a phone), "Team <company>", the website.
  Revised: one line, the shade only when there is some, "Questions? <name>: <phone>", the team. Nothing of a draft
  or of a measurement to come (his word of 24 Dec, 03:28); a plan with measurements pending
  (`draftText(toMeasure(...))`) only takes the headline "Here is your rooftop solar design." in place of "... is
  ready!".
- `phoneText(t)`: the first number of a field; ten digits for an Indian mobile (a leading 91 dropped), any other
  number as it was entered. `webText(t)`: no scheme, "www." before a plain domain.
- `test/share159.test.js` (5). **209 engine tests in all.**

### 6.18.2, build 161

- `types.js`, `clientText(plan, S)`: a plan's structure as a client is told it, the coating, the group and the
  height: "Hot-dip galvanised, elevated, 6 × 8 ft", "ZAM coated, elevated, 6 × 8 ft", a site-cut one "GI, ...".
  Never the supplier or a type's own name. Used by the video's structure card; `docText` (the design PDF) is as it
  was.
- `report.js`, `shareText`: two kinds only, `pdf` (the document, alone or with the video after it) and `video`.
  The kinds `both` and `video2` and the line about the next message are gone: the message never travels with the
  PDF (`app-home.md`).

## 6.19.0, build 162 (`engine/report.js`)

- `shareText`: three kinds again, `pdf`, `both`, `video`: what is attached is a line each with its sign. A revised design
  names what is attached only when there are two files.
- `message(plan, S, res, year, o)`: the figures in the same form, with `o.contact` and `o.company`; no Draft line.
- `greeting`, `shadeLine`, `askLine`, `teamLine`: the lines both messages share.
- `yearLine(y, S, client)`: with `client` a very small line of the arrester is not named: "No shade from buildings or
  trees, 9 am to 3 pm, all year". `thinShare(y, S)`: how much of the year it takes at the most: the share of the panels it
  crosses, of the check hours and of the days, each for a third of a panel's output; `THIN_SMALL` 0.05.
- `waNumber(t)`: a mobile number as WhatsApp's links take it, the country code first ("98765 43210", "+91 98765-43210",
  "098765 43210" and "0091 ..." give 919876543210; a number with another country's + as it is; of several, the first that is
  one; '' for none). `waShow(n)`: the same for the screen.
- `test/share159.test.js` (8). **212 engine tests in all.**

## 6.19.1: `greet.js` (`RP.greet`), the greeting's words, its sky, its roofs, the moon

Pure, no page needed; `test/greet191.test.js` (8 tests; **220 engine tests in all**).

- `sky(el, pm)`: the colours of the sky for a height of the sun in degrees, before or after noon: `{ top, mid, low, ink, line,
  dark, stars }`, mixed between fixed heights (-16, -9, -4, -0.6, -0.5, 6, 14, 27, 45; the evening warmer than the morning;
  the two heights beside each other are the sunrise itself: a dark sky below, a light one above).
  Under -0.55 degrees the words on it are white. `css(s)`: the gradient, its middle at 58%. `skyAt(s, y)`: the colour at a
  share y of its height. `contrast(a, b)`: as the accessibility rules count it. The test holds 4.5 to 1 where the words
  stand, for every tenth of a degree from -40 to 88.
- `land(el, pm)`: the colours of the roofs under it `{ far, mid, near, edge, pv, pvl, lit }`; the times of the day stand on
  `near` in white: 4.5 to 1 or more at every height (tested). `landVars(l)`: the same as the CSS variables the layers of
  `skyline.js` read. A lamp is lit from 3 degrees down.
- `moon(loc, t)`: `{ el, lit, waxing, age }` by the short series of the Astronomical Almanac, right to about half a degree:
  enough for whether it is up and for its shape. Tested against two new and two full moons. `moonPath(m, r)`: the lit part
  as an SVG path, the lit edge at the right while it waxes (as seen from the north; near the horizon in Agra it lies more
  on its back: not drawn).
- `hello(date)`: the greeting by the phone's clock, the days with one of their own first (the table of Diwali by year has to
  be carried on after 2030). `special(date)`: the key of such a day, for what the roofs carry.
- `day({ visits, now, arka, ready, drafts })`: the one line under it; null while the visits are not known; '' without a login
  and without plans. `clock(date)`: "11:30 am", "2 pm".
- The path of the sun as drawn is `M.arc` in `motion.js`: an arc of a circle through the two ends of the horizon; the sun
  hangs on an arm that turns about the middle of that circle, so its way is one rotation. `RP.mini.cast(t)`: the shadows of
  the small house for a sun at a share t of its day, as a shear.
## 6.20.0: the design for the customer's page, the QR code, the true height

- **`engine/link.js`** (`RP.link`): `pack`, `unpack`, `planFor`, `mark`, `steps`, `terms`, `url`, `codeText`, `codeOf`, `facesWord`. What
  travels, what does not, and why a design of version 1 must be drawn for good: `app-link.md`. `unpack` runs
  `R.evaluate` on the plan it gets, with the rules of the phone that made it; the shade, the year, the units and the map are
  the phone's and are not worked out again.
- **`engine/qr.js`** (`RP.qr`): `make(text)` gives `{ n, v, mask, bits }` for bytes at level M, versions 1 to 10 (213 letters), `null`
  when it is longer; `path(text)` the dark squares as one SVG path. `test/qr200.test.js` reads every size back with a reader of its
  own (format, mask, blocks, correction bytes). A design's address is 33 or 37 squares a side.
- **`engine/types.js`**: `standing(plan, S)` the height a structure has with its columns as extended; `standText` ("9 × 11 ft");
  `extText` ("6 × 8 ft kit, columns +900 mm"); `docText`, `clientText`, `ofPlan().group` use the height as it stands. The kit's
  name (`nowName`) is only for the parts and the order.
- **`engine/report.js`**: `shareText` has the kind `link` (url, note, revised, remind); the other kinds name the link when there is one.
- `RP.sunmap.roofs(plan, res, o)`: the irradiance map of every own roof with panels, as the page and the PDF take it.
## 6.21.0: the sun as exact as it goes (`engine/sun.js`)

- **`position()`** goes the way of NREL's Solar Position Algorithm: the earth's place by VSOP87 (its largest terms), the largest terms of the nutation, the
  light's own time, the place on the earth, refraction by the air at 993 hPa and 25 degrees. Held against `pvlib`'s own copy of the algorithm: 0.0005 degrees at the most over
  13,259 moments of 2026, 0.0005 for 2020 to 2055 (it was 0.015). It gives also `el0` (the height without the air's bend) and `half` (half the width of the
  sun's disc that day, 0.262 to 0.271 degrees). Under the horizon the refraction fades out.
- **`day()`** gives sunrise, solar noon and sunset by going back to the sun itself until the second is right: 0.3 s from NREL's all year (it was up to half a
  minute, and the screen rounded to 5 minutes: it shows the minute now). `shade.js`: `dayOf('today')` has the real year; `daylight` returns `sunrise` and `sunset`.
- **What changed in plans by it**: nothing that can be seen, but an automatic layout that was a tie: the sample plan b3's table stands 325 mm to the side (0.6750 against
  0.6752 percent of shade). `training-data.js` was made again. A plan that is saved keeps its tables.
- **The shade's own steps are as before**: the annual count goes by the hour of twelve days; only the sun in it is finer.

# SuryaX handover: section 6 (2 of 3), the engine: from 6.7 (the door, the arrester, inverters, the Electrical layout, the roof edge)

Part of the handover in `docs/handover/`. `CLAUDE.md` is read first and holds the map of all the files and how
to keep them. Kept in the STG project as `claude/roof-planner-handover-engine-2.md`.

## 6. The engine (continued; 6.7 to 6.15.1; from 6.16.0 in `engine-3.md`)

### 6.10: closing a drawing (`shapefit.js`), the door of a mumty (`plan.js`, `report.js`)
`SF.walk(walls, extra, opts)` takes a copy of the walls; a last slanted wall with no length whose tap is within
`opts.snap` (600) of corner 1 is dropped; `back` is true when the walls end within `CLOSE` (30) of corner 1, or the
last is a slanted wall tapped there with a length: then the corners are the walls' own ends (no closing wall added),
the lengths of the walls go to the solver as `{ a: i, b: (i + 1) % n }`, and with square walls only the last wall's
first corner is put on the line through corner 1. Not back and square: a closing along the axis of wall 1 or of the last
wall is `notBack` (the opposite sides named), not a wall. `has` in the search for what to measure looks in every
length, the walls' own and the typed ones.
`PL.doorOf(w, W)`: for a mumty (prism, with pts) the door from `b.door` (`wall` (kept only when that wall is 700 or
more), `at`, `w`, `out`, `hinge`), else the default (the longest wall of 1,100 or more whose outward side looks most
onto the roof it stands on, in its middle, `min(900, length - 400)` wide); its width kept between 600 and the wall less
100, `at` between 50 and the wall less the door less 50; its height `min(2100, h - 300)`; facing it from the roof the
wall runs from left (`e.a`) to right, so the hinge is at `at` (left) or `at + w` (right); `swing`: the hinge and a
quarter circle of 13 points from the closed leaf round to the outward normal, or null when it opens in; `z` the floor
it opens onto (the mumty's foot); `set` when the card set it. `PL.DOOR` { w 900, h 2100, min 600 }.
`doorBlocks(W, res, w, D)` (`report.js`): the swing's points past the inside of the parapet (or the outline) of the
roof by more than 20 (the parapet of that wall, else the edge); each table on that roof: a column whose civil block
square (else 160 square) overlaps the swing, else the swing clipped to the steel's outline and `SO.lowOver` over its
depths, lower than the door's top + 50; every other block on that roof below the door's top (not a zone, a duct or a
thing on a wall) that overlaps the swing; a lightning arrester on a pillar on that roof with its foot in the swing.

### 6.7: the lightning arrester (`la.js`) and the shadow of a rod (`shade.js`)
`plan.la`: none (a plan made before 6.7, and a new plan until its LA is changed): one LA, `LA.DEFAULT` ({ id
'la1', on 'purlin', t: the first of our tables, k −1: the top purlin line, side −1: the left end as seen from the
front of the table, h 1,000 }); a list: the plan's own (`{ id, on: 'purlin', t, k, side, h }` or `{ id, on:
'pillar', at: [x, y], s (the roof it stands on), ph (the pillar, roof to the foot of the LA; none: level with the
highest edge of the panels on that roof, to 50), h }`); `[]`: no LA. `LA.stored(plan)` writes the default into
the plan on its first change, so opening a plan changes nothing (no new version in Arka). `normalise` keeps keys
it does not know: a build before 6.7 keeps `plan.la` and does not draw it. `LA.ends(g)`: the purlin ends of a
table where an LA can be clamped (a kit table: the four purlin lines of its rafter, both ends; a site-cut table:
two purlins a row), the foot 45 mm out from the end of the purlin line and 120 below the purlin's middle.
`LA.resolve(plan, W, tables)` (in `report.evaluate`, as `res.la`): each LA where it stands (foot, tip, the tip
above the roof, in words "Table 1, top purlin, west end", the end by compass when the house's facing is known,
else left or right) and its rods for the shade (`W.rods`, `LA.rods`: the rod of 25 from the foot to the head, the
head 35 across and 300 tall, a pillar 50 across). An LA whose table is gone goes to the first table at the same
purlin end (`moved`); with no table of ours a purlin LA stands nowhere (`none`; its card says to add the panels
first).

**The shadow of a rod.** The sun is a disc 0.0093 radians across (`SH.SUN_R`, its half width): a rod d wide at a
distance t along the sun's ray covers a strip of it d / t wide, so it stops all of the sun up to t = d / 0.0093
(2.7 m for 25 mm) and half of it up to t = d / (2 × 0.404 × 0.004653) (6.65 m; `C50`: a strip through the middle
of a disc 0.404 of its half width each side covers half of it, `SH.cover`). `SH.rodOnPlane` gives the line of the
rod's axis on a plane, `SH.rodBand(p, s, r)` the line on one panel's glass, clipped to the glass grown by the half
width (Liang and Barsky); a line of half the sun or more over 30 mm of glass puts that panel in shade for the 21
December check and the year (the six points of a panel are too far apart to see it), but **apart**: a thin line is
not the shade of a building or a tree, so it stays out of `decPanels` (21 December, the checks, the pill, the
sun score's colour) and is counted in `decThin`, and in `yearShade` it is an object of its own kept out of the
year's days, periods, chart and `dayPanels`, listed after the solid objects; its loss is in the units. The loss: the cells of a
panel are in series, so the line takes the share of one cell it darkens, `f × 2hw / (the cell's size across the
line)`, at most a third of the panel for each string of cells it crosses (its bypass diode). `SH.rodsAt` joins the
rods; in `panelsShade` the loss multiplies the six points' sun (`keep`), in `yearShade` the LA is an object of its
own ("Lightning arrester", `thin: true`, named by `shadeName`) after the solid casters. `R.thinText` says its line
in one sentence, added under the year's statement (`yearText`); when it is the only object, `yearText` and
`yearLine` say so, in green (section 7). The sample site with the default LA: one panel of the top
row, 12:50 to 2:50 pm every day, units 4,187 to 4,159 (0.7%); at the east end 9:10 am to 12:00, 4,145.

### 6.7: the inverters (`equip.js`), the looks of the panels (`kit.js`), the gate (`plan.js`)
`EQ.INVERTERS`: on-grid and hybrid models of the brands Bharat named, each with W × H × D as it hangs (W across,
H up, D out from the wall), its weight, an IP note where it matters and the source read on 9 Dec; a size not found
is null ("Size to measure"). `EQ.DEFAULT` { ongrid 'Havells', hybrid 'Deye' }, App settings change it
(`S.inverter`, by make); `EQ.pick(type, kw, make)`: the smallest model of the brand that carries the system (0.3
kW below the model allowed), else its biggest; `EQ.makes`, `EQ.sizeText`. In 6.7 only App settings show them: the
Electrical layout (6.8) places them. `K.lookOf(p)`: a panel model's look `{ frame, rear, cells, rows }` (the
model's own `look`, else `K.LOOKS` by its id, else silver, clear glass, TOPCon; `rows` 24 under 2,330 long, else
22). The gate: `KINDS.gate` (`wall: true`, `leaves` 2 or 1), on a wall like a balcony, taking no space (`PL.soft`)
and no shade (`casters` skips it).

### 6.8: the Electrical layout, laid by hand (`elec.js`)
`plan.elec = { on, show, inverter: { type, id }, parts: [{ id, kind, for, at }], cables: [{ id, pts, laid }] }`
(`EL.make()`: the five parts, none placed). The cables are not stored as a list of what exists: `EL.cablesOf(E, res)`
makes the ones the plan asks for (`dc:<table>`, `ac`, `e:structure` from Table 1, `e:inverter`, `la:<la>`), each with
what was laid of it (`pts`, `laid`), so a new table brings its DC cable and a table gone takes it away (its record
stays in the plan). A **point** is on a surface: a wall face `{ on, wall, side, s, z }` (s along the wall from its
first corner, z above the ground; on the parapet's inside face when z is above the roof), a top `{ on, at }`, the
ground `{ on: 'ground', at }`; on a point, how the run to it is made: `thru`, `typed` (mm), `flip`, `straight`.
`EL.pointOf(W, hit, side)` turns a tap into a point (the nearest wall of the block hit; the parapet's top to the roof
at its foot, 80 in; its inside face to `in`). `EL.faces` gives the faces (`xyz`, a wall's thickness: 230 below the
roof, the parapet's own above it, `floorOf`: G, G+n or the roof, and the height above that floor).
**Joins** (`EL.joiner(W, plan, S).join(p, q)`, after `docs/prototypes/lay.js`, for every building): roof to roof on
one block, square, round the solid things on it (`flip` the other way); roof to its own wall: square to the wall's
foot, then up its inside face, or up, over the parapet and down the outside to the point; roof to the wall of a thing
standing on it (a mumty): to that wall's foot and up or down; on one face of one wall: up or down first, then level
(`flip`: level first); to another wall of the same block on the same face: level round the corners the shorter way,
then up or down; a wall outside to the ground: down to the ground, then straight; ground to ground straight; `thru`:
the same place on the other face (the wall's thickness and 60); `typed`: as measured. Anything else is `{ need }` in
words (one building to another, a roof to inside below it, a roof to the ground, one face to the other without
Through the wall): nothing is guessed. `J.cable(points, rise)`: the legs `{ from, to, kind, len, at }` (kinds roof,
wall-in, wall-out, over, thru, ground, typed) and the length.
**Ends**: a part's ports (`EL.ports`: the DCDB and the ACDB beside the inverter, 80 from it, their bottoms; the
inverter's bottom for its earthing; the meter board's bottom; a pit's place); a table's (`EL.fromTable`): the foot of
the back column of the end frame nearer the cable's other end, with the run on the structure (`rise`, DC only: along
the top purlin from its middle, down the rafter and the column; not drawn); an LA's: the same column for one on a
purlin (from its foot down the structure), the pillar's foot for one on a pillar (its height). `EL.resolve(plan, W,
res, S)` (in `report.evaluate`, as `res.elec`, only when on): the parts where they are (`xyz`, `where`, `ports`), each
cable with its state (`wait`: an end not placed; `open`: not laid; `laying`; `need`; `laid`), its legs, route `L`,
`rise`, `order` (`EL.order(mm, runs)` = runs × ceil(m × 1.1 + 2)) and way in words (`EL.wayText`: runs merged by kind,
under 100 mm left out, "wall 1" for the house and "wall 1 of the mumty" for others), the totals (route and order of
DC, AC, earthing, LA; conduit: the DC and AC routes off the structure, + 10%), `inv` (the model, `EL.modelOf`: the one
chosen, else App settings' make for the kWp, `EQ.pick` with DC to AC up to 1.25), `size`, `placed`, `laid`, `J`.

### 6.9: the duct, the rule, the checks, a face, the examples (`elec.js`, `examples.js`)
- **The duct**: `pointOf` gives `{ on: duct, at }` for a tap on a block of shape `hole`. `join`: top to top where one is a
  duct on the other's roof, square across the roof (`solids` leaves the duct out, it is soft); top (a duct) to a wall
  (`viaDuct`): only to the inside face (`need` otherwise), only below the roof, only a wall of the duct's roof block or
  of a block under it whose outline holds the duct; the legs `duct` (straight down to `zc` = 300 under the ceiling of
  the wall point's floor, `min(host.top, base + (n + 1) × fh) − 300`, not below the point), `ceil` (square, at `zc`, to
  the wall's inside face at the point's `s`), `wall-in` (down to the point). Wall to duct is the same, turned round.
  Words: "down the duct, 3.5 m", "along the ceiling of G+1, 1.7 m"; a run across the roof to a duct is "across the
  roof of the house".
- **Words of a run along a face** (`wallOfLeg`): the wall it lies on, from its two ends (each within 6 of that wall's
  face line, inside or outside, within the wall's length + 400), so a run round a corner names each wall ("along the
  inside of wall 3, 3.1 m; along the inside of wall 4, 11.1 m"); before 6.9 the whole run took the wall of its point.
- **The rule**: `EL.RULE` { slack 10, ends 1 }; `ruleOf(S)` takes `S.cableRule` (slack 0 to 50, ends 0 to 5 m);
  `order(mm, runs, rule)` = runs × ceil(m × (1 + slack / 100) + 2 × ends); conduit × (1 + slack / 100); `R.rule`,
  `R.ruleText` ("the route plus 10% and 1 m at each end"), printed on the PDF's page and in the tray.
- **The checks** (`EL.checks(R, plan, W, res, S, slow)`, called at the end of `report.issues`, so `res.elec` is now
  resolved before the issues in `evaluate`): each `{ level, text, ref: { elec: true, part | cable } }` (section 5).
  A building against a wall: a point 300 out from the part, at its height, inside the outline of another solid prism
  standing at that height (not the part's own block). A keep free area or a gate across a cable: points every 100 mm
  of each run on a roof, the ground or an outside face (a zone within 200 of its level; a gate within 120 of its
  outline and within its height). The sun (`sunOn`, only `slow`, with `S.location` and the house's facing): in front of
  the face (sun vector · the wall's outward normal > 0.05), 3° up or more, not `SH.blocked` by the casters above the
  point. `doc.js` `checksOf` leaves out `ref.elec` checks when the layout's page is not in the PDF.
- **A face** (`EL.onFace(R, W, w, i, side)`): `{ e, parts (with their boards), runs (the wall-in or wall-out runs
  whose two ends are on that face: s, z and length), marks (thru and over legs across that wall), gates }` in the face's
  own frame (s along the wall from its first corner, z above the ground).
- **The examples** (`engine/examples.js`): `RP.examples.build(id, S)` (a plan with the id `example-<id>`),
  `LEVELS` ([key, word, ids]), `ids()`, `levelOf(id)`. Tables placed by hand (`table()`) make the layout manual
  (`mode: 'hand'`). The engine tests open every example: every table fits, the panels are what the size needs, nothing
  overlaps; "over" needs exactly the 750 that `SO.raiseToFit` offers; the electrical one has 5 parts placed and 5
  cables laid with no check.

### 6.11: the roof edge, the pipe, the sheets, walls followed, start over (`plan.js`, `solar.js`, `shade.js`)
- **The roof edge** (`parOf`): `b.par = { h, t, hs, ts, ks, rail, secs }`; an edge `{ h (its highest part: for the steel
  and the old readers), t, wall (the parapet's own height on that wall, 0 none), rail, base, type, secs }`; a railing's `h`
  is the railing's (`railOf`: `RAIL` { h 1,000, base 150, type 'bars' }); `same` is false with a railing or a section.
  `PL.parPieces(w, i)`: the wall in pieces along it, [{ s0, s1, h, solid, rail }] (a railing: solid to its base, the rest
  bars); `PL.parAt(w, i, s0, s1)`: the highest piece over a stretch. In the fit (`checkKit`, step 4) a wall's height is
  `parAt` over the stretch the steel crosses (a section lower than the parapet lets the steel pass lower there). In the
  shade (`casters`) each piece is a prism: solid to `solid`, then the railing's band with `op` 0.22 (bars) or 0.12 (pipes);
  the scene draws a railing with posts every 1,500, top and bottom rails, bars every 120 or two pipe rails.
- **The pipe** (`pipeOf(w)`: `{ c, d, z0, z1, gap, ang, top }` from `b.pipe` { dx, dy (from the tank's middle), d, h, top
  }; `PIPE` { d 75, h 1,500, gap 100, top 'cowl' }; `pipeSpot(W, w)`: eight sides, the one nearest the edge of the roof
  with room and clear of other things, to a tenth of a mm): a virtual block in `W.extra` (id `<tank>~p`, kind `pipe`), a
  rod in `W.rods` for the shade (as the LA's, its name "Air vent pipe"), a thing under the steel in the fit (150).
- **The gap to a tank** (`checkKit`, step 2): a tank, a tank on a stand and the pipe by their true circles
  (`circleGap`): a civil block on one fails ("... is on the tank"); nearer than `S.tankGap` (20) is `res.near` [{ leg,
  word, w, label, d }] and the table still fits. `layout.js` places no table with a `near` (search and `fitsHere`);
  `report.issues` warns of the nearest, `ref: { table, team: true }` (the PDF leaves `team` and `door` checks out).
- **The overhang past the house** (`checkKit`, step 5): measured from the house's own outline (`housePoly`), the wall
  named by the house's numbers, the largest outward stretch first (open point 142: before, from the mumty's outline).
- **Sheets** (`sheetOf(w)`: { hi, lo, tan, e (the low side), D (across, square to it), z(q), strips (4 bands with z0 and
  z1, 1 when flat), posts ([x, y, z]: all corners on posts; fixed to a wall only those on the open half), op, slope, low,
  form, sheet }; `SHEETS` { tin op 1, poly op 0.3, bamboo op 1 }; `makeBlock` gives a new shed form 'posts', tin, 10°, low
  side 0). The shade: each strip a prism from its z0 − 50 to z1, with `op` under 1. The duct's shade (`DSHADE` { sheet
  'tin', h 1,000, slope 10, low 2, over 150 }): `W.extra` id `<duct>~s`, kind `dshade`, its outline the opening grown by
  `over`, posts at the corners of the opening.
- **Walls followed** (`followWalls(p, id, oldPts)`, same number of walls only): for each block on `id`, its two walls
  (the nearest it stands in front of, then the nearest not parallel to it), the move that keeps both distances (n1 · t =
  the change of that wall's line), applied to it and all on it (`moveBy`); a block on a wall (`att`) keeps its place along
  its wall (`wallOf`, `wallPts`); tables on `id` and an LA pillar on it move as the blocks do.
- **Start over** (`clearPlan(p, 'roof' | 'site')`): 'roof' keeps the house (the first `house` with no `on`) and the floors,
  part floors and blocks on its walls under it, drops every other block on it and its tables; 'site' drops all blocks and
  tables; both drop `p.la` (the default LA comes back with a table), put the Electrical layout's parts back to not placed
  (`RP.elec.make()`, keeping on and show), Auto layout, no sets picked by hand.

### 6.13.0: profiles and structure types (`engine/profiles.js`, `engine/types.js`)
- **`RP.prof`** (`PF`): the kinds `lipc` (lipped C: D, B, C, t), `c` (plain C: D, B, t), `hat` (H, A, B the width at the
  foot of its sides, F, L with `lip` 'up' or 'down', t), `angle` (A, B, t), `shs` (A, t), `rhs` (H, W, t), `strut` (W,
  H, C, t), `z` (D, B, C, t); every size outside, as a tape measures it; `r` the inside bend radius (1.5 t unless set,
  `PF.rIn`). `line` the centre line with square corners (x across, y up; a C with its web at x 0 and flanges to +x, D
  centred; a hat on its flanges at y 0, its sides leaning from the foot to the top), `round` its corners as arcs of
  r + t/2, `thick` the polygon t thick round it, `rings` the section ([outer] or a tube's [outer, hole] with round
  corners of 2t), `kgm` kg a metre (the centre line with its bends times t, 7,850 kg/m³; tubes by their ring),
  `code`/`parse` (the code as an invoice writes it and back: "C 150×60×15×2", "C-75x40x15x2mm", "C 160×60×2",
  "70HAT-40x20x06x0.6mm" as H HAT A x F x L x t, "Hat 70×40×20×6×0.9", "A-32x32x3mm", "SHS", "RHS", "Strut", "Z"; a
  hat code with 4 numbers reads the 4th as t below 2, else as L; nothing read is null), `parseFlat` ("Flat-200x200x5mm"),
  `problems` (by letter: not filled, t 0.5 to 6, a flat too small for its sheet, a lip as long as its flange or longer,
  a hat narrower at its foot than its top or leaning more than 45°), `height`/`width` (what a purlin of the kind lifts
  the panels by and offers them).
- **`RP.types`** (`TY`): a structure type `{ id, cat 'prefab', supplier, short, coat, name, named, source { from, date,
  note }, build { seat 'side'|'cap', fix 'bolts'|'clamps', side 'angle'|'lipc'|'c'|'none', rear 'one'|'cross'|'none',
  foot 'roof'|'pedestal', lines 'one'|'each' }, parts { column, rafter, purlin, side, rear: { kind, d, coat, note,
  unconfirmed } }, lines (a part a purlin line, when each), plate { l, w, t, coat }, anchors { n, kind }, bolts { frame,
  panel, grade, m10 {...}, m8 {...} }, frame { colFront, colBack, A, D, seat, rafter, E[4], side { colDown, rafterBack },
  rearTop, rearHole, unconfirmed }, sets { key: { label, kw, J[], purlin[], rear, offered, trial, alone, note,
  unconfirmed } }, lap, gap, holes { punched, panelW, from } }`. `DEFAULTS` his two (`ASK_HDG`, `ASK_ZAM`).
  **`toKit(type)`** the kit the engine has always read (frame with colW the column's depth, colD its width, rafterDeep,
  rafterW, hat { h, top, flange, lip, t, foot }; sizes with K worked out, ask for a set on trial, alone; **one set**
  keyed by the coating, `sizes` the offered keys; bolts) plus `type { id, name, supplier, coat, cat }`, `seat`, `fix`,
  `sideKind`, `rearKind`, `foot`, `parts` (with plate, anchors, bolts, lines) and `holes`: for ASK 150 Hot dip it gives
  every number of `K.KIT` to the mm (`geom`, `members`, `bom`, `options`: the engine test). `fromKit(kit)` the move of
  settings kept before (his numbers into both types). `list`, `byId`, `defaultType(S)` (the default when Ready, else
  the first Ready, else `ASK_HDG`), `kitFor(S, id)`, `newId`, `nameOf`/`madeName` ("ASK 150 Hot dip": short name,
  column depth, coating's short word), `sortSets`, `offered`, `setText`, `partsOf(kit, set)` (a kit's parts, or his
  type's for a plan made before), `buildOf(kit)`, `ofPlan(plan, S)` ({ prefab, id, name, coat, old, type, changed }),
  `footOf(plan)`, `checks(type, S)` ([{ id, state 'ok'|'warn'|'bad', title, value, sub, go }]), `ready`, `partsList(type,
  key, P)` (rows with counts, lengths and kg, the steel's weight), `holesOf(type, key, W)` ({ line, pieces [{ a, b, len,
  end 'left'|'right' (the end that laps; a single piece 'left'), worked (the panel holes from the end that laps, as a
  tape reads them), holes (along the line, the measured ones when typed, else the worked-out ones), measured, miss (a
  panel bolt more than 10 mm from every hole measured) }], laps [[a, b]], frames, rafters, panels, n, W }: along a
  purlin line from its left end; the first piece of a lapped line laps at its right end, the others at their left),
  `readHoles(text, len)` (the numbers of a typed line, any separator, within 0 to the piece's length, sorted, repeats
  dropped), `fileOf`/`fromFile`. 22:40 ("main measurements we gotta take from distributor"): `holes.measured` { length:
  [mm from the end that laps] } takes the place of the worked-out holes on every piece of that length, in every set;
  the check **measured** (warn) when a panel is bolted where no hole was measured.
- **`K.geom(kit, key, P, civil, extra, foot)`**: `foot` (the plan's `structure.foot`, else `kit.foot`) 'pedestal' sets
  `lift` = the civil block's height and `base` = lift + plate: every height above it rises with it; `g.foot`, `g.lift`.
  `K.members`: the plate at `lift`, the block under it; the rafter centred on the column when `kit.seat` is 'cap'; no side
  bracing when `kit.sideKind` is 'none'; no rear bracing when 'none', two a bay when 'cross' (the second one `second`).
  `K.bom`: side and rear counts by kind, the M10 at their ends with them. `K.setSizes`: a typed kit's own list only.
  `SO.shape` passes the foot; the fit skips the rear and side bracing strips of a type without them.
- **Settings** version 12: the civil block of new plans 240 (along the table) × 200 (front to back) × 130 (his 22:40;
  `loadSettings` moves a saved block of exactly 300 × 300 × 300, the old default, to it; any other size typed stays).
  The engine tests keep 300 × 300 × 300 in their settings (`SK`), as every number they compare was worked out with it.
  Version 11 (`S.types`, `S.typeId`; `S.kit` gone); `PL.newPlan` gives a plan `TY.kitFor(S)` and
  `structure.set` its coating; `normalise` fills a plan without a kit the same way and changes nothing else (the engine
  test reads a plan made before and compares it). Arka's lead with `structure_material` picks a type of that coating
  (the default when it is of it).

### 6.13.1: the duct's shade clear of its wall; a duct inside the walls (`engine/plan.js`)

- **`PL.dshadeOf(w)`** (11 Dec, 14:25: "duct is getting higher than it's tin"): the shade over a duct as it stands:
  `{ S (the shade with h raised when needed), poly (the sheet: the opening grown by the overhang), minH, raised, drop }`.
  `minH` = the duct's wall (`b.kerb`) + `PL.DCLEAR` (100) + the fall of the sheet across its depth (`D · tan slope`),
  rounded up to 10. `world` builds the `dshade` thing from it, so the 3D, the shade, the fit and the PDF all see the
  raised height; the stored `b.shade.h` is not changed (a duct made lower again lets the shade come back down to it).
- **`PL.walled(w)`**: a duct (`shape: 'hole'`). It stays soft (takes no space from others; legs may stand on its cover)
  but is checked against the walls round the roof when it is moved: `PL.clash(W, poly, on, skip, { wallsOnly: true })`
  returns only `{ wall }` (the parapet's inside face), never another thing. `edit.js` tests a walled block with it, and
  a tank with its air vent pipe (the pipe's circle moved with it, against walls and solid things).

### 6.14.0: the roof inside the parapet, the chajja edge, tables by panels, purlin joints (`plan.js`, `kit.js`, `types.js`, `solar.js`)

- **`p.inside`** (true on a plan made from 6.14: `newPlan`): the outline of a block of `PL.INSIDE` (house, floor, part)
  with a parapet is its **inside face**. `world` then gives `w.inner` = the typed outline, `w.poly` = it grown by each
  parapet edge's thickness (`G.insetEdges` with minus `t` where `h > 0`), `w.bb`, `w.c`, `w.area` of the outside, and
  `w.ins = true`. Everything that read `w.poly` (the body, the 3D, the shade, the walls of the fit) and `w.inner` (the
  wall gap, From walls, the clash with the walls) is unchanged in meaning. A plan without `p.inside` (made before) is
  read as before by `world`; **`PL.toInside(p, S)`**, run by `normalise`, takes its outlines in by the parapet once and
  sets `p.inside`: nothing moves. `v4/convert.js` deletes `inside` from the plan it makes, so a plan of the old app is
  taken in too. `samplePlan` is laid out to the outside (its neighbours share its walls) and is taken in the same way.
  The engine tests that were written to the outside set `plan.inside = false` (the world reads them as before).
- **`w.off[i]`** (inside roofs): along outside edge i, how far the inside corner is from the outside corner
  (`edgeOffsets`). `PL.parPieces` measures a section's `at` from the inside corner on such a roof (`at + off`), so a
  section's place in the Roof edge sheet is as taped on the roof; `toInside` takes `off` off the sections of a plan
  made before.
- **`PL.peOf(b, n)`** (`b.ch.pe`: true a wall): the parapet of wall i stands on the edge of its chajja, when the chajja
  is on that wall, at roof level (`down` 0) and the block has a parapet. `world` gives **`w.body`** (the walls below:
  `w.poly` taken in by `b.ch.out` on those walls) and `w.pe`. `chajjas(w)` makes, for such a wall, the strip between
  `w.body` and `w.poly` at the top of the slab (`edge: true`, `z1` = the roof). The 3D builds the walls from `w.body`.
  **`onChajja(Sf, feet)`** in `solar.js`: the first foot past `w.body` on a wall with `pe`, how far past it; the kit
  check refuses a civil block there and the site-cut check a leg ("... is on the chajja of wall 1, 300 mm past the wall
  below it: a cantilever").
- **`K.setName(key, { short })`**: a table by its panels from the key's rows × columns ("6-panel table (2 × 3)"; joined
  "12-panel table (two 6-panel sets joined)"; short "6-panel"). `K.panelsOfKey(key)`. The labels of `KIT.sizes` and of
  the sets of the two ASK types are "4-panel", "6-panel", "8-panel", "10-panel"; `K.kwOf` reads a kW out of a label only
  when it ends in kW. `sizeOf` of a joined key labels it by `setName`.
- **Purlin joints**: `K.JOINTS` (`one`, `lap`, `splice`), **`K.jointOf(z)`** (`z.joint`, else `lap` for two pieces or
  more, `one` for one). The line of a set (`lineOfSet`): the pieces less `kit.lap` at each joint when lapped, end to end
  when spliced; a joined table's `line` is each set's own line less `kit.lap` at each joint between the sets. `toKit`
  carries `joint` and works out `K` (past the end frames) from it. The ASK 8 and 10-panel sets are `lap`, the 6-panel
  one piece. **`K.members`** gives one purlin member a line, the whole line long, with `pieces` (the 3D draws it as
  one); `bom` counts the pieces and the M8 bolts of each joint as before.
- **`TY.checks`**: the numbers not yet checked against the supplier's drawing (`unconfirmed`) are a warning, no longer a
  stop. `TY.setText`: "Tables of 6, 8, 10 panels · 4-panel on trial".

### 6.14.1: things stay on the roof, a mumty inside its parapet, the chajja and the sheet stop (`plan.js`, `report.js`)

- **`PL.wallsOf(w)`**: the walls of a building, `w.body || w.poly` (under a parapet on the chajja edge the walls stand
  in from the top's outline). `bodyOf(w)` is a tree's trunk, else `wallsOf(w)`: what a block takes of the surface it
  stands on. `doorOf`, the kit's and the site-cut checks and the scene use the walls.
- **`PL.clash(W, poly, on, skip, o)`**: as 6.5 (a thing inside `P.inner`, a room up to `P.poly`; 5 mm into a wall and 10
  into a thing are touching). New: **`o.clear`**, a list of `{ poly, w }` it must keep clear of whatever they are,
  tested before `o.wallsOnly` (a copy of a duct and its original: a duct takes no room from other things).
- **`PL.misfit(W, w)`**: what is wrong with where a block stands in this world: `null`, `{ wall: P, i, by }` (past wall
  `i` of the roof it stands on by `by` mm, from **`PL.pastWall(limit, poly)`**), `{ block: B }` (in the place of another
  solid thing), `{ kid: K }` (a thing that stands on it is no longer inside it). Not asked of a virtual thing or of one
  fixed to a wall. **`PL.misfitText(bad, { short })`**: "3,025 past wall 2", short "wall 2", "the mumty", "the tank on
  it". **`PL.kidsOf(W, w)`**: everything that stands on `w`, at every level.
- **`PL.settle(good, want, bad, steps, per)`**: `good` fits, `want` is asked, `bad(x)` gives the misfit at `x`: halves
  14 times and gives `{ x, why }`, `x` the whole number where the thing touches (never past `good`), `why` null when
  `want` itself fits; `per` is how much of the value moves an edge by one mm (2 for a diameter, which grows on both
  sides). The sample: the AC's length at most 975 (wall 2), the duct stretched north stops after 1,650
  (its side at the inside face of wall 3), the mumty turned 45° is 486 past wall 3.
- **The roof inside the parapet, stage 2**: `INSIDE1` (house, floor, part: 6.14.0), `INSIDE` (with mumty and room),
  **`PL.insideOf(plan, kind)`** (a mumty or a room only when `plan.inside === 2`). `toInside(p, s)`: a plan never taken
  in takes all five kinds, a 6.14.0 plan (`inside: true`) only its mumties and rooms; then `p.inside = 2`. `newPlan`
  starts with 2. `world()` asks `insideOf`: `w.ins`, `w.inner` (as typed), `w.poly` (the outer face), and with
  `b.ch.pe` `w.body` (the walls, the projection in from `w.poly`) and `w.pe`.
- **A block fixed to a wall of a building with `body`** (a gate, a balcony, a chajja block): `world()` seats its
  `w.poly` on the wall (`wallPts(P.body, ...)`); its stored `b.pts` stay on the typed outline, and `followWalls` keeps
  its distance from that line.
- **`chajjas(w, W)`**: takes the world. `piecesOf(i, a, e, L)` cuts a wall's strip by every other building within it
  that is as high as the chajja's underside (the overlap found with `G.clipConvex`): a piece as deep as the gap where
  the gap is `CH_GAP` (50) or more, no piece shorter than `CH_MIN` (600); `whole[i]` says the chajja of wall `i` runs
  whole to its far corner, and only then is that corner filled for the next wall. `w.chCut = [{ i, by, none }]`. The
  strips under a parapet on the chajja edge (`edge: true`) are not cut.
- **`dshadeOf(w, W)`**: the sheet over a duct is clipped to `P.inner` when its low side is lower than the top of the
  parapet plus `DWALL` (50), else to `P.poly`; it gives `{ S, poly, full, cut, e, D, minH, raised, drop }`, the virtual
  thing carries `plane: { e, D }` (the plane of the whole sheet) and `cut`, and `sheetOf` reads the plane, so a cut
  sheet keeps its slope and heights.
- **`SETTINGS.structure.civil`** is `{ l: 250, w: 250, h: 140 }` (his word of 16 Dec). App settings version 13 moves a
  saved block of exactly 240 × 200 × 130; another typed size stays; a plan keeps its own.
- **`PL.low(label)`**: a label inside a title or a sentence ("AC" and the L of litres stay in capitals); `theName` uses it.
- **`report.js`**: `issues` asks `misfit` of every block of ours in place of the old "goes over the edge" (which
  measured to the outer face plus 30): "The AC stands 425 mm past wall 2 of the house. Move it inside." with
  `ref: { block, past: 1 }`; `res.past`, and `res.clash` starts from it. `checks` has a sixth line, key `inside`,
  "Everything on the roof stands inside it".
- **Tests**: `test/fit141.test.js` (7): the sample fits everywhere; a typed size, a stretch and a turn stopped with the
  wall and the mm; a plan made before says what stands past a wall; the chajja cut at a building against the wall; the
  sheet over a duct at a wall; a mumty and a room inside their parapet, on the chajja edge, and a 6.14.0 plan taken in
  with nothing moved; the civil block of a new plan. The blocks of a sample plan are looked up by kind (`traps.md`).

### 6.14.2: where a number comes from, a blank type, the column distances, the parts lists

- **`types.js`**: a type's **`src`**, a map from a number's path (`parts.purlin.d.B`, `frame.A`, `sets.2x3.J.0`,
  `plate.t`, `anchors.n`) to `measured`, `drawing`, `invoice`, `photo`, `word` or `assumed`; `srcOf(t, path)` takes the
  most exact path, then its parents, then `'*'`; `setSrc`. `SRC`, `SRC_SHORT`, `UNSURE` (photo, assumed). `missing(t)`:
  the frame's numbers not typed (`FRAME_KEYS`, 11), front to back, the parts without every size (and the plate), a table
  offered. `unsure(t)`: the numbers only read from a photo or assumed, a table all of one kind said once.
  `sourceLine(t, S)`: `{ state: ok | warn | bad, text }`. `blank(S)`: a type with every size and length empty (null in
  the frame), not ready until filled; `checks` names the frame first ("Every number of the frame", 0 of 11).
  `columns(t, key)`: `{ fb, bays: [{ ff, bb, diag, meas, off, agrees }], tilt }`, `DIAG_OK` 5; a set's `diag` holds the
  diagonals measured on a built table, one a bay. `summary(t, key, P)`: steel pieces, kg, plates, anchors, bolts and
  the line "22 steel parts, 144 kg, 6 base plates, 24 anchors, 94 bolts". `upgrade14(types)`: settings version 14 (his
  two types: the 4-panel table offered and not on trial, their `src`). His two types: the 4-panel table offered in both
  (`alone`), with their `src`.
- **`plan.js`**: `chajjaBlocked(w, W, i)`, the label of the building that stands against wall i of w all along where its
  chajja would be (worked out on the walls below, with `chajjas` on a copy), else null. The tank's name writes the
  litres with the comma ("Tank 1,000 L"). Settings version 14.
- **`structart.js`**: `A.columns(c, o)` (the columns of a table from above, F1 and B1 named, the dimensions and the
  diagonals, a measured one beside, gold when it does not agree); `A.section` takes `mini` (the shape alone, for a row of
  the Steel table) and `bad` (letters in red).
- **`ui.js`**: the pad's `art` is called with the number as typed and redrawn on every key; `o.live(v)` is a line said
  as the number is typed, before it is kept (the tilt of a front to back).
- **`doc.js`**: `D.listPdf({ title, name, head, sub, rows, totals, notes })`, one A4 page of a parts list in the frame of
  the design PDF, its bytes; `D.base64`.
- **Tests**: `test/types142.test.js` (8): the column distances and diagonals of his tables; the 8-panel table's list and
  line; the sources and the line under a type's name; a blank type; the 4-panel table and settings version 14; a wall
  with a neighbour against it; the tank's name; no old word in a string of the screens, the PDF, the video or the
  message. Three older tests changed with the 4-panel table offered (`blocks.test.js`).

## 6.14.3: samples, a building over the walls below, the 4-panel table in a mix

- **`plan.js`**: `limitOf(P, room)`, how far a thing may reach on the roof of P: a room (`k.room`: house, floor, part
  floor, room, mumty, neighbour) up to `P.body || P.poly` (the walls below where the parapet stands on the chajja edge,
  else the outer face), a thing up to `P.inner`. `clash`, `misfit` (and its check of what stands on a building) use it.
  A misfit past the walls below carries `below: true`; `misfitText` says "the chajja of wall 1" (short) or "400 on the
  chajja of wall 1, past the wall below". Exported.
- **`kit.js`**: `mixes` adds, after its own, the mixes where a set taken only alone (`alone`: the 4-panel table) is
  needed to carry the panels, as a table of its own (`late: true`); `options` carries `late` and sorts those after
  every other. **`layout.js`** `placeKit` tries the first eight options and then up to three late ones; `solarui.js`
  Sets lists up to eight and two late ones.
- **`solar.js`**: `partsOf(plan, res)`, the plan's parts list, moved here from `solarui.js` (`P.partsOf` calls it):
  { rows, kg, steel, plates, anchors, bolts, blocks, concrete, civil, tables }.
- **`examples.js`**: `SAMPLES` (S1 to S8: id, n, title, q), the plans (`SAMPLE`, built by `build(id, S)` with id
  `sample-<id>` and the customer "Sample S1: ..."), and `facts(id, plan, S, o)` (async): what each shows, as numbers,
  on the plan given (o.year: the annual analysis when the app has it). S1: the panels in shade on 21 December, the year
  (days, periods), the tower's periods, hours, panels, minutes, worst moment, and its distance and direction. S2: Solar
  access, units, panels in shade on 21 December, here and moved 1,000 west; the neighbour above our roof. S3: the same as
  placed; the least raise (steps of 150 to 1,500) and the least move back (steps of 250 to 3,000, while it fits) that
  leave no panel in shade on 21 December. S4: Fit check of the 6-panel and 8-panel tables facing south, of the 8-panel
  facing a quarter each way, and the layout of 8 panels. S5: the extra the plan has and the least that clears
  (`raiseToFit` from 0), a 6-panel table facing south anywhere else, and one turned a quarter (east) with its units. S6:
  the layout along the walls and exact south, each with its tables, units, Solar access and steel. S7: the old panels,
  the new table, the gap between them, the new table's shade on the old panels (`onTheirs`: those panels taken as the
  ones that receive) and theirs alone. S8: panels, kWp, units, tables by roof, the parts list. `laid` reuses the plan as
  the app laid it out when its settings are the same, else lays out a copy.
- **Tests**: `test/samples143.test.js` (11): a mumty on the chajja edge; the eight samples open and fit; each sample's
  facts say what its card says; the 4-panel table in a mix.

## 6.15.0: the worked examples, the sample site, a table that never shades another

- **`layout.js`**: `guard(W, S, placed)`, the points of the glass of our tables already placed (each panel's corners and
  middle), the sun at 9 am to 3 pm on 21 December (`SH.sunAt`, the hours with the sun over 3°), how far a shadow can
  reach; `shadeOn(gd, ps)`, how many of those points the panels `ps` of a new table would shade at one of the hours (a
  ray from the point to the sun meets the new table's glass, its rectangle in its own plane; too far by the longest shadow
  of its top over their lowest glass: none). `search` takes 0.6 a panel (five points) off a place's score for what it
  would shade, as it does for a panel of its own in shade. Found on the school roof: the second table stood 30 mm in
  front of the first and kept five of its panels in shade from 9 am to 3 pm. The existing panels of others are not
  guarded (S7 shows the shade the new table casts on them). 25 kW there: 2.1 s against 2.0 before (node).
- **`examples.js`**: the nine of How to use (`house`, `sixkw`, `free`, `lshape`, `things`, `colony`, `most`, and `tight`,
  `big` of 6.9) and `showcase`, the sample site of Home's menu; `LEVELS` lists the nine. The plans of 6.9 stay (`simple`,
  `sixone`, `joined`, `shape`, `over`, `around`, `wiring`) for the samples, the links and the tests.
- **Tests**: `test/examples150.test.js` (7): each new example as the app lays it out (the usual house's place and the 3
  panels the middle would have in shade; 580 W and 620 W; the free area refused and avoided, the raised columns; the L
  roof's slanted and last walls; the roof full of things; the colony's year, only the tower and the arrester's line; 25
  kW in five tables with no shade and its parts list, Maximum the same; the second table where it stood before shading
  five panels; the sample site). `blocks.test.js`: the 6.9 test lists the new ids and opens the old plans too.

## 6.15.1: what a plan still needs, its order, its state

- **`report.js`**: `MARGIN` (Claude's tolerances, open point 335: a position left where Add put it 1,000; a size 300; a
  height 500; a tank's size and height from its litres 150; a parapet 150; a thing round the house, its place 2,000 and
  its height 1,500; a facing chip 22.5°); counted, phoned, slid and traced heights keep `PL.HOW_ERR`. `toMeasure(plan, S,
  res)`: the list of every number a default, counted, picked by a chip or traced (`{ key, id, what, label, how, n,
  margin, shade, fit, at }`, `what` one of facing, walls, parapet, size, height, pos, open), in the order of a walk round
  the roof; things of ours only those that rise from it (`RISE`); a size picked from Standard size (`b.usual`) or a tank
  by its litres (`b.litresPicked`) counts as measured; a parapet only on a plan made from 6.15.1 (`plan.q`, set by
  `newPlan`: on an older plan a parapet was never marked typed). `draftText(list)`: "Draft: N numbers not measured,
  surroundings not entered, house facing not set", or null. `weigh(plan, S, res, list)`: for each height, parapet or
  position that can shade, the 21 December check (`SH.panelsShade(..., { decOnly: true, boost })`) run again with that
  thing raised by its tolerance (a position: its tolerance times 0.55, the tangent of the sun at 10 am on 21 December at
  Agra, as a nearer thing shades as a taller one would; open point 336); what it adds to the panels in shade is its
  weight. `measureOrder(list, wt)`: a facing not set, then the weight, then the surroundings, then what can change a fit,
  then the walk; each with `can` in words. `next(plan, S, res, t)`: the six steps (`STEPS`: Roof, On the roof,
  Surroundings, Panels, Check, Share), each ok, todo or bad, its lines and where a tap goes; the faults of the checks put
  in their step as bad; the Next line (`line: { state, text, go }`) and `left` (the numbers to measure). `stateOf(plan,
  S, res, t, keyNow)`: draft, measured, approved, changed (`plan.approved.key` against the design's key now; the approval
  itself is 6.16.1). `message`: the Draft line under the first line, "(to be verified on site before installation)".
- **`shade.js`**: unchanged; `weigh` uses `panelsShade`'s `boost(w)` (millimetres added to a block's top, or to its parapet's
  top when it has one; there since the doubt check) and `decOnly`.
- **`plan.js`**: `SETTINGS.guideMode` (false) and `designPage` (''); `newPlan` sets `q: 1`; the box's label Other
  object.
- **`examples.js`**: `measured(p)` marks the numbers of every worked example and sample as measured (they are finished
  surveys), so How to use shows no Draft.
- **Tests**: `test/guide151.test.js` (8): the chips' facing and the surroundings in the list; a plan from before 6.15.1
  without its parapet; the sample plan's items; a worked example measured; the weights (the house example's table moved
  to 3,500 × 5,000: the taller neighbour can put 2 panels in shade, first in the order); the six steps and the Next line;
  Ready to share; the four states.

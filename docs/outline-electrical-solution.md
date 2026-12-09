# Roof outline, Electrical, and the UI check: solution of 9 Dec 2026

**Status: proposed, not built.** Written for Bharat's message of 9 Dec 2026, 14:01: "the drawing on phone the
outlining im just confused doing it can we build more robust system which is smarter for that", "i wanna put
the degree of the house first coz he will draw on paper so he will have the degree already", "propose the
design or process of putting wires and inverter how will it look and in which system we should do it ... and
how will be seeing inverter", "don't code yet propose me the best robust smart solution ... how youll
implement it note that too for yourself", "also run a test for ui/ux".

Nothing in `www/` changed. What exists:

| What | Where |
|---|---|
| The screens, as mock pictures (the app's own page and styles, the view and the tray replaced) | Design canvas "Design PDF: proposed new layout", page **Outline and Electrical, 9 Dec** (13 boards): https://claude.ai/artifact/Vhdf3bQL9jNR6vyBQ98AFe#page-p9dec |
| The sketch straightener, tried | `docs/prototypes/sketch.js`, `sketch-test.js` |
| The cable router, tried on the sample site | `docs/prototypes/route.js`, `route-test.js` |
| The UI check | section 4 (the script and its pictures were outside the repository) |

A number that was not measured or given is marked **assumption**. Section 6 lists what Bharat has to decide.

## 1. Proposal A: one Roof outline editor

### 1.1 Outlining in 6.6.1, as tested

On a 360 x 760 phone view, with real touches (9 Dec):

1. There are four ways to make an outline, each working differently: Front and Side in New plan, Draw (arrows
   and a pad), Shape (corners and plus buttons), Trace (a map picture). A building's card has two chips, Shape
   and Draw, for the same job.
2. Draw happens over a default 9 x 12 m house that already carries panels and shadows; the top bar says
   "3.48 kW · 6 panels" before the roof exists.
3. Every wall needs an arrow, the number, then Next. A wrong arrow cannot be put right later, only undone.
4. Nothing on the drawing says where the front is or where north is; "corner 1" is not explained.
5. The list says Wall 1, 2, 3; the drawing numbers the corners.
6. The view does not follow a growing outline. The wall chips scroll sideways and are cut ("4 ↑ 7,00"). The
   hint and "Use this shape" lie below the edge of the screen.
7. A tape that does not close offers only "check the lengths" or "Last wall is slanted" (the shape then goes
   crooked without a word). "Diagonal 1 to 3 · 10,296" is not explained.
8. The X of Draw throws the work away without a question.
9. In Shape the wall lengths fall off the screen and under the view's buttons.
10. In New plan the house facing is the last field, eight chips and no degrees, and the three Start buttons lie
    below the fold (at 866 to 986 px on a 760 px screen).

### 1.2 The flow proposed

The person has the site sketch on paper: the compass reading, the outline, a length on every wall. The app
takes them in that order.

**New plan** (one sheet; the button in sight on a 360 x 760 view):

1. The lead in one row (name, code, mobile, address from Arka), with Edit. Without a lead: one row to add the
   client, which may wait.
2. **House facing, front (gate side)**: the compass reading typed in degrees, or read by the phone's compass
   (the tool that exists), or one of the eight directions. The degrees are the value kept (`site.faces`, as
   today). The reading is the one taken at the front wall looking out at the gate, as the executives take it.
3. Floors, G to G+5.
4. **Roof outline**: Rectangle (Front and Side, as today, then Start), Other shape (opens the editor), Map
   picture (Trace as today, then the editor's lengths).

**Roof outline** (one editor for every outline: house, floor, room, mumty, neighbour; it replaces Draw and
Shape). A flat paper with a 1 m grid. No 3D, no panels, no shadows under it. The front is at the foot of the
screen, marked FRONT · GATE SIDE; the north arrow is turned by the degrees typed. Walls are numbered 1 to n
from the front wall, anticlockwise, as everywhere else in the app.

- **Step 1, Shape.** Start from Rectangle, L shape, U shape, T shape, **Sketch** (one finger stroke, 1.4), or
  Map picture. Then: drag a wall (it moves square to itself, its neighbours stretch), drag a corner, tap a wall
  for **Add step** (a step in that wall where it was tapped) or **Slanted** (that wall may leave the square);
  **Turn** (a quarter) and **Flip** to bring it to the sketch; a wall tapped can be made the front. No sizes
  yet: every state is a closed outline, so nothing can be left half drawn.
- **Step 2, Wall lengths.** Wall 1 first, then Next wall, round the outline; any wall can be tapped on the
  drawing. The pad is the one of today (mm, ft in, m) without the arrows.
- **Use this outline** writes the outline; only then are the panels placed for the first time.
- Back asks whether to keep the outline as it is. Nothing is thrown away without a question.

For a room or a mumty the roof it stands on is drawn grey behind it and the outline stays inside it.

### 1.3 The rules of the lengths

Right-angled walls close when the walls going right add up to the walls going left, and the same for up and
down. So:

- **Worked out (gold).** On each axis, when every wall but one is typed, the last one is worked out. An outline
  of n right-angled walls is fixed by n − 2 typed lengths: the L of the example by four (9,000, 5,000, 4,000,
  7,000 give 5,000 and 12,000).
- **Not yet (grey).** A wall neither typed nor worked out keeps the proportion it was drawn with.
- **A gold wall may be typed too.** Then it is a check of the tape.
- **Tape check.** When every wall of an axis is typed and they do not close: up to 50 mm (**assumption**) the
  difference is spread over those walls and one line says so ("Closes within 30 mm"). Beyond that a card names
  the walls in the person's own numbers ("Wall 1 is 9,000. Walls 3 and 5 together are 9,300.") with one tap
  on any of them to measure it again, and **All are right: a corner is not square**.
- **Not square.** The app then asks for one diagonal, naming its two corners, and draws the true shape with the
  solver the app has (`shapefit.solve`: lengths and a diagonal, least squares). An angle is never asked.
- **A slanted wall** closes the outline by itself: its length is worked out, and typing it is a check.
- The outline may not cross itself: a length that would fold the shape is refused with the wall named.

Taps for the L-shaped roof of the example (six walls): Draw today about 31 (each of five walls an arrow,
four digits and Next or Close, then Use this shape); proposed about 23 to 25 (the shape, a Turn or Flip if
needed, Next, four lengths of four digits each with Next wall, Use this outline), with no direction to get
wrong.

### 1.4 The sketch

One finger stroke of the outline, in one go, starting anywhere. `docs/prototypes/sketch.js` (`fromStroke`):

1. Thin the stroke; find the general tilt of the drawing (within 15 degrees) and turn it back.
2. Start the ring at the point farthest from the middle, so the place the finger started is not taken for a
   corner; simplify (Douglas-Peucker at 5% of the diagonal).
3. Tidy: walls running the same way are joined, spikes dropped; a short slanted piece between two walls of
   the same axis is a step; a short slanted piece between a level and an upright wall is a rounded corner; a
   wall under 9% of the size is taken out.
4. Square it (a level wall has one height, an upright wall one x), line up walls that nearly line up, turn it
   anticlockwise, make wall 1 the lowest level wall going right.
5. It returns the corners and the way each wall runs, or a refusal with the reason (too short, crosses itself).
   A wall more than 30 degrees off both axes stays slanted.

Tried on strokes made by a model of a shaky hand (rounded corners, jitter, drift, a tilt, the end short of or
past the start), 1,500 strokes a shape, nine shapes (`node sketch-test.js 1500`, about 0.4 ms a stroke):

| Shape | An ordinary hand | A rougher hand |
|---|---|---|
| Rectangle, L, Z, Steps | 100% | 98.4 to 99.3% |
| U, T, Plus | 99.9% | 94.8 to 97.3% |
| Cut corner (one slanted wall) | 100% | 95.0% |
| Notch in the back | 99.7% | 95.3% |
| All nine | **99.9%** | **97.2%** |

These are strokes from a model written here, not from fingers on a phone: the first build has to be tried by
hand. A miss costs one Draw again, or one Add step on the shape it gave.

### 1.5 How it is built

- **`www/js/outline.js`** (new) replaces `draw.js` and the shape mode (`A.setMode('shape')` and its handles in
  `edit.js`). Its drawing is 2D (a canvas or SVG over `#view`, its own slide and pinch): no picking in 3D,
  sharp labels, nothing of the scene to hide. State: `{ id, dirs or pts, len: [typed or null], slant: [i],
  diag, step }`.
- **`www/js/engine/shapefit.js`**: add `fromStroke(raw, o)` (the prototype), `ortho(pts, len)` giving
  `{ pts, calc: [i], free: [i], miss: { x, y }, issue }` by plain sums (no iteration), `diagonalFor(pts)` (the
  two corners to ask for); keep `solve` for the not-square case. `walk` goes with Draw (only `draw.js` uses it).
- **`app.js`**: `A.newPlanSheet` in the new order; with Other shape the plan has no house until Use this
  outline (so no default house, no layout run under the editor). `A.setMode('outline')`.
- **`build.js`**: a building's card gets one row, Outline, in place of the chips Shape and Draw.
  **`picture.js`**: Trace ends in step 2 of the editor. **`guide.js`**: How to use, step 2, and the worked
  example "A roof that is not a rectangle". **`main.js`**: `&outline=1` in place of `&draw=1` and `&shape=1`.
- **The plan's data does not change**: `b.pts` and the measured flags `b.m.e<k>` as today. Older plans open
  the same; nothing to move.
- **Tests**: engine tests for `fromStroke` (the prototype's hand with fixed seeds), `ortho` (worked out walls,
  the 50 mm spread, the check beyond it, a fold refused), the not-square case against `solve`; a finger flow
  `outline` (New plan with degrees, L shape, four lengths, a tape check, a sketch by touch, Back asking); the
  Draw checks of the present flows go.
- **Words**: Roof outline, Shape, Wall lengths, Sketch, Draw again, Add step, Slanted, Turn, Flip, Front · gate
  side, Next wall, worked out, Tape check, Measure one again, "a corner is not square", Use this outline.
- **Size**: one build.

## 2. Proposal B: Electrical (the inverter, the meter, earthing, the cables)

### 2.1 In which system, and after which step

In SuryaX, as a **fifth tab, Electrical, after Sun**: Build, Solar, Sun, Electrical, Share. The model already
has what a cable needs: the roof, what stands on it, every wall, the neighbours, the floors, the tables. Arka
gets the result (2.6).

After Sun because a route starts at a table, and the tables move until the shade is right. Nothing breaks if a
table moves later: the routes are worked out again. The tab is optional: a plan without it shares as today
and page 2 keeps its typed lengths. It is meant for the technical survey, with the client on site: where the
inverter goes and which way the cable comes down are agreed there (**assumption**: the Project Coordinator
does it).

### 2.2 The parts

Each is a thing on the model, placed and moved like a balcony on a wall or a tank on the roof.

| Part | Where | Set on its card | Seen as |
|---|---|---|---|
| **Inverter**, with its DCDB and ACDB beside it | On a wall: the terrace (parapet side, the mumty), any floor; outside, or **inside** (under cover) | Wall, height above the floor (1,500, **assumption**), from the corner, model | A box at its true size on the wall, the two boards beside it, the worker for scale |
| **Meter** | On a wall, usually the ground floor | Wall, height (1,500, **assumption**), from the corner | A box on the wall |
| **Earthing pits** | On the ground beside the house | How many (3: structure, inverter, lightning arrester), where | A chamber lid in the ground |
| **Lightning arrester** | On the roof or the mumty | Place, mast height | A thin mast; it throws shade and is counted in it |

Inverter sizes come from a short list by model (two read from datasheets on 9 Dec: Sungrow SG3.0RS
410 x 270 x 150 mm, 10 kg; Deye SUN-3K-G04 280 x 310 x 184 mm). The make and size asked come from the lead's
requirement, as the panel does.

The earthing default follows UPNEDA's "Solar Rooftop Primer for Vendors, 3 kW" (read 9 Dec): two pits, one for
the array structure and one for the inverter and AC side, each 5 ohm or less, one lightning arrester at the
highest point of the plant with a pit of its own, one DCDB and one ACDB. ST Green's own practice decides
(section 6).

### 2.3 The routes are worked out, not drawn

A line drawn by hand goes stale the moment a table moves. So the person places the parts and the app finds
each cable's way (`docs/prototypes/route.js`):

- **The cables**: DC from each table to the DCDB; AC from the ACDB to the meter; earthing from the structure to
  its pit and from the inverter to its pit; the arrester's conductor to its own pit.
- **On the roof**: square to the walls, round what stands on it (each thing grown by 80 mm), along a line just
  inside the parapet.
- **Down**: over the parapet and straight down an outside wall that is **free** (no neighbour stands against
  it: read from the model), then level along the wall at the height of the end, then across the ground to a pit.
- **Fewest bends**: of two ways of the same length the one with fewer bends wins (a bend counts as 300 mm in
  the search, not in the length).
- **How**: a grid of the x and y of every corner of the roof, of the things on it and of the two ends; steps
  along the grid that cross nothing; the shortest way by Dijkstra, the state being the place and the way it
  was reached.
- **Way down**, one choice for the plan: Automatic (the shortest), a wall picked, **Through the duct** (a duct
  on the roof: straight down inside it, then square to the end), or **Inside the house** (a length typed:
  stairs and rooms are not in the model).
- **No way**: when every wall has a neighbour and there is no duct, the app says so and asks for the length.
- **Add a point**: a tap on the roof the cable must pass (a pipe run that exists).
- **A typed length always wins**: any length can be typed over; it is then marked typed and the model no
  longer changes it.

### 2.4 The lengths

Route in metres, and the cable to order: **route + 10% slack + 1 m at each end, rounded up to a whole metre**
(**assumption**; the three numbers are App settings). The DC cable is two runs, red and black, for each string
(one string by default, **assumption**). Conduit is the DC route plus the AC route (**assumption**).

Included lengths and a rate per extra metre (App settings) would give page 2's Extra Cable Cost by itself;
ST Green's numbers are not known here (section 6). Until then the cost stays typed.

### 2.5 The checks

- **Direct sun on the inverter**: the hours a day on its worst day, by the shade engine (rays from the
  inverter's face to the sun, as for a panel). Amber above 1 hour (**assumption**), with Add a canopy and Other
  positions. Under cover: not checked.
- **Other positions**: a sheet listing candidate positions on this house, each with its DC and AC cable and its
  sun, so the choice is made in metres.
- The arrester's shade on the panels (it is a thin pole in the shade engine already); an arrester lower than the
  highest point of the plant.
- A part missing: the length that needs it says "Place the meter".
- The inverter out of reach or too low (under 1,000 or over 1,800 above the floor, **assumption**).

### 2.6 What comes out

- The tab's numbers, and a line in the message ("Inverter: terrace, mumty wall. DC 28 m, AC 27 m").
- **Design PDF**: a page **Electrical layout** after Structure colour coding (the plan with the routes and the
  parts lettered, the inverter wall with the worker, the equipment, the cable schedule, the checks); a setting
  shows it or not. Page 2's Inverter Location and its cable table take the tab's values; typed values stay
  when the tab is not used.
- **Arka**: summary keys `inverter_at`, `dc_m`, `ac_m`, `earth_m`, `la_m`, `conduit_m` on the plan, for the
  Order and the quote's extra cable line later (to check against `roof_plans.summary` in the ark repository).

### 2.7 The trial on the sample site

The sample is a row house: neighbours stand against three walls, so the only free wall is the front. Routes by
`node route-test.js` (ten routes in 70 ms in node on a computer; a phone not measured):

| Cable | Route | Bends | Cable to order |
|---|---|---|---|
| DC, Table 1 to the DCDB (inverter on wall 2 of the mumty) | 10.2 m | 1 | 28 m (2 runs of 14) |
| AC, ACDB to the meter on the front wall | 22.2 m | 4 | 27 m |
| Earthing, structure to pit 1 | 10.6 m | 4 | 14 m |
| Earthing, inverter to pit 2 | 24.9 m | 4 | 30 m |
| Arrester to pit 3 | 23.7 m | 4 | 29 m |
| AC, with the front wall not allowed | no way | | a typed length |

Risers are in the routes (2,405 down the back column, 1,350 up to the boards, 2,400 down the mumty and 1,500 of
mast for the arrester).

The inverter at other positions, and the direct sun on each (the app's own sun and ray check, run in the page):

| Position | DC | AC | Direct sun on the inverter |
|---|---|---|---|
| Terrace, wall 2 of the mumty (faces east), outside | 28 m | 27 m | 3 h to 4 h 20 min a day, mornings, all year |
| The same wall, inside the mumty | 28 m | 27 m | none (under cover) |
| First floor, front wall (faces south, no chajja in the model) | 32 m | 7 m | up to 11 h a day (March, September); 4 h 30 min in May |
| Ground floor, front wall, beside the meter | 38 m | 3 m | up to 9 h 40 min a day (September) |

### 2.8 How it is built

- **`www/js/engine/route.js`** from the prototype, made general: the roof as its real outline (the grid points
  inside the polygon, not a rectangle); the parapet of each wall by its own height; free stretches of a wall
  from the other buildings (a neighbour lower than the drop frees the wall above its top); tables on an upper
  roof (a floor on the house, the mumty's top) joined to the lower roof down the upper block's wall; ducts as
  drops. `route(W, from, to, opts)` gives `{ L, pts, bends }` or null; `cable(mm, runs, S)`.
- **The plan**: `plan.elec = { parts: [{ id, kind: 'inv' | 'meter' | 'pit' | 'la', on, wall, s, z, cx, cy, h,
  cover, model }], down: 'auto' | { wall } | { duct } | 'inside', via: [[x, y]], strings: 1,
  typed: { dc, ac, e1, e2, la, conduit } }`. The plan's version stays 5: `normalise` keeps keys it does not
  know, so an older build should keep `elec` and show nothing of it (to check in the build).
- **`scene.js`**: the parts as meshes and the cables as tubes in their colours (DC red, AC blue, earthing green,
  arrester purple); a part on a wall is picked and slid like a balcony (`att`, `wallMove` in `edit.js`).
- **`www/js/elecui.js`** (new): the tab, the cards, Other positions (candidates: each free wall at each floor
  and the mumty's walls, ranked by cable and sun), Way down.
- **`shade.js`**: `sunOn(point, normal, W, tables, S)` from the year's suns (the mock used `casters`, `hits`
  and `RP.sun.at` in the page).
- **`doc.js`**: `elecPage` (the plan by `SC.shot` straight down with the routes drawn in the page's 2D layer,
  the wall picture by `VW.best`, the schedule), page 2's values; **`report.js`**: the texts and the summary
  keys; **App settings**: a part Electrical (slack, end allowance, pits, heights, included lengths and rate,
  inverter models).
- **Tests**: engine tests for the routes of the sample, an L-shaped roof, no free wall, a duct, a table on an
  upper roof, the lengths rule, the sun on the inverter against a count by hand; a finger flow `elec`.
- **Size**: two builds. First the parts, the routes, the lengths, the checks and the tab; then the PDF page,
  page 2, Arka's summary and the cost.

### 2.9 What it does not do

- Nothing inside the house is modelled: a way down the stairs is a typed length.
- The lengths are for ordering and for agreeing the extra cable, within about a metre; the PDF page says they
  are verified on site before installation.
- No cable sizes, breaker ratings, voltage drop or string voltage: a later step, and the string check needs
  panel data the app does not hold (open circuit voltage, temperature coefficients).

## 3. The pictures

On the canvas page, three rows: the outline today (4), the outline proposed (5), Electrical proposed (4). The
Electrical pictures are the app's real 3D view of the sample site with the parts and cables drawn into the
scene by a script; their figures are the prototype's. The sketch picture shows a real output of `fromStroke`.

## 4. The UI and UX check

Method: 24 screens at 360 x 640, 360 x 760 and 412 x 915, measured in the page: what runs off the screen, text
cut, touch targets under 36 px, text under 11.5 px, contrast under 4.5 to 1, the main button below the fold,
how far a tray or sheet scrolls. Nothing ran off the screen sideways and there were no page errors.

| # | Finding | Measured | Proposed |
|---|---|---|---|
| 1 | The Solar tab holds about three screens in its tray. Auto layout and Fit check are below the fold on every size tried. | The tray scrolls 448, 422 and 343 px | System size as one row with its value; Panel, Structure, Sets, Facing, Material and Wall gap behind one row "System setup"; Auto layout in the first screen |
| 2 | Small grey text is hard to read in the sun: the feet under a mm value, "Standard", "Add or remove", the tab names not picked. | 11 to 11.5 px at 2.8 to 3.1 to 1 | 12 px and a darker grey (4.5 to 1 or more) |
| 3 | The units tile breaks into three lines at 360 px and its arrow lies on the number. | Seen at 360 px | A shorter label ("units a year*"), the arrow apart |
| 4 | Small touch targets. | Close on every sheet 34 px; the sun chip 32; the status pill 34; "Join two sets" a text link | 40 px or more |
| 5 | The Sun tab shows two switches before its results; on a 640 px phone the results are below the fold. | The tray scrolls 336 px | The 21 December result and the annual shade row first |
| 6 | Project details is one long form with Save at its end; each choice has an empty box above its chips. | The sheet scrolls 860 to 970 px | Chips only, with Other; saved as it is changed, no Save |
| 7 | New plan: Start below the fold on 640 and 760 px. | Start at 866 px | Proposal A |
| 8 | The top bar's second line is cut ("Kamla N..."); "Design P..." is cut on the plan menu's tile. | 360 px | The address off the top bar; a shorter tile label |
| 9 | Leaving Draw throws the outline away without a question. | 1.1, point 8 | Proposal A |

Not a fault of the screens: the design PDF says "customer" where ST Green's own papers say "client" (asked in
section 6).

Points 1 to 6 and 8 are small and can go into the Roof outline build.

## 5. Order of work proposed

1. **6.7.0**: Roof outline with the new New plan, and the UI points 1 to 6 and 8.
2. **6.8.0**: Electrical, first part (parts, routes, lengths, checks, the tab).
3. **6.9.0**: Electrical, second part (the PDF page, page 2, Arka's summary, the cost).

On 9 Dec (04:10) he had named the cable route for 6.7; the outline came first in his message of 14:01. His word
decides.

## 6. For Bharat to decide

1. The order of section 5.
2. Draw and Shape removed once Roof outline is in (one way), or kept for a time?
3. Where ST Green mounts the inverter as a rule (terrace wall, inside the mumty or staircase, ground floor by
   the meter), and at what height.
4. How cable is counted on the Order: DC as one length or red and black; the slack added; the cable included
   in a system and the rate for an extra metre.
5. Earthing pits: three as a rule? How far apart, and where on a row house with no open ground? The lightning
   arrester: always one, where, how tall a mast?
6. A conduit down the front of the house: acceptable to clients, or always through the duct or the staircase?
7. Which phones the executives use (the smallest screen to design for).
8. "Client" in place of "customer" on the design PDF?

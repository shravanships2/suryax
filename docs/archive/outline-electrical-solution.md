# Roof outline, Electrical layout, the 3D look, the camera, and the UI check: solution of 9 Dec 2026

**Status: proposed on 9 Dec 2026; partly built.** Written for Bharat's messages of 9 Dec 2026. Built since, on his
word of 9 Dec (22:46): the lightning arrester on a purlin end or a pillar, the gate, and the 3D look's step 1 in
**6.7.0**; the **first build of section 2** (the switch, the tab, the parts, laying on the roof and on the wall faces,
Through the wall, typed runs, the lengths, See-through, the PDF page, page 2, Arka's summary) in **6.8.0**
(`www/js/engine/elec.js`, `www/js/elecui.js`; `CLAUDE.md`, section 5 "Electrical" and section 6 "6.8"); the
**second build of section 2** (Inside view, Wall view drawn in 2D to scale, the duct, Show the route for Follow a
cable, the video's shot, the checks, the default for new plans, the rule of the cable to order in App settings) in
**6.9.0**, on his word of 10 Dec (11:41: "do it by your assumptions you took"; `CLAUDE.md`, section 6 "6.9"). Still
proposed: section 1 (the Roof outline), section 3's steps 2 and 3, section 4 (the camera); of section 2, points on
walls the model does not have (partitions) and doors.

- 14:01: "the drawing on phone the outlining im just confused doing it can we build more robust system which is
  smarter for that", "i wanna put the degree of the house first coz he will draw on paper so he will have the
  degree already", "propose the design or process of putting wires and inverter how will it look and in which
  system we should do it ... and how will be seeing inverter", "don't code yet propose me the best robust smart
  solution ... how youll implement it note that too for yourself", "also run a test for ui/ux". Sections 1, 6.
- 18:49: the routes are decided by people, not by the app; the Electrical section optional; a view of what is
  inside; the looks of the 3D blocks. Sections 2, 3.
- 19:14: any path, as real houses are wired; the camera "like google maps" or "anywhere". Sections 2.3, 4. (The
  same message asked for fixes to the tables: built as 6.6.2, not part of this paper.)

Nothing in `www/` changed for this paper. What exists:

| What | Where |
|---|---|
| The screens, as mock pictures (the app's own page and styles, the view and the tray replaced by a script) | Design canvas "Design PDF: proposed new layout", page **Outline and Electrical, 9 Dec**: https://claude.ai/artifact/Vhdf3bQL9jNR6vyBQ98AFe#page-p9dec |
| The sketch straightener, tried | `docs/prototypes/sketch.js`, `sketch-test.js` |
| A cable laid by hand: the joins and the lengths, tried on the sample site | `docs/prototypes/lay.js`, `lay-test.js` |
| The cable router of the first Electrical proposal (dropped, 2.13) | `docs/prototypes/route.js`, `route-test.js` |
| The UI check | section 6 (the script and its pictures were outside the repository) |

A number that was not measured or given is marked **assumption**. Section 8 lists what Bharat has to decide.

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

## 2. Proposal B: Electrical layout, laid by hand

**Proposed again on 9 Dec, after his messages of 18:49 and 19:14.** The first proposal (14:01) let the app work out
every cable route. He rejected that: "the main thing about wiring paths and inverter is that we decide it according
to use not by the computer coz it's done according to use shortest path without interuppting the way or it's done
according to client", "we are the one who put this not the app", "the la right now goes on the purlin maybe in some
site well have pillar for la", "keep this optional this electrical section", "it can be going from anywhere ... inside
of wall throug the wall or like parapet ... through duct ... from insdie walls outside walla and where on the wall",
"keep this section separated we can switch it on or off in the plan so that it gets in the pdf and video or not",
"how do we see the inside wall inverter or the wiring that is inside is there any view for that??". And at 19:14:
"don't just take my words of wire path it could be any path ... consider practical real world thing and indian
household typically or posh". What was proposed first is in 2.13.

### 2.1 The idea

The person places every part and taps every turn of every cable. The app does three things and no more:

1. It **joins** two taps along the building: on the surface, square to the walls, never through the air.
2. It **measures** what it joined.
3. It **shows** it: on the model, inside the house, on a wall, in the design PDF and the video.

The app proposes no position and no route. Where two taps have no simple join it says so and waits: the person adds
a point, a way through, or a length typed from the tape. Nothing can block a plan: any stretch can be a typed length.

### 2.2 Optional and separate

| | |
|---|---|
| The switch | The plan's menu, This plan, **Electrical layout**. Off by default. App settings, Design PDF and video: Off or On for new plans. |
| Off | No tab, no PDF page, no shot in the video, no line in the message, no check, nothing sent to Arka. Project details keep their typed cable lengths, as today. A plan without it is whole. |
| On | A fifth tab, **Electrical**, after Sun. A PDF page, Electrical layout, before Notes and approval. One shot in the video. Page 2's Inverter Location and its cable table are filled from it. A line in the message. |
| For the team only | In the tab, **PDF and video: Included** or Not included: laid for the cable order, not shown to the client. |
| Switched off again | What was laid is kept on the plan and comes back when it is switched on. |

### 2.3 What a house really has

Any path must be possible, not only the ones he named. These are the cases the design was checked against: a
typical Agra house (G+1 or G+2, flat roof, mumty over the stairs, neighbours against two or three walls) and a
larger or newer house. Read on 9 Dec for this: UPNEDA's vendor primer for 3 kW (cables in conduit or trays, AC and
DC apart), and installer guides on where the inverter goes (a shaded, ventilated wall near the main board; the
wall of the stair-head room or the top landing; the parking or the porch beside the meter).

| In the house | Typical | Larger or newer house | In the app |
|---|---|---|---|
| Inverter | On the mumty's wall on the terrace, the shaded side. On the top landing of the stairs. On the ground floor beside the meter or the main board. On a covered balcony or verandah. In the parking. | A utility or electrical room. The stilt parking. A store. A service balcony. | A part on any wall face of any block: outside, or inside in Inside view, on any floor; or on a wall inside that the model does not have. |
| The way down | Surface conduit down an outer wall, often the side or the back for looks. Down the stairwell wall from the mumty. Down the plumbing duct. | A conduit laid in the walls when the house was built. A service shaft. Above a false ceiling. | Runs on wall faces. Into the duct. Typed run (the stairs, an existing conduit, a false ceiling). |
| From the roof to the wall | Over the parapet. Through a hole in the parapet at the floor, beside the rain water spout. Through the mumty's door or its wall. | A sleeve left in the slab or the parapet. | Over the parapet. Through the parapet. Through the wall. |
| Into a room | A hole through the wall. Through a window or ventilator frame. Through the sleeve of an AC. | The conduit ends in a box on the wall. | Through the wall, at the point tapped. |
| Meter and main board | On the front wall or in the porch. Under the stairs. On the gate pillar or the boundary wall. | A meter room. A panel in the parking. | Meter board on any wall, the boundary wall too. A run on the ground or buried across the yard. |
| Earthing pits | In soil in the front or the side setback. In the strip by the road where the plot is paved all over. | In the garden, in a chamber with a cover. | Pits on the ground, the strip or wire down an outer wall to each. |
| Lightning arrester | On the structure: today on the purlin (his word). Or on its own pillar on the roof or the parapet. | An arrester on a mast. | On the structure (a table, an end of a purlin), or On its own pillar (its place and height). |

### 2.4 The parts

| Part | Placed | Its card |
|---|---|---|
| Inverter, with its DCDB and ACDB beside it | Tap the tile, then tap the wall: outside in the 3D view, inside in Inside view. It lands flat on the wall, 1,500 above that floor (**assumption**). | "Wall 2 of the house · G+1 · inside", From the corner, Height above the floor, Move, Boards apart (each board placed by itself), Delete. Hold and slide: along the wall, round a corner, onto another wall. |
| Meter board (or the main board the AC cable ends at) | The same, on any wall: the house, a boundary wall, a gate pillar. | The same two numbers. |
| Earthing pits | Tap the ground. One to three (**assumption**: structure, inverter, arrester). | Distance from two walls. |
| Lightning arrester | **On the structure**: tap a table; it stands on the end of its top purlin, the rod above the panels' high edge. Other end, Other table. Or **On its own pillar**: tap the roof or the parapet, type its height. | Mounted, Rod (1,000: **assumption**), its earthing. A pillar is counted for shade as a pole. |
| A part on a wall inside that the model does not have | In Inside view, tap the floor where that wall stands, pick which way the part faces. It is drawn on a short piece of wall. | From wall 1, From wall 2, Height above the floor. |

Sizes: the inverter of the plan's kW from a short list (Sungrow SG3.0RS 410 × 270 × 150, Deye SUN-3K-G04
280 × 310 × 184: from datasheets found on the web, **to confirm**), boards 220 × 300 × 110 (**assumption**).

### 2.5 Laying a cable

The cables are known from the parts: DC from each table to the DCDB (two runs), AC from the ACDB to the meter
board, earthing from the structure and from the inverter to their pits, the arrester to its pit. Add cable for
anything else. A cable not laid is a thin dashed line from its start to its end, marked Not laid.

1. Tap the cable. Its start and its end are marked.
2. Tap where it goes next: a point on the roof, a parapet, a wall, a duct, the ground. The app joins it to the
   point before and shows the length so far. A numbered dot stays at every tap.
3. Go on to the end. A tap on the end part finishes the cable.
4. Any point later: hold and slide it on its surface, or type its two numbers, or remove it. A tap on a run puts
   a new point in it. The lengths follow.

| A run | How the person puts it | How the app joins and measures it |
|---|---|---|
| On the roof floor | A tap on the roof | Square to the walls, the way that crosses nothing standing there. **Flip** gives the other square way, **Straight** the direct one. |
| Along the parapet | A tap at the parapet's foot | Along the foot, 60 from the face. |
| Over the parapet | A tap on the outside wall after a point on the roof | Up the inside face, over the top, down the outside, above the point tapped. |
| Through the parapet or a wall | **Through the wall** on a point | Straight through: the wall's thickness (230, the parapet as set: 230 is an **assumption**, a setting). |
| On an outside wall | A tap on the wall | Up or down first, then level. Flip: level first. Round a corner at the height of the point before. |
| On an inside wall | The same, in Inside view | The same. |
| Inside, across a room or on a wall the model does not have | A tap on the floor in Inside view, with its height | Level and square to it, then up or down. |
| In a duct or shaft | A tap on the duct, then the floor and the height where it leaves | Straight down the duct. The duct is taken to run straight down through the floors (**assumption**). |
| Down the stairs, in a conduit already in the walls, above a false ceiling | **Typed run** | The length typed from the tape. Drawn dashed between its two ends, with its length. |
| On the structure | The cable starts at a table or at the arrester | Along the purlin, down the rafter and the column: counted by the app from the kit. |
| On the ground | A tap on the ground | Straight to it. |

- **Where on the wall**: every point on a wall has two numbers, **From the corner** and **Height above the
  floor** (with its floor: G, G+1, the roof), as a balcony has. A tap is drawn to the nearest of: a floor line,
  300 above a floor, the parapet's top and foot, straight above or below the point before, level with it, a
  corner. Then the numbers can be typed.
- **Follow a cable**: a tap on a cable already laid takes its way from there, beside it, until the next tap
  elsewhere: the earthing of the inverter beside the AC cable in two taps.
- **How a run is laid** (a mark on the run, for the conduit and the drawing): In new conduit (default), In an
  existing conduit, Buried. The length is the same.
- **No guess**: from a point on the roof to a point inside under the roof there is no way on the surface. The
  app says "Say how the cable gets inside: Through the wall, Into the duct, or a Typed run."
- A point is kept by its surface: the block, the wall, the distance from the wall's corner, the floor and the
  height above it. When a wall is corrected the points stay on it. When a part is moved its last run is joined
  again; if there is no simple join the cable is marked "Check this cable" and nothing is guessed.

### 2.6 Seeing what is inside

| View | What it shows | For |
|---|---|---|
| The 3D view, as now | A run behind a wall or under the roof is drawn dashed through it, always. Nothing laid is ever out of sight. | The roof and the outside. |
| **Inside** (a button on the view, then Roof, G+1, G) | The building cut level just under the slab of the storey picked, the storeys above and the things on them hidden, the neighbours cut at the same level. The storey is open from above: its floor with a 1 m grid, its walls from inside, the duct as a shaft. The light is even so no wall is in the dark. | Placing the inverter on an inside wall. Tapping points inside. Showing the client where the inverter hangs. |
| **See-through** (a button on the view) | The house as glass, the neighbours faint, the floors as plates: every cable from the panels to the pits in one picture. | The overview, the PDF, the video. |
| **Wall view** (a double tap on a wall, or Wall on a point's card) | The wall flat, square on, as Top is for the roof: its floor lines, the parts and the cables on it, the two numbers of the point picked as dimensions. Outside face or inside face. | Where on the wall. The drawing of the inverter's wall for the installer. |

A camera that walks inside the rooms was considered and is **not proposed**: the model has no rooms, so it would
walk in an empty shell. The storey opened from above shows more in one look and needs nothing new measured.

### 2.7 The lengths

- Each cable: the **route** (what the app joined, with the typed runs and what is on the structure) and the
  **cable to order**. The rule is his, in App settings: slack in %, a length at each end, the number of DC runs.
  Until he says: route + 10% + 1 m at each end, rounded up to a metre, DC twice (**assumption**).
- **Conduit**: the runs marked In new conduit of the DC and the AC cable, each by itself, AC and DC apart
  (**assumption**: a shared way is two conduits).
- Page 2 of the PDF and Project details take these lengths while the layout is on; a length typed there by hand
  wins and is marked as typed.

### 2.8 The checks

They advise. None refuses a route.

| Check | Words |
|---|---|
| A cable not finished, a part not placed | "AC cable: not laid." |
| The direct sun on an inverter outside, from the shade engine | "Inverter in direct sun up to 4 h 20 min a day." |
| A run across a Keep free area or in front of a door ("without interrupting the way") | "The DC cable crosses the way to the mumty door." |
| A run on a wall where a neighbour stands against it | "The AC cable is on wall 2 where Neighbour 2 stands: it cannot be reached." |
| A cable whose part or wall was moved and has no simple join now | "Check this cable." |

### 2.9 What comes out

| Where | What |
|---|---|
| Design PDF, page **Electrical layout** | The See-through picture. The plan of the storey with the inverter and the plan of the roof, with the routes. The wall of the inverter, flat, with its heights. The cable schedule: each cable, its way in words made from its runs ("Down the back column of Table 1, along the east parapet, down the duct to the first floor, on wall 2 to the DCDB"), its route and the cable to order. The parts. The line: "Positions and routes as decided at the site survey with the client. They are confirmed on site before installation." |
| Design PDF, page 2 | Inverter Location ("First floor, inside, wall 2") and the cable table. |
| Video | One shot of 3 seconds after Structure: the house See-through, the cables drawn in along their way. |
| Message | "• Inverter: first floor, inside" and the cable lengths. |
| Arka | Summary keys: inverter_location, dc_m, ac_m, earth_m, la_m, conduit_m. |

### 2.10 The trial on the sample site (`docs/prototypes/lay.js`)

The join rules were written and run on the sample site with the points a person would tap. The inverter is
inside, on the first floor, on wall 2 (the east wall), 6,500 from the front corner, 1,500 above the floor.

| Cable | The taps | Route | To order |
|---|---|---|---|
| DC, Table 1 to the DCDB | The foot of the east parapet. The duct, leaving it 2,700 above the first floor. The DCDB. | 14.6 m: 2.4 down the column, 7.9 on the roof, 0.5 in the duct, 0.4 inside, 3.4 on the wall | 38 m (2 runs) |
| AC, ACDB to the meter board | Low on the same wall near the front corner. The front wall inside. Through the wall. The meter board. | 9.3 m: 7.2 on the inside walls, 0.3 through, 1.9 down the outside | 13 m |
| Earthing, structure to pit 1 | Low on the front wall outside (the app goes over the parapet). Pit 1. | 11.0 m | 15 m |
| Earthing, inverter to pit 2 | Follow the AC cable to the outside. Low on the wall. Pit 2. | 12.5 m | 16 m |
| Lightning arrester to pit 3 | Low on the front wall outside. Pit 3. | 19.6 m: 3.7 on the structure, 6.2 on the roof, 8.4 over and down, 1.3 to the pit | 24 m |
| DC again, down the stairs | The mumty's door. Typed run 12.5 m. | 23.3 m | 56 m (2 runs) |
| AC again, the ACDB on a wall inside that the model does not have | Two points inside. The front wall. Through. The meter board. | 12.2 m | 16 m |
| The roof straight to a point inside | | The app asks how the cable gets inside | |

Every leg the app drew runs along one axis (the test checks it). Two to four taps a cable. The typed 12.5 m and
the inverter's place are made up for the trial.

### 2.11 How it is built

**The data**, on the plan, none on a plan without it:

```
plan.elec = { on: true, show: { pdf: true, video: true },
  parts: [{ id, kind: 'inverter' | 'dcdb' | 'acdb' | 'meter' | 'pit' | 'la', at: POINT, model, with: [ids of the boards beside it],
            mount: 'table' | 'pillar', table, end, rod, h }],
  cables: [{ id, kind: 'dc' | 'ac' | 'earth' | 'la', from: part id or { table, column }, to: part id, runs: 2, pts: [POINT] }] }
POINT = { on: block id | 'ground', face: 'top' | wall number, side: 'out' | 'in', s (from the wall's first corner) | e (from its last),
          floor, h (above that floor) | xy (on a top, the ground, a floor inside),
          how: 'thru' | 'duct' | 'typed' | 'flip' | 'straight', typed: mm, laid: 'new' | 'old' | 'buried' }
```

| File | What |
|---|---|
| `engine/elec.js` (new) | The points on their surfaces, the joins of 2.5 (from `lay.js`), the lengths, the words of a way, the checks. No screen code. Tests in `test/blocks.test.js`. |
| `elecui.js` (new) | The tab, the parts' cards, laying a cable, a point's card, Follow a cable. |
| `scene.js` | The parts and the cables. Inside view: a cutting plane on the materials of the buildings, the cut faces, the inside faces and the floor of the storey. See-through. Wall view: the flat camera looking level at a wall. |
| `camera.js`, `edit.js` | Inside view lets the camera into the storey. A tap gives the block, the face and the point: it does so already for the roof and the walls; the inside faces are new. |
| `doc.js`, `video.js`, `report.js`, `arka.js` | The page, the shot, the checks and the message, the summary keys. |
| `share.js`, `app.js` | The switch in the plan's menu, the default in App settings, the rule of the lengths. |

Two builds. **First**: the switch, the parts, laying on the roof and the outside walls, the lengths, Wall view,
the PDF page with the plan and the schedule. **Second**: Inside view and See-through, points inside, the duct,
typed runs, Follow a cable, the video shot, the checks.

A build before these opens such a plan and ignores `plan.elec`; whether it keeps it when it saves is to be
checked before the first build (if not, every phone is updated first, as for a table's own column height).

### 2.12 What it does not do, and where it can be wrong

- No rooms, doors or stairs are modelled. Inside, a way that follows them is a typed run or points on the floor
  plan placed by eye and by the tape.
- The lengths are as good as the points. The slack covers small errors; a typed run is as good as the tape.
- The route can change on the day of installation. The PDF says so in one line.
- No cable size, no voltage drop, no single line diagram. They can follow once the lengths are trusted.
- About 3 to 5 minutes more on site for four parts and five cables (**estimate**, not timed).
- The screens were made on the app's own page with the parts and cables drawn into its 3D scene by a script.
  The cutting plane, the glass walls and the flat wall view were tried there and work in the phone-size browser;
  not on a phone.

### 2.13 What was proposed first (14:01) and dropped

The parts placed by the person, every route worked out by the app (square on the roof, over the parapet, down a
free wall, or through the duct) and worked out again when anything moved, with "Other positions" compared in
metres. Tried as `docs/prototypes/route.js` (10 routes of the sample site in about 70 ms; DC 28 m, AC 27 m with
the inverter on the mumty's wall). Dropped on his word: the route is a decision of the team or the client, made
for the use of the house, not a shortest path. The prototype stays as a record. One thing is kept from it: the
direct sun on the inverter counted by the shade engine (the mumty's east wall 3 h to 4 h 20 min a day, the front
wall up to 11 h), now as a check on a position the person chose.

## 3. The looks of the 3D model

His question (9 Dec, 18:49): "is there any improvement in the 3d blocks ?? like the looks of it?? propose that too."

How the scene is drawn now (`scene.js`): every surface is the same kind of material, lit by a sky light and the
sun with one shadow map. The sky is one flat colour. Nothing takes light from the sky as a reflection, and there
is no tone mapping. So the panels are a flat dark blue and the steel is black. A house is a box with a plinth,
a band at each slab and a coping; it has no door and no window.

Tried on the app's own page by a script (outside the repository). Picture: "The 3D model: the look now and
proposed", the same model and the same two views.

| Step | What changes | What it costs | Risk |
|---|---|---|---|
| 1. Light and finish | A sky that fades from blue to a pale horizon. Glass and steel reflect that sky (made once as a small picture of the sky and given only to the materials that shine), so the panels read as glass and the steel as steel. Tone mapping that keeps colours true. Thin lines on the edges of the buildings. A little more sun and a little less fill, for depth. The walls keep their colours. | The sky picture is made once, and again for dusk and for night on the Sun tab: three in all. No new geometry. | Low: nothing new is modelled, so nothing can be untrue. The design PDF and the video draw with the same scene, so their pictures change too and are to be looked at once. To be tried on a slow phone. |
| 2. Doors and windows | **Door** and **Window** as things on a wall, placed by hand, as a balcony and a chajja are: held and slid along the wall, with a width, a height and a sill. The client sees his own house. Electrical can use them: a cable through a window frame, an inverter beside a door. | Two new kinds in Build, their card and their drawing. They cast no shade and take no space. | Medium: more taps on site, so never asked for, only offered. |
| 3. For the eye only | Rows of windows on the neighbours and a road on the gate side, drawn by the app, not measured. A switch in App settings. | Small. | A window drawn where there is none is not true, and he rejects work that looks machine made. Off by default, or not built. |

Not proposed: screen effects (ambient shading, glow), slow on a phone and wrong for a drawing that is measured;
pictures of brick or paint on the walls, which make the model busy and date fast.

Recommended: step 1 as a small build of its own; step 2 with Electrical; step 3 only if he likes the picture.

## 4. The camera

His words (9 Dec, 19:14): "also like the camera moving like google maps properly 3d moving or maybe like camera we
can move anywhere."

Read two ways: the fingers on the 3D view should behave as on a map app; and the camera should be able to go
anywhere, inside the house too (his question of 18:49 on seeing the inverter inside). What the view does now was
read in `camera.js` and `edit.js`. How it feels under a finger cannot be tried here.

| Today | As a map app? | Where it can feel wrong |
|---|---|---|
| One finger slides the view; a flick glides on | Yes | A finger that rests on a thing lifts it (Hold to move): a slow slide that begins on a table moves the table, not the view |
| Two fingers: a pinch zooms, a twist turns after 7°, both up or down tilt | Mostly | A two-finger move is either a tilt or a zoom and turn, decided in its first 14 px: a tilt begun a little crooked zooms, and a zoom cannot end in a tilt |
| The view turns and zooms round the point under the fingers | Yes | With the view tilted low that point can be far away (30 m when nothing is under the fingers): a small twist swings the view a long way |
| The camera is kept out of every building, 250 clear | No | Near a wall or between two houses it is pushed up or out: the view jumps. It cannot go inside |
| It looks down by 5° at least | No | No level look along a wall, no look up at the underside of the panels |
| Zoom stops 0.9 m from the point | | A small part (an inverter, a clamp) cannot be looked at closely |
| No glide after a pinch or a twist; no zoom by a double tap and a slide | No | |

Proposed, in two steps:

1. **As a map app.** Two fingers slide, zoom, turn and tilt in one move. The turn point is under the fingers when
   that is on the site, else the middle of the screen at the height of our roof. At a building the camera slides
   along it and never jumps. A glide after a pinch and a twist. A double tap and a slide zooms with one finger.
   Hold to move lifts only the thing that is picked (a tap first), so a finger on the roof always moves the view.
   Built behind a switch (App settings, This phone, View gestures: Standard or New), so the two can be compared
   on his phone and one kept.
2. **Anywhere.** With Inside view the camera goes into the storey. A level look, and a look up to 30° (the
   underside of the panels, a chajja). Zoom to 0.3 m. **Stand here**: hold a point on any roof or floor and the
   camera stands there at eye height and looks round with one finger: what the client sees from his roof, and
   what stands between the panels and the sun.

A walk through the rooms is not proposed (2.6): there are no rooms in the model.

To ask him: which is it under his fingers? The view jumps near buildings; two fingers do not turn and tilt as he
expects; he wants to go inside, look level and come close; or a thing moves when the view should.

## 5. The pictures

On the canvas page, by rows: the outline today (4 boards), the outline proposed (5), Electrical as proposed
first (4, kept as a record), then **Electrical layout, laid by hand** (7: the switch, the tab, laying a cable,
the arrester, Inside view, Wall view, the PDF page) and **the 3D look** (5: two views now, with step 1, one with
step 2). The Electrical pictures are the app's real 3D view of the sample site with the parts and the cables
drawn into the scene by a script; the cables are the legs `lay.js` joined from the taps, and the lengths are its
own. The sketch picture shows a real output of `fromStroke`. The look pictures are the app's scene with the
changes of section 3 switched on.

## 6. The UI and UX check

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
section 8).

Points 1 to 6 and 8 are small and can go into the Roof outline build. Of point 2, the small grey "Add or
remove" on a table's card was the option he could not find on 9 Dec (19:14): put right in 6.6.2.

## 7. Order of work proposed

1. **6.6.2**, built on 9 Dec: the fixes to the tables (the ZAM 4 kW set, Add or remove panels).
2. **6.7.0**: Roof outline with the new New plan, and the UI points 1 to 6 and 8. He said of the sketch "i still
   didn't get it but yeah okay i'll try it": it is tried best in a build.
3. **The 3D look, step 1**: small, with 6.7.0 or after it.
4. **6.8.0 and 6.9.0**: Electrical layout in its two builds (2.11), with doors and windows on walls.
5. **The camera**: once he has said which of the readings of section 4 it is.

His word decides.

## 8. For Bharat to decide

1. 6.6.2: was the plan on ZAM, and does ASK sell a 4 kW set in ZAM?
2. Roof outline: build it now as 6.7.0? Draw and Shape removed once it is in, or kept for a time?
3. Electrical layout laid by hand (section 2): is this the way? The switch on the plan, the parts and the taps,
   typed runs for the stairs.
4. The cable to order: the slack in %, the length at each end, DC counted twice? Conduit: AC and DC each in its
   own? What is included in a system and the rate for an extra metre.
5. The numbers taken until he says: the wall 230 thick, the inverter 1,500 above the floor, the arrester's rod
   1,000, three earthing pits.
6. The 3D look: step 1 yes or no; doors and windows placed by hand, yes or no; windows on the neighbours and a
   road drawn by the app, yes or no.
7. The camera: which of the four of section 4.
8. Which phones the executives use (the smallest screen to design for).
9. "Client" in place of "customer" on the design PDF?

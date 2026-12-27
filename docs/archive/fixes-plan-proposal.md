# SuryaX: the fix list, the cards, the settings, the Sun tab, and the versions

Fifth paper, 15 Dec 2026, 23:40. **Proposed, not built.** It answers Bharat's message of 15 Dec, 22:38, sent with
six screens of 6.14.0 on the Sample site. Every fault he named was tried on 6.14 with fingers and traced in the code;
the fixes are worked out here with the functions to change, so the build can start from this page. The pictures are
in `docs/fixes-plan/` (boards 1 to 6), the trials in `docs/prototypes/fixes-plan/`.

Nothing in the app changed. The papers of 11 to 13 Dec stay as they are; section 5 here replaces their list of versions.

## 1. His message, as read

| # | His words (short) | Read as |
|---|---|---|
| 1 | "this ui in the executive app it like the fonts and the whole vibe ... note it for arka thread"; "another note of this roof design thing that is in the lead page" | Two notes kept for the Arka thread (in the project's memory, not in this repository): he likes SuryaX's look; the Roof design section of Arka's lead page gets its UI reworked later "to include this too". |
| 2 | "our measurements of distance between the front to back front to front and back to back and diaogonal distance has been changes and i will change that accordingly later so have that proper setting" | The four column distances of the structure change; his numbers come later; the app needs one proper place for them (3.8). |
| 3 | "if i wanna add the new structure i wanna start from scratch" | New structure type starts blank (3.8). |
| 4 | "rework on app settings again" | App settings regrouped (3.9). |
| 5 | "the duct is going out side the wall again with teen also to the neighbour" | A thing leaves the roof; the tin over the duct passes the wall (2, A1 to A7; 3.1, 3.2). |
| 6 | "these things here on the roof when colliding with parapet should stay inside that fix the colliding and physics all of it" | One check for every way a thing is moved or sized (3.1). |
| 7 | "when i do the papapet of chajja ... it's bugging and on the houes it's making chajja on every floor ... it's squeezed and not correct physics" | The parapet on the chajja edge (2, B1 to B5; 3.3). |
| 8 | "the ui of mumty settings is not proper ui/ux wise and also rework on all of the settings of things on roof" | One order for every card (3.7). |
| 9 | "if the neighbour house is touching our house we shoudn't have chajja on those sides right?? that physics is not there" | Right, and not there: a rule for it (3.4). |
| 10 | "say '1' '2' instead of whole wall 1 all the time only show 1 2 on the settings where ti's needed" | Wall marks as numbers, only where a card needs them (3.5). |
| 11 | "the purlins are not correct the hat purlin in the 3d model fix that make it realistic" | The kit's true sections in the 3D, the hat purlin drawn so it reads as one (3.6). |
| 12 | "the gate of house and mumty door is also glitching while doing the chajja parapet" | Part of 7 (B2, B4). |
| 13 | "the side view in the pdf was better the previous one" | The side view page of the PDF stays as 6.14 draws it (the frame to scale with every height); the section picture of the third and fourth paper is dropped. **Asked** (8, question 2). |
| 14 | "show the roof heat thing in the pdf ... we'll work on the pdf later" | The roof's sun map gets a place in the PDF; the PDF work is later (6). |
| 15 | "show the sun path too in the picture or in the playing video put option to show the sun path too while playing the day" | Sun path: a switch on the Sun tab, followed by Play, an option in the video and in Picture (3.10). |
| 16 | "work on the sun tab ... more info not cluttered crisp ... use proper terms" | The Sun tab reworked, the terms of the trade (3.10, 4). |
| 17 | "the whole web page concept is cool and what happens next and the executive see it's opened ... (i have n't setup the site yet) ... we'll work on those new pdf and page features later" | The design link, What happens next, opened and approved: liked, later (6). |
| 18 | "doe the 3d model in the app version somewhere inthe middle" | The 3D model is the third of five versions (5). |
| 19 | "yes work on the 3d models the architect one" | Unclear. Read as: the look decided on 13 Dec (C: our house real, the rest quiet) in the app, the architect's look for the drawings. **Asked** (8, question 1). |
| 20 | "do you have any suggestions for the working ui/ux or workflow ... of the main app" | Seven suggestions (7). |
| 21 | "first find the solutions ... do all the reasearch calculations now just don't code yet save it" | This paper and its trials. |

## 2. What was found

Tried on 6.14 served from the repository, on the Sample site, with the finger helper of the app's own tests
(`docs/prototypes/fixes-plan/lib.cjs`). Boards 1 and 2 show the screens.

### A. Things leave the roof (board 1)

| # | Way | What happened | Cause |
|---|---|---|---|
| A1 | A stretch dot | The duct's north dot pulled past wall 3: the duct is 3,900 wide and 900 onto Neighbour 3. | `stretchDrag` (`edit.js`) takes any outline that is not inside out. No test against walls or things. |
| A2 | A typed distance | From wall 2 typed 9,000 on a roof 7,700 wide: the duct stands on Neighbour 1. | `typeDist` (`build.js`): the pad allows 0 to 100,000 and moves the thing by the difference. |
| A3 | A typed size | The AC's length typed 4,000: it ends 2,875 inside Neighbour 2. | `typeSide` (`build.js`), `typeEdge` (`edit.js`): 50 to 300,000, no test. |
| A4 | Turn | The mumty in the corner turned 45°: two corners outside the house (436 and 486 past the outer face). | `turnPad` (`build.js`), `turnDrag` (`edit.js`): `PL.turnBy` with no test. |
| A5 | Copy | The duct's copy lands across wall 2, half in Neighbour 2. | `copy` (`build.js`): the copy is put one length and 300 beside the original. |
| A6 | A slide across | The AC slid north is put on Neighbour 3's roof: "on Neighbour 3 · theirs". | `dragMove`, `landOn` (`edit.js`): the highest block under the finger becomes what the thing stands on, when its top is no more than 300 above. The wall is then tested on that roof, not ours. |
| A7 | The sheet over a duct | With the duct against walls 2 and 3 the tin (low side 736) runs through the 900 parapet to its outer face, the neighbour's wall line. | `dshadeOf` (`plan.js`): the sheet is the opening grown by the overhang (150) on every side. Never tested. |
| A8 | A thing that starts wrong | After any of A1 to A5 the thing slides freely, also further out. | `startMove`: the last good place (`drag.ok`) is set only when the thing starts clear. |

Only the slide is checked (`PL.clash` in `startMove` and `dragMove`, since 6.5 and 6.13.1). `R.issues` warns "goes over
the edge" when a thing passes the **outer** face by 30, as one line among the warnings; nothing stops it and nothing
is said while it stands in the thickness of the parapet.

Not a fault: the AC slid under the table onto a column. With Auto layout the table is placed again clear of it (it
moved 250); with a manual layout the Fit check says so.

### B. The parapet on the chajja edge (board 2)

| # | What he saw | Cause |
|---|---|---|
| B1 | "chajja on every floor" on the house | Since 6.14 the walls under such a parapet stand the projection in (`w.body`, `world()` in `plan.js`), and `blockGroup` (`scene.js`) draws them there. But `details()` still draws the plinth, the band of every floor and the roof band round `w.poly`, the old line: each stands 600 out like a slab. |
| B2 | The gate glitching | `gate()` and `addOnWall` place the gate, its lintel, its jambs and the dark opening on the wall of `host.poly` (`PL.wallOf`, `PL.wallPts`): 600 in front of the wall that moved. |
| B3 | "squeezed" (the mumty) | `world()` moves the walls in for every kind. A house is typed inside its parapet, so its roof must stay and the walls go in: right. A mumty is typed by its walls (`INSIDE` is house, floor, part floor): its walls must stay and the chajja and parapet go out. Today a 3,000 × 2,900 mumty with all four walls on the edge is drawn 1,800 × 1,700. |
| B4 | The mumty door glitching | `PL.doorOf` takes the door's wall from `w.poly`: the door, its frame and its swing stay where the wall was. |
| B5 | A slab piece at the corner, tiled | The chajja of wall 2 runs the whole wall; 11,000 of its 12,000 are inside Neighbour 2 and the free 1,000 shows beside the edge strip of wall 1. Its top carries the roof's tiles (`slabFor`). No rule stops a chajja at a building (C1). |

Also on the old line: the contact shadow at the foot (`contact`), a neighbour's windows (`windows`).

### C. The rest

| # | What | Found |
|---|---|---|
| C1 | No chajja against a neighbour | `chajjas()` (`plan.js`) has no test. On the sample, with a chajja on all walls: wall 2 runs into Neighbour 2, wall 3 into Neighbours 2 and 3, wall 4 into Neighbours 1 and 3. |
| C2 | Wall marks | `wallNumbers` (`edit.js`) writes "Wall 1" to "Wall n" on the roof whenever a building or a thing on it is picked. |
| C3 | The hat purlin | 6.14 draws each member as a plain bar (`kitSteel`, `scene.js`): the purlin a box 80 × 70. The true sections of 6.13.0 were taken out with the steps of the Structures form. Board 6. |
| C4 | The mumty card | Two wide rows first (Outline, Roof edge), then 11 cells in no order; Length, Width and Height begin at the fold. Twenty kinds of thing, each card in an order of its own. Board 3. |
| C5 | Words | "Hold the ac", "the tank 1000 l" in the hint lines; "Opening" and "Width" for the two sides of a duct. |
| C6 | The Sun tab | Four numbers. The engine already has the sunrise and sunset, the sun's place, each panel's share, the shade by object and the months. Board 4. |
| C7 | The column distances | Front to back is one row of the type's Frame (2,732, "centre to centre, at the base"); front to front is the "bays" of each table; the diagonal is on the PDF only (`kg.diagBay`, the Structure layout plan). No place shows the four together. |

## 3. The fixes, worked out

### 3.1 One check for every change of an outline

**The rule.** A thing on a roof stands inside the inside face of that roof's parapet and clear of every solid thing
on it. A room (mumty, room, part floor) may stand to the outer face, as today. This holds however the thing got there.

**In the engine** (`plan.js`), on top of `clash()`:

- `PL.fitsAt(W, w, poly, on)`: null when the place is good, else `{ why: 'wall' | 'thing', wall, by, thing }`: which
  wall, by how many mm, or which thing. It tests the outline and what belongs to it (a tank's pipe; a shed's posts).
- `PL.settle(W, w, from, to)`: `from` is the outline the thing has (good), `to` the one wanted. It gives the last
  outline between them that fits, by halving 12 times: over a 4 m change the answer is within 1 mm.
- `bodyOf(w)` gives `w.body` where a parapet stands on the chajja edge (3.3).

**At each way in:**

| Way | Function | With the check |
|---|---|---|
| Slide | `startMove`, `dragMove` | As today. |
| Stretch dot | `stretchDrag` | The wall of the thing stops where it would pass a wall or a thing; the tag names it ("Wall 3") and the phone buzzes once. |
| Corner | `cornerDrag`, `addCorner`; Redraw outline | The corner stops at the wall. A finished Redraw is checked whole; a wall that ends outside is drawn red with the mm. |
| Typed size | `typeSide`, `typeEdge` | The pad knows the most that fits: for the sample's AC, "At most 975: wall 2". A larger number is refused in the pad, as a number under its minimum is today. Never cut without a word. |
| Typed distance | `typeDist` | The same: the most is where the far side meets the opposite wall or a thing. |
| Turn | `turnPad`, `turnDrag` | Turned as asked if it fits. If not, turned and moved in by the least that fits, up to 600. If that fails, refused with the reason: "Turned 45° it is 436 past wall 4." |
| Copy | `copy` | The copy is put by `PL.freeSpot`, the nearest free place beside the original, as Add does. |
| A slide to another roof | `landOn` | Only onto a roof of the same owner. Ours moves between the house roof, a floor, the mumty, a room. A thing on a neighbour's roof is added there. |
| The roof resized | `PL.followWalls` | Things keep their distances (6.11); one that no longer fits says so in its card. |

**What may cross a wall:** a gate, a balcony and a chajja on a wall (they hang on it), a shed fixed to a wall. Keep
free is cut at the walls.

**A plan made before the check.** Nothing is moved by itself. The thing's card opens with the reason in red, the
distance that is wrong and **Move inside** (`freeSpot`): board 3, right. `R.issues` tests the inside face in place of
the outer face less 30. The Check list gets a sixth line, "Everything stands inside the roof".

### 3.2 The sheet over a duct

On each side the sheet goes the overhang past the opening, or to the inside face of a wall if that comes first and
the sheet there is lower than the wall's top plus 50. Where the sheet is higher than that, it may run over the wall,
to its outer face at most. One straight edge a side, no notch. On the sample (slope 10°, high side 1,000, low side
736, parapet 900): toward wall 3 the sheet stops at the inside face; toward wall 2 it is under 950 on part of that
side, so it stops there too. `dshadeOf` does it; the shade engine and the 3D read the same outline (`W.extra`, `~s`).

### 3.3 The parapet on the chajja edge

**The rule: what was typed stays where it was measured; the other part moves.**

| Kind | Typed | With the parapet of a wall on the chajja edge |
|---|---|---|
| House, floor, part floor | Inside the parapet (6.14) | The roof stays. The wall below stands the projection in. As 6.14 does. |
| Mumty, room, neighbour | By the walls | The walls stay. The chajja and the parapet on its edge go out by the projection. |

- `world()`: for a kind not typed inside, `w.body` is the typed outline and `w.poly` (the top: where the parapet
  stands, what throws the shade, what a tank on it stands inside) is the typed outline grown by the projection on
  those walls. `bodyOf(w)` is what takes room on the roof below: the walls.
- Everything that belongs to a wall follows `bodyOf(w)`: the plinth and the floor bands (`details`), the gate and
  its opening (`gate`, `addOnWall`, `PL.wallOf`, `PL.wallPts`, the slide along the wall in `startMove`), the mumty's
  door and its swing (`PL.doorOf`), a neighbour's windows (`windows`), the contact shadow (`contact`), a balcony.
- The roof band stays on the slab's edge (`w.poly`). The strip between wall and parapet is roof (tiles); the top of
  a chajja outside a parapet is plain concrete.
- The house card says what happened: "Wall 1: parapet on the chajja edge, the wall below 600 in".

On the mumty this differs from his word of 11 Dec ("do mumty also like this", inside its parapet): section 8,
question 3.

### 3.4 A building against the wall

A chajja stops at what stands in its way. For each wall with a chajja, `chajjas()` cuts the lengths where another
building stands within the projection and is as high as the chajja's underside. Where the gap is 50 or more, the
chajja is as deep as the gap. A free length under 600 gets none.

On the sample with a chajja on all walls: wall 1 whole (the street); wall 2 the free 1,000 at the front; walls 3 and
4 none. The Chajja sheet shows it: "Wall 3: a building stands against it". The parapet of such a wall cannot be put
on the chajja edge. The same for a mumty at the roof's edge: its chajja passes over our own parapet (it is higher)
and stops at a taller neighbour.

### 3.5 Wall marks

A small round number, no word. Shown only:

- on the walls a thing's card names (its two From wall cells), while that card is open: board 3;
- on every wall while a sheet that sets walls is open: Roof edge, Parapet, Chajja, Door, Low side toward, Stands on;
- in Edit corners and Redraw outline, as today.

A house or a mumty merely picked shows none. `wallNumbers(P, cs, only)` in `edit.js`; the sheets call it through
`A.state`. This is his word of 11 Dec, 18:53 (open point 198), now with numbers alone.

### 3.6 The hat purlin and the true sections (board 6)

The kit's members come back as their sections (`sectionShape`, `profileGeo`, `boltGeo`, `kitSteel` of 6.13.1,
commit d8f8d39: about 170 lines), and the purlin is drawn by six points, tried in `hat-page.js`:

1. The true section: 70 high, 40 across the top, 56 at the foot of the sides, feet of 20, lips of 6 turned up.
2. Drawn 2.6 thick: the 0.9 mm sheet is under a pixel on a phone. The parts list and the PDF keep 0.9.
3. The inside darker, so the open underside reads as a hollow.
4. A line on every fold.
5. Two bolts on the feet at each rafter (the type's M10), the panel bolts on the top.
6. The lap as built: on the 8 and 10-panel tables two pieces nest 150 over the middle frame.

Cost: a purlin line is about 60 triangles in place of 12; a table has four. The 56 at the foot is still read from a
photo: to be measured on a purlin.

### 3.7 The card of a thing (board 3)

One order for all twenty kinds:

1. **Head**: the name, what it stands on, its size in one line; in red when its place is wrong (3.1).
2. **Size**: three cells in a row (Length, Width, Height; a duct: Opening length, Opening width, Kerb height; a
   tank: Diameter, Height, Litres).
3. **Position**: From wall a, From wall b, Turned. The two walls carry their numbers on the view.
4. **What only this kind has**, under its own heading: the mumty's Door (one row: wall, width, opens, hinges) and
   Top of the mumty (Chajja, Parapet, what stands on it); the duct's Cover and shade; the tank's Stand and Air vent
   pipe; a shed's Sheet, Slope, Posts.
5. **More**: Outline (Edit corners, Redraw outline), Roof finish, Panels on it.
6. **Turn, Copy, Delete**, always in that place.

The 3D view keeps its size. Words: "the AC", "the tank 1,000 L"; a duct's two sides are both called Opening.

### 3.8 Structures: the column distances, a type from scratch (board 5)

**Column distances**, a block of its own on the type's page, with a drawing of the four columns seen from above:

| Row | Whose | Now (ASK 150 Hot dip, 6-panel) |
|---|---|---|
| Front to back (F1 to B1) | The type's | 2,732. With the column lengths (1,800 and 2,400) it sets the tilt: 12.39°. |
| Front to front (F1 to F2) | Each table's | 2,180 (8-panel: 2,320 and 2,320; 10-panel: 2,250 and 2,250). |
| Back to back (B1 to B2) | Follows | The same: the frames stand parallel. |
| Diagonal (F1 to B2) | Worked out | 3,495 (2,320: 3,584; 2,250: 3,539). |

- The diagonal is the square root of front to back squared plus front to front squared. A diagonal measured on a
  built table can be typed to check the other two: within 5 it agrees. (Two diagonals of the 6-panel bay that
  differ by 10 mean the back row stands about 8 along the table.)
- A change of front to back changes the tilt, the heights of the glass, the shade and the units: with the columns
  as they are, 2,700 gives 12.53°. The page shows the new tilt and heights before the change is kept.
- A plan already made keeps the distances it was made with (it holds a copy of its type, as today).
- The same four go on the marking page of the PDF, which prints the bay and the diagonal today.

**New structure type**: Blank type (first), Copy of a type, From a file. A blank type is a draft: it counts what is
still to type (Frame 11, Column distances, Steel 6, Tables) and is offered in Solar, Structure once its frame, its
distances, its steel and one table are complete. One page, as 6.14, no steps.

### 3.9 App settings (board 5)

| Group | Pages |
|---|---|
| What we fit | Structure types, Panel models, Inverters |
| A new plan starts with | **Defaults for new plans**: structure, civil block, column height adjustment, panel, inverter, floor height, parapet, electrical layout. One page; today on five. |
| Design rules | Clearances, Sun and generation, Electrical layout |
| Documents | Company, Design PDF and video |
| This phone | Your name, feet beside mm, eye height, 3D quality, backup folder, Check this phone |

Later, with Arka's side (`settings.suryax`, planned on 7 Dec, not built): the first four groups the same on every
phone, set by the admin. Until then a change he makes, such as the column distances, is on his phone only and goes
to another by a type's file.

### 3.10 The Sun tab (board 4)

| Part | Shows | From |
|---|---|---|
| The day | 21 Dec, 21 Mar, 21 Jun, Today, Date | As today, plus a date. |
| The time | Play, the slider, the time, "30° high · 144° SE" | `SH.sunAt` |
| The day's facts | Sunrise 7:10, Solar noon 12:16, Sunset 5:25, Daylight 10 h 15 | `SH.daylight` (to 5 minutes); noon by the highest sun |
| On the view | Sun path, Solar access (the panels by colour), Sun map, Shade zone: four chips | Sun path new; Sun map by `SH.roofMap`; two are today's switches |
| At the time shown | "No panel in shade", "2 panels shaded by Neighbour 2" | `SH.blocked`, `SH.blockerAt`, a few points a panel: fast enough to follow the slider |
| This day, 9 am to 3 pm | Shade free 10:00 am to 2:40 pm; 3 of 6 panels get shade; average day in December 8.1 units* | The 21 Dec check (`decAt`); the month's units |
| The year | Solar access 92% (lowest panel 86%), Shading loss 8.2%, Generation 4,160 units*, Specific yield 1,195 units per kW* | `res.shade`, `res.units` |
| Shade by object | Neighbour 2: all year, 9:00 to 10:20 am, 3 panels, up to 1 h 20. Neighbour 1: 2:00 to 3:00 pm, 4 panels. Lightning arrester: a thin line, 1 panel. A tap shows its shadow on its worst day. | The annual analysis (`A.year`), today inside its sheet |
| Month by month | Twelve bars, lowest January 237, best May 452 | `res.unitsMonth`, today in Generation |

**The sun's path.** The arc of the day shown, with a dot at each hour and the sun on it; the arcs of the two other
seasons faint; N, E, S, W on a ring. A dome over the middle of the roof, its radius 0.95 of the roof's longer side
(the trial's value). With Sun path on, Play takes the view that sees the arc. In the video: an option "Show the
sun's path" for the part that plays the day. In Picture: the path stays on when it is on. The PDF's sun page: later.

### 3.11 The design PDF (noted, later)

The side view page stays as it is (question 2). The roof's sun map gets a place on the Sun and shade page. The sun's
path can go on that page's first picture. All of it with the PDF work, after the app.

## 4. Terms

| Now | Proposed | Why |
|---|---|---|
| Sun score | Solar access | The trade's word for the sun reaching the panels with the shade, over the sun without it. Aurora defines it so. |
| Shade loss in a year | Shading loss | The usual term. |
| 30° up, SE | 30° high · 144° SE (elevation and azimuth on the sheet that explains) | A number for the direction. |
| Where a taller building shades | Shade zone | Short, and it is what the green hatch is. |
| Units a year* | Generation*, in units a year | "Units" stays: it is the bill's word. The asterisk stays. |
| (none) | Specific yield*, units per kW a year | The one number that compares roofs of different sizes. |

Sun score is also on the Solar tab, the PDF, the video and the message: one change everywhere, or none. Question 5.

## 5. The versions

| Version | What | Needs from him |
|---|---|---|
| **6.14.1 Things stay on the roof** | 3.1 the check on every change; 3.2 the duct's sheet; 3.3 the parapet on the chajja edge with the gate, the door and the bands; 3.4 no chajja against a building; 3.5 wall marks as numbers; 3.6 the hat purlin and the kit's true sections; the words of C5. Tests: a finger flow for each way of A1 to A8, engine tests for `settle`, the chajja cut and the sheet. | Questions 1 to 4. |
| **6.14.2 Cards and settings** | 3.7 every card in one order, the mumty first; 3.8 Column distances and a blank structure type; 3.9 App settings regrouped with Defaults for new plans. With it, noted on 11 Dec: the 4-panel table offered and in ZAM, galvalume without a note. | His new column distances, when he has them (the place for them is built either way). |
| **6.15.0 The 3D model** | The look decided on 13 Dec in the app: the module as it is made, shadows that touch what throws them, our house real and the rest pale and plain with no windows, a real sky and ground, the worker in colour. | Question 1. |
| **6.16.0 The Sun tab and accuracy** | 3.10 the Sun tab, the sun's path on the view, in Play, in the video and in Picture, the roof's sun map; section 4's terms; the accuracy list of 11 Dec (shade per half cell with the panel's wiring, the sky's light, What if a neighbour builds a floor, north by the sun, units checked against real plants, the measuring accuracy). | Question 5; generation figures of a few of his plants. |
| **6.17.0 Presentation** | The plan shown as a story at the site visit, the day slider in the customer's hand, two or three sizes side by side (B1, B3, B4 of 13 Dec). | Its text. |

The hat purlin is in the first build because he lists it with the faults and the code of 6.13.1 exists. The rest of
the 3D model is third, "somewhere in the middle". Each build is released only while the repository is public or
GitHub's billing is put right; it is still public today.

## 6. Later, and why not yet

| What | Waits for |
|---|---|
| The design PDF reworked: the sun map and the sun's path on the sun page, the parts named, the measured drawing; the side view as it is | His word: "we'll work on the pdf later". |
| The design link the family opens, "See it in 3D" on the PDF, one tap to WhatsApp, What happens next | His website: not set up. A page on ST Green's own domain and Arka's side. |
| Opened and approved, seen by the executive in Arka | The link. The Roof design section of Arka's lead page is reworked then (his note for the Arka thread). |
| A photo of the house on the page or the PDF | His approval: "no photo of the house yet". |
| Company settings the same on every phone | Arka's side (`settings.suryax`): a request in the `ark` repository, one thread at a time. |
| Hindi; money by the Quote Maker's method | The text approved; one number for the units first (13 Dec, section 7). |
| A draft before the visit from a picture from above; the material list | His word on the fourth paper (B9, B10). |
| The 56 at the foot of the hat purlin; the purlin's holes; the other sizes asked | To be measured on the parts (open points 162 to 176). |
| The Electrical layout, the Roof outline editor, the Order (PO), site-cut structures | Not to start without his word. |

## 7. Suggestions for the main app

| # | Suggestion | Why | Cost |
|---|---|---|---|
| S1 | **The Check list as a line of steps on the plan**: Roof, On the roof, Around, Panels, Check, Share, each with what is missing. | A new executive cannot tell when a plan is done; the list sits in Share, "3 of 5 done". | Small. |
| S2 | **To measure**: every number still a default or counted (a tank's height, a neighbour by its floors), as one list with a tap to each. The PDF says how many remain. | The plan is as true as its numbers. The app knows which were measured; only neighbours are listed today. | Small. |
| S3 | **Type in a run**: a new thing asks Length, Width, Height, From wall a, From wall b in one pad with Next. | Five cells, each opening and closing the pad: about ten taps saved a thing. | Medium. |
| S4 | **A fault is always said the same way**: red in the card, red on the view, a line in the Check list. No message that only flashes. | A toast is gone before a semi-trained person reads it. Part of 6.14.1's design; applied everywhere after. | Small. |
| S5 | **A marking sheet for the fitting team**: one page with the columns named, their distances from two walls, the four column distances and the diagonal, the side view. Shared by itself. | The team marks from the customer's PDF today, page 7 of 12. It fits his new column distances. | Small: the pages exist. |
| S6 | **Start from a usual roof**: New plan can start from one of the nine worked examples or from the last plan's house. | Houses of one colony repeat. | Small. |
| S7 | **A second look before the customer sees it**: a plan marked Checked by the Project Coordinator in Arka, for a new executive's first plans. | Systems, not people: a wrong plan is caught in the office, not on the roof. | Arka's side: later. |

## 8. Questions

1. **"The architect one."** Do you mean (a) the look agreed on 13 Dec, our house real and the rest quiet, with the
   architect's look for the drawings (the plan as written), or (b) the white architect's model in the app's 3D view
   too? 6.15.0 follows your answer.
2. **The side view.** The PDF's side view page stays as 6.14 draws it, and my section picture is dropped. Right?
3. **The mumty.** On 11 Dec you said to measure the mumty inside its parapet too. Standing on the roof one measures
   its walls; with a parapet on its chajja edge "inside" would again move the walls in, which is what looked
   squeezed. Proposed: a mumty and a room are typed by their walls. A mumty that has a parapet gets a row
   "Measured: by the walls / inside the parapet", by the walls first. Agreed?
4. **The house.** With its parapet on the chajja edge, the roof you measured inside the parapet includes the chajja
   strip, so the walls below are the projection in. Right for your houses?
5. **The terms** of section 4: Solar access for Sun score, everywhere?
6. **The sun's path in the video**: on or off when a video is made?
7. **Back to back.** Is it ever different from front to front on your kit, or always the same?
8. **The versions** of section 5 and the suggestions of section 7: which of S1 to S7 go into which build?

## 9. Trials and sources

- `docs/prototypes/fixes-plan/`: `lib.cjs` (fingers), `repro-edits.cjs` (A1 to A5), `repro-slide.cjs` (A6, A7),
  `repro-shade3d.cjs` (A7 in 3D), `repro-chajja.cjs` (B1 to B5, C1), `sunfacts.cjs` (the numbers of board 4),
  `hat-page.js` with `run-hat.cjs` and `specs-hat.json` (board 6 and the sun's path), `screens.cjs` and `boards/`
  (the six boards as pages drawn with the app's own styles).
- The terms: Aurora Solar's help pages on solar access, TOF and TSRF; Solar Power World on specific yield
  (searched 15 Dec 2026).
- The numbers: the Sample site in 6.14 (3.48 kW, 6 panels of 580 W, Agra); ASK's kit as the structure type holds it.

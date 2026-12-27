# The 3D look, and the accuracy of measurements and shade: proposal of 11 Dec 2026

His message of 11 Dec, 18:53: "now make even better 3 models what we can do better to make it look more real or
beatiful or just better than right now what changes we can do here. or any changes to make it more accurate in
measurements and shadow review like a hard critic to find improvements we can do only propose for now don't build".
**Proposed only. Nothing is built.** Section 1 notes his answers of the same message for the next build.

Pictures: `docs/look-accuracy/` (1 trees, 2 glass and sky shade, 3 our house, 4 steel). Trials and checks:
`docs/prototypes/look-accuracy/` (section 2). The project's copy of this paper is `claude/suryax-look-accuracy-proposal.md`.

## 1. Noted for the next build (his answers to the defaults of 6.14.0)

| Point | His word | What the next build does |
|---|---|---|
| 183 | "Only the house, floor and part floor are measured inside the parapet. do mumty also like this." | The mumty typed inside its parapet, as the house (Inside length, Inside width when it has a parapet). Its From wall distances stay to its outer walls, as taped on the roof. A mumty with no parapet: nothing changes. A plan made in 6.14: its mumty taken in once by its parapet, nothing moves. A room on a roof: the same (assumed, open point 191). Neighbours: outside, as now. |
| 186 | "switch it on we can install 4 panels plant too" | The 4-panel table (2 × 2) offered in plans, not on trial, in ASK 150 Hot dip and (assumed, 192) in ASK 160 ZAM, with the numbers it has: one bay of 2,320, one purlin of 2,470 a line, rear bracing 2,575. ASK has not confirmed them (9 Dec, 14:01). |
| 187 | "if it helps or looks good then show it" | Tried (3.7): from where anyone looks, the true sections look the same as the plain shapes. Proposed: plain in the live view, true sections in one new close-up picture of the PDF. |
| 189 | "galvulume purlins are allowed so yeah don't disable it" | Galvalume is an allowed coating: no PM Surya Ghar note on it. Pre-galvanised and painted steel keep the note, for information (assumed, 193). |
| 190 | "keep it like we do the inside thing we just fixed like that" | As built in 6.14.0: a house traced on the map picture is taken in by its parapet. |
| Wall marks of 6.13.1 | "instead of saying wall 1 or wall 2 you can just put 1,2,3 small marks that doesn't disturb the seen or like a switch to see the number assigned to a wall or parapet we can do that or show those only when we are making changes in parapet or walls whatever works best without cluttering on the screen" | Section 5. |

## 2. How this review was done

- The app as it is (6.14.0): its 3D view at phone size in Chrome, the emulator's pictures of build 134, the design
  PDF's pages, and the code (`scene.js`, `engine/shade.js`, `engine/sun.js`, `tools.js`).
- The shade engine run in node on the sample site and the nine worked examples, with four checks
  (`docs/prototypes/look-accuracy/`): `shadecheck.js` (one point a half cell, and the panel's wiring), `skycheck.js` (the
  sky light), `facecheck.js` (the house facing off by 5 and 10 degrees), `whatif.js` (trees taller, a neighbour a floor
  taller). Each runs with `node <file>` from that folder.
- The look changes tried on the app's own page by a script from outside the app (`lab-page.js`, `run-trial.cjs`; the
  ambient occlusion needs `build-lab.mjs`), the same views now and changed. Times are this computer's software drawing,
  not a phone's.

## 3. The 3D look: what is weak, and what to do

In the order of how much it shows.

**3.1 Trees (picture 1).** Now: a smooth lathe and green balls, one flat green, no shade of its own: the toy of the
scene. Proposed: a crown of leaf clusters (small cards cut out of a picture of leaves the app draws), lit as one round
mass (each card's light taken from the crown's surface), a dappled shadow, a few branches. The crown's outline and
density stay the plan's (`treeOf`), and the shade engine is not touched: **no number changes**. About 1,000 cards a
tree in one draw. For the live view and the pictures.

**3.2 Our own house is the plainest building on the screen (picture 3).** The neighbours have windows drawn for the
eye; our house, the one the customer looks for, has blank walls. Three ways (open point 151 asks the first two):

| Way | What | True? |
|---|---|---|
| a. A photo of the front wall | Standing across the street, one photo; a tap on the four corners of the wall on it; the app straightens it to the wall's length and height and lays it on that wall, in the 3D, the PDF and the video. About 30 seconds on site. Kept on the plan (a picture of about 200 KB). | Yes: the customer sees his own house |
| b. Doors and windows placed by hand | Proposed 9 Dec (the 3D look, step 2): things on a wall, slid along it, width, height, sill. | Yes, as placed |
| c. Windows drawn by the app | As on the neighbours. | No: not proposed for our house |

Recommended: a, the front wall only; b later, where the Electrical layout needs a door or a window.

**3.3 The panels look matte (picture 2).** Now one material (roughness 0.32, a little metal): the sky's reflection is
faint, so the glass reads as paint. Proposed: a clear coat over the cells (three.js `MeshPhysicalMaterial`, clearcoat 1,
its roughness 0.045): the glass reflects the sky and catches the sun's glint; the cells stay under it. Small cost.

**3.4 No sky shade where it matters (picture 2).** The contact bands of 6.11 darken the foot of a wall. But the roof
under a table (its panels hide about half of that roof's sky) is as bright as the open roof, and a tank or an AC has a
band, not the shade of the sky. Proposed:

- Live view: a soft shade under each table, kept on its roof (one flat picture under it, tried), and the same under a
  chajja, a balcony and a tin shed.
- Pictures (the PDF, the video, the picture to share): a real ambient occlusion pass (three.js `GTAOPass`), since a
  picture is drawn once. Found while trying: the contact bands have no normals and turn **black** in that pass; leave
  them out of it (it replaces them). Time on this computer: 4.3 s a 1,100 × 700 picture with it, 2.0 s without; to be
  timed on a phone (the PDF has about ten pictures).

**3.5 Flat light at 10 am.** The sky light is strong against Agra's direct sun, so the shade reads grey. Proposed: the
sun 1.2 times, the sky light 0.74 times (tried, picture 2); the tone mapping as it is. Free.

**3.6 The neighbours' big grey roofs fill page 1.** Proposed, for pictures only: the neighbours a little paler and greyer,
as seen through air, so our house stands out (tried); the glass of their windows kept dark. Not proposed: tanks or
rooms invented on their roofs, which would throw shadows the engine does not count.

**3.7 The steel (picture 4; his "if it helps or looks good then show it").** The same frame, close: 6.14's plain
shapes against 6.13's true sections and bolts. They look the same from where anyone looks. Proposed: plain shapes in
the live view (as now); one new close-up picture on the PDF's structure page, drawn with the true sections, "How your
structure is built": a column on its plate in its civil block, the rafter bolted to the column, the hat purlin and its
lap, the bolts. That is where the sections show, and they show the customer the quality of the kit.

**3.8 Smaller, later.** Rain streaks under copings and chajjas and a darker plinth (in the plaster picture only); thin
lines on the buildings' edges (the part of 9 Dec's step 1 not built); a road on the gate side, for the eye, behind a
switch (9 Dec's step 3).

**3.9 Faults found in the 3D code.**

- `IcosahedronGeometry(...).toNonIndexed()` (`scene.js`, the clumps of a tree at line 728 and the plants in pots at 846): in
  three.js r170 that geometry has no index already, so each call writes a warning. The emulator's log of build 134 holds
  938 of them, each passed to the phone's log. Fix: only on an indexed geometry, as line 970 does.
- `sun.shadow.radius = 2.5` does nothing: three.js ignores the radius with `PCFSoftShadowMap`.

## 4. Accuracy of measurements and shade: found by testing

**4.1 Six points a panel miss shade at its edges.** The app tests 3 points across and 2 along each panel, the two at
about 570 and 1,710 mm up a 2,278 mm panel. A shadow along the low edge less than 570 mm deep is not seen, by the 21
December check nor by the year. With one point a half cell (6 across, 24 down): on the tight roof, 47 of the 222 ten
minute steps of 21 December had a half cell in shade that none of the six points saw (the sample site 4 of 222; 10 kW
on two roofs 3 of 666; the other seven sites none). Proposed: not more points, but the outline of each shadow worked
out on the glass (each caster's outline carried along the sun onto the panel's plane) and every half cell counted
exactly, as the LA's line is since 6.7.

**4.2 Shade costs more than its area.** The half cells of a panel are joined in strings; one shaded cell holds back its
string until the bypass diode takes the string out. The app counts the shaded area for buildings and trees; it counts
the wiring only for the LA's thin line (6.7). The year's loss to shade, weighted as the app weights it (the LA's line
left out, as it is counted already):

| Site | App (area, six points) | Area, a point a half cell | Wired, each panel at its best | Wired, panels in a string |
|---|---|---|---|---|
| Sample site | 7.6% | 7.6% | 9.4% | 10.8% |
| Tight roof | 0.1% | 0.5% | 2.0% | 4.0% |
| Neighbours, a tree and a mobile tower | 1.5% | 1.5% | 1.9% | 4.3% |
| 10 kW on two roofs | 0.8% | 0.8% | 1.0% | 1.2% |

The other five worked examples: 0 in every column. Assumed: a 144 half-cell panel in two halves of three strings, with
three bypass diodes, each across a pair (to check with the datasheet of the panels used). "In a string": the panels in
the sun hold the string's current, so a pair that cannot carry it is bypassed. "At its best": each pair gives what it
can (an optimiser, or an inverter that finds that point). The truth lies between. Proposed: the LA's rule of the wiring
for every shadow. The Sun score and the units then fall on roofs with shade at the panels' edges.

**4.3 The sky light the neighbours cut is not counted.** The engine says the light from the sky "is hardly cut by a
neighbour". Measured (288 directions of equal sky, each panel's six points, the app's own split of each month into
direct sun and sky light): the sky light lost, as a share of the year's units:

| Site | Mean | Worst panel |
|---|---|---|
| Sample site | 6.3% | 7.5% |
| Neighbours, a tree and a mobile tower | 1.3% | 2.2% |
| 10 kW on two roofs | 0.9% | 3.3% |
| Tight roof | 0.5% | 1.7% |

So the sample site makes about 6% fewer units than the app says. Proposed: how much of the sky each panel sees, worked
out once a layout (a fraction of a second), taken off each month's sky share. The Sun score then counts sky light too
("the share of the year's light that reaches the panels"). Assumed: the sky equally bright all over. To ask: is the
1,310 units a kW of App settings a figure for an open roof? If it already allows for some shade, the app counts shade
twice.

**4.4 The facing comes from the phone's compass.** The steel bars of a slab, the structure and a parked car pull a
phone's compass off by some degrees (not measured here), and the phone gives magnetic north, not true north (a small
difference at Agra, to look up once). Measured, the house's facing turned by 5 and by 10 degrees: the panels in shade on
21 December change within 5 degrees on three of the four sites tried (sample site 3 to 2; tight roof 0 to 1; 10 kW on
two roofs 2 to 3) and within 10 degrees on all four (the mobile tower example 0 to 1); the year's loss moves up to 0.7
points. A headline "No shade 9 to 3, 21 Dec" can turn. Proposed:

- The map picture with north up as the first way to set the facing, the compass the second (both exist); the house card
  says where the facing came from.
- **North by the sun**, for a roof with no network: the phone laid on the roof along a wall, then turned to lie along the
  shadow of an upright edge (the mumty's corner, a door frame). The phone's gyroscope measures the turn (no magnet), and
  the app knows where a shadow points at that minute: the facing to about a degree.
- When the compass and the map differ by more than 3 degrees, the app says so.

**4.5 Every hour weighted by a clear sky.** The year's loss weights each hour by a clear-sky sun (Meinel's formula,
`sun.js`). Agra's winter mornings are foggy and hazy and its summers dusty: morning and evening shade in winter costs
less than counted (the app is on the safe side there, but not true). Proposed: a typical year of Agra hour by hour (the
direct sun and the sky light, 8,760 hours, about 40 KB in the app), from PVGIS's typical year (worldwide from ERA5) or
NREL's India data, for the weighting and the sun and sky split. The units a year stay App settings' 1,310 a kW.

**4.6 Things change over 25 years.** Measured: every tree 2 m taller (the mobile tower example): panels in shade on 21
December 0 to 4 of 9, the year's loss 2.3% to 2.9%. Every neighbour a floor taller: the sample site 8.2% to 15.0%; 10
kW on two roofs 2 to 9 of 18 in shade, 0.9% to 4.7%. A G+1 neighbour adding a floor is common. Proposed: a **What if**
row in the Check list, for the team (for example "A floor more on Neighbour 2: 3 more panels in shade on 21 Dec, units 6%
down"),
and a line for the customer when it matters. The doubt check for heights not measured stays.

**4.7 The 3D's shadows are not exact; the numbers are.** The 3D draws shadows from one shadow map of 2,048 points
across the whole site: 49 × 42 m on the sample site, so 24 mm a point (48 mm on Fast), softened, and looked up 30 mm
off each surface (`normalBias`). The engine counts exact geometry. So the 3D can show a sliver of shadow on a panel that the
numbers do not count, or the other way. Proposed: close to a table, the shadow map fitted to what is in view (a few mm a
point); on the Sun tab, the engine's own shade drawn on the glass, half cell by half cell (from 4.1): what is seen is
what is counted.

**4.8 Measuring on site.**

- A laser meter with Bluetooth: its reading goes into the number pad that is open. Several makes send each reading to
  a phone; it needs code in the Android shell; the make to choose with him.
- The height tool says its likely error: 50 cm wrong in the distance typed makes about 30 cm in a height seen 30
  degrees up.
- A picked thing shows its From wall distances as dimension lines in the 3D, so a wrong wall is seen at once.
- Not proposed: measuring the roof with the camera (AR); a tape or a laser is more accurate on a 10 m roof.

## 5. Wall numbers without clutter (his message of 18:53)

Now (6.13.1): "Wall 1", "Wall 2" on a picked building and on the walls of the roof a picked thing stands on. Proposed:

- A small round mark with the number only ("1", "2", "3"): 18 px, white, a thin dark ring, on the top of the wall at its
  middle.
- Shown only while a wall is being set: the Roof edge sheet; the pad of a From wall distance (its wall's mark, and a
  dimension line from the thing to the wall); the pickers that name a wall (Stands on, Low side toward, Toward, the
  door's wall); Edit corners; Redraw outline.
- The wall being set: its mark green and a green line along its top.
- Nothing otherwise, also on a picked building. No switch: one thing less to learn.

## 6. Order proposed

| Build | What | Why |
|---|---|---|
| 6.15 | Section 1; the wall marks (5); the two faults (3.9); the glass (3.3); the light (3.5); the shade under tables (3.4, live); the trees (3.1) | Small, and the look gains most |
| 6.16 | The shade per half cell with the wiring (4.1, 4.2); the sky light (4.3); What if (4.6); the engine's shade on the glass (4.7) | It changes the numbers the customer sees: one build, checked on the nine examples |
| 6.17 | The front wall's photo (3.2a); North by the sun (4.4); the hourly year (4.5); the PDF's steel close-up (3.7); the occlusion pass for pictures (3.4); the shadow map fitted near a table (4.7) | Each needs a trial on his phone |
| Later | The laser meter (4.8); doors and windows by hand (3.2b); 3.8 | |

When 6.16 changes the shade, every plan's Sun score and units are worked out again when it is opened; a PDF already
sent stays as it was.

## 7. Questions for him

1. A room on a roof measured inside its parapet, as the mumty? (Assumed yes: open point 191.)
2. The 4-panel table in ASK 160 ZAM too, with the same numbers? (Assumed yes: 192.)
3. Pre-galvanised and painted steel keep the PM Surya Ghar note? (Assumed yes: 193.)
4. After 6.16 the Sun score and the units fall on shaded roofs (the sample site by about 8 to 10 points: 2 to 3 for the
   wiring, about 6 for the sky light). Show the truer numbers? (Recommended yes.) And is 1,310 a figure for an open roof?
5. The front wall's photo: may a photo of the customer's house be kept in the plan, the PDF and Arka?
6. The order: the look first (6.15) or the accuracy first (6.16)?

# Building a plan: the Build tab

One of the current files of `docs/now/` (`CLAUDE.md` has the map). How it works **now** (7.0.0). Counted against build 180, with the ways that were tried and dropped: `docs/next/build-process.md`. The story before:
`docs/archive/handover/app-build.md`, `app-redesign.md`.

## What it is

The heart of the app: a person on a roof, with a tape and one free hand, makes a model of the house to the millimetre. His mark: "a semi-trained person builds a normal house in under 5 minutes, with about half the taps of today."

| Counted on three houses | Build 180 | 7.0.0 |
|---|---|---|
| Usual row house, 5 kW | 48 taps, 29 stops | 27 taps, 0 stops |
| Corner house with an upper floor, 6 kW | 89 taps, 68 stops | 42 taps, 2 stops |
| A part of a large roof, 3 kW | 48 taps, 36 stops | 24 taps, 1 stop |

(A stop: a tap on something the app did not put forward, so the person has to find out what comes next. Counted by `tools/dev/process.cjs` through the real screens; the time was never taken with a person on a roof.)

## How it works now

**One tray, three steps: Roof, On the roof, Surroundings.** On a new plan they lead: the next question comes by itself, one filled button ends a step. On a plan that is made they are the way back to any part: the same screens build and correct.
The order is the walk over the roof and that of his printed form, so a form is entered top to bottom.

1. **Roof.** Roof used (Whole roof, A part, Existing panels, Shared roof: Next waits until the side of the other owner is marked) and Roof type (`roofs-cities.md`; Stone slab and Brick slab ask whether it is the whole roof or a part of it). Then one number pad with its numbers in a strip above the
   keys: **Front, Side, Parapet, Facing**; the two sizes of the roof are called Front and Side everywhere (`PL.sizeName`). **A grey number is a usual one, "not measured", and stays that until somebody takes it**: Next goes on and leaves it, **Confirm**
   takes it as it stands, a typed number is measured. The wall in question is drawn on the model. Shape: Rectangle, L-shaped (the missing corner by two lengths), Slanted (four sides and one diagonal), Any outline (drawn), each by a small drawing that shows what is taped.
   **The numbers an outline is asked by stay the numbers one corrects** (`b.nums`, `PL.partsOf`): an L stands on this step with Front, Side, Cut front and Cut side, a slanted roof with its four sides and its diagonal. One of them put right leaves
   all the others as they were typed; a number that does not meet them is refused with its reason; one that was passed over is the one the checklist and the measuring run ask for ("Cut side of the roof"). On the card of an outline of another kind a
   wall that is corrected moves the next one: a measured wall whose length changes with it is not measured any more (`PL.wallTo`). Below: Floors,
   City, Floor height, Satellite image, Trace. A new shape keeps what was said of the walls that are still there (`PL.reWall`). On the parapet's pad **Per wall** opens the roof edge (a railing, a perforated parapet or nothing on one side);
   the height of the other walls is asked after it.
2. **On the roof.** Seven pictures and All objects. **Tap the object, then its place.** While the place is asked for, all of the roof that is drawn is in sight, of a part of a large roof the rest of it too: the headroom and the tanks that shade the part stand there (`o.rest` of `VW.box`); else the view is that of the part. A dot stands in every free corner for what is built in; a tank or a dish goes onto the headroom by itself. Then only the numbers not known yet are asked: what
   was put in a corner has its two distances already, what stands against one wall is asked the other one. Under "Length" and "Width" stands which way it runs: along the front, front to rear. A tank is asked its litres first, a solar water heater its LPD (100, 200, 300 by one tap; its size follows). A true size is never refused
   because of a wall: the thing grows away from the walls it is measured from, also when its size is chosen on its card later (`resize` in `build.js`): a distance that was typed is never changed by a size. The front of the house is marked
   "Front" on the model, and until the tables stand the roof is lit by the sun of 21 March, 11 am, so that no long shadow lies over the places (the plan's own day and time are not touched).
   **An AC outdoor unit stands with its back to the wall it is tapped at, a solar water heater with its length across the south** (`turnFor`). **A tap on a thing of the kind being added takes that thing**, for correcting; it does not put a second one into it (`standing` in `adding.js`). **A concrete tank** (its litres, Concrete) asks its Stand height: such a tank mostly stands on four columns, and what is under it is not its body.
   A **Duct opening** says on its card whether panels may stand above it (`b.clear`): a courtyard that the family wants under the sky keeps them away.
   **Duplicate** goes along the wall the thing stands at, as far from it as the first one, and that distance is
   known (`copy`). **A copy of a copy goes on at the step between those two**: the distance of the second one typed once holds for the rest of the row (`b.like`, the first of them; `b.from`, the one before). Six units are one tap on the roof, three numbers and five taps, and what is
   asked for them later is asked once: "Length of the 6 AC units", "From the front wall to the last AC unit", the others standing evenly between (`sun-shade.md`).
   **Existing panels** are asked their rows, the panels in a row, **the size of one panel** (540 to 580 W, 440 W, 320 to 350 W, or typed; `THEIR` in `solarui.js`) and two distances. The size is kept on them (`t.L`, `t.W`; `t.std`: the standard value, nobody chose it), so another model for the new
   system changes nothing of them; what is typed later (heights, rows, size) keeps the two distances (`setTheir`); tapped near a wall they stand inside it and are measured from it (`SO.holdIn`).
   **An upper floor** has two answers on its card about its own roof: **Panels on top** (No: no table of ours fits there, a layout that used it is laid out again at once, "Layout updated: 8 of 14 panels, upper floor kept free") and **Planned floor**
   (one more floor that the family means to build on it, `b.next`): its roof is kept free too, and what that floor will take of the sun is told (`sun-shade.md`).
3. **Surroundings.** The sides one after the other, **one tap each**: Road, Open plot, Lower building, Same height, 1, 2 or 3 floors above, Enter height. The walls round a cut of the house (an L, a T, a U) are one side, for a person sees one open corner
   there, and a building in it fills that corner. Then trees, coconut palm, mobile tower, power line: a tap on the ground. **Their height is asked as a person on the roof sees it: "Coconut palm above this roof"** (`b.over`, kept when the number
   of floors is corrected), with a link From the ground for a tower whose height is known (`groundHeight` in `build.js`). Before, a height from the ground was asked without saying so, and one floor wrong moved such a shadow by 3 m.
   **The height of a building beside ours is the top of its parapet above our roof**, the edge one sees and tapes from below, on every pad and with the camera ("Top of rear neighbour above roof"; `PL.topOver`, `aboveHeight`). Its parapet stands
   beside the chips and can be changed: the top that was measured stays. (To build 223 a typed number was the slab and got 900 more.) A power line is asked its distance and its voltage; without the voltage it is Required where the steel stands
   within 2,900 mm of it, the clearance of 132 kV (`linesToAsk`).
   **A building at a side is as long as our wall until somebody says otherwise. Its own numbers are Length, Gap and From the front corner** (at the front and the rear: from the left corner; before that corner by a minus): typed on its card, or read
   from where a hand has stretched or moved it (`b.side = { i, gap, len, off, deep }`; `PL.besideWall`, `sideFrom`, `keepSides`). They are kept when our own wall is corrected. (Until 28 Dec a typed length was taken and laid as long as our wall
   again, without a word: 85% solar access in place of 93%.) A second building at a side (All objects, Neighbour) takes the stretch that is left between the first one and our corner and never stands in our house (`outside` in `adding.js`).
4. **Next: Panels** opens Solar with the tables laid out for the size of the lead.

**Sides have names**: Front, Right, Rear, Left, as one sees the house from the road, for a roof of any shape; the buildings are called by them on every screen and page (Left neighbour).
**Walls too**: "From the rear wall", with the wall's number only where two are on one side ("right wall 4"; `PL.wallName`, `theWall`, short `sideCell`, `distName`). The numbers stand on the model; the design PDF says both, side and number.

**A distance is taken from what stands in sight**: from the headroom, the room or the upper floor that stands before a wall, not through it (`PL.inSight`; such a wall has the index `<block>:<edge>`, a wall of the roof its number). In the corner beside such a room stands a dot too (`nooks`
in `adding.js`). What is measured from it goes along when it gets its true size or place (`PL.leaning`, `PL.lean`, in `A.change`). Our tables are set out from the walls of the roof, from a room only where no wall is in sight. An upper floor's depth is typed inside its parapet, or as what
is left of the roof before it ("From the front wall").

**What stands selected** shows its two distances on the model, those the person typed first, else from the nearest walls: a tap changes them. On its card the two keep their places, along the depth of the house first (`PL.onCard`); of a table the card says to what they are
measured: "Civil blocks from the walls". Beside it **Rotate, Move, Duplicate, Delete, More** (its full card), at the foot of the view, clear of the thing, its distances and the buttons (`bar` in `adding.js`; the mark Optimised position of the Irradiance map is tapped too, so it stands right above the bar where there is no room for both). **A card that is scrolled keeps its head**, its name and its X. A solar water heater is taken by its whole body, between its tubes too (`bodyAt` in `scene.js`). Undo and Redo are in the top bar.

**Search** in All objects knows the words the team uses (mumty, jeena, tanki, tattar, chajja, jaali); **the screen says one common word everywhere** (Staircase headroom, Water tank, Duct opening, Sunshade). Where a thing has the whole word that is typed, the first letters of other words do not count ("dish" is the dish antenna, not disha).

**The door of the headroom.** Which wall it is in is taken from a rule (the longest wall that looks onto the roof) and drawn; until somebody has said it, it stands grey on the card, "not confirmed", and among the standard values; it is asked, by one tap (Front, Right, Rear, Left, each with what stands before it), only where a table would keep it
shut in one of the walls it can be in (`R.doorWalls`, `doorSide` in `build.js`).

**Pending measurements.** Only those that can change the result are counted (`sun-shade.md`), as one small number in the tray's head and on the Share tab; a tap goes through them one by one with the place marked, and at the end one line says what was typed and what was only confirmed ("3 measurements entered, 2 confirmed"). Everything else is one line,
"Standard value used for 4 others". A new plan whose step On the roof was never opened, with nothing on the roof, says "Objects on the roof: not entered". Before Send one line and two buttons: Measure now, Send anyway (a fault: Resolve, Send anyway; a table that does not fit: Resolve alone, `solar-structure.md`). The number on the Share tab is the one that line says. **Nothing of it reaches the
customer**, nor does a promise that is not kept: that a design was drawn from the measurements of his site is said, on his page and in the document, only when it was (`R.surveyed`).

**A plan by phone** (New plan, By phone; `plan.told`) is made from what the customer says before anybody was on his roof. It is built the same way, and **no number of it counts as measured**, whatever was typed: its head says "By phone", the count on the tray and on the Share tab is that of a roof nobody has
measured (`R.toMeasure`), the pad has no Confirm. Its design page says "Drawn to scale from the details given by phone." and rounds the distances to 100 mm and half a foot, its document says "Dimensions from the details given by phone."; **neither takes an approval**: his wishes and Request a change stand in its place (`customer-page.md`). On site **Measure now** asks once
("Measure on site", Start measuring): from then on it is a plan like any other, every required number is asked as on any roof, with what was said on the phone in grey (`PL.untold`; Undo takes it back).

**A plan without panels sends nothing**: no document, message, video or link; the Share tab says why (`A.canSend`).

**Full view** (the button at the top right of the 3D view, `full.js`): the whole screen for the model, in every tab, with everything working: select, move, measure. The phone's own bars go too. Undo shows for some seconds after a change; Back or the
same button ends it. The options of the view stand folded in every tab and fold again after a choice.

## The code

| What | Where |
|---|---|
| The three steps, the objects, choosing and placing, the search, the run of the required measurements | `www/js/adding.js` (`RP.adding`), `www/css/adding.css` |
| The cards of a thing, walls, doors, sunshades, the roof edge | `www/js/build.js` (`RP.build`) |
| Fingers on the model: select, drag, snap | `www/js/edit.js`; the modes of the view `RP.modes` in `app.js` |
| The number pad | `ui.js` (`RP.ui.pad`): one pad for a whole run, its keys never move, no digit is lost after Next. **Every pad has the same places**: 0 under the 8, 00 or the point or the sign under the 7, the green key at the right (`pad700`). What is wrong with a number stands in red over it. `known: false`: the value shown is nobody's measurement (grey; Next is `skip`, the key `ok` takes it). A number past what is usual asks once, its green key is Re-enter. Four digits on a pad in metres are millimetres. **What is typed is what stands there**: over a grey number below zero (a tree lower than this roof) a typed 1,500 is above the roof; the minus comes from the key +/-, from a measured number that is put right, or from a building that was called lower (`minus`). Delete takes the last digit first; an empty number and Next leave it as it was. **A typed number is kept by every way out**, not by the green key alone: another cell, the X, Back, a tap on the model, a link of the pad (`leaving`, `keepTyped` in `ui.js`). One line says so, with the number Undo brings back ("Side: 16,000 mm saved. Undo restores 16,200 mm."; in the company settings, which have no Undo, "Before: 16,200 mm."); one that cannot be is not taken ("not changed. At least 500 mm."), an unusual one is asked once. (Until 28 Dec all of these threw it away without a word.) Four digits on a pad in feet are millimetres too |
| Drawing an outline | `www/js/draw.js`; L-shaped and slanted by numbers `engine/shapefit.js` |
| Full view | `www/js/full.js`, `www/css/full.css` |
| The satellite image, tracing | `www/js/picture.js`; compass, sun and camera as measuring tools `tools.js` |
| Everything of a block: kinds, stacking, walls, distances | `www/js/engine/plan.js` (`KINDS`, `world`, `wallDists`, `holdTo`, `besideWall`, `misfit`) |

A plan's data: `plan.blocks [{ id, kind, on, pts or cx, cy, d, h, floors, above, over, roof, pitch, par, cont, m (what was measured), how }]`, `plan.made { t, r, o, a }` (the steps gone through; a plan without it is made),
`plan.used`, `plan.scope`, `plan.use`.

**When a place counts as measured** (`b.m.pos`): when two walls that cross hold the thing. `b.m.at` names the walls it is measured from: each distance that was typed and each wall it stands against. With one of two it is half a place, and the
other distance stays on the list of what is not measured. A finger that drags the thing takes both away. On the ground it is a distance and a direction (`m.fd`, `m.fb`), each a number of its own; a power line has only its distance.

**What of a roof was measured** is said by one place, `PL.measured(w)`: of a roof-only plan the part, never the roof as it is drawn past it. The document, the customer's page and every card ask it; `part700` reads every word for it.

## Why it is so

- "Test at least three ways of adding objects and keep the best. Tapping the object and then tapping its place is one option": five ways were played on 15 roofs with a finger that misses as a thumb does. Object, then place, from above, made the
  fewest mistakes; dragging in from a bar hides the roof under the hand.
- "Every measurement can be typed as an exact number. Nothing depends on eye or drag alone."
- "On site and from our printed form, use the same process if one works for both, else two." One works for both.
- The roof is measured **inside the parapet**, wall to wall (11 Dec 2026).

## Traps

- **The pad stays one element through a run** (`peek`, `RP.ui.later`): a new pad for each number lost digits typed right after Next. `digits700` types a run with 0 to 300 ms after Next, also at a quarter of the speed.
- **A wall counts for a thing only where it faces the thing and runs beside it** (`place()` in `adding.js`, `wallDists`). On an L the line of the wall of the cut runs on across the roof: before, a room tapped in the far corner went to that line
  and was called measured.
- On walls that are not square to each other a typed distance changes the other one unless both are solved together: `PL.crossing` gives the other known distance, `holdTo` keeps it.
- Walls are kept by their number (`b.side.i`, `site.sides`, `b.m.at`, `par.hs`, `cont`). Whoever gives a house another outline calls `PL.reWall` with the old one, else a building at the right side ends up in the cut at the front.
- A thing placed by its compass direction keeps it when the facing changes (`b.dir`, `setFaces`); one placed at a side goes with that wall (`b.side`, `keepSides`). A hand on it takes that away.
- While a place is asked for, tables are not drawn and the controls over the view are gone, also for a moment after the tap: else the same tap presses the button that comes back under the finger.
- The labels never cover the panels or each other at 360 px: checked for every flow (`labelsApart` in `fingers.cjs`).

## How to test it

`tools/dev/process.cjs` (the three houses, taps and stops), `tools/dev/tests.sh test/roof700.test.js test/pending700.test.js test/sides700.test.js test/walls700.test.js test/second700.test.js test/third700.test.js test/fifth700.test.js test/blocks.test.js`, the finger flows `adding700`, `digits700`, `second700`, `third700`, `places700`,
`blocks`, `full700`, `fifth700` (the pad's ways out), `corner700` (a plan by phone, from New plan to the measured page). `places700` taps things at random on roofs of eight shapes and types their numbers; after a change of the placing let it run long: `PLACES=400 PLACES_SEED=7 tools/dev/fingers.sh places700`. By hand: `tools/dev/hand.cjs`, a
house of your own at 360 px from New plan to the design link.

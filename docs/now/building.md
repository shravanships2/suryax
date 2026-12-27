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

**One tray, three steps: Roof, On the roof, Around.** On a new plan they lead: the next question comes by itself, one filled button ends a step. On a plan that is made they are the way back to any part: the same screens build and correct.
The order is the walk over the roof and that of his printed form, so a form is entered top to bottom.

1. **Roof.** Roof used (Whole roof, A part, Existing panels, Shared terrace) and Roof type (`roofs-cities.md`). Then one number pad with its numbers in a strip above the keys: **Front, Side, Parapet, Facing**. A grey number is a usual one, not
   measured. The wall in question is drawn on the model. Shape: Rectangle, L-shaped (the missing corner by two lengths), Slanted (four sides and one diagonal), Any outline (drawn). Below: Floors, City, Floor height, Satellite image, Trace.
2. **On the roof.** Seven pictures and All objects. **Tap the object, then its place.** A dot stands in every free corner for what is built in; a tank or a dish goes onto the headroom by itself. Then only the numbers not known yet are asked: what
   was put in a corner has its two distances already. A true size is never refused because of a wall: the thing grows away from the walls it is measured from.
3. **Around.** The four sides one after the other, **one tap each**: Road, Open plot, Lower building, Same height, 1, 2 or 3 floors above, Enter height. Then trees, coconut palm, mobile tower, power line: a tap on the ground.
4. **Next: Panels** opens Solar with the tables laid out for the size of the lead.

**What stands selected** shows its two distances from the nearest walls on the model: a tap changes them. Beside it **Rotate, Move, Duplicate, Delete, More** (its full card). Undo and Redo are in the top bar.

**Search** in All objects knows the words the team uses (mumty, jeena, tanki, tattar, chajja, jaali); **the screen says one common word everywhere** (Staircase headroom, Water tank, Duct opening, Sunshade).

**Pending measurements.** Only those that can change the result are counted (`sun-shade.md`), as one small number in the tray's head and on the Share tab; a tap goes through them one by one with the place marked. Everything else is one line,
"Standard value used for 4 others". Before Send one line and two buttons: Measure now, Send anyway. **Nothing of it reaches the customer.**

**A plan without panels sends nothing**: no document, message, video or link; the Share tab says why (`A.canSend`).

**Full view** (the button at the top right of the 3D view, `full.js`): the whole screen for the model, in every tab, with everything working: select, move, measure. The phone's own bars go too. Undo shows for some seconds after a change; Back or the
same button ends it. The options of the view stand folded in every tab and fold again after a choice.

## The code

| What | Where |
|---|---|
| The three steps, the objects, choosing and placing, the search, the run of the required measurements | `www/js/adding.js` (`RP.adding`), `www/css/adding.css` |
| The cards of a thing, walls, doors, sunshades, the roof edge | `www/js/build.js` (`RP.build`) |
| Fingers on the model: select, drag, snap | `www/js/edit.js`; the modes of the view `RP.modes` in `app.js` |
| The number pad | `ui.js` (`RP.ui.pad`): one pad for a whole run, its keys never move, no digit is lost after Next |
| Drawing an outline | `www/js/draw.js`; L-shaped and slanted by numbers `engine/shapefit.js` |
| Full view | `www/js/full.js`, `www/css/full.css` |
| The satellite image, tracing | `www/js/picture.js`; compass, sun and camera as measuring tools `tools.js` |
| Everything of a block: kinds, stacking, walls, distances | `www/js/engine/plan.js` (`KINDS`, `world`, `wallDists`, `holdTo`, `besideWall`, `misfit`) |

A plan's data: `plan.blocks [{ id, kind, on, pts or cx, cy, d, h, floors, above, over, roof, pitch, par, cont, m (what was measured), how }]`, `plan.made { t, r, o, a }` (the steps gone through; a plan without it is made),
`plan.used`, `plan.scope`, `plan.use`.

**What of a roof was measured** is said by one place, `PL.measured(w)`: of a roof-only plan the part, never the roof as it is drawn past it. The document, the customer's page and every card ask it; `part700` reads every word for it.

## Why it is so

- "Test at least three ways of adding objects and keep the best. Tapping the object and then tapping its place is one option": five ways were played on 15 roofs with a finger that misses as a thumb does. Object, then place, from above, made the
  fewest mistakes; dragging in from a bar hides the roof under the hand.
- "Every measurement can be typed as an exact number. Nothing depends on eye or drag alone."
- "On site and from our printed form, use the same process if one works for both, else two." One works for both.
- The roof is measured **inside the parapet**, wall to wall (11 Dec 2026).

## Traps

- **The pad stays one element through a run** (`peek`, `RP.ui.later`): a new pad for each number lost digits typed right after Next. `digits700` types a run with 0 to 300 ms after Next, also at a quarter of the speed.
- A thing placed by its compass direction keeps it when the facing changes (`b.dir`, `setFaces`); one placed at a side goes with that wall (`b.side`, `keepSides`). A hand on it takes that away.
- While a place is asked for, tables are not drawn and the controls over the view are gone, also for a moment after the tap: else the same tap presses the button that comes back under the finger.
- The labels never cover the panels or each other at 360 px: checked for every flow (`labelsApart` in `fingers.cjs`).

## How to test it

`tools/dev/process.cjs` (the three houses, taps and stops), `tools/dev/tests.sh test/roof700.test.js test/pending700.test.js test/blocks.test.js`, the finger flows `adding700`, `digits700`, `blocks`, `full700`. By hand: `tools/dev/hand.cjs`, a
house of your own at 360 px from New plan to the design link.

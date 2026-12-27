# The building process: counted, and designed new (7.0.0, parts A, B, D and E)

**Built the same day: `a2-build.md`** (27, 42 and 24 taps where 27, 42 and 24 were expected; the pictures `build-process/h1.jpg` to `h3.jpg`). Below is the plan as it was written before.

M0 of agent 2, 27 Dec 2026. Nothing of the app is changed yet. Counted by `tools/dev/process.cjs` and `tools/dev/process-adding.cjs`; the roofs of India and
the cities: `indian-roofs.md`.

## 1. How it is counted

Three written houses are entered through the **real screens** in a phone-size Chrome (360 x 740, touch), from New plan with a lead to a roof with its
panels, by the shortest path the app has; then the plan is compared with the house, number by number, so two processes are compared on the same result.

- **H1** the usual row house: 8,840 x 11,890, G+1, parapet 930, headroom in a rear corner with a 1,000 L tank on it, a duct at a side wall, a road in
  front, a house as high as ours on one side, one a floor higher on the other, 5 kW.
- **H2** harder: corner house, a second floor on the rear half, headroom on it, two tanks on stands, an AC, a tree, a taller house across a lane, 6 kW.
- **H3** only the roof matters: 18.2 x 24.3 m, G+2, old panels, headroom and tank at the far corner, a taller house across a lane, 3 kW.

**Taps** every touch but the digits (Next is a tap). **Stop** a tap on something the app did not put forward: the person has to find out what comes next.
Not a stop: a key or chip of the open pad, one of at most 8 answers in sight, the one filled button, a tap the step asks for. A target out of sight is a
scroll and one more stop. **Mistake** a true number refused, a thing on the wrong top or at the wrong wall. **Time** one model for old and new, without the
measuring itself: tap 1.0 s, digit 0.4, number 2.0, stop 2.0, scroll 1.0, drag 2.5, sheet 0.5. It compares; it is no stopwatch (nothing was timed on a phone).

## 2. Today (build 180)

| House, way | Taps | Numbers | Digits | Drags | Scrolls | Stops | Mistakes | Time | The plan at its end |
|---|---|---|---|---|---|---|---|---|---|
| H1, form and Add | **48** | 15 | 50 | 1 | 8 | **29** | 1 | **3:02** | equals the house |
| H1, Quick start and To measure | 64 | 23 | 66 | 0 | 3 | 24 | 9 | 3:23 | equals the house |
| H2, form and Add | **89** | 26 | 71 | 3 | 21 | **68** | 3 | **5:58** | equals the house |
| H2, Quick start and To measure | 94 | 26 | 75 | 3 | 17 | 62 | 3 | 5:48 | the tree stands at 160°, not at 140° (3., 9) |
| H3, form and Add | **48** | 12 | 27 | 2 | 13 | **36** | 1 | **3:06** | equals the house |
| H3, Quick start and To measure | 57 | 17 | 43 | 1 | 7 | 26 | 5 | 3:03 | equals the house |

![Today, H1: the form; the plan without a parapet, and nothing says so; the edge wall by wall; the headroom lands in the middle; the tank lands on the roof; the view after two neighbours](build-process/today.jpg)

(Screenshots of build 180.)

## 3. Where a person stops, guesses, searches or corrects, worst first

| # | What | Cost | Where |
|---|---|---|---|
| 1 | **Places after sizes, sizes against walls.** A new thing lands in the middle of the view; its sizes are asked there, then the distances from the two walls nearest to *that* spot (6,390 and 7,590 for a headroom that stands in the opposite corner). Where it stands at its wall, a true size is refused ("At most 2,650: wall 3"): away from the wall, size, back to the wall | two numbers more a thing; a refusal about 30 s, 8 taps; the upper floor 80 s, 18 taps | H1, H2; 9 mistakes with Quick start |
| 2 | **The parapet**: four walls one by one, a sheet with scrolls. After Start the house has **none, and nothing says so**: shade and fit are then wrong in silence | 35 to 38 s, 9 taps, 10 to 11 stops | all |
| 3 | **A tank lands on the roof, not on the headroom** (and an AC on the upper floor): press, hold, slide, then read which walls the card names now | 29 to 41 s a tank | all |
| 4 | **Neighbours**: Add, scroll, wall, floors, gap: 5 taps each. They get no parapet, no headroom, no tank: their shade is understated | 15 s each | all |
| 5 | **Add**: 38 pictures in one long sheet; tank 1 scroll, neighbour, tree, old panels 2 to 4 | 3 to 8 s each time | all |
| 6 | **The facing** is a cell among others, red "Not set"; three taps and a sheet. A tree's direction leaves its sheet open under the pad | 10 to 11 s | all |
| 7 | **To measure** goes through every number that was not typed, the unimportant beside the decisive; what a pad refused is then mended on the cards | 52 to 71 s, and 28 to 63 s | Quick start |
| 8 | **Old panels**: no distance can be typed, only slid by eye | 22 s | H3 |
| 9 | **A facing corrected later turns what was placed by its compass direction**: a tree at 140° stands at 160° after the facing went from 180° to 200°; nothing says so | a wrong plan in silence | H2, Quick start |
| 10 | The line of the result opens by itself where the finger is about to touch the model, and takes the person to the Sun tab | 5 s | H1 |
| 11 | The view glides close to what was typed last; the next thing's place is then out of sight | not counted | all |

## 4. Four ways of adding compared, and a fifth joined from the best

Played on the app's own 3D view with throwaway modes (nothing of them is in `www`): 15 roofs (H1 to H3 and 12 random ones), 55 objects, the same for all,
with a finger that **misses by 1.6 mm** (standard deviation, 8.6 px): 95% of the thumb's taps on a small target lie in a box of 6.5 mm (Parhi, Karlson,
Bederson, MobileHCI 2006). Right means: on the top it stands on, a built part at its walls and no others, a loose object within 1.2 m (its distances are
typed after it in every way). A wrong one is put right the shortest way. Where things stand on the random roofs (each corner as likely for the headroom) is an
assumption: no count of Indian roofs was found.

| Way (55 objects each) | View from above (64°) | Straight down (Plan) | Today's 3D view (38°) |
|---|---|---|---|
| Object, then its place | 116 taps, 3 mistakes, 2.42 s an object | 118, 6, 2.53 s | 129, 10, 3.09 s |
| Place, then the object | 112 and 3 drags, 3, 2.40 s | 111 and 8, 8, 2.75 s | 118 and 12, 13, 3.46 s |
| Drag in from the bar | 3 and 58 drags, 3, 3.00 s | 2 and 61, 6, 3.19 s | 8 and 65, 10, 3.85 s |
| At its usual place at once, a tap moves it | 92, 1, 1.91 s; with a tap to confirm built parts 102, 2.09 s | 92, 2, 1.91 s; 102, 2.09 s | 97, 4, 2.18 s; 107, 2.36 s |
| **Object, then its place; a tank or a dish onto the headroom at once** | **104 taps, 2 mistakes, 2.16 s** | 107, 6, 2.33 s | 112, 6, 2.60 s |

Today by the same rule: Add, a scroll, the picture, then a slide or two numbers more: 10 to 15 s an object. **The view matters more than the way**: from above, a third of the
mistakes of today's angle, and fewer than straight down (there tanks beside a headroom landed on it more often). The corner rule needs care: a duct near a corner
was set against both walls; the second wall only by the dot.

**Chosen: choose the object, then tap its place**, in a view from above (64°, today 38°), with a dot in each free corner for what is built in; a tank or a dish goes
onto the headroom at once when there is one.

- *Place first* costs the same taps, but a tap on a thing already there must mean two things (select it, or put something on it), a wrong place cannot be
  corrected by a second tap (it would be a new place), and the pictures change under the thumb each time.
- *Drag from the bar*: the hand lies over the roof while it aims, one thumb has to slide 300 px without letting go, and a wrong drop is a second drag.
- *Usual place* looks best by the count, because the count sees every wrong corner. A person does not: a headroom silently in the wrong rear corner is the one
  mistake that shades the wrong panels. With one tap to confirm the built parts it needs 102 taps against 104: nothing gained. Kept only where it cannot mislead: a tank on the headroom, whose two distances are typed next.

**Placing and correcting**, by the same rule (taps and stops, digits apart):

| | Today | New |
|---|---|---|
| Change one distance of a thing | thing, (scroll), cell, Done: 3 to 4 taps, 2 to 3 stops | thing, its number **on the model**, Done: 3 taps, 1 stop |
| The other wall's distance instead | card has only the two nearest walls: slide first | tap that wall |
| A size refused against its wall | 8 taps, 4 numbers | never: it grows away from the walls it is named from |
| Move by eye | press, hold, slide | the same; or Move, then a tap on the place |
| Rotate a quarter | cell, 90, Done: 3 taps, 2 stops | Rotate 90°: 1 tap |
| Second tank | Duplicate at the foot of the card (a scroll); it stands 300 beside; another distance: 2 taps more | Duplicate in sight, the same; or tap its place |
| Undo | top bar, 1 tap | the same |

## 5. The new process

![Proposed: roof type; the roof in one run; the headroom chosen, its corners; a thing placed, its two distances on the model; the four sides](build-process/proposed.jpg)

(Drawings of the proposal in the app's own page, not a built version. The 3D view keeps its size in every step.)

**One screen, three steps**: the tray of the Build tab gets **Roof, On the roof, Around** as its head. On a new plan they lead: the next question comes by
itself, one filled button ends a step. On an old plan they are the way back to any part: the same screens for building and for correcting. Gone when it
stands: the form of New plan, Quick start, the Add sheet, the three sheets of a neighbour, the list To measure. What is asked rarely stays on the card of a
thing (door, chajja, finish, colour), one tap away; Satellite image, Trace and Floor height move to the plan's menu.

| Step | On the screen | What is typed or tapped |
|---|---|---|
| **New plan** | the leads of today | the lead: name, address, city, floors and system size come from it |
| **1 Roof** | Roof used: Whole roof, A part, Beside old panels, Shared terrace, the likely one selected (6.); Roof type: Concrete slab, Stone slab, Metal sheet, Clay tile | one tap on the type opens the run |
| | one pad, a strip of its numbers on top: **Front, Side, Parapet, Facing**; the side in question is drawn on the model; a usual value is grey | each number, Next. A tap in the strip goes back. Shape (Rectangle, L-shaped, Slanted by four sides and a diagonal, Draw) is a link in the pad's head |
| **2 On the roof** | seven pictures and All objects (groups; a search that knows the local words too: mumty, tattar, chajja), the first by city | picture, then its place on the model; then only what is not known yet: sizes, height, the distances from the walls it was tapped at. In a corner both are known. Skip leaves a usual value |
| **3 Around** | the wall in question marked on the model: Road, Open, Lower, Same height, +1, +2, +3 floors, Height | **one tap a wall**, the next wall by itself. A taller house touches (the usual case, and the most shade); its gap is a label on the model: Touching, Lane, Road or typed. Then Tree, Coconut palm, Mobile tower, Power line: a tap on the ground |
| **Panels** | the Solar tab: laid out already, size from the lead | |

**On the roof and from the printed form it is one process**: the order of the steps is the order of the walk and of the form (roof, what stands on it, what
stands around it), and the walls asked are the ones that were tapped, so a number on paper always has its field. A second way ("how many of each first, then
one run") was counted by hand: the same taps, one more screen to learn. Not built.

**While it goes on**: camera from above in steps 2 and 3, back to 3D with the panels; compass, time, view bar and result line leave the view while the app waits for a
tap on the model; tables are not drawn in step 2 (they lie over the places) and are laid out again after every object; the view never glides closer than the roof.

**Expected** (the gestures of the recipes written out and counted by the same rule):

| House | Taps now, new | Digits now, new | Stops now, new | Time now, new |
|---|---|---|---|---|
| H1 | 48, **27** | 50, 41 | 29, 0 | 3:02, **1:11** |
| H2 | 89, **42** | 71, 52 | 68, 3 | 5:58, **1:52** |
| H3, roof only | 48, **24** | 27, 12 | 36, 2 | 3:06, **0:44** |
| Together | 185, **93** (50%) | 148, 105 (71%) | 133, 5 | 12:06, **3:49** (32%) |

H1: lead 2 taps, type 1, roof 4 numbers, headroom 2 and 3 numbers, tank 1, its capacity and 2 numbers, duct 2 and 3 numbers, Next, four sides 4, Next. H2: lead 2, type 1, roof 4
numbers, upper floor 2 and 2 numbers, headroom 2 and 3, tank on a stand 2 and 4, Duplicate, AC 2 and 2, Next, sides 4 and a gap (2), tree 3 and 4 numbers, Next. H3: lead 2,
Roof only, type 1, part 4 numbers, two sides that continue and Next, headroom 2 and Done, tank 1 and Done, Next, sides 4 and a gap (2), Next. The digits fall less: they are the tape's.
Bharat's mark (about half the taps, a usual house in under 5 minutes) is met if the build keeps to this; the measuring itself comes on top and is the same.

## 6. Roof only (B)

- **Same engine, same solids.** `plan.scope = 'roof'`. The house is the part of the roof that is used (Front, Side as in step 1). Each of its sides is a roof edge
  with its parapet, or **"Roof continues"** (one tap a side): there the roof goes on past the part without an edge (`house.cont`, 6 m or as far as the farthest
  thing tapped there), and `plan.use` holds the part: our tables stay inside it. Below it a simple building is drawn from the number of floors.
- **What has to be mapped**: in the part everything; outside it only what is **taller than the low edge of our panels** (headroom, tank, room, taller houses, trees). Lower things
  are left out by the engine already (`above`), so leaving them out of the plan changes no digit. Sizes of far things may stay usual: E says if one matters.
- **Heights are compared with our roof**: a neighbour holds "floors above ours" (`b.above`), in both kinds of plan, so our own floors no longer change its shade.
- **Suggested by the app** from three simple answers, two of them known from the lead: the **floors** (from G+3), the **system size** against the roof once Front and Side are
  typed (over four times what it needs: "442 m² for 3 kW: Roof only is enough"), and **Roof used** (A part, Beside old panels, Shared terrace: roof only; Whole roof: full house). The
  suggestion stands selected; one tap changes it. Never a window of its own.
- **Switching** keeps every block and table. To Full house: only the distances to the edges that "continued" are asked. To Roof only: the part is drawn round the tables.
- **Proof**: 200 random sites, each as a full plan and as its roof-only plan (low far things and far edges dropped), same tables: panels shaded on every check
  day, solar access, units and every month equal **to the last digit**.

## 7. Cities and the year (D)

- `engine/cities.js`: the 18 cities (place, state, units per kW, months), `match` for the text of the lead (old names too: Bangalore, Bombay), the nearest of the six month tables by
  distance; the CEO's own cities and changes in `S.cities`. Units from SolarSquare's page; none for Hyderabad, Kolkata, Dehradun: units a year are then
  shown **nowhere**, one term in their place in the app ("Units per kW not set: Hyderabad").
- A plan's city: from the lead, else asked in step 1; under the name in the top bar. It sets the sun, the units, the order of the first pictures. **A plan without a city
  works out exactly as today**, and Agra's plan to the last digit the same (both tested against numbers taken from build 180).
- **Why the year**: at noon the sun stands in the north on 73 days in Mumbai, 86 in Hyderabad, 115 in Chennai, 116 in Bengaluru, on none in Agra. A trial on 84 random
  houses in seven cities, laid out by the app: shaded on some day though clear on 21 December: 2 of 84; a day with more panels shaded than on 21 December: 14 of 84,
  two of them in Agra.
- **The main line**: "Shadow-free all year, 9 am to 3 pm" or "3 panels shaded, 12 Nov to 30 Jan" (the most panels on one day, and the days with any): view, Solar and Sun tab,
  document, message, customer's page. The count of 21 December stays where it is named as that. The layout looks at 21 December north of the tropic, at 21 December and 21 June
  south of it: Agra's layouts do not move.
- **Fast enough**: every day, every 10 minutes, exact, but each table is asked first whether anything can reach it at that sun. In the trial 5 to 13 ms a plan (most 42)
  against 200 for the count the Sun tab has, **the same days, the same panels on all 84**. On a phone in slices behind the first result. Brute force stays as the test.

## 8. Pending measurements (E)

- `RP.report.pending(plan, S, res)`: for each number not measured, its worst error (the margins of today: a counted floor ±500, a usual size, a tap on the model ±600)
  is put on the solids: taller, wider, nearer. If then **any sun of the year in the check hours reaches a panel that it did not, or a table loses its fit**, it is
  **Required**, else **Standard value used**. The facing and the roof's own sides are always required.
- On the screen: one small count of the required ones in the head of the tray; a tap goes through them one by one, the place marked. The rest: one folded line.
- Before Send, one line and two choices: **"2 measurements required"**, Measure now, Send anyway. No list, no window, nothing on the customer's side.

## 9. Files and order

| | What | Files | Proof |
|---|---|---|---|
| **M1** | cities, their sun, units and months, the year in the result, pending split | `engine/cities.js`, `shade.js`, `report.js`, `layout.js` | Agra to the last digit against build 180; year against brute force on random sites in 18 cities; pending against a brute worst case |
| **M2** | roof only, heights above our roof, roof types without panels | `engine/plan.js`, `layout.js`, `solar.js`, `report.js` | full against roof only, 200 sites; old plans and `design-v1.json` unchanged |
| **M3** | the three steps, adding, placing, search | `adding.js`, `adding.css`, `build.js`, `edit.js`, `ui.js`, `app.js`, `home.js` | the tool: H1 to H3, old and new; a finger flow of its own |
| **M4** | missing roofs in the order of `indian-roofs.md`, 3 | `plan.js`, `shade.js`, `build.js`, `examples.js` | shade of each new solid against rays; pictures |
| **M5** | pending on the screen and before Send, city of a plan, cities in Company settings | `adding.js`, `share.js`, `solarui.js`, `sunui.js`, `doc.js`, `video.js`, `sunmap.js` | finger flows; texts by the standard |
| **M6** | old checks in line, Training and guides to the new screens, both processes side by side | tests, `tools/training.mjs`, `engine/training*.js` | all green on GitHub |

## 10. What could go wrong

- **A tap on the model is taken for a touch of the view**: only a tap places; a finger that moves turns the view as always; the mode ends with its object.
- **A wrong corner**: seen at once in the view from above, a tap on the right one moves it, Undo is one tap.
- **Agra's numbers move**: every change of the engine runs against numbers saved from build 180 first.
- **The main line shows more panels than before** on some Agra plans (the worst day is not always 21 December). Meant so by the brief; to be said to Bharat.
- **A facing corrected later** (3., 9): what was placed by its compass direction keeps that direction; tested in M2.
- **The old finger tests** lean on New plan's form, Add and Quick start in about 50 places: they move with M3, not at the end.
- **A person who never answers "Around"**: the line then says "Surroundings not entered", as today, not "Shadow-free".
- **A stone or sheet roof on an old plan**: no type is stored; it stays concrete, as it was drawn.

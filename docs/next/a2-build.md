# Agent 2: the building process and Indian roofs (7.0.0), handed back

Branch `next/a2-build`. The plan and how it is counted: `build-process.md`; the roofs and the cities: `indian-roofs.md`. Old and new side by side, screenshots of the real app (not
renders): `build-process/h1.jpg`, `h2.jpg`, `h3.jpg`.

## The result

| House (`build-process.md`, 1) | Taps, build 180 and now | Digits | Stops | Time (a model, no stopwatch) | Required at its end |
|---|---|---|---|---|---|
| H1, the usual row house, 5 kW | 48, **27** | 50, 42 | 29, 0 | 3:02, **1:12** | 1: the height of the taller neighbour, by its floors |
| H2, a corner house with an upper floor, 6 kW | 89, **42** | 71, 54 | 68, 2 | 5:58, **1:52** | none |
| H3, only a part of a large roof, 3 kW | 48, **24** | 27, 9 | 36, 1 | 3:06, **0:42** | none |
| Together | 185, **93** (50%) | 148, 105 | 133, 3 | 12:06, **3:46** (31%) | |

Counted by `tools/dev/process.cjs` on the real screens. H1 and H2 end with the numbers of the written house; H3 maps only the part in use and puts the rest in its place, and the engine finds
nothing of it that could change the result. The measuring itself comes on top and is the same. **Nothing was timed on a phone.**

## What is built and where

| | What | Where |
|---|---|---|
| Three steps | Roof, On the roof, Around at the head of Build, on a new plan one after the other, on an old one the way back to any part. The roof in one run on one pad: Front, Side, Parapet, Facing | `js/adding.js`, `css/adding.css` |
| Adding | One way: the picture, then its place on the model (the best of five that were played); then only the numbers that are not known, on one pad. The first pictures by city, All objects in groups with a search that knows the local words | `adding.js` (`AD.choose`, `AD.find`, `GROUPS`) |
| On the model | The two distances of what is picked, typed there; Rotate 90°, Move, Duplicate, Delete beside it, never over it or its distances; the front wall marked at Facing | `adding.js` (`onModel`, `bar`, `distOn`), `edit.js` |
| Around | One tap a side: road, open, lower, same height, +1 to +3 floors, height; a building adjoins until its gap is typed on the model, beyond a roof that goes on it stands past it; the view turns when it hides the roof in use | `adding.js` (`answer`, `gapPad`), `views.js` (`hidden`) |
| Roof only | Roof used: whole, a part, existing panels, shared terrace. The sides where the roof goes on; heights over our roof; switched without a loss; the same shade to the last digit | `engine/plan.js` (`goesOn`, `toRoofOnly`, `toFullHouse`, `measured`), `solar.js`, `layout.js` |
| Printed of a part | What was measured of it and nothing else ("Area in use"): `PL.measured`, `PL.fromWalls`; no outline of the working view in a picture or the video | `doc.js`, `page/story.js`, `page/stage.js`, `build.js`, `trainui.js`, `solarui.js` |
| Cities | 18 cities: sun, units per kW, months, the first objects; three without units (Dehradun, Hyderabad, Kolkata) show none anywhere; the CEO adds and changes them in App settings, Company settings, Cities | `engine/cities.js`, `share.js` |
| The year | The main line: "Shadow-free all year, 9 am to 3 pm" or the most panels shaded on any one day with the days that have any; the same words in the app, document, message, video, link and Arka's summary (`shade`, `shaded`) | `engine/shade.js` (`yearSet`), `engine/report.js` (`mainLine`, `clientLine`) |
| Measurements | Required or Standard value used, decided by the engine for each plan; one small count; one after the other with the place on the model; before Send one line and two choices, once | `report.js` (`pending`), `share.js` (`beforeShare`) |
| Roofs | Stone slab, metal sheet, clay tile (drawn with their slopes, shade counted, no panels, one line that says so); perforated parapet; columns for a future floor in a grid; an upper floor by its wall and depth; new objects of `indian-roofs.md` | `plan.js` (`ROOFS`, `pitchOf`), `scene.js` (`pitchRoof`, `lattice`), `build.js` |
| Without panels | No document, message, video or link; the Share tab says why | `app.js` (`noPanels`, `canSend`) |
| Gone | The form of New plan, Quick start, the long Add sheet, the three sheets of a neighbour, To measure as a list | |
| Training | Guides and sample plans say the new steps | `trainui.js`, `engine/training.js` |

In files of others, only the places you named: `arka.js` (`K.apply`: the city of a lead), `link.js` (`L.planFor`, `L.pack`, `L.mark`), and `tools/dev/fingers.sh` (a failure is shown longer: `cut -c1-6000`).

## Checked

| What | Result |
|---|---|
| Agra against build 180: 24 plans kept as a fixture before the first change | every number of size, shade, units and layout the same to the last digit (`plans180.test.js`) |
| Old plans | opened, walked through in the three steps, every object picked: not a letter of the plan changed; unknown keys kept; links and `design-v1.json` open |
| The year | the fast count is the annual analysis day by day on 72 houses in 18 cities; and brute force, every ray against every solid |
| A second time from outside | `tools/dev/check`: NREL's sun, every half cell, shapely; 15 sites in seven cities: 1,664 of 1,665 steps of ten minutes on three days the same; 1,357 of 1,380 days of the year, on the other 23 it sees one panel more (Weak, 2), the engine never one more |
| From the printed form (`--paper`) | the same taps and digits as on the roof: one process for both |
| Roof only | 40 random large roofs in 18 cities (200 with `LONG=1`): panels shaded on every check day, access, units, months the same to the last digit |
| Sloping roofs | the shade of the solid as it is drawn, against rays |
| Standard values | wrong by their whole margin, one by one and all at once: no day and no fit changes |
| A part of a roof | `part700.cjs` reads every word of the document, message, summary, cards and the customer's page: no length or area of the drawn roof |
| Screens | `adding700.cjs`: at 360 x 740 and 360 x 640 every label has 6 px to its side, letters are 12 px, targets 44 px, the 3D view as high as in build 180, the pad over nothing of it |
| Speed, build 180 and now, four times slower than this computer (`process-speed.cjs`, 7 tries, three plans) | from a typed size to the panels laid out 243, 149, 243 ms and 187, 132, 227; to their shade and units 521, 426, 515 and 492, 393, 535. A finger on the view: 18, 23, 18 frames a second and in step 2 19, 25, 18, in step 3 19, 22, 16 (the software renderer; it swings by 2 from run to run) |
| GitHub | run 99 of `next/a2-build` (3e3dfd3): engine tests and all finger tests pass |

## Weak, or not done

1. **Nothing was tried on a phone**: the taps on the model in sunlight and the time of the year's count need Bharat's phone and the oldest of the team.
2. The engine asks 15 points of a panel (as build 180 does, for Agra's numbers): a shadow smaller than about half a metre on the corner of a panel can be missed for a step or two.
   The second check found it on up to 6 of 73 sampled days at one panel.
3. A neighbour's length and depth are never asked: as long as our wall, 9 m deep. They are not in the list of what is required.
4. A side of a part where the roof goes on has no edge on site: with one real wall only, the blocks are measured from a line nobody sees (the document says so).
5. L-shaped and slanted roofs of sheet or tile get one slope. The count keeps the wedge under an overhanging verge solid (450 mm): on the safe side.
6. Areas in use (sitting, drying, prayer, plants) are hatched zones; no furniture is drawn.
7. A city the CEO adds is on that phone and goes with each plan (`site.cityOwn`). For the whole team it needs the company settings in Arka (agent 3).
8. Layout options and Size comparison still count 21 December, and say so.

## Assumptions (each marked in the code)

Each corner as likely for the headroom; usual slopes and eaves of sheet and tile roofs; 40% open share of a perforated parapet; pipes 1,600 high enough to pass under; the roof drawn 6 m past
a part; the beam shares of five of the six month tables (derived; Delhi's is measured); trees measured from the ground; what `indian-roofs.md` marks as not confirmed.

## Wanted from others

- `tools/screens.txt`: new links `sheet=step-roof`, `step-on`, `step-around`, `place-<kind>`, `newplan`, `settings-cities`; `sheet=run` starts the run of the required measurements.
- Agent 3: company settings in Arka take `S.cities`.
- Docs: `docs/archive/handover/training-6.17.3.md` is made again by `tools/training.mjs md`.

## For Bharat

1. Brick slab roofs (Agra 13%, Dehradun 17%, Kanpur 7% of the urban households in 2011): treated as stone slab, so no panels. Is that right?
2. Units per kW a year for Dehradun, Hyderabad and Kolkata.
3. The main line now counts the worst day of the year, not 21 December: some Agra plans show more panels than before (2 of 12 in the trial).
4. The points of `indian-roofs.md` that could not be confirmed, with a local installer.

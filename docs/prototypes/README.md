# Prototypes

Trials made for a proposal, kept so the next build can start from them. Nothing here is part of the app
(the build takes only `www/`, and a push that changes only `docs/` builds nothing).

| File | What | Run |
|---|---|---|
| `sketch.js` | A rough finger stroke made into a clean outline with square corners (9 Dec 2026). | `node sketch-test.js 1500` |
| `sketch-test.js` | Shaky strokes of nine roof shapes, made by a model of a hand, and how many come out right. | |
| `lay.js` | A cable laid by hand (9 Dec 2026, 18:49): the person's points on the roof, the walls, a duct, the ground; each joined to the next along the building, and measured. It chooses no way: with no simple join it says so. | `node lay-test.js` |
| `lay-test.js` | Seven cables of the sample site as a person would tap them (the inverter inside on the first floor), their runs and the cable to order; one join the app will not guess. A second argument writes the legs to a file as JSON. | |
| `route.js` | The first Electrical proposal, dropped the same day: a cable route found by the app, square to the walls on the roof, over the parapet, down a free wall. Kept as a record. | `node route-test.js` |
| `route-test.js` | The routes of the sample site, with the cable to order. | |
| `look-accuracy/lab-page.js` | The look trials of 11 Dec 2026 on the app's own page (`TRY.shot`): the glass, the light, the ambient occlusion pass, the shade under tables, the neighbours paler, leafy trees. | `look-accuracy/run-trial.cjs` (its first lines) |
| `look-accuracy/build-lab.mjs` | Bundles three.js r170's occlusion pass against the app's own three.js (`lab-entry.js`, `three-shim.cjs`). | `npm i three@0.170.0 esbuild@0.24.0`, then `node build-lab.mjs` |
| `look-accuracy/look3-page.js` | The trials of the third look paper (12 Dec 2026, 22:38) on the app's own page (`L3.shot`): each panel as it is made (frame section, glass over cells at true size, the back, junction boxes and leads); light gathered over many frames (the sun a disc, the sky a light with a shadow of its own, the picture shifted by a part of a pixel, a lens) with the shadow boxes fitted to the picture; the site as a model, the neighbours as outlines, no windows on them; parallel views, a cut, dimension lines, filled cuts, callouts; the parts of a table lifted apart. The true steel sections come from 6.13.1 served beside 6.14. | `look-accuracy/run-look3.cjs` (its first lines), with `look3-proposed.json` and `look3-now.json`; `look3-boards.py` puts the pictures on their boards and draws the Presentation mock-up |
| `look-accuracy/look4-proposed.json`, `look4-now.json`, `look4-optb.json` | The pictures of the fourth paper (13 Dec 2026, 18:02), drawn by `look3-page.js` as extended that day (its first lines): one view in three looks (the architect's white model, everything in colour, our house real and the rest quiet), the look chosen from far, at eye level and under the panels, the roof's sun map, three hours of 21 December, the section with the worker in colour, and the pictures of the mock-ups. `look4-optb.json` is run with `Q='demo=1&kw=5'` (the 5 kW layout). | `run-look3.cjs` (its first lines); 6.14 on 8770 for `look4-now.json`, 6.13.1 on 8771 for the rest |
| `look-accuracy/mock/` | The mock-up boards of the fourth paper as pages in the app's colours and type: `b24.html` Presentation in six steps, `b25.html` the design link the family opens, `b26.html` a draft before the visit, the material list, Hindi. Their pictures (`img/`) and the Hindi type (`fonts/`) are not kept here: the first lines of `mock.css` say where they come from. | `mock/shot.cjs` (its first lines) |
| `look-accuracy/look4-boards.py` | Puts the pictures on labelled boards and brings the mock-up boards to size: pictures 20 to 27 of `docs/look-accuracy/`. | `python3 look4-boards.py <now dir> <proposed dir> <mock dir> <out dir>` |
| `look-accuracy/look2-page.js` | The trials of the second look paper (11 Dec 2026, 21:40) on the app's own page (`L2.shot`): the studio model on a slab, the massing white, edge lines, callouts with a check for what hides them, the sun path, the roof's sun map at panel height, true cell gaps, before and after. | `look-accuracy/run-look2.cjs` (its first lines) |
| `look-accuracy/shadecheck.js` | The app's six points a panel against one point a half cell and the panel's wiring, on the sample site and the nine examples. | `node shadecheck.js` |
| `look-accuracy/skycheck.js` | The sky light each panel loses to what stands round it. | `node skycheck.js` |
| `look-accuracy/facecheck.js` | The house facing turned by 5 and 10 degrees: what changes. | `node facecheck.js` |
| `look-accuracy/whatif.js` | Trees 2 m taller, every neighbour a floor taller: what changes. | `node whatif.js` |

The proposals they belong to: `docs/outline-electrical-solution.md` (the first six) and `docs/look-accuracy-proposal.md`,
`docs/look-design-proposal.md`, `docs/look-real-proposal.md`, `docs/best-of-proposal.md` (`look-accuracy/`).

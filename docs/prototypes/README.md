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

The proposal they belong to: `docs/outline-electrical-solution.md`.

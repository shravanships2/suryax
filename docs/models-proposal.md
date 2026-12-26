# The 3D models: what is there, what was tried, what more can be done

The tenth paper. 23 Dec 2026. **Proposed, not built.** Nothing under `www/`, `test/` or `tools/` is changed.

His words, 22 Dec, 23:39: "aren't you using the new models of trees and all?? coz it loosks like old one in the
pictures" and "after you build this solution build the proposal for the 3d models and all what bettter we can do more
propose both things separately". This is the second of the two; the first is `docs/solar-training-proposal.md`.

Its boards are in `docs/models/` (three) and on the canvas "SuryaX UI redesign proposal" as M1 to M3. Every picture is
the app's own 3D view. The proposed models are a trial drawn into that view (`docs/prototypes/models/`): the same
light, the same shadows, the same look A.

## 1. The answer to his question

He is right. No model was renewed since 5.3 to 6.11. What 6.15.0 built was look A: our house in colour and the rest
white, the edge lines, the true steel sections, the module as it is made, the gathered light of the PDF's pictures.
The leafy trees on the boards of 12 and 13 Dec were a trial (`look3-page.js`) and stayed one. The object models have
room: the whole sample site is 26,600 triangles in 203 draw calls, and its tank alone is 1,660 of them while the
water heater is 46.

## 2. Every model, as build 143 draws it (board 1)

One long roof and one house, each kind once.

| Kind | As drawn | Verdict |
|---|---|---|
| Tree, 4 forms | A trunk and a smooth green crown with a few lumps; the palm is 11 flat strips | **Wrong.** The largest thing in many pictures, and the one he named. |
| Water heater | A wedge with a dark blue face and a white top | **Wrong.** Reads as a box. Every one fitted in Agra is tubes under a tank. |
| Dish | A white ball on a stick | **Wrong.** |
| AC | A white box with a black disc | Weak. Reads, but as a toy. |
| Pole | A thin white post | Weak. Nothing says what it carries. |
| Overhead tank | A drum on four legs | Weak. No bracing, no ladder. |
| Hoarding | A white board on two legs | Weak. |
| Our house | Plaster, a plinth band, a band at each floor. No door, no window. | Weak, by decision: nothing invented. Section 5. |
| Ground | One pale plane | Weak. No street. |
| Tank; tank on a stand | Black, ribbed, with its lid; a steel stand | Sound |
| Mumty with its door; room; wall; railing; gate | | Sound |
| Tin shed; bamboo shade; pots; duct; keep-out area | | Sound |
| Mobile tower | A lattice with its antennas | Sound |
| Neighbour | White, with floor lines, parapet, mumty, tank, grey panels | Sound, and so by his decision (look A, no windows) |
| Table, panels, structure, civil block, lightning arrester, worker | Built in 6.13 to 6.15 as they are made | Sound |

## 3. The rule kept

The third paper's rule holds: detail where it is true, nothing where it is not. So:

- A new model keeps the size the plan gives the object, and the shade is counted from the same volume as before. A
  tree's leaves stand inside the outline the engine shades with (`RP.plan.treeOf`).
- Look A stays: what is ours in colour and as it is made, the surroundings white. A tree keeps its green.
- Nothing that was not measured or seen is drawn as if it were.

## 4. Tried (boards 2 and 3)

| | Model | Made of | Triangles, now to proposed |
|---|---|---|---|
| M1 | **Tree: round, tall (Ashoka), wide (Neem, Peepal)** | Leaf cards on the engine's outline, a dark core inside them, five branches. The shadow has light in it. | Round 1,310 to 3,350. Tall 1,070 to 2,020. Wide 1,550 to 4,470. |
| M2 | **Palm** | 18 fronds with leaflets, six of them upright | 250 to 330 |
| M3 | **Water heater** | An insulated tank, evacuated tubes at 115 mm, a stand of angle. The tube count follows the typed length. | 46 to 880 |
| M4 | **Dish** | An offset dish on its mast, the arm and the LNB, aimed south-east as a DTH dish in Agra is | 312 to 1,080 |
| M5 | **AC** | A wire guard over the fan | 404 to 1,360 |
| M6 | **Pole** | A cross arm with three insulators, a street light on its arm | 180 to 330 |
| M7 | **The street** | A road along the front with its two edges and a centre line | A few dozen |

**What a frame costs**, measured in the trial:

| Scene | Now | Proposed |
|---|---|---|
| The sample site from the street | 203 draw calls, 26,600 triangles | 286 calls, 33,300 triangles |
| Four trees, a house, a neighbour | 99 calls, 10,200 | 139 calls, 16,300 |
| The roof line-up | 83 calls, 8,500 | 118 calls, 11,100 |

A quarter more triangles on the richest plan. The draw calls rise because the trial adds each part as a mesh of its
own; a build merges the parts of an object into one, as the app does today, and the calls stay about where they are.
**Not measured on a phone** (open point 395). Two things need that measurement: the leaves are see-through cards, the
dearest kind to draw, and they throw shadows. The code of 5.3.0 notes that a crown shading itself showed stripes on a
phone. So: in 3D quality Fast the tree keeps its plain crown; in Normal the leaves throw shade and take none.

## 5. What more can be done

### Models to renew next (not tried)

| | Model | What |
|---|---|---|
| M8 | Overhead tank | Bracing between its columns, a ladder, a domed top |
| M9 | Hoarding | Its frame and two lattice legs |
| M10 | Tank | A second and a third colour (white, blue): a choice on its card, as the roof finish is |
| M11 | Tin shed, bamboo shade | The purlins under the sheet; the bamboo poles |
| M12 | Desert cooler, and what else the team meets on roofs | A new kind where the app has none. His word on which (Q4). |

### The site as a place

| | What | Why it is true detail |
|---|---|---|
| M7 | The road | Quick start already asks of each side: Road, Building or Open plot. The answer is used and then dropped. Kept in the plan, the road is drawn where it is (396). |
| M13 | An open plot | The same answer: a plot's outline on the ground, empty |
| M14 | The plot's boundary wall | A new kind, typed as the gate is. For the eye and for the PDF's first page only: it shades nothing on a roof. |

### Our house as it is built

Today the front of our house is bare by decision. Two ways to change that without inventing anything:

| | What | Cost to the executive |
|---|---|---|
| M15 | **Wall colour**: a choice of five (cream as now, white, light yellow, peach, grey) on the house's card | One tap, or none |
| M16 | **Door and window**: placed on a wall by a tap, as the gate is (the 9 Dec paper's step 2; only the gate was built) | A minute a house, and never needed for a plan |

M16 earns its place only with Presentation and the PDF's first page. I would build M15 with the models and leave M16
until he asks for Presentation.

### The pictures in Add

The first proposal shows each object in Add by a picture of its model. Those pictures are made by a script from the
models, so every model renewed here renews its picture there.

### What I would not do

1. **People, cars, furniture, plants for decoration.** Stock dressing is what makes a model look machine made.
2. **Windows on the neighbours.** Decided on 12 Dec. Still right.
3. **A photo as the wall or the ground.** A satellite picture under the model would give real context at once, but
   the map services do not allow their pictures to be kept in an app that works offline without a paid licence. To
   be looked at only if he wants it (397).
4. **Heavier light in the working view.** The PDF's pictures already gather their light over many frames. The
   working view must stay smooth on the roof.

## 6. Order

| Version | Holds |
|---|---|
| Models 1 | M1 to M7, M15: trees, palm, water heater, dish, AC, pole, the road with its side kept in the plan, wall colour. The pictures of Add made again. |
| Models 2 | M8 to M14: overhead tank, hoarding, tank colours, shed, new kinds, the open plot, the boundary wall |
| With Presentation | M16: door and window |

Models 1 can go before or after the stages of the ninth paper: it touches `scene.js` and nothing of the trays. If
his team is to be trained on pictures that will not change, it belongs before Training (stage 3). His word.

## 7. Where I would be careful

1. **The tree is the risk.** It is the model he asked for and the dearest to draw. It must be tried on his phone and
   on the oldest phone of the team before it is the default.
2. **A better picture is not a better plan.** None of this changes a unit, a shadow or a millimetre. It is worth
   doing because the customer judges the company by the picture; it should not go before what makes the plan right.
3. **The dish is aimed for the eye**, at 150° and 38°. It is not a survey of the satellite (398).

## 8. Questions

| | Question | My pick |
|---|---|---|
| Q1 | The trees as on board 2, with the plain crown kept for Fast? | Yes |
| Q2 | The road, drawn where Quick start is told Road? | Yes |
| Q3 | Wall colour for our house now; door and window with Presentation? | Yes |
| Q4 | What stands on the roofs of Agra that the app has no kind for? A desert cooler? | His word |
| Q5 | Models 1 before Training, or after the five stages? | Before Training |

## 9. The trials

`docs/prototypes/models/`, on build 143:

| File | Does |
|---|---|
| `models.js` | The new tree, palm, water heater, dish, AC guard, pole and road, drawn into the app's scene in place of the old model of each |
| `run.cjs` | One camera on one plan: the picture as it is, then with the models, and the cost of a frame of each |
| `boards.py` | The three boards |
| `../solar-library/lineup.js` | Every kind of object on one roof, round one house, and our house from the front |

```
node tools/serve.mjs
NODE_PATH=/opt/node-tools/node_modules node docs/prototypes/models/run.cjs /tmp/m3
python3 docs/prototypes/models/boards.py /tmp/m3 docs/models
```

## 10. Open points

395 to 400, in `docs/handover/open-4.md`.

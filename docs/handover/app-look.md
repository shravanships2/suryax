# SuryaX handover: the look of the 3D view (6.21.0)

Section 5, "the app", for everything that is drawn for the eye. Where an older file of section 5 describes the look of the 3D view
(look A of 6.15.0, the pale floor, the white neighbours, the lines round the edges), this file wins. His words, all of them:
`docs/look/brief.md`. What each round of the work changed and what the judges said: `docs/look/rounds.md`. The style: `docs/look/style-guide.md`.

**In one sentence**: a clean plaster model of the real house on its base before one deep green, photographed in the true sun of the hour,
and the solar plant the richest thing in the picture. What he said last (26 Dec 2026, 12:42) decides: no land, no grass, no plants, no
vehicles, little texture on the house, the look of the website's picture, a light colour grade, soft shadows, a sun as exact as it goes.

**For the eye only.** Nothing in `www/js/look/` is known to the engine: no size, no shade, no number comes from there. The one change in the
engine of this version is the sun itself (`engine-3.md`).

## The files (`www/js/look/`)

| File | What |
|---|---|
| `palette.js` | The colour of every material by its name, linear 0 to 1 (`P.C`); the marks over the scene (`P.MARK`); `P.next`: the paints of what is not ours, by the building's place in the plan. A colour is changed here and nowhere else. |
| `surface.js` | How rough, how metallic, which picture (tiles, terracotta, mosaic, cells); `SF.WEAR`: the trace of unevenness (2 to 3 %); the panel's cells, busbars, frame, dust; how steel mirrors the floor (`SF.STEEL`). |
| `shapes.js` | The solids: walls with a coping, slabs, tanks, exact to the plan (below, What is drawn past the plan). |
| `details.js` | Windows set into the wall, their frames, the room behind the glass with a curtain, the lamps after sunset. Where they stand is a rule, not a measurement (open point 581). |
| `doors.js` | Front door, stair room doors, gates: frame, leaf, handle, lock, hinges, a floor behind them; they open and shut. |
| `steel.js` | The bevel of a civil block; the wiring of a table on its structure: two cables along the back purlin, a grey conduit down a back column into a sleeve in the floor (open point 580). Not on Fast, not in the views by parts. |
| `ground.js` | The base (one slab with round corners, 260 to 400 mm thick, its rim darker), the deep green behind it by the hour, paper behind it for the documents, the road cut at the edge of the base. |
| `light.js` | The sun, the sky and what is thrown back, by the height of the sun; the shadow of the sun while the view moves; the tone curve and the colour grade. |
| `sky.js` | The sky that glass and steel mirror and that gives a wall its share of the glow. It is not drawn behind the site (`unseen`). |
| `bake.js` | The light of the sky and of the ground on every surface, counted once a site on the graphics chip and kept in one picture (the atlas). |
| `pace.js` | When that is counted: the first directions with a build, 128 beside the view, up to 512 while it stands still. |
| `still.js` | The view at rest (below). |
| `glint.js` | One small halo where the glass of a table throws the sun into the camera. The only bloom there is. |
| `frame.js` | The lens (28 degrees across the shorter side), the first view, the framing. |

They are loaded by `www/index.html` and `www/design.html` (the customer's page has the same look) after `scene.js`' own parts and before it draws.
`scene.js` gives them its tools as `K`.

## The light, in the order it is worked out

1. **The sun** by its height: colour and strength from Blender's sky, measured (`LT.TABLE`). Straight at the sun; the angle to the surface is the graphics chip's.
2. **The sky** and **the ground** on each surface: how much of each a point sees is in the atlas (`bake.js`: r sky, g ground, b thrown back), their colour from
   `LT.at`. `LT.CALM` 0.27: the sky's light on walls and floors is a quarter less blue than that sky makes it, so that the shade is a cool grey and not a blue patch;
   glass and steel mirror the sky as it is. `LT.round`: a wall that looks to the glow of a low sun gets more of it than one that looks away.
3. **What is thrown back** by a floor in the sun (warm) on what stands over it.
4. **The tone curve**: Blender's AgX, medium high contrast, as a formula. Then **the grade** (`LT.GRADE`): what the sun lights 6 % brighter, the shade 15 % lighter, a trace of
   warmth, colours 4 % stronger. The darkest tones, the navy of the cells, are not touched.

## Shadows

**While the view moves** (`light.js`, `sunSeen`): one picture of the site from the sun (2,048 points, 5 to 7 mm each on a house), a small picture beside it that says where there is an edge at
all, and ten reads along a soft edge as wide as the true sun makes it. Drawn again only when something in it is another.

**At rest** (`still.js`), 220 ms after the last thing that moved: the same view is drawn 8 to 24 times beside the screen and the mean of those frames takes its place, from the
sixth on. In each frame the sun stands at another point of its true disc (as wide as it is that day, `engine/sun.js` `half`, its rim darker), its picture covers only what this view shows, its points lie a part of a
point aside, and the frame is moved by a part of a point of the screen. So the half shade is the real one, sharp at the foot of a post and softer with every metre, and thin lines stand calm.

- Every second frame takes the opposite point, so the middle of all is the middle of the sun: nothing moves when the view comes to rest.
- The frames are drawn with the very programs of the screen (`isXRRenderTarget` on the target: three.js then uses the tone curve and the colour space of the screen), so nothing new is compiled and a plain wall or a
  mark keeps its colour to the last number. They are added as light (`exp`), not as numbers of the screen.
- One frame at a time: the next is given to the chip when it is through with the last. At most 1.5 s, at least 8 frames.
- Anything that asks for a frame (`SC.request`) ends it at once. Not on Fast, not where half floats cannot be drawn, not while a film runs.
- `SC.shot` (the pictures of the PDF, the cover of a link) is the same thing at once: `LK.still.picture`.
- **For tests**: `SURYAX_GATHER = 1` (the finger tests set it) draws one frame a picture and no view at rest; `SURYAX_STILL = 1` switches the view at rest on again.

## What is drawn past the plan

By rule and for the eye: the band on the facade below the roof 45 mm out, the slab of a stair room 8 mm, the front step 600 mm out, window sills 28 mm, the base itself. The tops of walls, parapets, stair rooms and tanks are
the plan's to the millimetre, a neighbour's 2 to 5 mm lower (so that two walls in one plane do not flicker). Nothing that throws a shadow on the roof stands where the plan has nothing.
**Checked** by `tools/look/dims.js` and `dims-check.py`: 13 plans, 11,730 sizes, before and after.

## Doors

`SC.doorAt(hit)`, `SC.door(key, on)`, `SC.doorsOf(id)`, `SC.doorsShut()`. A stair room or a gate that is selected opens and shuts after it; on the customer's page a tap on a door opens it. A door that swings asks for its frames itself
(`LK.doors.tick` in `draw`). The room behind has only the light it has with the door open.

## The hours

The deep green goes a step darker at dusk. After sunset the light holds for three degrees, then goes to a quiet blue night within nine more; lamps burn in about six of ten rooms from a little before sunset. By day the glass mirrors the
sky of the website's picture (`light.js`, `LT.SKY`), near sunrise and sunset the sky of the hour (`sky.js`).

## How it is checked (`tools/look/`)

| What | How |
|---|---|
| The sun against NREL's algorithm | `sun-times.js`, `sun-check.py` (needs `pvlib`) |
| The drawn shadow of a post against that sun, moving and at rest | `shadow.js` (a script of the bench), `shadow-check.py` |
| Sizes before and after | `dims.js`, `dims-check.py` |
| The same scene in Blender, the website's frames beside ours, the boards of a round | the bench, `tools/look/bench/README.md` |

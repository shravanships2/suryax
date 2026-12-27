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
| `palette.js` | The colour of every material by its name, linear 0 to 1 (`P.C`); the marks over the scene (`P.MARK`); `P.next`: the paints of what is not ours, by the building's place in the plan; `P.dull`: a paint that keeps only a part of the light's colour and takes light from the base on its shaded side (next door, the rim of the base); `P.lift`: wood and window frames take the light that sill and ground throw into a deep opening, or the shade under every lintel is a black bar. A colour is changed here and nowhere else. |
| `surface.js` | How rough, how metallic, which picture (tiles, terracotta, mosaic, cells); `SF.WEAR`: the trace of unevenness (2 to 3 %); the panel's cells, busbars, frame, dust; **the steel of a table as a mirror** (`SF.table`, `onRoof`; below, The steel). |
| `shapes.js` | The solids: walls with a coping, slabs, tanks, exact to the plan (below, What is drawn past the plan). |
| `details.js` | Windows set into the wall, their frames, the room behind the glass with a curtain, one kind of glass for a whole front, the lamps after sunset (`EVE`) and what they throw on reveal and sill (`spill`). Where windows stand is a rule, not a measurement (open point 581). `contact`: the fine joint and the breath of dark where walls meet the ground and where the wall next door meets ours (585). |
| `doors.js` | Front door, stair room doors, gates: frame, leaf, handle, lock, hinges, a floor behind them; they open and shut. |
| `steel.js` | The bevel of a civil block; the wiring of a table on its structure: two cables along the back purlin, a grey conduit down a back column into a sleeve in the floor (open point 580). Not on Fast, not in the views by parts. |
| `ground.js` | The base (one slab with round corners, 260 to 400 mm thick, its rim darker), the deep green behind it by the hour, paper behind it for the documents, the road cut at the edge of the base. |
| `light.js` | The sun, the sky and what is thrown back, by the height of the sun; the shadow of the sun while the view moves; the tone curve and the colour grade. |
| `sky.js` | The sky that glass and steel mirror and that gives a wall its share of the glow. It is not drawn behind the site (`unseen`). |
| `bake.js` | The light of the sky and of the ground on every surface, counted once a site on the graphics chip and kept in one picture (the atlas). With fewer than 100 directions it is evened twice as wide: the edges of single directions stood on a wall like damp; with fewer than 48 no point is taken for one inside a wall (deep shade stood as bright blocks on a slow phone). The note a phone keeps during its first count: below, On a phone. |
| `pace.js` | When that is counted: the first directions with a build, 128 beside the view, up to 512 while it stands still, none while a finger rests on the view. A slow phone (more than 3.5 ms a direction) takes a smaller picture of depths and counts up to 256, for 1.35 s at the most. A picture that is kept (the document, the cover of a link) takes all 512; one under 200,000 points takes 128: the three hours of the design document, each with another sun and so another count (0.4 to 0.9 of 255 in the mean from all of them). |
| `still.js` | The view at rest (below). |
| `glint.js` | One small halo where the glass of a table throws the sun into the camera. The only bloom there is. |
| `frame.js` | The lens (28 degrees across the shorter side), the first view, the framing. |

They are loaded by `www/index.html` and `www/design.html` (the customer's page has the same look) after `scene.js`' own parts and before it draws.
`scene.js` gives them its tools as `K`.

## The light, in the order it is worked out

1. **The sun** by its height: colour and strength from Blender's sky, measured (`LT.TABLE`). Straight at the sun; the angle to the surface is the graphics chip's.
2. **The sky** and **the ground** on each surface: how much of each a point sees is in the atlas (`bake.js`: r sky, g ground, b a floor in the sun), their colour from
   `LT.at`. What is none of the three is a thing in the shade: it sends back `BK.dim` 0.15 of the sky's own light, a little more in deep corners (`hid`). A floor that sees little of the sky sees the
   lowest of it, which is paler (under a table the shade is a slate, in the open it is blue, as in the website's pictures). `LT.CALM` 0.27 with the sun high, 0.42 under 20 degrees: the sky's light on walls and floors is that much less blue; glass and steel mirror the sky as it is.
   `LT.round`: a wall that looks to the glow of a low sun gets more of it than one that looks away.
3. **What is thrown back** by a floor in the sun (warm) on what stands over it (`LT.BACK.lit`), and by **the wall of a tall house next door that faces the sun** on a floor in the shade (`sunny` in `bake.js`, `BK.sunny` 1.15): a
   direction that is still blocked 2.9 m higher, above every table and stair room, ends on such a wall. On an open roof there is none and nothing changes; between tall houses it is most of the light in the shade of a table. The extra light
   of a neighbour's own shaded side (`P.dull`, fill) goes by how open that wall lies: it had lit the inside of our house, seen through an open duct.
4. **The tone curve**: Blender's AgX, medium high contrast, as a formula. Then **the grade** (`LT.GRADE`), only what is needed: what the sun lights 3 % brighter, the shade 10 % lighter, colours 3 % stronger, no tint. With it a wall
   in the sun has the numbers of the website's picture to 1 to 4 of 255.

**Held against the two truths** (`tools/look/bench`), 26 Dec, on the released code: flat places against Blender's picture of the very same scene, 3.4 to 6.9 of 255 in the mean (from above 4.1, the front 5.0, from the street 4.2, the foot of the table 3.4, the floor
5.0, from below 6.9); against his website's own pictures at the same places, walls and floors in the sun 0 to 9, open shade 1 to 6. Under the table the app is about 17 lighter than the website and 9 lighter than Blender: the judges called the darker one a black hole.
**In a crowded place** (the sample site at 10 am, from above, sixteen places in the shade of its roof) the app was 22 of 255 darker than Blender in the mean, up to 53 beside the sunlit wall of the tall house; with that wall's light 8, and 24 at the most (Blender's pictures with the app's grade on them: `gradefn.py`; without it the numbers mislead). The reference house, which stands alone, moved by 0.4 of 255.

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

## The steel

What makes a column look like steel is that one side of it is dark and the next one light. So each point of a table's steel works out what its mirrored ray meets, without reading a picture: the backs of the modules over
it, the floor in their shade, or the floor in the sun; soft by how rough the zinc is and how far the ray goes. For that every steel mesh of a table brings the middle and the two half sides of its field of modules and the height
of its floor (`onFloor` in `scene.js`: `tabC`, `tabU`, `tabV`, attributes that step by the instance, so one entry serves a whole mesh). The baked light says how much of the sky and of the lit floor the member hides itself (inside a C
section: `SF.SHUT`). The numbers (`SF.FOOT`, `SF.SHED`, `SF.SHUT`) come from a search against Blender's picture of the same steel (`tools/look/bench/steelfit.js`, `fitcmp.py`): 13.7 of 255 away from it in the mean on the steel alone, it was 19.3.
Steel that is not a table's (gates, towers, the poles of a line) keeps the simple way: sky, and a lit floor.

## Trees

Crowns of 320 to 1,900 cards with small leaves (`leafy`, `leafTex`, `inAir` in `scene.js`). Three things make them soft and calm: light, tone and direction are worked out at each corner of a card by where it stands in the crown (a slow noise makes the lumps),
so no card is seen as a plate; from far a point of the screen is leaf or air by how much of it the leaves cover, in a view at rest another way in every frame; a crown throws no shade on itself but takes that of a house
(`wide`: what stands nearer to the sun than the crown is wide). The crown's shadow is thrown by the same leaves. The shade that counts is the engine's (`treeOf`), as before. On Fast: the plain crown.

## Doors

`SC.doorAt(hit)`, `SC.door(key, on)`, `SC.doorsOf(id)`, `SC.doorsShut()`. A stair room or a gate that is selected opens and shuts after it; on the customer's page a tap on a door opens it. A door that swings asks for its frames itself
(`LK.doors.tick` in `draw`). The room behind has only the light it has with the door open.

## What the longer lens changed in the app

The view keeps 28 degrees across its shorter side (45 before), so the house keeps its shape and the camera stands farther off. Three things of the app went by the old picture and were set right:

- **The knob that turns a small block** goes to the first place by a corner that is 46 px clear of every dot (`clearPlace` in `edit.js`).
- **Table sizes that fit** and **Add table** take the roof that most of nine places round the middle of the view belong to (`roofSeen` in `solarui.js`); the middle alone could lie on a stair room.
- From the roof itself (Inside view, a look from close by) the old, wider lens stays (`FR.OLD`, `FR.NEAR`).

## The hours

The deep green goes a step darker at dusk and stays one plain colour (a glow in it was tried in round 7 and taken out). Near sunrise and sunset the camera opens up to two and a half times (between 4 and 25 degrees a sixth less, or two lit faces of a house have one tone and its corner is gone), the low sun is gold (`LT.LOW`); with the sun gone the light turns blue and
a third darker at once, holds for three degrees, then goes to a quiet blue night within nine more. Lamps burn in about six of ten rooms with the sun one degree high and lower; they light their own reveal and sill, not the ground (a patch there was tried and read as a stain). By day the glass mirrors the
sky of the website's picture (`light.js`, `LT.SKY`), near sunrise and sunset the sky of the hour (`sky.js`).

## On a phone: what the shaders keep to, and what happens when one fails

Build 170 passed every finger test in a browser and took Android's emulator down with the first house it drew. Two shaders of ours, both legal, ended two graphics drivers (`traps-2.md`). Since build 178:

1. **For the points of a picture no list is read by a number that is worked out** (`d[ i ]` in a loop): the four directions of the count are written out one after the other by the code (`SEEN` in `bake.js`).
2. **No `texelFetch` on one element of a list of pictures** (`directionalShadowMap[ 0 ]`): `textureLod` at the middle of the point reads the same number.
3. **At most 15 rows of numbers from the corners to the points** (varyings): what every phone has for certain, many Mali chips no more. The steel of a table needs 14. Counted by `shaders.cjs` and `varyings.py` of the bench: after any new varying.
4. **The note** (`NOTE` in `bake.js`, `prove` in `pace.js`): the phone keeps `suryax.skylight.1` = "counting" from the first count until its graphics chip says that it is through. Still there at the next start, the app ended in the middle of it:
   the note says "without", and this phone goes without the light of the sky (an even light in its place: nothing is missing, the shade is flatter; `ROOFAPP light` in the log). So a driver that fails takes the app down once, not at every start; on the web the same, also when
   the browser takes the drawing away in that moment. **The number in the name goes up with every change of the shaders of the count**: each phone then tries again. Nothing on a screen says so (open point 589).
5. **The gate** (`tools/opens.sh`, job `opens`): before a release three screens open on the emulator with each of its two graphics back ends; a phone that goes down, a shader that does not compile, a page not drawn in nine minutes stops the release, when it happens twice, on two fresh phones.
6. The finger tests fail on any shader error in any flow, and the flow `build6210` opens the view without the light of the sky too (a fault in the steel's shader of that way had been seen by nobody; another, the shade of the trees in See-through, came out the same day).
7. **The screens go first** (`PC.busy` in `pace.js`): for 400 ms after a tap or a key and 200 ms after a scroll, anywhere, nothing is counted and no frame at rest is drawn, so a sheet slides in with all of the phone's power. And **nothing is given to the chip on top of what it is still at**: a phone that needs more than 1.2 s for one frame at rest gets none any more (`SL.TIRED`), or they pile up for a minute (seen on the emulator: the next start of the app stood still behind them).
8. **One 3D view at a time**: the customer's page in Preview has a view of its own over the app's. The app's rests from the opening of the page to its end (`SC.setPaused`; `covered` in `pace.js` for the count): no frame, no view at rest, no counting, so the page has all of the phone's chip. It was found on the emulator, whose second back end goes down with two such canvases of different sizes in any app
   (builds 176 and 177 were held back by it; `traps-2.md`, open point 592).
9. **The view is never shown empty** (build 180): a new size empties the drawing, so a size that is seen to be another after the frame's drawing is drawn at once (`resize(true)` in `scene.js`), the same size once more changes nothing, and the customer's page draws at once when it lowers its points (`pace` in `stage.js`).
   Checked by a probe that counts empty frames (`bare` in `fingers.cjs`: `build6210`, `build6200`).

## How it is checked (`tools/look/`)

| What | How |
|---|---|
| The sun against NREL's algorithm | `sun-times.js`, `sun-check.py` (needs `pvlib`) |
| The drawn shadow of a post against that sun, moving and at rest | `shadow.js` (a script of the bench), `shadow-check.py` |
| Sizes before and after | `dims.js`, `dims-check.py` |
| The same scene in Blender, the website's frames beside ours, the boards of a round | the bench, `tools/look/bench/README.md` |
| Every screen by finger | `test/ui/fingers.cjs`. **On a computer without a graphics chip one change of a plan costs 0.45 s of drawing with all of the light** (0.13 s before the new look), and checks that wait a fixed time fail on the build machine. So the flows run without the light of the sky, with a sun's picture of 1,024 points, one frame a picture and doors without motion (`quick`, in the file); all of it only in the flows of `FULL` |
| On Android | `tools/opens.sh` before a release, `tools/emulator-check.sh` for the pictures of every screen |
| A trial on GitHub's emulator that releases nothing | the branch `web-check`: `.github/workflows/try.yml`, `tools/try.sh`, `www/js/try.js` (parts of the look off by the link, every call to the graphics chip said to the log, the core dump of the emulator read) |

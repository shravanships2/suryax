# The look of the 3D view, and House appearance

One of the current files of `docs/now/` (`CLAUDE.md` has the map). How it works **now**. The style in full: `docs/look/style-guide.md`; the styles and paints of houses: `docs/look/looks.md`; what the judges
said of each round, with the numbers: `docs/look/rounds.md`. His words: `docs/look/brief.md`, `docs/next/brief.md`. The story: `docs/archive/handover/app-look.md`.

## What it is

**A clean plaster model of the real house on its base before one deep green, in the true sun of the hour, and the solar plant the richest thing in the picture.** No land, no grass, no plants, no vehicles, little texture.
Seen first: the plant; then our house; then the neighbours, quieter and cooler.

**For the eye only.** Nothing in `www/js/look/` and nothing in `engine/looks.js` is known to the count: no size, no shade, no number comes from the picture (`tools/look/dims.js`: 13 plans, 11,730 sizes, 0 different from build 180).

## How it works now

- **The floor shows its joints from where a plan opens**: worked out in the shader (`surface.js`, `SF.TILE`), never fainter than a set share, fading where a tile is under nine points wide, so no flicker and no hard grid.
- **Our walls carry the marks of a trowel**, half as strong from close by (`SF.WEAR`, `trowel`). **Next door is cooler grey plaster without any texture**; a paint next door is a quieter copy of the same paint (`P.quiet`).
- **No window and no door is drawn unless the plan has one.** Doors of staircase headrooms and gates stay. `block.open = 'auto'` draws them by a rule, `block.openings` one by one.
- **Light**: the sun by its true height, the sky and the ground baked once a site on the graphics chip (`bake.js`), AgX tone curve and a light grade. **While the view moves**: one shadow picture with soft edges.
  **At rest**, 220 ms after the last movement: 8 to 24 frames gathered with the sun's true disc (`still.js`).
- **What a view shows** is our house with what stands on it (`FR.points`, `VW.best`: from the side the panels face, clear of others); of a roof that was mapped in part **the part**, not the roof that is drawn on past it (`FR.outline`).
- **House appearance** (the card of a building, Appearance): styles in one tap (Standard, North Indian, South Indian, Modern, Rajasthan, West Indian), wall colour, border colour, roof floor, parapet top, windows and doors
  None, Automatic or Manual (placed, dragged, copied to all floors). For a neighbour: this building or all neighbours. Every tap is one step of Undo. It shows in the 3D view, the customer's page, the document and the video.

## The code

| File (`www/js/look/`) | What |
|---|---|
| `palette.js` | The colour of every material. **A colour is changed here and nowhere else** |
| `surface.js` | Roughness, joints, plaster, the panel's cells, the steel as a mirror (`SF.table`) |
| `shapes.js`, `details.js`, `doors.js`, `steel.js`, `ground.js` | Solids and parapet tops, windows and joints with the ground, doors that open, bevels and wiring, the base and the green behind it |
| `light.js`, `sky.js`, `bake.js`, `pace.js`, `still.js`, `glint.js`, `frame.js` | The sun, what is mirrored, the light of the sky, when it is counted, the view at rest, the one halo, the lens |

Around them: `www/js/scene.js` (builds the site, asks the files above), `camera.js` (gestures), `views.js` (angles), `engine/looks.js` (paints, styles, windows as data), `appear.js` with `css/appear.css` (the screen),
`www/img/looks/` (pictures of the styles, **rendered with Blender**: `docs/look/looks.md` says how to make them again).

## Rules for shaders: read before changing any

Build 170 passed every finger test in a browser and **took Android's emulator down with the first house it drew**. Since then:

1. **No list is read by a number that is worked out** in a loop (`d[ i ]`): write the cases out one after the other (`SEEN` in `bake.js`).
2. **No `texelFetch` on one element of a list of pictures** (`directionalShadowMap[ 0 ]`): `textureLod` at the middle of the point.
3. **At most 15 rows of varyings** (many Mali chips have no more). Count with `tools/look/bench/shaders.cjs` and `varyings.py` after any new one.
4. **The note**: `suryax.skylight.<n>` in the phone's storage says that the first count of the sky's light began; still there at the next start, that phone goes without it. **The number goes up with every change of the shaders of the count** (`NOTE` in `bake.js`).
5. **The gate** (`tools/opens.sh`): before a release three screens open on the emulator with both graphics back ends. It stops the release, not the build.
6. Any shader error in any finger flow fails that flow.
7. The screens go first: nothing is counted for 400 ms after a tap; a phone that needs more than 1.2 s for a frame at rest gets none.
8. **One 3D view at a time**: the app's rests while the customer's page stands over it (`SC.setPaused`).
9. The view is never shown empty: a new size is drawn at once (`resize(true)`).

## Why it is so

- "no land, no grass, no plants, no vehicles", the website's picture as the measure: 26 Dec 2026, 12:42. Joints, plaster, neighbours, windows, House appearance: 27 Dec 2026.
- The lens of 28 degrees across the shorter side: a wider one bends the house. From the roof itself the old, wider lens stays.
- The strong paints are duller than the makers' cards: at full strength they took the eye from the panels.

## Traps

- **A square layer without any transparency over the foot of the 3D view cuts the picture at its head** (Chromium 158): what moves over the view has an alpha of .996 or round corners (`css/motion.css`).

- **A line behind a comment**: in builds 178 to 180 `needsUpdate` of the picture of unevenness stood behind `//`: every wall was one dead colour and nobody saw why. Ask the page (`version`, on the chip or not), do not trust the code.
- Pictures of Blender come without the app's colour grade: compare with `gradefn.py`, or the numbers mislead.
- Judge a change in the first view at 360 px, then close by, then in Plan, at 9, 12 and 16:45: a thing that is right in one is often wrong in another.
- A cloned material shares its shader: a change on the copy can reach the scene. The customer's page clones materials for what goes clear (`veil` in `page/stage.js`).
- An id of a paint or a style is never removed: plans and links carry it.

## How to test it

`tools/dev/tests.sh test/looks700.test.js`; the finger flows `looks700`, `build6210` (all of the light, also without the sky), `build6200`; `tools/look/bench/README.md`: sizes (`dims.js`), flicker (`flicker.cjs`), cost
(`measure.js`), the same scene in Blender. **Performance**: the same script on the last build and on the new one; a change slower by more than a tenth is not kept.

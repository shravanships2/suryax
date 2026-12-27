# The bench the look was made with (6.21.0)

For whoever changes `www/js/look/` again: draw the same views before and after, hold them against his website's pictures and against
Blender, and only then believe your eyes. The scripts are as they were used on 26 Dec 2026, with their paths (`/tmp/look`). None of it goes into the app.

## Set up (a session of Claude, about five minutes)

1. `mkdir -p /tmp/look/lab /tmp/look/blender /tmp/look/ref`; copy `*.js` and `*.cjs` to `/tmp/look/lab`, the `*.py` and `*.sh` to
   `/tmp/look` (`boards.py` as `boards4.py`, `round.sh` as `round5.sh`: the names they call each other by), `blender/scene2.py` to `/tmp/look/blender`.
2. Playwright in `/opt/node-tools/node_modules` (the finger tests need it too).
3. **Blender**: `pip install bpy` (5.3.1 was used, 370 MB, no window needed). `scene2.py` also needs `lib.py`: it is in the website's
   repository (`st_green_website`, branch `experience`, `tools/media/3d/lib.py`), with the sky of his render.
4. **His reference**: the frames of the website's film round the house (`spin/000.png` to `059.png`) and its near pictures
   (`close/glass.png`, `front.png`, `under.png`) in `/tmp/look/ref`. The three pictures he sent are in `docs/look/ref/`.
5. The "before" column needs the pictures of build 167 (`/tmp/look/w2/old-ref` and so on): `both.js` run on a worktree of `d666b64`.

## Use

`shot.sh <app folder> <out folder> <script>`: the app folder is the repository (not `www`). One picture run at a time: it waits for its turn.
`G=24` is the view at rest, `G=1` the view as it moves.

| Script | What it draws |
|---|---|
| `both.js` (`PLAN`, `ONLY`, `HOUR`, `DAY`, `DUMP=1`) | A plan from fixed cameras: `ref` (the reference house, built in `inpage.js`) or a sample plan (`b3`, `i1` ...). With `DUMP=1` the scene for Blender |
| `hero.js` | The reference house from the cameras of his website's film |
| `hours.js` (`PLAN`, `HRS`) | A site through a day |
| `still.js`, `front.js`, `gatelab.js`, `trees.js`, `nine.js` | From near; doors; a gate; the trees; the nine sample plans |
| `low.js` (`SETS`, `HRS`) | A low sun with several settings of `LT.LOW` side by side |
| `both.js` with `PLAN=sample HOUR=10 ONLY=top`, then `crowd.py <app> <blender>` | A roof between tall houses, from above, at sixteen places in the shade. `PLAN=ex:colony` and the other plans of `engine/examples.js` too |
| `shaders.cjs <app> <out>`, then `varyings.py <out>` | Every shader as three.js gives it to the chip, of several sites; for each the rows of varyings (15 is what every phone has), the samplers, the numbers. **After any new varying** |
| `few.cjs`, `all512.cjs <app> <name>` | The view after 12, 24, 48 directions (what a slow phone shows at first); several sites with all of them |
| `bakeoff.cjs <app> <out> <name> <js> <link>...` | The live view with something set before the app starts, every shader error said (`RP.look.bake.ok = false`: without the light of the sky) |
| `note.cjs <app>` | The phone's note against a second crash, in five situations |
| `ct.js` | What the count costs with and without a part of it |
| `rebuild.cjs <app> [<js>]` | What one change of a plan costs with software drawing: the script, all of the drawing of the build, the frame after it, a frame with nothing new |
| `flicker.cjs <app> [<link>]` (`HOUR`, `DAY`, `PRE`: a script first, for another floor and its joints, `window.PITCH = 300`) | 7.0.0: do the joints of the floor flicker as the view turns, tilts and moves closer: how dark they are beside the tiles, how much a point changes, on a joint and between joints. Run it on the build before too: only the two beside each other say something |
| `steelfit.js` (`SETS`), then `fitcmp.py` | A search over the numbers of the steel against Blender: the sets `a` (steel black) and `b` (steel bright) give the mask of the steel. `steelcrop.py`: the columns of both beside each other |

`../looks/`: the pictures of the ready looks on the House appearance screen, made with Blender from `www/js/engine/looks.js` (`docs/look/looks.md`).

`blender/scene2.py <dump.json> <cams.json> <out prefix> 960 720 24 <names>` draws the same scene with the app's own finishes, sun and cameras (about
70 s a picture on two cores).

`vs.py <app> <blender> <names> [out.png]`: every flat place of the two held against each other, by brightness. `refpts.py <folder>`: the app at named places of his reference.
`prof.py`: single points. Both take the app's own colour grade (`gradefn.py` reads it out of `light.js`): Blender's pictures come without it.

`round.sh <n>`, then `boards.py <n>`: all pictures of a round and its seven boards. `judge.md`: what a fresh judge is told.

## What it taught

- Look at the numbers of flat places first. That the shade was 15 of 255 too light and too brown was found by `vs.py` in a minute, after four rounds of looking.
- A judge sees the pictures small and once. He finds five ugly things every time, and two judges in a row may ask for opposite things (shade less blue, shade as his reference has it). His website's picture decides.
- The reference house stands alone. What is right there may be wrong between tall houses: hold a crowded site against Blender too.
- **Blender's pictures come without the colour grade.** Put it on them first (`gradefn.py`), or every comparison of a shade is a tenth off.
- A browser on this computer is kind: two shaders that were right here took an emulator down. A trial on GitHub's emulator that releases nothing: branch `web-check` (`app-look.md`, On a phone).
- What shines is not mended by a factor: the columns looked like plastic through nine rounds of numbers, and like steel when each point worked out what it mirrors.

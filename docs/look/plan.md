# The look: how it is done (Claude's working plan, 25 Dec 2026)

The brief, word for word: `brief.md`. The style: `style-guide.md`. This file: the design, so that anybody can go on.

## What the references are

Blender pictures (Cycles) of the website's house: `st_green_website`, branch `experience`, `tools/media/3d` (`house.py` the house and its
light, `roof7.py` the 60 pictures round it, `parts.py` steel and panels, `lib.py` materials, sky, camera, `AgX - Medium High Contrast`).
Blender runs here too (`pip install bpy`, 5.3.1), so a reference can be made of any model of the app: same shape, same angle.

## The idea

A phone cannot trace light. What makes these pictures is not detail; it is the light of the sky, which is less in every corner, under
every table and beside every wall. That light does not move when the camera moves, so it is **worked out once for the whole site and
kept in a picture** (`look/bake.js`): for each of some 128 directions of the sky (and of the ground below) one small shadow picture, and
every point of every wall adds what it sees. The view then reads one point of that picture. The sun stays live (shadow map), so the time
of day moves as before.

| Layer | What | File |
|---|---|---|
| The sky's light, baked | three numbers a point: sky seen, ground seen, light thrown back | `look/bake.js` (Claude) |
| Sun, sky colours, soft shadow edge, tone curve (Blender's AgX) | numbers taken from Blender | `look/light.js` |
| Colours of everything | one table | `look/palette.js` |
| Finishes: plaster, floor, glass, steel, plastic, wood | drawn textures, roughness | `look/surface.js` |
| Shapes: edges, slab edge, coping, tank, trees | geometry | `look/shapes.js` |
| Fine details: door, windows of our house, tank ribs, base plates | geometry | `look/details.js` |
| Background and the ground the site stands on | the deep green, the slab | `look/ground.js` |
| Camera: lens, first view, framing | numbers and one function | `look/frame.js` |
| Smooth on a phone | what is drawn at which speed, budgets, the measure | `look/pace.js` |

Rules: real dimensions, names, picking, dragging, the engine and the screens stay as they are. What is added for the eye casts nothing the
engine does not know. Ours: warm, with windows, door, floor joints. Everybody else's: the same light and edges, one plain cool plaster, no
windows. No lines drawn round edges any more.

## The bench

`/tmp/look/lab` (kept as `tools/look/` at the end): `node lab.cjs <app folder> <out> <script>`; `inpage.js` builds the reference house as
a plan of the app and stands the camera where Blender's stood, so pictures lie on each other point by point.

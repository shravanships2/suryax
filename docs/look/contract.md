# Contract for the eight files of the look

You are one of eight helpers. Each has **one job in one file** of `www/js/look/`. Read first: `docs/look/style-guide.md` (the target),
`docs/look/plan.md` (the idea). Claude, who asked you, joins the files; you never touch another helper's file for good.

## Where you work

- Your own copy of the app: `/tmp/look/w/<your name>/` (no git in it). Change anything there to try things, but **you hand over only your one
  file** `www/js/look/<file>.js` and a note `/tmp/look/out/<your name>.md`: at most 40 lines: what it does, the numbers you settled on and
  why, any line that must change in another file for it to work (exact old and new text), what is still weak.
- The joints are already in `www/js/scene.js` (search for `LK.`). A file that is not written yet leaves the older look for its part. The
  colours in `palette.js` are a provisional start.
- The app is plain JavaScript without modules: every file is one function that adds to `RP.look`. three.js r170 is `THREE` (all of it).
  Keep the header of three lines. Comments: English, plain, short, **no en dash and no em dash anywhere**. No new library, no network, no
  picture files: textures are drawn on a canvas by code.

## The files and what the app calls

`K` holds the app's own tools: `T` (three), `G` (plane geometry: `G.inset(poly, d)`, `G.edge(poly, i)` gives `{a, b, d, n, len}`, n looks
outward), `V(x, y, z)` (mm of the plan to metres of the scene, z up to y up), `mat(name, make)`, `std(colour, options)` (a MeshStandardMaterial),
`mesh(geo, material, castShadow)`, `merge([geos without uv and index])`, `extrude(poly, z0, z1, holes)` (material groups: 0 top and bottom, 1 sides;
uv in metres), `ring(outer, inner, z0, z1)`, `flat(poly, z)`, `beam(a, b, w, t)`, `boxAt(x, y, z0, sx, sy, sz, angle)`, `rod(a, b, r, sides)`,
`plainGeo(g)`, `canvasTex(w, h, draw, repeat)`, `rep(tex, metres)`, `seeded(n)`, `hash(id)`, `quality()` ('fast', 'normal', 'sharp', 'auto').
`w` is a block of the site (`w.poly` its outline in mm, `w.inner` inside the parapet, `w.z0`, `w.z1` foot and roof, `w.h`, `w.b` as the plan holds it,
`w.kind`, `w.own` ours or not, `w.par` its parapet, `w.body` the walls when they stand in from the slab), `W` the site
(`W.house`, `W.list`, `W.by`, `W.extra` with the chajjas `{of, poly, z0, z1}`, `W.bb`, `W.zmax`). `add(mesh)` puts a part on the block.

| File | Job | Called as |
|---|---|---|
| `palette.js` | the colour of every material by its name, ours and theirs, the five wall colours, colours of lines and marks that must read on the new background | `paint(name, material)`; table `C` |
| `surface.js` | textures and shine: plaster, floor finishes with joints, steel, plastic, wood, window glass, panel front, back and frame. Textures are neutral (they multiply the colour) | `dress(name, material, K)`; `panel(L, key, K)` gives `{glass, see, frame, back}` (L: `{frame, rear, cells, rows}`) |
| `shapes.js` | proportions of a building (slab edge, coping, stair room's slab, plinth), the tank, trees | `house(w, W, add, m, ours, K)`, `tank(w, W, add, m, K)`, `tree(w, tr, add, m, o, K)`; the last two give true when they drew it |
| `details.js` | one line of detail: the stair room's door, windows and the front door of our house | `house(w, W, add, m, ours, K)` |
| `light.js` | sun, sky, glass and steel reflections, soft shadow edge, every hour of the day | `at(el)`, `tone(renderer)`, `setup({renderer, sun, scene})`, `env(renderer)` |
| `ground.js` | the deep green, the plinth the site stands on, the road's place on it, low camera, the plan view, dusk | `make({scene, renderer, dome, ground, world}, K)`, `site(res, plan, K)`, `lit()` the meshes that take baked light (set `userData.ground = true`), `sky(el, {scene, dome, ground})` |
| `frame.js` | lens and framing | numbers and functions for `camera.js`, `video.js`, `page/stage.js` |
| `pace.js` | smooth on a phone: what is drawn when, measured | to be proposed, with its joints |

`bake.js` (Claude) works out the sky's light for every mesh whose material is a MeshStandardMaterial, so **do not paint dark corners, contact
shadows or gradients into textures or shapes**: they come by themselves. A mesh with `userData.nobake = true` is left out; with `userData.noocc = true` it takes light
but casts no sky shade.

## Rules that stay

- Real dimensions, names, picking and dragging stay as they are. Nothing drawn for the eye may be taken for something that is in the plan:
  a slab edge is at most 110 mm where the plan has no chajja; nothing pokes into a neighbour that touches.
- No windows on neighbours. No drawn lines round edges. No text in the 3D.
- A phone draws this: for the reference house together at most 80 draw calls and 30,000 triangles; textures at most 512 px (panels 1,024),
  made once. Merge parts that share a material. No work per frame.

## The bench (two cores for everybody: one picture run at a time, it waits for its turn)

```
/tmp/look/shot.sh /tmp/look/w/<you> /tmp/look/w/<you>/out /tmp/look/lab/hero.js     # the reference house from the references' angles and from close by
GREEN=1 ... in front        # deep green behind it until ground.js does that
ONLY=r-009,c-door ... in front   # only these pictures (r-000 r-009 r-020 r-030 r-040, c-front c-door c-tank c-glass c-foot c-under)
HOUR=9 ... in front         # another hour of 21 December
/tmp/look/hero-side.sh /tmp/look/w/<you>/out      # reference above, app below: angles.jpg and close.jpg in that folder: look at them (Read)
python3 -I /tmp/look/cmp.py /tmp/look/ref/spin/009.png /tmp/look/w/<you>/out/r-009.png      # colours at named points, reference against app
```

References: `/tmp/look/ref/spin/NNN.png` (60 angles, transparent), `ref/close/*.png` (close by), `ref/day/000.png` to `012.png` (9 AM to 3 PM, half hours),
`ref/pop-home.png` (on a plinth), his own three `ref/his-*.jpg`. The Blender scene: `/tmp/look/blender/house.py`, `parts.py`, `lib.py`; `python3 close.py 32 <out> <name>` in that folder
renders a view of `/tmp/look/lab/cams.json` (about 40 s). A run takes 15 s: at most about twelve runs each. Look at what you made with your own eyes before you say it is good.
A picture tells more than a number: when both disagree, say so in your note.

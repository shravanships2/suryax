# Contract of the second brief: three helpers, one file each

Read `docs/look/brief.md` (the second brief) first. The target: a **high-end, real-life architectural render** of an Indian house in Agra with its solar plant: painted plaster, stone, wood, steel, glass,
asphalt, earth, leaves; clean, sunlit, quiet, one family. Real colours with slight natural variation and wear, nothing toy-like, nothing loud, no grey placeholder. Our house is what the eye goes to.

## Where you work

- Your own copy of the app: `/tmp/look/w2/<name>/` (no git). Change anything there to try, but you hand over **one file**, `www/js/look/<name>.js`, and a note `/tmp/look/out2/<name>.md` (at most 40 lines: what it does,
  the functions, the numbers, exact old and new text of any line that must change elsewhere, what is weak).
- Plain JavaScript, each file one function that adds to `RP.look`. three.js r170 is `THREE`, WebGL2. Keep the header of three lines. Comments: English, plain, short, **no en dash and no em dash anywhere**. No new library, no network,
  no picture files: textures are drawn by code, at most 512 px, made once, repeated.
- `K` holds the app's tools: `T, G, V, mat(name, make), std(colour, options), mesh(geo, material, cast), merge([geos without uv and index]), extrude(poly, z0, z1, holes), ring, flat, beam, stick, boxAt(x, y, z0, sx, sy, sz, angle), rod(a, b, r, sides), plainGeo, canvasTex(w, h, draw, repeat), rep(tex, metres),
  seeded(n), hash(id), quality(), aniso(), env(), wallsOf(W, m)`. Plan coordinates are mm, x east, y north, z up; `V(x, y, z)` turns them into the scene (metres, y up). `G.edge(poly, i)` is `{a, b, d, n, len}`, n outward. `w` a block, `W` the site (`W.house, W.list, W.by, W.extra, W.bb, W.zmax`). Read `www/js/scene.js` where `LK.` stands.
- Colours of named materials: `look/palette.js`; roughness, metal and textures: `look/surface.js` (its `texOf`/`smaller` make textures whose fine lines go quiet with distance). A material you make yourself is yours to dress.
- `look/bake.js` works out the light of the sky, of the ground and the light thrown back for every MeshStandardMaterial mesh of the site: no painted corners, no contact shadows. `userData.noocc = true`: takes light, shades no sky; `userData.nobake = true`: left out.
- Marked as decoration: a mesh for the eye alone that is not in the plan has `userData.decor = true`, and `raycast = () => {}`.

## Rules that are locked

- All sizes and places of the plan stay exact. Nothing for the eye may throw a shadow on our roof, or stand in for something of the plan. The sun is where the engine says; you never move it.
- No text in the 3D, no brand, no logo, no real maker's shape of a car.
- Phone: a mid-range Android. Your part adds at most the draw calls and triangles named in your task. No work per frame except while something moves.

## The bench

Two cores for everybody and one picture run at a time, so be sparing: **at most ten picture runs and ten pictures looked at (each at most 1,000 px wide)**, and about fifty tool calls in all. Think first, run second.
```
/tmp/look/shot.sh /tmp/look/w2/<you> /tmp/look/w2/<you>/out /tmp/look/lab/nine.js      # sample plans whole and their roofs; IDS=b3,a1 HOUR=16 in front choose
/tmp/look/shot.sh /tmp/look/w2/<you> /tmp/look/w2/<you>/out /tmp/look/lab/hero.js      # the reference house; ONLY=r-000,c-front
python3 -I /tmp/look/sheet.py out.jpg 3 480 'out/n-*-site.png'                          # a contact sheet: look at one sheet, not at nine pictures
```
Your own scripts (they get `page` and, in the page, `LAB`): see `/tmp/look/lab/nine.js`, `trees.js`, `inpage.js` (`LAB.shot(w, h, {eye, at, fovY})`, `LAB.blenderCam(points, direction, 55, aspect, margin)`, `LAB.hour('12-21', 9.5)`).
Do not start other agents. Do not edit anything outside your folder and your note.

# The paints, the finishes and the ready looks of a building (7.0.0)

The data: `www/js/engine/looks.js`. The screen: `www/js/appear.js`. Drawn by `www/js/look/` (`palette.js` the colours, `surface.js` the finish,
`shapes.js` the parapet top, `details.js` and `doors.js` the windows and doors). For the eye only: no size, no shade, no number.

## What each ready look is taken from

Looked up on 27 Dec 2026, about a dozen searches. What a page says is a guide, not a rule: every town has all of these.

| Look | Walls | Border | Roof floor | Parapet top | Taken from |
|---|---|---|---|---|---|
| Standard | Cream | light trim | cement tiles | flat coping | the house of builds 178 to 180, unchanged: his own houses in Agra |
| North Indian home | light yellow | red oxide | cement tiles | border band | cream and yellow walls with a brown or red border are the most common pair for a house in the plains (Asian Paints, "Indian house colour combination"); a contrast band 100 to 150 mm round the parapet (elevations.pages.dev, "Parapet and roof edge") |
| South Indian home | white | terracotta | clay tiles | clay tile coping | roofs laid with pressed clay "weathering tiles", 9 inch and 300 x 300 mm, sold mostly in Chennai (IndiaMART, "Weathering tile"); terracotta roof edges and red oxide floors (Brick and Bolt, "South Indian house design") |
| Modern home | white | dark grey | plain concrete | flat coping | off-white with black or charcoal frames, flat boxy roofs (JK Cement, "Modern Indian home elevation"); a flush parapet with a charcoal coping (elevations.pages.dev); charcoal and white in Gurgaon (studiomatrx.org, front elevations) |
| Rajasthan home | terracotta pink | ivory | stone slabs | cornice | pink sandstone with ivory in Jaipur (studiomatrx.org, front elevations); a cornice standing 75 to 150 mm out in Jaipur and Ahmedabad (elevations.pages.dev); Dholpur stone from beige to red, Kota stone greenish (studiomatrx.org, stone facades) |
| West Indian home | ivory | brown | china mosaic | flat coping | roofs of broken white tile, "china mosaic", from Gujarat to the south (studiomatrx.org, "China mosaic flooring"); beige and cream with brown (Asian Paints) |

A look sets four things and never the windows and doors: those stay as they are set. Each is different from the others in the two things that are
seen from far, the wall and its border (`test/looks700.test.js` keeps it so).

## The paints

- **14 wall colours** (7 to 6.21.0, all of them kept: a plan made before opens as it was): cream, white, ivory, light yellow, sand, peach, light
  pink, terracotta pink, light green, sage green, light blue, grey, dark grey, brown. **10 border colours** and none ("Light trim": the trim
  that goes with the wall). **7 roof floors**, **6 parapet tops**.
- `paint` is what the wall sends back, linear, as `palette.js` counts it. The strong ones (red oxide, maroon, clay, brown) are kept darker and
  duller than the makers' cards: at full strength they took the eye from the panels.
- `swatch` is what the view shows of that paint on a wall in the sun at 11 am of 21 December, **measured from screenshots**, not calculated, so a
  swatch on the screen is the colour the house gets.
- **A neighbour wears the same paint quieter** (`P.quiet`: two thirds of its colour, three quarters of its light), so ours is seen first also when
  both have the same look. Without a look of its own a neighbour is grey plaster, a little cooler than ours.

## The pictures on the screen

`www/img/looks/<id>.webp`: one small house in each look, **rendered with Blender** (his word of 27 Dec: "only use blender to render anything"):

```
node tools/look/looks/data.mjs > /tmp/looks.json
python3 tools/look/looks/tiles.py /tmp/looks.json www/img/looks
```

They are read from `looks.js`, so a changed paint or a new look needs only the two commands again. Joints, borders and copings are drawn twice as
large as built: a picture is 98 px wide on the phone.

## A new look, a new paint

1. A line in `LS.READY` (or `WALLS`, `EDGES`, `FLOORS`, `TOPS`) of `looks.js`. A new floor with joints also needs its line in `SF.TILE` of `surface.js`.
2. Its swatch, measured: open the view with it at 11 am of 21 December and read the wall in the sun.
3. The pictures again, `node --test test/looks700.test.js`.
4. Never remove an id: plans and links that were sent carry it. An id that a version does not know is passed over and stays in the plan.

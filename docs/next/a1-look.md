# Agent 1: the 3D look (7.0.0), handed back

Branch `next/a1-look`. **`scene.js` and `page/stage.js` are free** (`stage.js` needed no change). Pictures before (build 180, commit 6e19df6) and after from the same angles: `/home/claude/next/a1-shots`
(screenshots of the app, not renders).

## What is built and where

| His words | Now | Where |
|---|---|---|
| Joints of the floor clearer at the normal distance, no flicker, no hard grid | Worked out in the shader: how much of a point a joint covers, a least darkness from far, a fade where a tile is under nine points wide. Three floors with joints (cement, clay, stone) | `look/surface.js`: `SF.TILE`, `SF.wear` |
| Our house too soft from a distance | Marks of the trowel in the sun, a tone of 2 to 3 %, half as strong from close by. **Fault found**: the picture of unevenness never reached the graphics chip in builds 178 to 180 (its line stood behind a comment), every wall was one dead colour | `surface.js`: `wornTex`, `trowel`, `SF.WEAR` |
| Neighbours a little different | Cooler grey plaster without any texture; any paint next door at two thirds of its colour; their doors and window frames in quiet paints | `look/palette.js`: `NEXT`, `P.quiet`; `doors.js`, `details.js` |
| No windows and doors by themselves | None on any building, also in plans and links made before. Doors of stair rooms and gates stay | `engine/looks.js`: `LS.openOf`; `details.js`: `openingsOf` |
| House appearance | One row on the card of a building (Appearance), then a tray under the whole 3D view: six styles in one tap, 14 wall colours, 10 borders and a light trim, 7 roof floors, 6 parapet tops, windows and doors None, Automatic, Manual. A tap on another building goes over to it; for a neighbour: This building or All neighbours. Each tap one step of Undo | `js/appear.js`, `css/appear.css`, `engine/looks.js`, `img/looks/` |
| Placed one by one | Manual: the camera goes before the wall (to its side when a tree or a house is in the way), a tap places a window, door or ventilator at its usual sill, a finger drags it with its distance and sill shown, usual sizes in ft and mm, five numbers by the pad, Copy to all floors, Remove. Never over another one, a corner, a gate. After Automatic the same ones can be moved | `js/appear.js`: `RP.modes.openings`; `looks.js`: `spot`, `rects`, `storeysOf` |
| Only Blender renders | The six pictures of the styles are Cycles renders made from `looks.js` | `tools/look/looks/` |

Shown in the 3D view, the design PDF, the video and the customer's page (each looked at). The research behind the styles and how to add one: `docs/look/looks.md`. The round with its numbers: `docs/look/rounds.md`, at its end.

## Checked

| What | Result |
|---|---|
| Sizes against build 180 (`dims.js`, 13 plans) | 11,730 numbers, 0 different |
| Units, shade, checks with every style, with windows and without | the same to the last figure (`test/looks700.test.js`, 9 tests; the finger flow too) |
| Joints | 5.4 of 255 darker than the tiles at the first view (build 180: 1.1). While the view turns, tilts and comes closer a point on a joint changes by 0.18 to 0.68 of 255, a point between joints by 0.10 to 0.71: no flicker (`tools/look/bench/flicker.cjs`) |
| Against one Blender render of the first view | wall in the sun 208 199 185, Blender 205 196 184; its unevenness 1.5 against 1.6 of 255; the joints about twice as dark as a camera would see them, as asked |
| Cost (`measure.js`, sample site and colony, old > new) | draws 110 > 102 and 125 > 117; triangles 21.0 > 19.7 and 24.7 > 23.2 thousand; texture reads a point 3.3 > 3.1 and 3.3 > 3.2; programs 58 > 54 and 60 > 57; texture memory 63 > 61 and 65 > 63 MB |
| One build of the scene, script alone, old and new in turn | sample 20.0 and 20.9 > 19.1 and 19.2 ms; colony 30.9 and 31.6 > 30.7 and 29.3 ms. A change with all of its drawing: 306 and 313 > 316 and 297 ms (software) |
| Shaders | 13 rows of varyings at most (15 allowed, 14 before), 8 pictures, no list read by a counted place; the count of the sky's light not touched (NOTE stays) |
| Parapet tops against the plan | none stands higher than the parapet of the plan (0 to 1.5 mm lower), none over the roof; out of the wall 45 to 153 mm |
| The old link (`design-v1.json`) | opens, its white walls kept, no windows |
| Finger flow `looks700` | 33 checks, 33 s, at 360 px |
| All finger tests on GitHub | run 84: engine tests and five of six parts pass; part 6 fails in the three checks that read the two rows that are gone (below) |

## Weak, or not done

1. **Nothing was seen on a phone.** The strength of the joints and of the plaster was judged on screenshots at 360 px and 2 to 3 points a px. If he wants more or less: one number each, `least` in `SF.TILE` and `PLASTER.relief` in `surface.js`.
2. A plain house without windows is a large empty wall when it stands alone. That is what he asked for; one tap on Automatic brings them.
3. A changed look makes the next design (Design 2) on the link and a new PDF, as a changed wall colour did (`L.mark` in `engine/link.js` reads all of a block). For you to decide: I would leave the keys of the look out of the mark of a design that is approved.
4. A tap on a colour builds the whole scene again and counts the shade again, as the wall colour did. Fast enough here; if it is slow on the oldest phone, the shade need not be counted again for a look.
5. The corner of a clay tile coping has no hip tile; a cornice has no brackets; no arches, jharokhas or perforated parapets (the last is agent 2's Perforated parapet).

## Assumptions

- `s` of an opening is its **middle**, mm along the wall from the wall's first corner (`plan.md` says only "along it").
- The styles are typical, not measured in any town; the usual sizes of windows and doors are the common ones in feet (3 to 6 by 4 ft, doors 3, 3.5 and 4 by 7 ft, ventilators 1.5 to 3 by 1.5 ft).
- Swatches show the paint as the view shows it in the sun, not the maker's card.

## Changes wanted in files that are not mine

`docs/next/a1-others.patch` has the exact old and new text (`patch -p1 < docs/next/a1-others.patch`), tried on a copy of this branch: `build611`, `build6172` and `looks700` pass with it, 83 checks.

| File | What |
|---|---|
| `test/ui/fingers.cjs` (agent 2's now) | `build611`, line 1532: the row Appearance in place of Roof finish; `build6172`, lines 3923, 3951 to 3957: the wall colour is chosen in House appearance |
| `www/js/build.js` | The rows and sheets Wall colour and Roof finish go (nothing opens them now); `B.wallColour` (link `sheet=wallcolour`) opens House appearance |
| `tools/screens.txt` (the lead's) | `61-wall-colour` becomes `61-appearance`, `61b-openings`, `61c-appearance-next` |
| `docs/archive/handover/app-look.md` | Row `surface.js`: joints in the shader (`SF.TILE`), marks of the trowel; row `palette.js`: `NEXT` cool grey, `P.quiet`; row `shapes.js`: parapet tops by `RP.looks.TOPS`; row `details.js`: windows only where a plan has them. "Drawn past the plan": a parapet top 45 to 153 mm out, never higher |
| `docs/archive/handover/files-words.md`, `CLAUDE.md` | New files: `engine/looks.js`, `js/appear.js`, `css/appear.css`, `img/looks/`, `tools/look/looks/`, `tools/look/bench/flicker.cjs`, `docs/look/looks.md`, `test/looks700.test.js`, `test/ui/flows/looks700.cjs`. New links: `sheet=appearance`, `appearance-next`, `openings`, with `look=`, `next=`, `open=auto` |
| `docs/archive/handover/traps-2.md` | A line of code that ends in a `//` comment swallows what is moved behind it: `needsUpdate` was lost so for two builds and no test saw it. Ask the page: `texture.version`, `renderer.properties.get(texture).__webglTexture` |

## For Bharat to test on his phone

1. Open a plan he knows. Are the joints of the floor right at the first view, too faint or too much? The same for the plaster of the house. (He says "more" or "less": one number each.)
2. House card, Appearance: each style once. Does the North Indian, the Rajasthan and the South Indian one look like homes he knows? Which one should a new plan start with?
3. Windows and doors, Manual: place two windows and a door on a customer's front, drag one, Copy to all floors. How long does it take him?
4. A neighbour, All neighbours, a style: is ours still seen first?
5. Turn the view fast with a finger: as smooth as build 180?

## New texts and words

Appearance, House appearance, Appearance of all neighbours; Style (Standard, North Indian, South Indian, Modern, Rajasthan, West Indian); Wall colour, Border colour, Roof floor, Parapet top (Flat coping, No coping, Border band, Cornice, Clay tile
coping, Stone coping); roof floors: Cement tiles, Clay tiles, China mosaic, Plain concrete, Stone slabs, Red oxide, White coating; Windows and doors: None, Automatic, Manual; Window, Door, Ventilator; Sill height, Threshold, From left corner,
From right corner, Copy to all floors, Remove; This building, All neighbours. "Display only. Sizes and shading unchanged." Gone from the card: Wall colour and Roof finish as rows of their own; Terrace tiles, Terracotta tiles, Mosaic chips.

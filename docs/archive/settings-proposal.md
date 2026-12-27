# SuryaX: settings of the Build cards, roof edge, shed, duct, tank, accuracy (proposal, 10 Dec 2026)

Copyright ST Green Energy. Proposed, **not built**. His message of 10 Dec (16:33) asked for a proposal first
("first propse me this don't build it yet"), then, after his yes, one build with these settings and the 3D look
of the branch `look-proposal`, then the camera after he sends his video. Screens: `suryax-settings-proposal-1.png`
and `-2.png` (8 phone screens, drawn on the app's own page with the look applied; sent to him on 10 Dec).

What he asked, in his words:

1. "can we redraw the mumty or house if we draw it once", "if we wanna start over everything is gone and for like
   we have places things on our roof still we can redraw it in some way just without making it complicated and use
   proper terms".
2. "properly in their respective categories or in the nested tabs which are easily seeable ... not hidden", "im
   very satisfied with solar system setting and the tables setting ... (just saying don't interfere with that).
   let's work on thesse settings".
3. "option for parapet to change it to railing one like first we do parapet normally and then choose any wall or
   walls to convert it into railing".
4. "the teen can be individual or can be attached to wall of anything like wall or mumty or roof wall like
   exteding from it and could be lower than the height of that wall ... these teens are not straight mostly at
   small angles add this in the teen settings which type of teen and settings to adjust".
5. "we have teen shades on duct too but have options in duct to add that with settings to adjust".
6. "we also have a air pipe beside the tank have that in tank settings with adjustments and placement have default
   placement and heigh typicall common placement by default adding or removing pipe be default no pipe".
7. "we have an option to add just a wall we can put that wall inside a wall right ?? just in case some part of the
   parapet is bigger so we can use that wall and put it inside parapet to simulate that??"
8. "i want this app by measure and tight accurate things in some cases where we are installing system on mumty it
   can have 1 or 2 water tank and the tight space on mumty ... is it right now ???"
9. Order: this proposal; after his yes one build with these settings and the 3D look; then the camera.

## 1. Redraw an outline, and start over

Today: the house card holds Shape (move corners, type walls) and Draw (redraw from corner 1) as chips under seven
cells, below the fold on a phone. A redraw keeps every thing at its place on the ground (absolute coordinates) and
resets the parapet and chajja per wall.

Proposed:

- **Outline**, the first row of the card of every building with an outline (house, floor, part floor, room, mumty,
  neighbour): its shape on the right ("Rectangle · 4 walls · 96 m²") and two buttons as wide as the row, in the
  look of the Structure set row: **Edit corners** ("type a wall, move a corner": today's Shape) and **Redraw
  outline** ("wall by wall, from corner 1": today's Draw). The chips Shape and Draw leave the action row.
- **Things keep their distances from their walls** when an outline changes (a length typed, a corner moved, a
  redraw with the same number of walls): each thing on that roof (and, on a manual layout, each table) moves with
  the two walls its card measures it from (`PL.distsFrom` before and after: the translation that keeps both
  distances; its own things move with it). With a different number of walls, things stay where they stand; what
  no longer fits turns red and is named, as any overlap since 6.5. On Auto layout the panels are laid again, as now.
- **Start over**: the plan's menu, This plan, a row **Start over** ("Redraw the house, clear the roof, or clear the
  whole site"), opening a sheet of three rows:
  - **Redraw the house outline**: Draw on the house; things stay, at their distances from their walls.
  - **Clear the roof**: the house stays with its size, floors, part floors and roof edge; everything on its roofs
    goes (the mumty, tanks, ducts, sheds, keep free areas, our tables, existing panels on our roof, the lightning
    arrester). The neighbours, trees and things around stay.
  - **Clear the whole site**: every block and table goes, the LA too; then the house step of New plan (size or
    custom outline or map picture, floors, facing). The customer, the lead and Project details stay in every case.
  - One change each, so Undo brings it back. The Electrical layout's parts on the walls: to ask (question 4).

## 2. The cards in categories

The house and mumty cards take the layout of the table card he likes: full rows first, then the cells two to a
line, the actions at the end.

- House: **Outline** row; **Roof edge** row (its words: "Parapet 900 · walls 1, 3, 4", "Railing 1,000 on wall 2",
  "Raised part 1,500 on wall 1"; a small drawing of the walls by kind; the link **Edit walls ›**); cells Length,
  Width, Height, House facing, Chajja, **Roof finish** (from the look: Terrace tiles grey, Terracotta tiles, Mosaic
  chips, Plain concrete), Panels on it; actions Turn, Copy, Delete.
- Mumty: Outline row; cells Length, Width, Height, Door; Roof edge row ("No parapet"); From wall, From wall,
  Chajja, Panels on it.
- The Solar tab, the system, the table cards and their sheets are not touched.

## 3. Roof edge (replaces the Parapet sheet)

A sheet "Roof edge, house": a drawing of the outline from above with each wall by its number and kind (key:
Parapet, Railing, Raised part, None), then for **each wall** three chips **Parapet**, **Railing**, **None** with its
height on the right; then **Parapet** (Height, Thickness: all walls), **Railing** (Height from the roof, Base wall
under it, Type: Steel bars or Steel pipes), **Raised parts of the parapet** (each: wall, from the corner, length,
height; **Add a raised part**).

Data (a sketch): `b.par = { h, t, hs, ts, kinds: ['par' | 'rail' | 'none', a wall each], rail: { h: 1000, base: 150,
type: 'bars' }, raised: [{ wall, at, len, h }] }`. A railing wall is its base wall (solid, `base` high) and the
railing over it: for the structure a wall of the railing's height (300 gap, or 150 over it, as a parapet); for the
shade the base solid and the bars a partial caster (as the lattice of a tower). A raised part is a solid prism on
the parapet's own footprint and thickness, a caster and a wall for the fit, drawn in the parapet's materials with
its coping. Old plans: no `kinds` reads as all parapet.

## 4. Tin shed

Its card: **Type** On posts ("stands on its own") or **Fixed to a wall** ("posts on the open side": the wall of
the house above the roof, the parapet, the mumty, a room, a neighbour's wall); **Sheet** Tin (GI, corrugated),
Polycarbonate (lets light in), Bamboo (tattar; the Bamboo shade kind reads as this); **Height at the wall** (any
height, also below the wall's top: "200 below its top"; for On posts, **Height, high side**); **Slope** (10° by
default, the low side worked out: "low side 1,883"); for On posts **Slopes toward** (a side); **Length**,
**Projection**, **From the corner** (fixed to a wall); **Posts** (number, 75 square). Fixed to a wall it is held and
slid along the walls and round the corners as a balcony (6.3), and onto another building's wall; **Move to another
wall**. Its shade from its real slope (the sheet sliced in strips, each a thin prism at its height; tin stops all
the sun, polycarbonate and bamboo a share, to settle); its posts take their space; the structure keeps 150 above
its high side, as above anything.

## 5. Duct

A row **Shade over the duct**: None (default), Tin, Polycarbonate; then **Height** (high side, above the roof,
1,000), **Slope** (10°) and its direction ("down to wall 3"), **Overhang** past the opening (150), posts at the four
corners of the opening (or on the kerb). The flush **Cover on the opening** (Tattar, Tin sheet, Open) stays as it
is. Data: `b.shade = { sheet, h, slope, dir, over }` on the duct. Shade and fit as the shed.

## 6. Tank: air vent pipe, measured size, clearances

- **Diameter** and **Height** first, amber with "typical: measure it" until typed; Litres only fills the typical
  size of that many litres (`PL.LITRES`).
- **Air vent pipe**: None by default. **Beside the tank**: 75 mm, its top 1,500 above the roof it stands on, 100
  from the tank, on the side of the tank nearest the edge of that roof, else the next side with room; a cowl on
  top. Its row says where ("south side, 100 from the tank"); Size (50, 75, 110), Height, Gap, Top (Cowl, Bend,
  Open) in its sheet; held and slid round the tank; **Move the pipe**. Data: `b.pipe = { d, h, gap, side, top }`.
  Shade: a rod, worked out as the LA's (`SH.rodBand`), dark further out (75 mm: all of the sun up to about 8 m).
  Fit: a thing under the structure (150 under the steel), a civil block never on it.
- **Clearances** (a row on the tank's card when a table of ours stands over it or beside it), each in mm with
  what is needed, red when short: "Civil block B2 of Table 1: 25 mm from the tank" (150 needed: room to cast the
  block and to reach the pipes); "Steel over the lid: 941 mm" (450 needed to open the lid and clean the tank);
  "Air vent pipe: 413 mm under the steel" (150 needed). The same lines are checks (Check list, PDF design checks).
- App settings, Placing the panels: two new rows, **Civil block to a tank or pipe** 150 and **Steel over a tank's
  lid** 450 (the lid taken as 420 across, at the middle of the tank's top). The fit (`checkKit`), Auto layout,
  Fit check and Add table keep them.

## 7. A Wall inside the parapet

Today it works as a stand-in: Add, House, Wall, slid against the inside face of the parapet (since 6.5 it stops
there), its length and height typed: it counts in the shade and the fit. Two errors: it stands on the roof, so it
takes its own thickness (230 by default, typed down to 50) of roof that is free in reality, which matters on a
tight roof; and the PDF lists it as a wall on the roof. The **Raised part** of the Roof edge is exact: on the
parapet's own place and thickness, no roof taken, printed as part of the parapet.

## 8. Accuracy on a tight mumty (tried on the 6.10 engine, 10 Dec)

| | Today |
|---|---|
| Sizes typed, the kit's steel, every civil block fully on the slab | Exact to the mm. A 3 kW set needs 3,032 × 2,480 for its four blocks of 300. On a mumty 3,600 × 3,000 facing south it misses by 32 mm (16 a side) and says which block; with blocks of 250 it fits with 9 mm a side; facing east it fits. |
| Auto layout on a mumty | Places a table when its glass hangs over our own roof: a mumty 3,600 × 3,200 in the middle of a 9,000 × 12,000 roof, a 1000 l tank in one back corner: the 3 kW set placed over the tank. Never glass past the house's outer wall (5 Dec rule): on a mumty at the edge of the house it places nothing, by hand it fits and the overhang is told. |
| Tank size | From litres (1000 l = 1,100 × 1,250, typical) until Diameter and Height are typed; amber until then. |
| Civil block next to a tank | Allowed to touch. In the trial above Auto layout put block B2 25 mm from the tank. |
| Steel over a tank | 150 mm, as over anything; nothing keeps the lid openable (the trial: 941 over the lid). |
| Pipes | Not in the model. A pipe run on the roof can be a Keep free area today. |
| Overhang of a table on a mumty at the house's edge | **Wrong**: "panels overhang the house by 685 mm at wall 2" (measured to the mumty's corner, the mumty's wall number) where the glass passes wall 3 of the house by 535 mm (mumty 3,600 × 3,200 flush with the back and side parapet of a 9,000 × 12,000 house, the 3 kW set facing south). Same on page 2 of the PDF. |
| Mumty roof | Taken as its walls; its projecting slab is drawn only (110) and never counted for blocks. |

Fixes in the build: section 6 (measured tank, pipe, clearances, the two settings), and the overhang measured
from the outline of the house (`checkKit`, step 5: the distance from the points outside the house to the house's
own walls, named by the house's wall number).

## 9. Numbers taken (to confirm)

Railing 1,000 from the roof on a base wall of 150, steel bars (posts every 1,500, bars every 120); shed slope 10°,
posts 75 square; duct shade 1,000 high at its high side, 150 past the opening; vent pipe 75 mm, top 1,500 above the
roof, 100 from the tank, cowl; civil block to a tank or pipe 150; steel over a tank's lid 450, the lid 420 across.

## 10. Questions for him

1. The numbers of section 9: right for his sites, or his numbers?
2. Things keep their distances from their walls when an outline changes: yes?
3. A raised part only taller than the parapet, or lower parts too (a step down)?
4. Clear the roof: the Electrical layout's parts on the walls go too, or stay?

## 11. Order

His yes, then **6.11.0**: sections 1 to 6 and 8, with the 3D look of `look-proposal` (contact shade, plaster, the
roof finish on the house card, windows on the neighbours, the ground fading into the sky). Then the camera (build
2 of his message of 14:46), after his video.

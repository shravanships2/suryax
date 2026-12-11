# SuryaX 6.14: the roof inside the parapet, and the structure made simple again (built in 6.14.0)

Proposed 11 Dec 2026, from Bharat's message of 11 Dec, 14:25. **Built in 6.14.0** (11 Dec, build 134) on his word of
16:52 ("do the 6.14 and the new instructions ... do everything nothing left") and 16:54 ("start writing code now"), with
the defaults of section 8 as told him: section 9 says what was built and how it differs from this paper. The small fixes
of the same message are built in 6.13.1 (section 7).

## 1. The roof is measured inside the parapet

His words: "house or roof outline the measurement does not include the parapet thickness ... we measure roof size
without parapet". Today the app takes the typed Length and Width as the outside of the building and puts the parapet
inside them, so the roof is two parapet thicknesses smaller than the tape says (a 4,380 roof with a 130 parapet becomes
4,120 inside). The worked example "A tight roof" is a real roof measured this way: that is why its duct and AC units
now stand inside the parapet.

| What is typed | Measured | Parapet |
|---|---|---|
| House, Floor, Part floor (a roof where panels go): Length, Width, each wall in Edit corners and Redraw outline | Inside face to inside face of the parapet | Outside these sizes, on the outer wall |
| Mumty, Room | Outside, from the roof round them | A low parapet on top, inside their walls, as now |
| Neighbour | Outside (street, Google Maps) | Inside its walls, as now |

- From wall distances do not change: they are already from the inside face.
- The building below the roof is the roof plus the parapet thickness on each side with a parapet.
- A wall with no parapet (None) has its roof edge at the outer wall, as now.
- Plans made before 6.14 (test plans only): kept exactly as drawn, nothing moves; their Length and Width now show the
  inside sizes (so 9,000 typed before shows 8,700 with a 150 parapet). Recommended, and asked in section 8.

## 2. A parapet or a railing on the chajja edge

His words: "parapet can be on the wall of mumti or house while the chajja is coming out. But it can be on the chajja
edge too parapet of bricks or the railing too."

In Roof edge, each wall with a chajja gets one more choice: **Stands on: the wall** (now) or **the chajja edge**.

| Parapet stands on | Roof (measured inside the parapet) | The chajja |
|---|---|---|
| The wall | Ends at the parapet | Sticks out past the parapet, below or at roof level |
| The chajja edge | Runs over the chajja to the parapet | Is part of the roof, at roof level |

- On the chajja edge the edge is bricks or a railing, as on a wall (Parapet, Railing, None stay as they are).
- The strip over the chajja is a cantilever slab. Proposed: panels may overhang it, columns and civil blocks may not
  stand on it ("On the chajja: a cantilever"), shown red with the mm. Asked in section 8.

## 3. Tables named by panels

His words: "Instead of ... 3k.w table we should name it like Panel numbers like 6 Panel table or 8 or 10 or 12 panels."

| Now | 6.14 |
|---|---|
| 3 kW set | 6-panel table (2 × 3) |
| 4 kW set | 8-panel table (2 × 4) |
| 5 kW set | 10-panel table (2 × 5) |
| 2 × 3 kW joined | 12-panel table (two 6-panel sets joined) |

The system keeps its size in kW (the 2 kW to 10 kW chips, the PDF's "System size"). The sets in the Solar card read
"6 panels", "8 panels", "10 panels".

ASK's papers show three sets: **2 × 3 (6 panels), 2 × 4 (8 panels), 2 × 5 (10 panels)** (the 2x4 and 2x5 top views;
the hot dip invoice: 2x5, 2x4(B), 2x3; the ZAM invoice: 2x5, 2x3). His message says "4 (2kW) panels, 6 (3kW) panels and
5kW": a 4-panel table (2 × 2) is on none of ASK's papers. Asked in section 8.

## 4. The structure: back to one simple page, drawn as ASK's PDFs

His words: "Go back to the previous structure simulation this is too much complicated ... how the structure will look
according to ask pdfs simulate it like that ... keep it simple the structure setting up process that's the priority
while keeping it accurate".

**Goes** (6.13.0): the seven steps of a new type, How it is built, a form a part with the section drawn and lettered
sizes, Fixing and holes, holes typed as measured, Checks and Ready or Draft, share and add a type from a file.

**Comes back** (6.12): one page, **Structure kit**, from the supplier's drawings, one for each steel (Hot dip, ZAM):

| Part of the page | From | Values (ASK) |
|---|---|---|
| Frame | Side view, 5 Dec 2026 | Front column 1,800, back column 2,400, column spacing 2,732, rafter 4,000, rafter past the front column 600, tilt 13° on the drawing |
| Steel | Side view, invoices | Column C 150×60×15×2 hot dip (ZAM: C 160×60×2), rafter C 75×40×15×2 hot dip (ZAM: 1.6), purlin hat 70 galvalume 0.9, side bracing angle 32×32×3, rear bracing C 75×40×15×1.6 ZAM, base plate 200×200×5 |
| Tables | Top views, invoices | 6 panels: 2 frames, bay 2,180, purlin 1 piece 3,630. 8 panels: 3 frames, bays 2,320 + 2,320, purlin 2 pieces 2,470 lapped 150. 10 panels: 3 frames, bays 2,250 + 2,250, purlin 2 pieces 3,050 lapped 150 |
| Other | | Panel gap 25, anchors 4 a base plate, civil block 240 × 200 × 130 |

**Kept**: Solar, Structure in a plan (Hot dip or ZAM, the foot: anchored or on a pedestal), the civil block size,
column height adjustment.

**The 3D** draws what ASK's drawings show, on the roof: two columns a frame on base plates, the rafter with its 600 past
the front column, four purlin lines (one line a purlin, the lap not drawn apart: see section 5), the side bracing in
each frame, the rear bracing between the back columns (one on a 6-panel table, two on 8 and 10). Asked in section 8:
whether "previous simulation" means the 6.12 look of the steel too.

**A new structure** (another supplier, another set): Copy a kit, change the numbers on the same page from the new
drawing. For each table: panels across, frames, bays, and its purlin as pieces with one joint choice (section 5).

## 5. Purlin laps: what they change, and a simple way to set them

His words: "look out for the overlapping does it effect much the structure simulation ... fix the solution of
overlapping ... what happens in strut pulin or purlin which comes in full length".

**What the lap changes**: nothing you see or fit. Two hat purlins of ASK nest one over the other for 150 mm on top of the
middle rafter, bolted through both: the line stays straight and at the same height, so the table's size, the panels'
places, the shade and the fit are the same as one long purlin. The lap changes only the parts list (two pieces of 3,050
in place of one 5,950), the bolts at the joint (4 × M8), and where the panel holes fall, which the supplier punches. So
the app draws each purlin line as one, lists the pieces, and asks no holes.

**How purlins are joined**, the three ways in use:

| Joint | How | Where it is used | In the app |
|---|---|---|---|
| One piece | The full line in one length; no joint | ASK 6-panel (3,630); any table whose purlin line fits one length the supplier cuts | Pieces: 1 |
| Lapped over a frame | Two pieces overlap on top of a rafter, bolted through both | ASK 8 and 10 panels (lap 150 on the middle frame) | Pieces: 2 (lengths from the drawing), lap mm, over frame n |
| Spliced | Two pieces end to end, joined by a short joiner piece (a splice plate or a sleeve) bolted to both | Strut channel (41 × 41 slotted) and aluminium rails | Pieces: 2, splice mm |

**Strut purlin**: a slotted channel. Panels are held by clamps (mid and end clamps) on spring nuts that slide in the slot,
so no holes are needed and any panel width fits; two lengths are joined by a splice. **Hat and C
purlins** are bolted through holes punched for one panel width (ASK: 1,134), joined by a lap on a frame.

The page asks, for each table: **pieces** (their lengths, from the drawing) and **joint** (none, lap with its mm, or
splice with its mm). The app checks one thing: the pieces less the laps equal the purlin line of the table, and a lap
sits on a frame. Nothing else to type.

## 6. Purlin materials (research)

| Steel | What it is | Commonly used for |
|---|---|---|
| Galvalume (Al-Zn coated coil) | Coated before it is rolled; thin | Hat (omega) purlins, 0.6 to 1.2 mm. ASK's invoices: purlins "HAT-GaL" in both kits |
| Pre-galvanised (GI) | Zinc coated coil, rolled after | Hat and C purlins, strut channel |
| Hot dip galvanised | Formed first, then dipped in zinc, about 80 microns (IS 4759) | Columns, rafters, C sections, base plates |
| ZAM (Zn-Al-Mg) | Coated coil, rolled after; better against rust than GI | Columns, rafters, purlins, strut channel. ASK ZAM kit: columns, rafters, rear bracing |

**To check with ASK and the DISCOM**: PM Surya Ghar's technical specification (Annexure 3, amended May 2026) allows four
materials for the mounting structure: hot dip galvanised iron, aluminium, hot dip galvanised MS, and ZAM. Galvalume is
not on that list, and ASK's invoices show galvalume purlins in both kits. Worth asking ASK whether the purlins can be
ZAM, or asking the inspector whether galvalume purlins pass.

## 7. Built in 6.13.1 (the fixes of the same message)

| His words | Fix |
|---|---|
| "Height of duct and shade is mixed ... duct is getting higher than it's tin" | The duct card in two parts: **Duct** (Opening, Width, Duct height, Cover, From walls) and **Shade over the duct** (Sheet, Shade height, Shade slope, Low side toward, Shade overhang). The shade's low side stays 100 mm above the duct: a duct made taller lifts the shade ("raised to clear the duct"); a height typed lower is refused, with the least height it can be. |
| "Ui is also squeezed" | A label wider than its button (Polycarbonate) is made smaller until it fits, never spilling out. |
| "Ui of tank ... is mixed. and the pipe placement procedure is not great" | The tank card in parts: **Tank** (Diameter, Tank height, Litres, From walls), **Air vent pipe** (Pipe height, Pipe size, Gap from the tank, Toward Wall n, Top), **Clearances**. The pipe's side is a wall of the roof, as everywhere ("Wall 4 · W"), not a compass point alone. A tap in a wall or off the roof is refused and says why; a pipe never moves into a wall with its tank. |
| "duct tank an other objects are passing through walls" | A duct slid at a wall stops at the parapet's inside face. (The tight roof's duct and AC units are in the parapet because that roof was measured inside the parapet: section 1 puts them right.) |
| "lock the house ... its getting mistapped easily" | The house, locked in place (the default), has no stretch dots and no raise arrow: a finger near its walls moves the view. Its sizes are typed in its card, its shape set by Edit corners or Redraw outline. |
| "put small marks on walls so that we know which wall is which" | **Wall 1, Wall 2 ...** on the walls on the 3D when the house is picked, and on the walls of the roof a picked thing stands on (the numbers of its From wall cells). The Roof edge drawing shows what stands on the roof (the mumty, the duct, the tank) and north, so a wall is known by what is near it. |

## 8. Questions for Bharat

1. Roof inside the parapet for House, Floor and Part floor; Mumty, Room and Neighbour measured outside. Right?
2. Test plans made before 6.14: keep them as drawn (recommended), or read their sizes again as inside sizes (their
   roofs grow by the parapet on each side)?
3. Parapet on the chajja edge: may columns stand on the chajja strip (a cantilever)? Proposed: no.
4. ASK's sets: 6, 8 and 10 panels as their papers show, or 4, 6 and 10 as you wrote? Keep the 4-panel table on trial?
5. "Previous structure simulation": the setup pages only, or the 3D steel too (6.12 drew plain shapes; 6.13 draws the
   real C and hat sections)?

## 9. Built in 6.14.0, with the defaults of section 8

| Question | Default built | Where |
|---|---|---|
| 1. Inside the parapet | House, Floor and Part floor typed inside the parapet; Mumty, Room, Neighbour outside | `PL.INSIDE`, `w.ins` |
| 2. Plans made before | Kept as drawn: taken in once by their parapet (`PL.toInside`), nothing moves; the sample site too | `normalise`, `samplePlan` |
| 3. Columns on the chajja strip | No: "on the chajja of wall n, ... mm past the wall below it: a cantilever" | `onChajja` in `solar.js` |
| 4. ASK's sets | 6, 8 and 10 panels offered; the 4-panel table on trial, off | `types.js` |
| 5. Previous simulation | The setup pages and the 3D steel both: plain shapes at the true sizes, as 6.12 | `structui.js`, `kitSteel` |

How it differs from sections 1 to 6:

- The pieces of a purlin line and **where two pieces meet** (one piece, lapped over a frame, spliced end to end) are set
  for each table; the lap is one number for the type (Other, Lap of two purlins), used also where two sets are joined. A
  splice has no number: the pieces meet end to end. The app does not check where a lap falls (the supplier's drawing
  places it on a frame).
- The type's page keeps the base plate and anchors, the bolts, the supplier and name, the parts list and weight, Make it
  the default, Apply to this plan, Copy as new, Share and Delete. Add a type from a file stays. New structure type is a
  copy of a type we have.
- What would stop a type being used (a lip longer than its flange, a frame that does not stand) is said in red at the
  top of its page; new plans then take another type until it is put right.
- A coating not on PM Surya Ghar's list (galvalume, pre-galvanised, painted) is marked on the type's page and in the
  part's Coating, for information only.
- The PDF: the roof page dimensions the roof inside the parapet and gives both areas; the walls below a parapet on the
  chajja edge are dashed; the steel table says how the purlin pieces meet.

## Sources

- ASK Solar Structures: 2P side view (5 Dec 2026), 2x4 table top view, 2x5 table top view; purchase invoices hot dip and ZAM.
- MNRE amendment allowing ZAM in PM Surya Ghar mounting structures: energetica-india.net, saurenergy.com (May 2026).
- Materials of mounting structure members: tradeindia (module mounting systems), Utkarsh India solar structure brochure,
  KP Green Engineering, Pennar Industries brochure.
- Lapped and spliced purlins, rail splices: Metal Building Systems (lapped cold-formed purlins), Fastensol rail splice.

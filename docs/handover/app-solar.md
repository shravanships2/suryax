# SuryaX handover: section 5 (2 of 3), the app: Solar, moving round the 3D view, the 3D models, Sun, Electrical

Part of the handover in `docs/handover/`. `CLAUDE.md` is read first and holds the map of all the files and how
to keep them. Kept in the STG project as `claude/roof-planner-handover-app-solar.md`.

## 5. The app, feature by feature (continued)

### Solar

**Changed in 6.17.0** (`app-redesign.md`, "Solar (6.17.0)"): the layout is automatic and has no commands; a table moved by
hand is locked; the Solar tab is one screen (a strip of four figures, System size as one control, the Layout cell, the
tables as a table, four design parameters); Layout options in place of Sets, Size comparison in place of the chip
Other, Sizes that fit in place of Fit check; Optimise in place of Best position. What follows describes the tab and the
manual layout as they were to 6.16.0: read `app-redesign.md` first.

**Changed in 6.16.0** (`app-guide.md`, "Solar (6.16.0)"): Best position, Auto layout and Fit check in one row under the
tables; a new table goes to the best place, not the middle of the biggest free pocket; the card's Structure set is Table
size, 4 to 20 panels (Join two sets is gone); Move to free space is Move to the best position; rear for back, R1 for B1; the
Sun map button on the view. Where a line below says otherwise, that part holds.

- System size chips (2 to 10 kW, Maximum, or a number of panels). Numbers: panels, kW, units a year*, solar access
  (6.14.2; was sun score). **Parts list** (6.14.2, a row of a kit table's card; `P.partsOf`, `P.partsList` in
  `solarui.js`, `&sheet=partslist`): every kit table of the plan from the plan's own copy of its type, each with its own
  column height and civil block; columns by length, rafters, purlins by length, side bracing, rear bracing, base
  plates, anchors, bolts, civil blocks; the steel's weight and the concrete of the blocks; Share as a message or a page.
  The Generation sheet: **Generation\*** (units a year), Generation a day\*, **Specific yield\*** (units per kW a year).
- **Generation** (6.3.2, a tap on the units, which carry a small arrow; `P.generation` in `solarui.js`):
  "Estimate for 3.48 kWp at <address>", the units of each month as bars with the number on each (the
  months under 70% of the best lighter), "with the shade on this roof"; then Units a year*, Units a day*
  (lowest month to best month), Best months, Lowest months; the estimate note. Always in the app (Bharat,
  8 Dec: "the geenration in the app keep it"). How the numbers are made: section 6, "Units".
- **Panel**: models grouped by size. Custom size possible.
- **Structure**: Prefab kit (Material: Hot dip or ZAM; civil block size; 6.4: **Columns**, the column height
  adjustment and the column lengths, with a line that the civil block, cast round the base plates, raises
  nothing) or a site-cut structure (raised, low). The adjustment is the plan's own
  (`solar.structure.extra`): a new plan takes it from App settings, a plan made before 6.4 has none (0).
  6.6.2: under Material the sheet names the sets that steel is sold in ("Sets: 3 kW, 4 kW, 5 kW.").
  6.13.0, **Structure type** in place of Material (6.16.0: on the cell of the tray too): the Ready types of App settings, Structures (name, column code,
  sets), the plan's own ticked; a tap gives the plan a copy of that type (`TY.toKit`, `structure.set` its coating; a
  hand layout is asked about first). A plan whose type is not in App settings (or a Draft there) shows its own copy
  first. When the type in App settings differs from the plan's copy (`TY.ofPlan(...).changed`), a gold note says so
  and **Apply the type as it is now** takes it. Plans made before 6.13.0 read as ASK 150 Hot dip or ASK 160 ZAM by
  their steel and are not changed by it. **Foot of the columns**: **Anchored to the roof** (the plate on the roof,
  the block cast round it) or **On a pedestal** (the plate anchored on top of the civil block: the columns and the
  panels stand the block's height higher; `structure.foot`, else the type's); the civil block's heading and the line
  under the columns follow it; its pads offer 130, 140, 150, 300, 450 high and 200, 240, 250, 300, 400 long or wide (a
  new plan's block is **250 × 250 × 140** since 6.14.1, Bharat, 16 Dec: "the new dimensions of our civil is l and b =
  250mm and height will be 140mm"; 240 × 200 × 130 from 6.13.0; plans made before keep theirs). When the plan's panels are of another width than the type's purlins are punched for, a
  gold note: "order purlins punched for them, or drill the holes on site". The last line points to App settings,
  Structures.
- **Column height adjustment** (6.4 as Extra column height; 6.4.1, Bharat, 8 Dec 13:37: "let us decrease
  a little bit height also if we wanna like but by default no increase no decrease"): both columns longer
  or shorter than the kit's, None by default. Its pad (`RP.kitui.columnPad`, the same in App settings and
  in a plan): six chips on one line, −300, −150, None, +150, +300, +600, the value now marked; any number
  from 600 shorter to 3,000 longer typed; the **+/−** key at the bottom left makes it shorter (the pad's
  `signed`). The row shows None, +300 mm or −150 mm (`RP.kitui.adjustText`, a minus sign, not a dash).
- **Sets**: how the system is made from the kit's sets. Automatic, or any listed combination, joined into
  one table or as separate tables.
- **Auto layout**, **Fit check** (every set and two of each joined, per facing: fits with the margin in mm,
  or does not fit with the reason, or fits with an overhang in mm). 6.5: Add table is a tile of the system.
- **The system and its tables** (6.5; Bharat, 8 Dec 22:15: "these multiple table concept is for like if we
  are putting a single system in 2 or 3 parts on the roof", "we will only implement this only if it is
  robust"). A system is the sum of its tables. System size, panel model (one for the system: 9 Dec, "lets
  keep the panel model same") and structure are set once; each table has its own structure set, panels and
  column height. Right under the numbers: "This system: 2 tables · manual layout" and a tile a table (its
  name, set and panels, red when it does not fit; a tap opens its card), then **Add table** ("In free
  space"). The panels number is amber when what is placed is not what the size needs ("12 panels of 6"),
  and a check says "12 panels placed; 6 needed for 3 kW.".
- **Add table** (6.5, `addKitTable` in `solarui.js`): a table of the kit in free space on the roof in view
  (`layout.fitsHere`: the middle of the biggest free pocket, no glass past the house): the set that covers
  the panels still missing, else the smallest; if it does not fit, the next smaller set; facing as the
  tables on that roof. Only the panels still missing are put on it (the rest of its places empty, as App
  settings say). When no set fits it is put in the middle of the view, red, and a message says why. The
  layout becomes manual. About 0.7 s on a computer (geometry only: the sun is not weighed, open point 88).
- **Nothing placed by hand is replaced without a question** (6.5, `askRelayout`): on a manual layout a new
  system size, a new panel model or size, a set combination or the facing asks first: **Auto layout** (Undo
  restores the tables) or **Keep the manual layout** (the tables stay; for a size, only the size asked
  changes). The Auto layout button asks "Replace the manual layout?". A prefab kit for a site-cut structure
  (or back) can only be laid out again. On auto layout nothing is asked, as before.
- A kit table's card (6.5): the head "Table 2 · 5 panels · 2.9 kW", under it the set and its state; **Structure
  set**, a full-width row of the kit's sets ("3 kW, 6 places") with **Join two sets ›** at its top right (a
  list of the joined tables the kit allows; on a joined table the link names it, "2 × 3 kW joined ›");
  **Panels** (6.6.2: across the card, under the set: "5 on 6 places", the words **Add or remove panels ›** at
  its top right, and the places drawn small as seen from the table's front, the front row at the foot, a
  panel dark, an empty place a ring; `placeMap`, not drawn for more than 14 columns or 4 rows; 6.5 had only
  a small grey "Add or remove" under the number, which he did not find); **Column height** ("1,800 · 2,400", under it Standard, "This
  table: +150 mm" in green, or "System: +150 mm" (6.6; 6.5 said "+150 mm, this table" and "+150 mm, as the
  system"); a tap opens the pad of 6.4.1 for this table, with
  "This table: +150 mm · Same as the system" when it has its own; a value equal to the system's is not
  kept as its own); **Panel height** (low · high, feet under; a tap opens the same pad); Faces; Blocks to
  wall (two); **Columns and civil blocks** (wide: "4 columns · block 140 high", a sheet with this table's
  civil block height at its head (presets 130, 140, 150, 300, 450, 600), then every block from two walls and the marking checks). Actions: **Add or
  remove panels** (6.6.2: back as the first action, as in 6.3), Move all, Rotate 180°, Copy, Delete (Auto
  layout is in the Solar tab). The card of a site-cut table and of existing panels has the same Panels cell.
- **A table that does not fit** (6.5): its card says why in mm ("5 kW set · Too low over the mumty: 83 mm
  short") and offers, each one tap: **Increase column height by 100 mm** (`SO.raiseToFit`: the least, in
  steps of 50, that makes it fit where it stands with no glass past the house; not offered when longer
  columns do not help: a block off the roof or on a thing, another table in the way) and **Move to free
  space** (the middle of the biggest free pocket for its set on its roof, as it faces; or a message that
  there is none). The app itself never moves a table or lengthens its columns.
- **Existing panels** (a neighbour's, or rarely on our roof): Columns, Rows, Low edge, High edge, Faces, Panels
  (6.5: a cell, "8 on 8 places", in place of the chip), Copy, Delete. Shade only, no structure. 6.3.2 (agreed 8 Dec, 00:04): held and slid, they go
  onto whatever roof is under the finger (a neighbour's roof, its mumty, our roof, a floor), at its height
  (`edit.js`: the pick of the top under the finger; before, a set slid onto a mumty sank into it); an
  **up and down arrow** on the view raises or lowers the whole set, the low and the high edge together
  (`theirRaise`); listed as tiles **Existing 1, 2** (with the count and the building) in the Solar tab under
  "Existing panels · shade only" and in Build under Around; a tap picks them and turns the view to them
  with the roof they stand on (`P.showTheirs`); the card's head: "Existing panels 1 · 8 panels", under it
  "On the mumty of Neighbour 2 · shade only" (`P.where`). On our roof they take their space: our tables keep
  300 from them ("Over the existing panels", in the fit, Auto layout and Fit check), and page 5 lists them.
- **The table card** (6.3; 6.5 above): the cells two to a line; the actions wrap; a hint how to move and turn it.
- **Add or remove panels** (6.3, was Remove panels): a tap on a panel takes it off, a tap on the **+** shown
  on every empty place (or on the place itself) puts a panel there; the card shows "5 panels on 6 places ·
  2.9 kW". Off one place and on another moves the empty place of a set. A table keeps one panel at least.
  The plan goes to manual layout, as with any change by hand. 6.5: on our tables it works on all of them at
  once: a + on the empty places of every table of ours (`E.panelTables`, the handles carry `data-t`), the
  card says "10 of 11 panels placed · on 2 tables · 5.8 kW" (amber when not what the size needs), so a panel
  taken off one table can be put on another's empty place. On existing panels, only that set. 6.6.2 (Bharat,
  9 Dec: "in a 3k.w structure set i can have 5 panels how do i rearrange it"): the card says how a panel is
  moved ("To move a panel, take it off and tap the + where it should go."; with no place empty: "its place
  stays empty with a +, and a tap on the + puts a panel back. Every place has a panel now."); and when the
  panels placed are not what the size needs ("6 of 7 panels placed", amber), **Set the system size to 6
  panels** makes them the system size in one tap (the target becomes that number of panels, the tables stay,
  the check about the count goes).
- **Lightning arrester** (6.7, `engine/la.js`, `P.laCard` in `solarui.js`; Bharat, 9 Dec 22:46: "put the la on
  purlin and on pillar option ... on purlin by default and let me move the la on the purlin side like on any purlin
  ... let the la be there in the panel model and keep it very accurate real world shadow of it and have option of
  1m(default), 2 and 3m"). Every plan has one: a plan with no `la` gets the default, a copper LA of 1 m clamped at
  the end of the top purlin of Table 1, at its left end as seen from the front of the table (west on a table
  facing south). The Solar tab lists it under the tables (tile "LA · 1 m", "Table 1, top purlin"; with none,
  **Add LA**). Its card: **Mounting** (On a purlin end, On a pillar), **Height** (1 m standard, 2 m, 3 m: the LA
  itself, foot to tip), **Position** (the table, which purlin, which end; a tap is **Move to another purlin end**:
  a gold mark at every purlin end of every table in sight, a tap clamps it there) or, on a pillar, **Pillar
  height** (by default its top level with the highest edge of the panels on that roof, "Level with the panels")
  and **From wall** twice (typed: the pillar moves square to that wall), **Tip above the roof**; **Remove** (Undo
  brings it back). A tap on it in the view picks it (an unseen column 300 across round the rod); held and slid, on
  a purlin it goes to the purlin end nearest the finger on any of our tables, on a pillar it slides on the roof,
  inside the parapet and clear of what stands there (the label gives the distances from two walls); a move handle
  beside it does the same. A table moved by a finger takes its LA with it; Auto layout gives an LA whose table is
  gone to the first table, at the same purlin end. The card says, from the annual analysis, when its shadow
  crosses the panels. What it is: a copper rod of 25 mm with a five-point spike head 300 tall, clamped 45 mm out
  from the purlin's end with its foot 120 below the purlin's middle; on a pillar a GI pipe of 50 mm on a base
  plate of 200 × 200 (assumptions, open point 113). **Its shadow** (section 6, "6.7"): worked out, not from the
  shadow map (a rod of 25 mm is finer than its texels): a line on the glass of every panel and on the roof it
  stands on, dark near the rod (all of the sun stopped up to about 2.7 m from it), softer and wider further away
  (half the sun up to about 6.6 m), only where that spot is in the sun at all (`laShadow` in `scene.js`). On the
  sample site, the LA at the west end shades one panel of the top row on afternoons all year (about 12:50 to 2:50
  pm), about 0.7% of the year's units; at the east end in the mornings, a little more.
- Round buttons on the view: **Fit** (the best view, see below), **Top**, **Steel** (panels see-through,
  with a worker standing under the panels for scale).
- **Top** (5.4): a **flat plan**, straight down with no perspective (an orthographic camera), the front
  of the house at the foot, the house with 3.5 m of ground all round (`A.topBox`). One finger slides it
  (the point under the finger stays under it), a pinch zooms, a tap picks, a picked block moves as in 3D
  (the finger tests check these). Two fingers up tilt it and the 3D view is back. Tilting the 3D view all
  the way up also gives the flat plan.
- **Best view** (5.3, `views.js`): opening a plan and Fit put the camera where the app works out it is best:
  from the side the panels face, turned about 35° to the side that shows more of the house front, about
  45° down (the document's pictures about 50°). A building, tree or tower in the line of sight moves it to
  the next angle, then higher. The roof with a storey of wall and the panels fill the screen (`CAM.frame`).
- **The 4-panel table as a table of its own** (6.14.3, open point 315): where no mix without it carries the panels, the
  4-panel table is one more table of its own (never joined), tried after every other mix: 8 panels on the tight roof are
  a 6-panel table and a 4-panel table (2 panels on it), as Maximum already found. Sets lists such a mix at its end. No
  system that fitted before is laid out otherwise.
- **Tables named by panels** (6.14; Bharat, 11 Dec: "Instead of ... 3k.w table we should name it like Panel numbers like
  6 Panel table or 8 or 10 or 12 panels"): `K.setName(key)` from the key's rows × columns: **6-panel table (2 × 3)**,
  **8-panel table (2 × 4)**, **10-panel table (2 × 5)**, the 4-panel table (2 × 2) on trial; sets joined: **12-panel table
  (two 6-panel sets joined)**, "16-panel table (6-panel and 10-panel sets joined)". The table's card head ("6-panel table
  (2 × 3) · Fits"), its Structure set chooser ("6-panel" over "2 × 3"; places only when a panel width gives another
  number), Join two sets, Sets ("8-panel + 6-panel"), Fit check, the Solar tiles ("6-panel table · 6 panels"), the PDF,
  the report and How to use. The system keeps its size in kW, and a set its `kw` for the engine.

### Moving round the 3D view (5.0; polished in 6.3, `camera.js`)
- One finger slides the view (the point under it stays under it); a quick flick glides on for a moment,
  slowing, and any touch stops it (the finger's speed over its last 0.1 s, from the touches' own times;
  under 0.35 px a ms, no glide). Above the horizon a finger still slides the view.
- Two fingers: pinch zooms on the point between them; a twist turns the view, once the fingers have turned
  7° (a pinch no longer wobbles it); both up or down together tilt it. Zoom in stops 0.9 m from the point
  under the fingers; zoom out stops at four times the size of the site (at least 150 m).
- The **Turn pad** (the round button at the foot of the view): a tap turns the view a quarter round the
  middle of the screen (the first tap says so); a slide turns and tilts, and a flick sideways glides on.
- Double tap comes closer; Fit, Top as before. How to use lists the gestures ("Moving round the 3D view").
- **A side view, then looking up** (6.12; Bharat, 10 Dec, with a video: zoomed in on a table, "if i wanan zoom in and
  change the axis to look like looking from side view that view can't do that although i can change the zoom
  position"). Two fingers: the gesture is decided once the fingers have gone far enough (`step` in `camera.js`): both
  up or down together by more than 10 px each, side by side (their line within 50° of level), the middle gone up or
  down more than 1.3 times as far as across, the spread changed less than half of that plus 12, turned less than 7°:
  a **tilt**; a spread of 22 px, a slide across of 26, a turn of 7°, the middle 40 up or down otherwise, or the fingers
  going opposite ways: a pinch, a twist or a slide (a twist made before the decision is carried). Nothing moves until it
  is decided. **The tilt** (`tiltBy`): looking further toward level, the camera swings round the spot under the fingers
  (it stays under them) while that spot is below the camera, down to eye height, 1.5 m over the building it is above
  (our house, a floor, the mumty, a neighbour: `floorAt`) or the ground, and not past level (3° down); from there it
  turns where it is, through level, up to 57° (`PLOOK`). Tilting back it turns where it is up to 3° down, then swings
  up round the spot. Two fingers up: toward a side view; down: back. The Turn pad (a slide up or down) and the right
  mouse button tilt the same way. **Over the sky** or the ground more than 80 m off (the horizon), a twist, the Turn
  pad and its quarter turn turn the camera where it is (`farOf`); a pinch with nothing under the fingers, looking
  about level, walks the camera on, level (`pivotAt`). How to use: "Both up together tilt the view to a side view: it
  swings down round the spot under your fingers to eye height over the roof, then turns to look level and up. Both
  down tilt it back." The Fit, the best view and every picture of the PDF and the video are as before (their angles
  never go under 5° down).

### The 3D models (5.3)
- Panels as half-cut mono modules (6 × 24 cells, backsheet lines, busbars) with an aluminium frame on all
  four sides; houses with a plinth, a band at each floor slab and at the roof slab, a coping on the
  parapet; a mumty with its door (on the wall facing the roof) and a projecting slab; moulded tanks with a
  dome, ribs and a lid; an AC with its fan grille; neighbours each in a quiet colour of their own; trees
  with leaf clumps on the crown shape, palms with fronds; a pole with a cross arm and insulators.
  Drawing only: the engine and the shade use the measured shapes.
- 6.7, the look, step 1 of the proposal of 9 Dec (his "yeah" of 22:46): a **sky dome** deeper blue overhead and pale
  at the horizon, its colours following the sun's height (`makeSky`, `skyTo`); the glass, the steel and the copper
  reflect a sky made once (a PMREM environment map on shining materials only, so the walls keep their colour);
  **true-colour tone mapping** (`NeutralToneMapping`), a little more sun and a little less sky light to match.
- 6.7, **panels by model** (Bharat: "the color of listed panels we have already in the app like some are bit more
  black some are less"; `K.lookOf`, `panelTex(look)`, `lookMats`): from the makers' sheets and sellers' pages read
  on 9 Dec, every listed model is a bifacial panel with glass on both sides and a silver anodised frame, so the gaps
  between its cells are clear glass that shows the shaded roof under it (not a white backsheet); TOPCon cells dark
  blue with fine busbars; HJT cells (Reliance 710, Waaree 705) a deeper, more even blue-black with the cut corners
  of their cells; 24 half cells down a 144-cell panel (2,278 long), 22 down a 132-cell one; the underside dark
  through the glass. Existing panels keep the older look (a white backsheet). App settings, Panel models, a model:
  **Look, as in the 3D view** (Frame Silver or Black; Between the cells Clear glass, White backsheet or Black
  backsheet; Cells TOPCon or HJT), kept on the model (`look`).
- 6.7, **steel by coating** (read on 9 Dec): hot dip galvanised steel looks bright silver with a faint spangle when
  new and weathers to matte grey; ZAM (zinc, aluminium, magnesium) is a naturally dark, smooth grey without
  spangle; the hat purlins are galvalume, a fine spangled silvery matt. The kit's members keep the coatings of the
  supplier's list (`KIT.sets`: on both kits the side bracing hot dip, the rear bracing ZAM, the purlins galvalume;
  the columns and rafters by the kit): before 6.7 the two colours were the wrong way round.
- 6.13.0, **the steel as it is made** (his 21:36: "render these type of proper structure on the roof too and in the
  phtos too. even better realistic structure and parts ... with the accurate size"; `kitSteel` in `scene.js`): every
  member of a kit table is its true section from the plan's type (`TY.partsOf`: the kit's own parts, or for a plan made
  before, the parts of ASK 150 Hot dip or ASK 160 ZAM with the plan's own hat and plate numbers), extruded along its
  length (`profileGeo`; the section from `PF.rings` with its round bends) and set as it is fitted: a C column's web
  toward the rafter and its flanges and lips away from it (a tube centred, a strut's slot away); the rafter bolted web to
  web on the column top, its flanges outward (on a cap plate: centred over the column); each hat purlin standing on its
  flanges across the rafters, its top under the panels, its lips up, the second piece of a lap one sheet higher; the
  side bracing's angle flat on the column web and the rafter; the rear bracing on the back faces of the back columns (a
  cross: the second beside the first); base plates, and their anchor studs, washers and nuts where no block hides them
  (on a pedestal, or with no block); M10 bolt heads and washers at the column tops (two), where a purlin crosses a
  rafter (two) and at each bracing end; with clamps, a mid clamp over each panel joint and an end clamp at each end of
  every purlin line. Each part in its coating (`coatMat`: hot dip bright with its zinc spangle, 8 tiles a metre; ZAM
  darker, smooth; galvalume a finer spangle; pre-galvanised, aluminium, painted), the sky in it kept low so the steel
  reads grey; the texture runs along each member (`mergeUV`). The design PDF's colours by part (`opts.code`) are drawn on
  the same shapes. Only the drawing changed: the engine's members (`K.members`) and the fit are as before (open point
  168). The steel view (the button with the frame, `&steel=1`) shows it under see-through panels.
- **6.14: the steel plain again** (Bharat, 11 Dec: "go back to the previous structure simulation ... how the structure
  will look according to ask pdfs simulate it like that"): `kitSteel` draws each member as 6.12 did, a box for the
  columns, the plates and the civil blocks and a plain bar for the rafters, purlins and bracing, at the true size of
  each part, laid out as ASK's drawings by `K.members` (two columns a frame on base plates, the rafter with its 600 past
  the front column, four purlin lines, the side bracing in each frame, the rear bracing between the back columns). Each
  part keeps its own coating (`coatMat`: a galvalume purlin looks galvalume, ZAM rear bracing darker); the design PDF
  keeps its colours by part. The true sections, the bolts, the anchor nuts and the clamps of 6.13.0 are no longer
  drawn. **Each purlin line is one length** (`K.members`: one member a line, its `pieces` kept): where its pieces meet
  shows in the parts list and the bolts only.
- **6.14.1: the true sections back, the hat purlin as a hat** (Bharat, 11 Dec 18:53: "if it helps or looks good then
  show it"; 12 Dec: "focus on the struture and panel modules looking real like the hat purling does look like hat
  purlin in the 3d model"; 15 Dec: "the purlins are not correct the hat purlin in the 3d model fix that make it
  realistic"): `kitSteel` is 6.13.1's again (`sectionShape`, `profileGeo`, `obox`, `boltGeo`, `boltAt`, `mergeUV`):
  every member its true section in its coating, the base plates, the anchors on a pedestal, the bolts, the clamps, and
  the civil blocks at the plan's size (`g.steel`). Each purlin line stays one member, the whole line long (6.14.0).
  **The hat**: a sheet under 2 mm is drawn 2.6 thick (a 0.9 sheet is under a pixel at a phone's distance; the numbers
  of the type are not changed), and the faces inside the hat are darker (`tintInside`: a vertex colour of 0.5 on the
  faces that look into the section; `tintMat(coat)`, a copy of the coating with vertex colours), so it reads as a hat
  from behind and from below. Its fold lines are not drawn. The speed on a phone was not measured (6.13.1 drew the
  same sections; open point 285).
- **6.15.0: look A, the architect's look** (decided on 16 Dec; the sixth paper, 6; board 4; `LOOK.arch`). `finish(w,
  grp, ours, m)` at the end of `blockGroup`: a block that is not ours (a neighbour, what stands on it, a tower, a pole, a
  hoarding, an overhead tank), a tree apart, takes one white (`archWhite`, `#EEF0F1`, roughness 0.9) for every material
  but its dark ones (luminance under 0.12: `archGrey`, `#C9CCD0`) and the see-through ones; then the edge lines drawn piece
  by piece are taken off and **one set of lines a block** is made from the edges of all its pieces (`EdgesGeometry`, 30°;
  curved pieces left out: cylinders, tori, lathes, spheres): `#2E3338` at 0.4 on ours, `#8A9097` at 0.45 on the rest.
  `LOOK.windows` is off: no windows on the neighbours (Bharat, 12 Dec). `tableGroup`: a table not ours is a matt grey
  (`ARCH.module`, `#A7ADB4`; frame and steel `#C9CCD0`, its civil blocks white); under each of our panels **three junction
  boxes** (70 × 52 × 20, across the short side at the middle of the long one, `#16171A`), the backsheet 6 mm under the
  glass inside the frame, and for a glass-backed panel `panelBackTex`: the backs of the cells, dark, with their rear
  busbars and the sky between them. **The sky**: `#E6EEF5` at the horizon to `#7FAEE0` overhead, the dome below the
  horizon the horizon's colour, the fog the same from 90 m to 480 m, **the floor** one plain tone (`#D9D8D4`, no texture):
  no horizon line. The light: the sun ×1.12, the sky ×0.9, the hemisphere's ground colour `#A9A6A1`, and `lift`, a warm
  light from below (0.32, less with a low sun). **Fast** (App settings, 3D quality): `profileGeo` draws each member as a
  bar as big as its section (the choice rebuilds the view).

### Sun

**6.17.0 changed its terms** (`files-words.md`, "6.17.0"): View layers, Irradiance map, Shadow area, Shadow-free period,
Panels shaded, Annual, Shading by obstruction, Monthly generation*, Scenario: neighbouring building one floor higher.

**The tab was made new in 6.16.0** (`app-guide.md`, "The Sun tab (6.16.0)"): the day's facts, the sun's path, this day, the
year with its range, What if, any date. Below: what it grew from; Play and the annual shade analysis are as described.

- Day and time slider with play, shadows in the 3D view, solar access colours per panel, the shade zone.
- **The trade's terms** (6.14.2, the fifth paper's 4): Solar access on the panels (the switch), Shade zone (was Where a
  taller building shades), the rows **Solar access**, **Shading loss** (% a year), **Generation\*** (units a year),
  **Specific yield\*** (units per kW a year); the sun on the slider "25° high · 151° SSE". The same words on page 1 and
  page 10 of the PDF, on the video's last card and in the message ("Generation: about 4,170 units a year*").
- **Play** (5.3) first glides the camera to the best view, a little higher (about 53° down), so the
  shadows on the roof show; a finger on the view takes over at any time.
- **Annual shade analysis** (6.6; Bharat, 8 Dec 22:15: "on which days it's getting the shade coz i saw they
  were getting shade in december but not in march and may"): a row under the Sun tab's numbers with the
  statement ("Shade between 9 am and 3 pm for about 3.5 months a year", "No shade between 9 am and 3 pm on
  any day of the year"; "Working out every day of the year…" the first time) and a sheet: the statement
  with the periods (gold, or green with no shade), the chart (the months by the hours of the day, 7 am to
  5 pm by the half hour, each cell the share of the panels in shade; the check hours framed; the key: Sun
  below 10°, No shade, Part of the panels in shade, All panels in shade), **By object**: each thing with its
  periods ("10 Feb to 2 Apr, 10 Sep to 31 Oct"), its time of day, the most panels it reaches on a day and
  the longest it stays in a day; a tap sets the Sun tab to its worst day and hour (the day gets a chip of
  its own, "27 Feb") and says, in the worked example, "Mobile tower, 27 Feb, 11:50 am: 6 panels in its
  shade." (the instant with the most panels at once; on a day it reaches all 9); **Possible
  shade: heights not measured**: a thing whose height was counted in floors, by phone or traced (`HOW_ERR`
  300 or more) that would shade the panels only if it is that much taller ("Measure its height"). Worked
  out in the background, in short slices, for the plan as it is (`A.year`, `A.yearNow` in `app.js`), and
  again after a change to the site or the panels. The worked example with the tower: no shade on 21
  December, the tower around noon from 10 Feb to 2 Apr and 10 Sep to 31 Oct.

### Electrical (6.8, `elecui.js`, `engine/elec.js`)
Optional on a plan (Bharat, 9 Dec 18:49: "keep this optional this electrical section", "we decide it according to use
not by the computer ... we are the one who put this not the app"; 22:46: "first let me try and use this electrical
tab"). The plan's menu, This plan, **Electrical layout** switches it on: the tab Electrical shows and opens; off again,
the tab and the PDF page go and what was laid is kept (`plan.elec.on`). The app proposes no place and no route.
- **The tray**: **Parts** as tiles (Inverter, Meter board, Earthing pit 1, 2, 3; under each "Not placed" or "G+1, wall
  1, outside"); **Cables** as rows (DC cable "Table 1 to the DCDB · 2 runs", AC cable "ACDB to the meter board",
  Earthing "Structure to earthing pit 1" and "Inverter to earthing pit 2", LA down conductor "Lightning arrester to
  earthing pit 3"; one DC cable for each table of ours, the LA's when there is an LA), each with "Place its ends",
  "Not laid", "Laying", "Check this cable" or "12.2 m · 32 m to order"; **Cable to order** (DC, AC, LA, Earthing,
  Conduit); **See-through** and **Design PDF: Included / Not included** (laid for the team only).
- **Placing a part**: a tap on a tile not placed (or **Move to another wall** on its card) asks for a tap: the
  inverter and the meter board on a wall of any of our buildings, **Outside face** or **Inside face** (the inside of
  that outer wall, on the floor tapped; See-through switches on); a pit on the ground. A wall part goes 1,500 above
  the floor tapped (kept below the slab, or under the parapet's top on a parapet). Its card: **Model** (the inverter:
  every model of App settings, Inverters, its kind and size; by default the make of App settings for the size of the
  system), **Face**, **Floor** (G to the top storey), **Height above the floor**, **From the corner** (along that
  wall), Move to another wall, Remove (Undo brings it back), and its cables with their state. The DCDB and the ACDB
  hang beside the inverter, left and right as one faces it, 80 from it.
- **Laying a cable**: a tap on a cable row not laid starts it (mode `elec`): its head says from where ("Starts on the
  structure of Table 1"), each tap on the roof, a wall (the face chosen) or the ground adds a point (a tap on a panel
  is the roof under it; on a parapet's top, the roof at its foot; on a parapet's inside face, inside), joined to the
  one before (section 6, "6.8"); the head then says "2 points · 8.4 m so far", or in red why a tap cannot be joined
  ("Below the roof: say how the cable gets inside (Through the wall, or a typed run)."). **Through the wall** (the
  same place on the other face), **Typed run** (a length measured by tape for the next tap: the stairs, a conduit in
  the wall, a false ceiling; dashed on the view), **Flip** (the other square way to the last point), **Undo point**;
  a tap on the end part or **Finish at the DCDB** (or the meter board, the pit) joins the last point to it, if it
  can. **Later** keeps what was laid ("Laying"). A laid cable's card: Route, Cable to order (runs), its way in words
  ("On the structure of Table 1, 4.0 m; across the roof of the house, 3.9 m; up the inside of wall 1, 0.9 m; over
  the parapet of wall 1; down the outside of wall 1, 2.8 m; along the outside of wall 1, 0.4 m."), **Lay again**,
  **Clear the route**.
- **On the view**: the parts as boxes on their walls (the inverter to the size of its model, the boards white, the
  meter board, the pits as covers on the ground); each cable a coloured tube along its runs (DC red, AC blue,
  earthing green, LA copper), dashed where it runs behind a wall or under a roof, and a typed run dashed between its
  ends; a cable not laid a thin grey dashed line from its start to its end; the points tapped while it is laid.
  **See-through**: our buildings as glass, the neighbours fainter. Back ends the placing or the laying.
- Project details says, over the cable lengths, that page 2 takes them from the layout when they are left empty.
- **6.9, the views** (his "what will be better for the cables view"): the tray's **View** row: **See-through**,
  **Inside view**, **Wall view**. **Inside view** (`X.inside`, `SC.storeys`, `insideBuild` in `scene.js`): one storey
  of our house cut open `SC.CUT` (2,100) above its floor, seen from above (the camera at about 69° down over the
  house): the buildings of our house that span that storey drawn again as walls 230 thick with their cut tops dark
  and a floor, the storeys under it whole, everything above taken away (the roof, the parapets, the mumty, the tables,
  the LA, what stands on the roof), the neighbours and the things around faint and casting no shade; the row of
  storeys (G, G+1, ... every storey of our buildings, a mumty's too) under it, "Cut 2,100 above the floor"; it opens
  on the inverter's storey, else the top one. A tap on a wall of the storey is on its inside face (any face that
  shows from inside the outline is inside), so placing a part or laying a cable there puts it inside; a tap on its
  floor is nothing. It is also in the laying tray (by Outside face and Inside face). It ends on any other tab. **Wall
  view** (`X.wallView`, `drawWall`): a sheet with one face of one wall drawn flat, square on, to scale (`EL.onFace`):
  the ground or the roof it stands on, the wall and its parapet, the floor lines named G+1 ..., Roof, the walls it
  meets at its two ends, a gate, each part (the inverter with its DCDB and ACDB, the meter board) with its height above
  its floor and its distance from the end of the wall dimensioned, each run of each cable in its colour with its
  length on this face on a pill, a mark where a cable goes through the wall (a circle with a cross) or over the
  parapet; seen from inside it is drawn mirrored, as one stands in the room; every label is moved until it lies on no
  other; **Close up** (1 m round what is on the face, the default when something is) or **Whole wall**; **‹ Wall n**
  and **Wall n ›**, **Outside** and **Inside**; under it the parts and the cables of that face with their numbers.
  It opens on the inverter's wall, or on a part's or a cable's wall from its card.
- **6.9, a cable picked** (`o.elSel`): drawn bold, the other cables faint and thin with no tag; **Show the route**
  (`X.follow`) frames its whole route from the way the view looks now, and switches See-through on when the cable
  goes inside; **Wall view** on its card opens the wall of its first point on a wall. **Tags**: a pill with the
  cable's colour and its length ("DC 13.7 m", "Earth 16.5 m") at the middle of each laid cable, the same size on the
  screen at any distance (`tagSprite`; none on the flat plan; a tag near another goes higher). **Side by side**: each
  cable has a shift of its own (38 mm a cable, the cables round the middle); each point moves that much across every
  run it ends, so cables on one path lie side by side and every run stays straight and square; a run on a roof or the
  ground sits on it (22 up).
- **6.9, the duct**: a tap on a duct (Add, On the roof, Duct) while laying is a point on it; from the roof to it the
  cable runs square across the roof; from it to a wall inside below, down the duct to 300 under the ceiling of that
  floor, square along the ceiling to the wall, down its inside face. To the outside it asks for the inside face first
  (then Through the wall).
- **6.9, the checks** (`EL.checks`, in `report.issues`, `ref.elec`): **warn** (printed in the design PDF's design
  checks only when the layout's page is in it): "The inverter on wall 1 gets about 5 hours of direct sun between 11 am
  and 4 pm in April. Put a canopy over it, or move it to a wall in shade." (`EL.sunOn`: the 21st of April, May and June,
  every 15 minutes from 11 am to 4 pm, at a point 40 in front of its face, the casters of the shade; more than 1 hour;
  worked out after the shade is counted), "The DC cable (Table 1 to the DCDB) crosses the keep free area. Lay it
  round." (also a gate), "The meter board is on wall 4, where Neighbour 1 stands against it. Move it to a wall that is
  clear."; **notes** for the team: "Electrical layout: place the inverter and earthing pit 2.", a cable that cannot be
  joined, "2 cables not laid yet." A tap on a check in the Check list opens the Electrical tab with the part or the
  cable picked.

### 6.15.1 (in `app-guide.md`)

6.15.1 (the module's back as it is made, Surroundings not entered under the system's numbers, the pill's words) is in
`app-guide.md`.

### 6.16.0 (in `app-guide.md`)

Best position, the Sun map, tables of 4 to 20 panels, Fit check on the empty roof, the Sun tab, the facing by the sun, Column
spacing.

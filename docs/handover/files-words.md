# SuryaX handover: sections 8 and 9, the files and the words to use on the screen

Part of the handover in `docs/handover/`. `CLAUDE.md` is read first and holds the map of all the files and how
to keep them. Kept in the STG project as `claude/roof-planner-handover-files-words.md`.

## 8. Files

| File | What |
|---|---|
| `www/index.html`, `css/` | The one page and its styles (the Arka look: Inter, green `#2E7D32`, gold `#F9B233`). |
| `www/img/` | `stg-logo.svg` (Home and every PDF page, unless App settings, Company holds another logo), `app-icon.png` (128 px, the PDF's credit). |
| `www/js/engine/` | `units`, `geo`, `sun`, `kit`, `profiles` (6.13.0: the sections, codes, weights), `types` (6.13.0: structure types, `toKit`, checks, holes, his two types), `shapefit`, `plan` (blocks, kinds, trees, towers, settings), `solar` (tables, fit), `shade` (6.7: the shadow of a rod), `layout` (auto layout, `fitsHere`), `report` (evaluate, issues, message), `la` (6.7: the lightning arrester), `equip` (6.7: the inverters and their sizes), `elec` (6.8: the Electrical layout: points, joins, lengths, words). |
| `www/js/structui.js`, `www/js/structart.js` | App settings, Structures (`RP.structui`; 6.14: the list, a type's one page (Frame, Steel, Tables, Other), a part (`Q.part`, no drawing), base plate, bolts, a table (`Q.set`: frames, bays, purlin pieces and where they meet, rear bracing), Supplier and name (`Q.basics`), Parts list, New structure type (a copy, `Q.start`), Add a type from a file; 6.13.0's steps, Parts, Frame, Sets, Fixing and holes and Checks pages are gone). `RP.sart`: of its 6.13.0 drawings only `picture` (the column on a type's card, a 3D piece in its coating on a second WebGL context, cached) is used. In `scene.js`: `kitSteel` (6.14: plain shapes, `boxAt`, `stick`, `mergeUV`, `coatMat`, `zinc`). |
| `www/js/scene.js`, `camera.js`, `views.js` | The 3D site (three.js in `vendor/`), the free camera (`CAM.frame`: a box or points fill the view exactly; `CAM.go`; the flat plan through `SC.setFlat`), the best view and the worker's place. 6.7 in `scene.js`: the sky (`makeSky`, `skyTo`), the panels by look (`panelTex`, `lookMats`), the steel by coating, the gate, the LA (`laBuild`) and its shadow line (`laShadow`, `laStrip`, `laQuad`). |
| `www/js/app.js`, `edit.js` | State, undo, flow, settings and their migration; fingers on the view. |
| `www/js/build.js`, `solarui.js`, `sunui.js`, `share.js` | The four tabs and the cards; App settings in parts (`share.js`). |
| `www/js/elecui.js` | 6.8: the Electrical tab: the tray, placing a part, laying a cable (the mode `elec`), the cards of a part and of a cable, the switch of the plan's menu (`X.toggle`), See-through. In `scene.js`: `elecBuild` (the parts, the cables, dashed through walls) and `seeHouse`. 6.9: the View row, Inside view (`X.inside`, `X.storeys`), Wall view (`X.wallView`, `drawWall`), Show the route (`X.follow`), the layout's view for the PDF and the video (`X.pose`). In `scene.js`: `insideBuild`, `SC.storeys`, `SC.CUT`, the tags (`tagSprite`, `SC.elecTags`), the cables side by side and the one picked (`o.elSel`). |
| `www/js/engine/examples.js` | 6.9: the plans of the nine worked examples, in three levels (`RP.examples`); the words are in `guide.js`. 6.14.3: the samples S1 to S8 (`SAMPLES`, their plans) and what each shows (`facts`); their words, the card and the guides with their pictures are in `guide.js`. 6.15.0: the nine new worked examples (`house`, `sixkw`, `free`, `lshape`, `things`, `colony`, `most`, with `tight` and `big`) and the sample site of Home's menu (`showcase`); the plans of 6.9 kept for the samples, the links and the tests. |
| `www/js/draw.js`, `kitui.js`, `doc.js`, `guide.js` | Draw; App settings for panels and inverters (6.4.1: `columnPad` and `adjustText`, the column height adjustment's pad and value for App settings and the Structure sheet; 6.13.0: the kit's screens gone to `structui.js`, `kit()` opens Structures, `twoOffered()` reads the default type); the design document, Project details, the Company sheet with the logo, additional notes; the guide. |
| `www/js/video.js`, `www/js/backup.js` | 6.2: the video of a plan (the shots, the words over the picture, the last card, the making screen, the Video sheet; 6.4: the music); the SuryaX folder (the copies, the first ask, restore). |
| `www/audio/brand-new-beginning.mp3` | 6.4: the last 32 seconds of Brand New Beginning by Öman (Epidemic Sound, ST Green's subscription), from 1:52, 44,100 a second, 192 kbps: the music of the video. Not for any other use. |
| `docs/arka-link-solution.md` | The plan for SuryaX on Arka's database and the Order (PO); steps A, B and C and his step 3 built (6.0 to 6.2); step D, the Order, is not. |
| `docs/structure-types-proposal.md`, `docs/structure-types/`, `docs/prototypes/structures/` | 10 Dec 2026: the proposal of structure types with its 15 screens and their mock-up code; built in 6.13.0 (its section 14). |
| `docs/outline-electrical-solution.md`, `docs/prototypes/` | 9 Dec 2026, proposed, not built: the Roof outline editor, Electrical layout laid by hand, the 3D look, the camera, the UI check; the trials (`sketch.js`, `lay.js`, and `route.js` of the proposal that was dropped, each with a test for node). Not part of the app: the build takes only `www/`. |
| `www/js/arka.js`, `www/js/config.js` | 6.0: the login, the leads, the outbox to Arka, Plans in Arka, Linked lead; 6.2: plans restored from the folder settled with Arka; `config.js` is Arka's address, empty in the repository, written by `tools/build.mjs` from the secrets. |
| `www/js/picture.js`, `tools.js`, `ui.js`, `store.js`, `main.js`, `v4/` | Map picture and Trace, measuring, sheets and number pad (6.4.1: `signed`, a +/− key for a number below zero), storage, start-up and demo links, old plan reader. |
| `android/` | A small Android app showing `www/` with camera, file picker, sharing (`RoofNative.shareFile`; 6.2: `shareFiles` for several files, `openShared`). 6.2: `VideoMaker.java` (frames to MP4), `BackupFolder.java` (Documents/SuryaX), the permissions for the folder in the manifest. 6.4: `SoundTrack.java` (PCM to AAC, then the picture and the sound into one MP4). No libraries. Label under the icon: "SuryaX". Application id `in.stgreenenergy.roofplanner` (kept: a new id would install as a second app). |
| `design/` | The ST Green logo files and the app icon's drawing (`app-icon.py`). |
| `test/blocks.test.js`, `test/v4.test.js`, `test/ui/fingers.cjs` | Engine tests; old engine; finger tests by flow. |
| `web/`, `netlify.toml` | 16 Dec 2026: the customer's design page, a Next.js project hosted on Netlify (the base `web` is set in `netlify.toml`); until 6.15.2 the setup check at `/`. The app's GitHub build ignores both. |
| `test/fit141.test.js` | 6.14.1: the fit check (`misfit`, `settle`), the chajja cut, the duct's sheet at a wall, a mumty inside its parapet, the civil block. The finger flow `build6141` is in `fingers.cjs`. |
| `test/types142.test.js` | 6.14.2: the column distances, a table's parts list, where each number comes from, a blank type, the 4-panel table and settings version 14, a wall with a neighbour against it, the tank's name, no old word. The finger flow `build6142` is in `fingers.cjs`. |
| `test/samples143.test.js` | 6.14.3: a building over the walls below on a chajja edge, the eight samples and what each shows, the 4-panel table in a mix. The finger flow `build6143` is in `fingers.cjs`. |
| `www/js/sunmap.js` | 6.16.0: the Sun map (colours, key, the best position marked, `take`), the sun's path on the view and in the video (`RP.sunmap`; the drawing itself is in `scene.js`: `setSunMap`, `setSunPath`, `setPathSun`). |
| `test/engine160.test.js` | 6.16.0: the sun against the Almanac, the half cells and the wiring, the units and their range, What if, the tables of 4 to 20 panels, the best position. The finger flow `build6160` is in `fingers.cjs`. |
| `test/examples150.test.js` | 6.15.0: the nine worked examples as the app lays them out and what each shows, 25 kW with no table shading another, the sample site of Home's menu. The finger flow `build615` (the look, the gathered pictures, Fast, the examples, the sample site) is in `fingers.cjs`. |
| `docs/fixes-plan-proposal.md`, `docs/flow-pdf-proposal.md`, `docs/critic-proposal.md`, `docs/build-notes.md` | 15 and 16 Dec 2026: the fifth, sixth and seventh paper (his test of 6.14.0 traced; the flow, the PDF and the approval; the app walked through as a critic, samples and guides) and the build notes of the versions 6.14.1 to 6.17.0. 6.14.1 is built; the rest waits for his word, version by version. |
| `docs/ui-redesign-proposal.md`, `docs/ui-redesign/`, `docs/prototypes/ui-redesign/` | 22 Dec 2026, the eighth paper, proposed, not built: the UI and UX redesign (a standard for words and screens, Layout without commands, Layout options and Size comparison by result, the tray that lowers, the measurement run, Home and company settings, a table of terms), its eight boards, and the trials that drew them over the app's own page (`numbers.js`, `measure.cjs`, `mock.js`, `run.cjs`, `boards.py`, `words.py`). The same boards are the canvas "SuryaX UI redesign proposal". |
| `docs/solar-training-proposal.md`, `docs/ui-redesign/board-9` to `board-13`, `docs/prototypes/solar-library/` | 23 Dec 2026, the ninth paper, proposed, not built: the rule of Auto layout without steel, the Solar tab whole, the icons, Training with nine sample plans and six guides. Trials: `rule.js`, `plans.js` with `plans-run.js` and `plans.json`, `lineup.js`, `icons.js`, `icons-now.cjs`, `icons-try.cjs`, `mock.js`, `run.cjs`, `sheets.cjs`, `boards.py`, `symbols.txt`. |
| `docs/models-proposal.md`, `docs/models/`, `docs/prototypes/models/` | 23 Dec 2026, the tenth paper, proposed, not built: every model as build 143 draws it, the new tree, palm, water heater, dish, AC guard, pole and road tried on the app's scene, what more can be done. Trials: `models.js`, `run.cjs`, `boards.py`. |
| `test/layout170.test.js`, `docs/handover/app-redesign.md` | 6.17.0: the tests of the layout rule, the locked tables, a size that does not fit, the size that follows the tables. The finger flow `build6170` is in `fingers.cjs`. `app-redesign.md`: the screens of the redesign as built, 6.17.0 to 6.17.5. |
| `www/js/icons.js`, `tools/icons.mjs` | 6.17.1: the icons (`RP.icons`), made by the script from Material Symbols Rounded, weight 500 (the npm package `@material-symbols/svg-500`), with eight trade icons drawn in the script. Not edited by hand: an icon is added in `SET` or `TRADE` of the script. |
| `www/js/thumbs.js` | 6.17.1: the picture of each kind of object, drawn by the app from its own 3D models and kept (`RP.thumbs`; the drawing is `SC.thumbOf` in `scene.js`). |
| `www/licences/` | 6.17.1: `apache-2.0.txt` (Material Symbols) and `mit-three.txt` (three.js), shown in App settings, Open-source licences. |
| `test/words171.test.js` | 6.17.1: the standard for words as a test: every text of `www/js` against 56 rules; the named terms on the screens. `WORDS=1` prints what fails. |
| `docs/prototypes/words/` | 6.17.1: `changes-6.17.1.txt`, every changed text as it was and as it is (464 entries); `apply.cjs` applies them, checks them (`check`), finds a text a test still holds (`tests`) and writes the tables for his reading (`md`: `docs/handover/words-6.17.1.md`, `words-6.17.1-2.md`). |
| `test/models172.test.js` | 6.17.2: what the plan keeps for the models (the wall colour, what adjoins each wall) and that neither changes the plan's result. The finger flow `build6172` is in `fingers.cjs`. The models themselves are in `scene.js` (`leafy`, `palmFronds`, `heater`, `dishModel`, `acGuard`, `roadGroup`, `wallsOf`). |

## 9. Words to use on the screen

Fit check, margin, set, joined, Panel models, Equipment, Clearances, overhang, Auto layout, Remove panels,
Rotate 180°, Existing panels, House facing, Per wall, Projection, Column positions, Design PDF, Project
details, Empty places on a set, Panels and structure, Placing the panels, Additional notes, Notes and
approval page, Structure layout plan, Design done by, Client signature, Share the approval sheet, App
settings, Company, ST Green ID. 6.1 (professional terms, 7 Dec): Log in, Forgot password?, Send request,
Select lead, Continue without a lead, Linked lead, Link to lead, Change lead, Synced with Arka, Sync
pending, Sync failed, Retry sync, Not linked, Plans in Arka, Restore plans from Arka, Download all, Update
available, Design PDF, Use SuryaX (the right in Arka), Project Coordinator (Rajkumar's role). 6.2: Video,
Making the video, Share video, Share with the design PDF, Design PDF and video, Play, Make again, Backup
folder, Allow file access, Restore plans from the folder, Plans found on this phone. 6.3: Add or remove panels,
Set (with "6 places"), Panel height, low · high, Projection, Floor level, Height above the floor, Railing, Slab,
From the corner, Board length, Board height, Height to the board, Legs, Diameter, Press Back again to close
the plan. 6.3.1: Floor (of a chajja), Height above the floor, Key plan, "Wall 1 of Neighbour 2". 6.3.2:
Generation, Units a month, Units a year, Units a day, Lowest month to best month, Best months, Lowest months,
Generation month by month, Measurement tolerance, Floor height of this plan, Floor height of the house,
Same as the plan, "this building only", Change, Existing panels · shade only, Existing 1, "On the mumty of
Neighbour 2", Worked example, Sample site, Not saved, Save as a new plan, This example, The sketch and the
steps, All worked examples, Try the outputs, This plan, Make a copy, Delete this plan, Plans, Learn,
"5 to fill", "3 of 5 done", Press Back again to close the example. On page 2 SolarSquare's own row names (Client Name, Overhang Possibility,
Additional Note and the rest). For the Arka link: Requirement, Quote, Roof design, Order (printed as the
PO), Order specification, Order revision, Job. Not: what fits, play, table size, panels we fit, glass,
place again, leave out, their panels, TSM view, Settings inside a plan; and not the 6.0 words Pick the lead,
Lead in Arka, Send to Arka now, Not sent, Not saved in Arka, Bring, Choose your password; and not (6.3)
Remove panels, Set (places), Size (of a round block), Lift (of a hoarding, a balcony or a chajja); and not
(6.3.2) Open the sample site, Floor height here, "Floor height, this plan". 6.4: Column lengths, Columns (a
heading), "Civil block round the foot of each column", Columns in civil blocks (page 7's key), Design PDF and
video, Video music, No music, Adding the music, "Music: Brand New Beginning · Öman"; not "Civil block under
each column", not "on a civil block". 6.4.1: Column height adjustment, None, +150 mm, −150 mm (a minus
sign), +/−, "longer or shorter than the kit's", "The columns are 150 shorter than the kit's"; not Extra
column height (6.4's name, before the columns could be shorter). 6.5: This system, "2 tables · manual
layout", Add table, In free space, Structure set, Join two sets, Panels, "5 on 6 places", Add or remove,
Column height, Standard, "+150 mm, this table", "+150 mm, as the system", Same as the system, Panel height,
Columns and civil blocks, Civil block height, Increase column height by 100 mm, Move to free space, Manual
layout, Auto layout, Keep the manual layout, Replace the manual layout?, "10 of 11 panels placed", "12 panels
placed; 6 needed for 3 kW.", "columns 300 mm longer than standard", House position, Locked, Can be moved,
"The house is locked in place.", Distance from our house, Direction from our house, from north, Use the
phone's compass, Type the degrees, Against the mumty, "The AC overlaps the mumty. Move it clear."; not
Column positions (now Columns and civil blocks), Set (the card's row is Structure set), "Fits with columns
+150 on this table", "columns −150 mm" on the PDF, Gap to wall for a thing around the house. 6.6: Annual
shade analysis, "Shade between 9 am and 3 pm for about 3 months a year", "No shade between 9 am and 3 pm on
any day of the year", "Working out every day of the year…", Checked hours, Sun below 10°, No shade, Part of
the panels in shade, All panels in shade, By object, Period of the year, Time of day, Panels, Longest a day,
"And 2 more, each with less shade.", Possible shade, Measure its height, Generation (a page), Days with
shade in a year, Generation lost to shade in a year*, "Some shade 9 am to 3 pm: early Nov to early Feb",
"Column height 1,800 mm (front) and 2,400 mm (back)", "This table: +150 mm", "System: +150 mm", Measuring
around the house, On site, "Stand here: the middle of the roof", How to measure, "Direction of the mobile
tower", 2 kW set, Offered, Not offered; not "columns 300 mm longer than standard" (his word, 9 Dec: "use proper
terms"), "+150 mm, this table", "+150 mm, as the system", "If the panels are clear on this day they are clear
all year", "From the outside of our wall to the middle of the tower". 6.6.1: Annual shade analysis (a page of
the PDF), Design checks, "Design checks, continued", "Design checks, 1 of 4"; not Generation as a page of
the PDF (6.6.0; the app's Generation sheet keeps its name). 6.6.2: "Add or remove panels ›" (on the Panels
cell), "7 on 8 places", Set the system size to 6 panels, "Sets: 3 kW, 4 kW, 5 kW.", "To move a panel, take it
off and tap the + where it should go."; not a bare "Add or remove" in small grey under a number. 6.7: Lightning
arrester, LA (on tiles and in short lines), Add LA, Mounting, On a purlin end, On a pillar, Height (1 m, 2 m, 3 m),
Position, Move to another purlin end, "Table 1, top purlin, west end", Pillar height, Level with the panels, From
wall, Tip above the roof, "Lightning arrester removed. Undo brings it back.", "Only the thin shadow line of the
lightning arrester", Gate, Double gate, Single door gate, Type, Width, From the corner, Inverters, On-grid,
Hybrid, "default Havells", Size to measure, "Look, as in the 3D view", Frame (Silver, Black), Between the cells
(Clear glass, White backsheet, Black backsheet), Cells (TOPCon, HJT); not lightning rod, LA pole, earth rod (an
earthing pit is another part, 6.8). 6.8: Electrical layout, Electrical (the tab), Parts, Inverter, DCDB, ACDB, Meter
board, Earthing pit 1, Not placed, Place the inverter, Tap the wall where it hangs, Outside face, Inside face, Model,
Face, Floor, Height above the floor, From the corner, Move to another wall, Remove, Cables, DC cable, AC cable,
Earthing, LA down conductor, "Table 1 to the DCDB", "ACDB to the meter board", "2 runs", Place its ends, Not laid,
Laying, Check this cable, Through the wall, Typed run, Flip, Undo point, Finish at the DCDB, Later, Route, Cable to
order, Lay again, Clear the route, See-through, Included, Not included, "Down the outside of wall 1", "over the
parapet of wall 1", "across the roof of the house", "Below the roof: say how the cable gets inside"; not wire, wiring
path, route suggested, auto route, Send to the PDF. 6.9: View, Inside view, "Cut 2,100 above the floor", Wall view,
"Seen from inside", "Seen from outside", Close up, Whole wall, "‹ Wall 1", "Wall 3 ›", Outside, Inside, "m on this
face", "from the end at wall 1", Through, Over, Show the route, "DC 13.7 m", "down the duct", "along the ceiling of
G+1", Electrical layout (a part of App settings), On new plans, "Cable to order: extra", "Cable to order: at each end",
"crosses the keep free area. Lay it round.", "where Neighbour 1 stands against it", "Put a canopy over it, or move it
to a wall in shade.", Cable lengths (in the message), Easy, Medium, Tough and big, Worked examples; not cutaway, X-ray,
section view, elevation (the drawing is Wall view), auto route. 6.10: "Close, or a tap on corner 1 (ringed in gold), works
out the last wall.", "Shape closed. Every wall is as typed.", "Walls 1 and 3 differ by 100 mm, so the outline does not come
back to corner 1. Check the lengths.", Door, "Door of the mumty", "Wall, and the way it faces", "Wall 1 · S", From the
corner, Width, Opens, Out onto the roof, Into the mumty, "Hinges, as you face the door from the roof", Left, Right, "The door
opens clear of everything on the roof.", "The door of the mumty cannot open fully: ...", "stands in its swing", "Move the
door (the mumty, Door) or what is in the way."; not gate (for the mumty's door), swing area, door clash. 6.11: Outline,
Edit corners, Redraw outline, "Rectangle · 4 walls · 96.0 m²", Roof edge, Edit walls, "Roof edge, house", Parapet, Railing,
None, "faces E", "1 course of brick · 100", "2 courses · 200", Thickness, "Height, from the roof", Base wall under it, Steel
bars, Steel pipes, Sections of another height, Add a section, "Section of the roof edge", Remove this section, No edge on
any wall, FRONT, Roof finish, Terrace tiles, Terracotta tiles, Mosaic chips, Plain concrete, Diameter, "typical: measure
it", Air vent pipe, Beside the tank, Pipe, Gap from the tank, Side, Top, Cowl, Bend, Open, Place the pipe by a tap,
Clearances, "Steel over the lid", "Civil block to a tank or pipe", Type, On posts, Fixed to a wall, "posts on the open side",
Fix to the nearest wall, Sheet, Tin, Polycarbonate, Bamboo, "Height at the wall", "Height, high side", Slope, Slopes toward,
Projection, Posts, Shade over the duct, Overhang, Cover on the opening, Start over, Redraw the house outline, Clear the roof,
Clear the whole site, Plans by lead, Plans not linked to a lead, "3 plans", New plan, Plan name, "Option 2", "Another option
for the same customer"; not raised part (a section can be lower), air pipe, vent, roof boundary, Shape and Draw (the chips),
"(copy)" in a customer's name, standalone plan. 6.13.0:
Equipment, Design rules, This phone, Structures, Prefabricated kits, Site-cut, Supplier, Structure type, Ready, Draft,
Default, "Draft · 2 to fix", Basics, How it is built, Parts, Frame, Sets, Fixing and holes, Checks, Parts list and weight,
Make it the default for new plans, Copy as new, Share as file, Delete this type, Add a type from a file, New structure type,
Copy a type, Start from the usual sizes, Short name of the supplier, Coating of the columns and rafters, Hot dip galvanised,
ZAM (zinc, aluminium, magnesium), Galvalume, Pre-galvanised, Aluminium, Painted mild steel, Column depth, Numbers taken from,
Supplier's drawing, Purchase invoice, Measured on the parts, Supplier's datasheet, Column, Rafter, Purlin, Purlin line,
Side bracing, Rear bracing, Base plate and anchors, Bolts, Profile, Lipped C channel, Plain C channel, Hat section (omega),
Angle, Square tube, Rectangular tube, Strut channel, Z section, "Section code, as on the invoice", Read the code, "Sizes, mm,
outside", Depth, Flange width, Lip, Thickness, Height, Top width, Width at the foot of the sides, "Bottom flange, each side",
Lips turned, Up, Down, No lips, Inside bend radius, Coating, Weight, "kg/m", These sizes are right, "Bolted to the side of
the column top", "On a cap plate on the column top", Each purlin line its own profile, Bolts through the panel frame, Mid
and end clamps, One diagonal a bay, Cross (X) in each bay, None, Foot of a column, Plate anchored to the roof, Plate on top
of a civil pedestal, Anchors a plate, Chemical anchors, Expansion anchors, J bolts cast in the block, Frame bolts, Panel
bolts, Material, SS 304, Front column, Back column, "Column spacing, front to back", Rafter length, Rafter before the front
column, Rafter top above the column top, Purlin lines, Bay, Piece, Lap of two purlins, Offered in plans, On trial, Used alone
only, Add a set, "Purlin pieces and their holes", Rafter bolts, Panel bolts, Punched at the factory, Punched for panels, Hole
in from the side of a panel, Every part has its sizes and coating, Structure type (in a plan), Apply the type as it is now,
Foot of the columns, Anchored to the roof, On a pedestal, Civil pedestal, "order purlins punched for them, or drill the holes
on site"; 22:40: "Holes of the 3,050 purlin", "From its end that laps", "From either end", Worked out, Measured, "Measured,
1 off", Save the holes, Use the worked-out holes, "holes measured", "Panels are bolted in the lap of the two pieces",
"As measured: 2 panel bolts with no hole under them, marked red: drill on site, or ask the supplier", Holes as measured on
the purlins, "Not where the panels are", Civil block of new plans, Along the table, Front to back; not kit template, model, config, preset, material (for the type), omega bracket, leg (for a kit's column), plate
holes (for the panel bolt holes: Bharat says "plates" for panels).

6.13.1 (11 Dec): **Duct**, **Duct height** ("its wall, above the roof", "flush with the roof"), **Shade over the duct**,
**Sheet**, **Shade height** ("high side, above the roof", "raised to clear the duct"), **Shade slope** ("low side 651
high"), **Low side toward** ("Wall 3 · S"), **Shade overhang** ("past the duct"); **Tank**, **Tank height**, **On a
stand**, **Air vent pipe**, **Pipe height**, **Pipe size** ("PVC, outside"), **Toward** ("Wall 4 · W"), **Clearances**,
"To the structure", "No room there: the pipe would stand in a wall or in something on the roof.", "The pipe stands on the
roof, inside the parapet and clear of other things. Tap there."; **Wall 1** ... on the 3D. Not Kerb (for the duct's
wall), not Side with compass points alone (a side is named by the wall it faces).

**6.14.0**: **Inside length**, **Inside width** (a roof typed inside its parapet; pads "Inside the parapet, from wall to
wall."), "90.1 m² inside", "From the tape, inside the parapet.", "The roof inside the parapet, wall to wall." (New plan),
"Inside the parapet." (Draw); **Stands on**, **The wall**, **The chajja edge**, "On the chajja edge · wall 1", "Column F1
is on the chajja of wall 1, 300 mm past the wall below it: a cantilever"; tables by panels: **6-panel table (2 × 3)**,
**8-panel table (2 × 4)**, **10-panel table (2 × 5)**, **4-panel table (2 × 2)** (on trial), **12-panel table (two 6-panel
sets joined)**, "6-panel" over "2 × 3" on the set chooser, "8-panel + 6-panel", "Tables of 6, 8, 10 panels", "panels a
table", "Tap a table that fits to place it."; the type's page: **Frame** ("one frame from the side"), **Steel** ("section ·
coating"), **Tables** ("named by their panels"), **Other**, **Rafter before the front column**, **Purlin line 1**,
**Side bracing, down the back column**, **Side bracing, along the rafter**, **Panels fixed by**, **Foot of a column**,
**Supplier and name**, **Add a table**, **Apply to this plan**, **Share**, **To put right**, "Not on the PM Surya Ghar list
of structure materials (hot dip galvanised, ZAM, aluminium). For information."; a table's page: **Frames**, **Bay 1**,
**Purlins** ("on each of the four lines"), **Pieces on a line** (One piece, 2 pieces), **Piece 1**, **Where two pieces
meet**, **One piece**, **Lapped over a frame**, **Spliced, end to end**, **Delete this table**, "Purlin line 5,950, 725
past each end frame." Not "kW set", "3 kW table" for a table (the system keeps kW), not Draft or Ready, not "Sets" for a
type's tables.

**6.14.1** (things stay on the roof): in a pad, in red: "At most 975: wall 2", "At least 1,200: the tank on it", "Does
not fit turned 45°: wall 3"; on a label while a finger drags: "stops at wall 3", "Stops at wall 2", "45° does not fit:
wall 3"; a card's head in red: "425 mm past wall 2 of the house", "In the place of the mumty", with the button **Move
inside**; the checks: "The AC stands 425 mm past wall 2 of the house. Move it inside."; the Check list: **Everything on
the roof stands inside it**; Copy with no room: "No free place on House for a copy of the duct."; a tank made larger
by its Litres where it has no room: "A tank of 2000 litres does not fit here: wall 2. Move the tank first."; a mumty with a
parapet: **Inside length**, **Inside width**, **Walls, length**, **Walls, width** ("From the tape, outside the walls. The
roof inside the parapet is worked out: 300 less."); a wall mark is its number alone (1, 2, 3), never the word on the
view. In a title or a sentence a name is in small letters but **AC** and the **L** of litres stay ("Length of the AC").
Not "goes over the edge", not "in the room of" on the screen, not "theirs" for a thing of ours.

**6.14.2** (cards, structures, settings; the fifth paper's 4): **Solar access** (was Sun score; on the panels, the
Sun tab's switch), **Shading loss** (was Shade loss in a year and Generation lost to shade in a year*), **Generation\***
with "units a year" (was Units a year\*), Generation a day\*, **Specific yield\*** ("units per kW a year"), **Shade zone**
(was Where a taller building shades), "25° high · 151° SSE" (was "25° up, SSE"). Cards: **Size**, **Position**, **More**,
**Turned** ("Square", "+12°"), **Roof inside the parapet**, **Walls**, **Top of the mumty**, **Roof edge and chajja**,
"opens onto the roof, hinges left", **Opening length**, **Opening width**, **Place the pipe** ("By a tap"), **Fix to the
nearest wall**, "the tank 1,000 L"; the Add sheet is **Add**; "Tap a thing to pick it. Hold a thing to move it.". App
settings: **What we fit**, **A new plan starts with**, **Defaults for new plans**, **Design rules**, **Documents**,
**This phone**, **Structure types**, **Clearances**. Structures: **Complete. To measure: ...**, **To fill: ...**,
**Parts list** ("22 steel parts · 6 base plates · 24 anchors · 94 bolts"), **Column distances**, **Front to back**,
**Front to front**, **Back to back** ("Follows"), **Diagonal** ("Worked out", "Measured 3,599: 15 longer"), "Tilt 12.53°,
the glass 1,690 to 2,740 mm above the roof", the sources **Measured**, **Supplier's drawing**, **Invoice**, **Read from a
photo**, **Owner's word**, **Assumed** (on a cell: Drawing, Photo), "Source: Read from a photo · Change", **Blank type**,
**Copy of ASK 150 Hot dip**, **From a file**, **Share the parts list**, **As a message**, **As a page**, **Concrete for
the blocks**. Not: Sun score, Units a year\* as a label, "° up", Where a taller building shades, Equipment, Buildings
(a part of App settings), Add a block, "Hold a block", Tank height (the tank's Height).

**6.14.3** (samples and guides): How to use: **Guides**, **Samples: questions the app answers**, **Worked examples**; a
sample in the top bar **Sample** ("S1 · Clear in December, shaded in March · Not saved"); its card: the question in
quotes, **The answer**, **Where to look**, "Working it out on this plan…", "A sample is not saved: change anything in it.
Its menu (the three dots) brings this card back."; its menu: **This sample**, **The question and the answer**, **All
samples**. The guides by their titles (**Your first plan in ten minutes**, **Measure once: the order of the tape**,
**Heights without a ladder**, **The facing: why five degrees matter**, **Reading the shade result**, **When it does not
fit**). A building on the chajja: "400 mm on the chajja of wall 1 of the house, past the wall below", "the chajja of wall
1" in a pad, "a building stands over the walls. Move it first." Not: H1 to H6 on the screen (the guides carry no
numbers), "case" (the samples' kind in the code only).

**6.15.0** (the look, the examples, the sample site): an example's sheet **What the app does here**, then **The sketch from
the site** and **In the app**; the titles **A usual house: 3 kW in five minutes**, **6 kW: the app picks the table**,
**Keep the roof usable**, **An L roof with a slanted wall**, **A roof full of things**, **A crowded colony: shade from every
side**, **25 kW on a school roof**; the guide Your first plan's button **Open this plan**. Not: a version number in an
example's words, "Maximum" for a size the app chose (it is the chip's name only), "white model" or "massing" on the screen
(the look has no name in the app).

**6.15.1** (his word of 17 Dec, 22:46: "some terms in some places of app still sounds like ai terms use proper
professional terms"). Every screen read again; the words now:

| Not | But |
|---|---|
| Our house, Our roof, Our panels, our wall | The house, the roof, Proposed panels, the wall of the house |
| Around, Around the roof, Around: nothing yet | Surroundings, Surroundings: none added, Surroundings: no taller structures nearby |
| Other thing, Something on the site, a thing, things | Other object, An object on the site, Rooftop objects |
| Picture, Map picture, Start from a map picture | Satellite image, Start from a satellite image, Image scaled |
| Exact south, Along the walls | True south, Parallel to the walls |
| Check list | Checklist |
| No shade 9 to 3, 21 Dec | Shadow-free 9 am to 3 pm, 21 Dec; "3 panels shaded, 21 Dec" |
| Working out ..., Counting…, Placing…, Looking for free space on | Calculating ..., Placing panels…, Finding free space on |
| Steel, worked out from the sizes; Not worked out for this design | Steel, calculated from the sizes; Not calculated for this design |
| Auto lift over rooms | Raise over rooms automatically |
| Distance from our house, Direction from our house, Gap to our wall | Distance from the house, Direction from the house, Gap to wall N |
| Height above our roof (mm), Gap to our house (mm) | Height above the roof (mm), Gap to the house (mm) |
| Walls of the house taped, not taped yet | Walls of the house measured, not measured yet |
| What we fit, A new plan starts with, This phone (App settings) | Equipment, Defaults, Device |
| The model and the wattage a new plan starts with (and the like) | Default panel model and wattage, Default structure type, Default on-grid and hybrid inverters |
| Your rooftop solar plan from ST Green Energy | Your rooftop solar design from ST Green Energy |
| Measured by our expert | Site survey by (name), ST Green Energy |
| How to use: Learn, Five steps and worked examples | Workflow, guides and sample designs |
| Samples: questions the app answers, The question and the answer, The answer, Where to look, All samples | Sample designs, Question and result, Result, Where to check, All sample designs |
| What the app does here, The sketch from the site, The sketch and the steps, Then, in the app | Features shown, Site sketch, Site sketch and steps, In the app |
| Your first plan in ten minutes; Measure once: the order of the tape; Heights without a ladder; The facing: why five degrees matter; Reading the shade result; When it does not fit | First design, step by step; Site measurement sequence; Measuring heights; Building orientation; Reading the shadow analysis; When the system does not fit |
| The ways out, Why it matters, What to tell the customer, Three results, How far each can be off | Options, in order; Effect on the shadow analysis; Explaining it to the customer; The three results; Tolerance used in the calculations |
| A usual house: 3 kW in five minutes; 6 kW: the app picks the table; Keep the roof usable; An L roof with a slanted wall; A roof full of things; A tight roof: what fits; A crowded colony: shade from every side; 10 kW on two roofs | Standard house, 3 kW; 6 kW: table chosen by panel wattage; Elevated table over a usable area; L-shaped roof with an angled wall; Roof with many obstructions; Narrow roof: fit check; Dense colony: shading from all sides; 10 kW on two roof levels |
| Sample S4: will 8 fit; S5: no free roof; S8: two roofs; Raise it or move it; Over the mumty; Beside an old plant | Sample S4: six or eight panels; S5: no free roof area; S8: two roof levels; Raise or move the table; Elevated over the mumty; Beside an existing plant |
| Open this plan, A finished plan to look round. Not saved. | Open the sample plan, A complete sample design. Not saved. |
| Show it, Hide it, Take it away, Use it, Close it, Not sure, That does not work out | Show, Hide, Remove, Use, Close outline, Uncertain, Reading not valid |
| The top came out below the bottom. Aim again. | The top reading is below the bottom reading. Aim again. |
| Approximate is fine. Set exact degrees later on the house card. | A chip is within 22.5° and stays in To measure until the facing is taken with the compass or typed on the house card. |

New words: **Before you share**, **N numbers not measured**, **Sharing is not blocked**, **Ready to share**, **Draft**,
**Measured**, **Approved**, **Changed after approval**, **To measure** (rows: Height of, Size of, Position of, Gap from
... to the house, Distance and direction of, Walls ... of the house, House facing, Surroundings; how: counted floors,
by phone, placed by hand, traced on the image, approximate direction, within 22.5°, default position, standard for its
capacity, not measured, not entered; what it changes: can put N panels in shade on 21 December, affects every shadow,
affects the fit, affects the shading), **To review**, **The six steps of the plan** (Roof, On the roof, Surroundings,
Panels, Check, Share), **N of 6 done**, **Next: ...**, **Fix: ...**, **Guide mode**, **Quick start: by questions**
("Step 3 of 7", **Parapet height (mm)**, **Rooftop objects (select all present)**, "Wall 2 · E: adjoining site", **Open
plot**, **Road**, **Building**, **Maximum capacity**, "placed for the best solar access"), **Neighbouring building**,
**No taller structures nearby**, **Surroundings not entered**, **Adjoining**, **Not adjoining**, "Lane, approximate",
"Road, approximate", **Standard size**, "Outside the usual range for ...: ... Entered in feet?", **Keep 2,500 mm**,
**Re-enter**, "Next: Width" on the pad and **Next** on its key, **Design page address**, **Open the address**, **Send**,
**This plan**, **Other**. Not: Around, things, our house or our roof on the screen, Nothing taller around, Apart,
Touching, Change (on the unusual number), Then: (on the pad), Largest that fits, what stands there. Equipment is a group
of App settings again (6.14.2's Not was about a part of that name); the group names are Claude's (open point 340).

### 6.16.0 (his word of 22 Dec: "don't use my terms use proper terms 'front to back and front to front or back to back and diagonal'")

| Before | Now |
|---|---|
| Front to back (of a structure) | **Frame span** (front column to rear column, centre to centre) |
| Front to front; back to back | **Bay spacing** (frame to frame; the same between the rear columns). One number a bay: "Bay spacing, bay 2", **Each bay on its own** |
| Column distances | **Column spacing** |
| Back column, back row, B1, B2 | **Rear column**, rear row, **R1, R2** (F1, F2 stay for the front); **Rear block** |
| Structure set (on a table's card), Join two sets | **Table size**: 4-panel to 20-panel; **Sets joined by their purlins**; "One set", "Two 8-panel sets" |
| Move to free space; In free space | **Move to the best position**; **In the best free place** |
| Auto layout, Fit check | with **Best position** before them; in Fit check **Empty roof**, **Beside the table placed** |
| Sets: "12-panel (two 6-panel sets joined) + 8-panel"; "2 × 6-panel" | "12 + 8 panels"; "6 + 6 panels", and under it "2 separate tables, joined from sets of 6 + 6" |
| Material (a cell of Solar) | **Structure type** |

New words: **Best position**, "Table 1 is in the best position", "Generation from ... to ... units a year*"; **Sun map**, "Solar
access at panel height", "Tap Best position to move the table"; **Sun path**; **Calculation**, **Tilt and facing**; **Date**,
**Solar noon**, **Daylight**, **On the view**, **This day**, **Shade free**, **Panels that get shade**, **Average day in
December***; "The ranges: 2 heights are not measured yet"; **What if a neighbour builds a floor**, "One floor more"; **By the
sun, from a shadow**; **Civil block positions** (a page of the PDF); **Sun path in the video**, Shown, Not shown. "Table size"
is on the screen again: since 6.14 a table is named by its panels, which it was not when the word was dropped (5.1.1).
Not: front to back, front to front, back to back, back column, Column distances, free space.

### 6.17.0 (the eighth paper, section 6; the ninth paper, section 3; his word of 22 Dec, 22:32: "no ai slop terms proper terms professional all over the ui")

The standard (the eighth paper, section 2): a label is a noun of the trade; a status is a number with its unit, not a
sentence; no paragraph in a tray; a message that leaves after 2.6 s states no condition.

| Was | Now |
|---|---|
| Best position (button, chip, the Sun map's mark) | **Optimise** (the command, only with a gain); **Optimised position** (the mark); "Auto · optimised" (the state) |
| Auto layout (button); This system: 1 table · auto layout, manual layout | The **Layout** cell: **Auto**, **Selected**, **Manual** (with a lock), "10 of 11 panels placed", "Table 2 does not fit", "No table placed"; **Options** |
| Manual layout? Auto layout, Keep the manual layout | None. Only: "Release Table 1?", "Table 1 is locked with 8 panels. This size takes 4 panels.", **Release and lay out**, Cancel |
| Sets (cell and sheet); Automatic | **Layout options**: Current, Alternatives, Auto, "2 tables · 8 + 4 panels", "1 table · 12 panels (8 + 4)", "Shadow-free, 21 Dec", "2 panels shaded, 21 Dec", "1 empty slot · 10 columns · 233 kg steel" |
| Other (chip), System size (a list of In kW, Number of panels) | **Compare**: **Size comparison**, "Does not fit · space for 10 of 14 panels", **Custom size**: kW, Number of panels |
| 2 kW ... 10 kW, Maximum (chips) | **System size, kW**: 2 3 4 5 6 8 10 **Max**; "System size · 5.8 kW · 10 panels" for a custom size |
| Fit check; Empty roof, Beside the table placed; Facing 180° S | **Sizes that fit** (the link), **Table sizes that fit** (the sheet); With the tables placed, Empty roof; **Azimuth 180° S**; "Fits · margin 650 × 1,800" |
| Add table, In the best free place | **Add table** (the last row of the tables) |
| places | **slots**: "3 of 4", "8 of 8 slots", "1 empty slot" |
| Structure and Structure type (two cells); Steel | **Structure** (one cell: the type, "Prefabricated kit" under it) |
| Facing (cell) | **Orientation**: Parallel to walls, True south, "Azimuth 180°" |
| Wall gap | **Parapet clearance**: "This plan", "Default" |
| kW (the result) | **kWp**, two decimals |
| Units a year* (a table's head, on the boards) | **Generation\*** as a head; "units a year*" under a number |
| Finding the best position; Placing the panels | **Optimising position**; **Calculating layout**; "Calculating layout options", "Calculating size comparison", "Calculating alternatives" |
| Only 10 of 14 panels fit with the kit tables. (a message) | "10 of 14 panels placed" (the Layout cell) |
| Surroundings not entered: ... (a gold note) | The row **Surroundings**: "Not entered · open site assumed", **Enter** |
| Tap a panel to take it off. Tap + on an empty place to put a panel there. | "Tap a panel to remove it. Tap + on an empty slot to add one." |
| Hold the table and slide to move it. The round handle turns it. | "Press and hold to move. Drag the handle to rotate." |
| Undo brings it back; Use Undo to restore | "Undo to restore." |
| Units, lowest month to best month; Best months; Lowest months | Monthly generation, minimum to maximum; **Peak months**; **Minimum months** |
| On the view; Sun map; Shade zone | **View layers**; **Irradiance map**; **Shadow area** |
| 30° high · 144° SE | "30° elevation · azimuth 144° SE" |
| This day · 21 Dec, 9 am to 3 pm | "21 Dec, 9 am to 3 pm" |
| Shade free; Panels that get shade; No panel in shade | **Shadow-free period**; **Panels shaded**; "No panels shaded" |
| Average day in December* | "Average daily generation, December*" |
| The year; Month by month*; Lowest ..., best ... | **Annual**; **Monthly generation\***; "Minimum ..., maximum ..." |
| Shade by object; Nothing shades the panels; A thin shadow line | **Shading by obstruction**; "No shading"; "Thin shadow line" |
| What if a neighbour builds a floor | **Scenario: neighbouring building one floor higher** |
| The shade is being counted. Try again in a moment. | "Shadow analysis in progress." |
| of the year's units | "of annual generation" |

New words: **Position** (a table's card: "Auto · optimised", "Manual · placed manually", "Locked · own settings",
"Does not fit"), **Unlock**, **Set 5.8 kW**, "shadow-free alternative", "1 table locked", "1 more shaded, 21 Dec",
**Design parameters**, "*Estimate".
Not on a screen: Auto layout, Best position, Fit check, Sets, Other, Wall gap, Facing (as a label), places, manual
layout, best free place, Sun map, Shade zone, What if.

### 6.17.1 (the eighth paper, sections 2 and 6: every text of the app against the standard)

The whole list, text by text: `words-6.17.1.md` and `words-6.17.1-2.md` (494 texts). The terms that changed:

| Was | Now |
|---|---|
| Stands on; Lift; Lift above what it stands on | **Mounted on**; **Mounting** (the section); **Height above base** |
| Keep free (the kind and its area) | **Keep-out area** |
| Make a copy; Copy | **Duplicate** (a plan, an object, a table) |
| Turn; Turned; the round knob | **Rotate**; **Rotation**; the rotation handle |
| Faces, Facing, Tilt and facing, Panel facing (a table) | **Azimuth**, **Tilt and azimuth** |
| Before you share; numbers not measured | **Pre-share check**; **measurements pending** |
| To put right; Yes, put them back | **Issues to resolve**; **Restore defaults** |
| Empty places on a set; Wall gap | **Empty slots on a table**; **Parapet clearance** |
| Hold it to move it | "Press and hold to move" |
| is in the way; stands N mm past wall; where it opens | "obstructs"; "extends N mm beyond wall"; "swing area" |
| can put N panels in shade on 21 December | "may shade N panels on 21 December" |
| From the front; From the front, at an angle; From the side; From the back (the PDF's views) | Front view; Front view, oblique; Side view; Rear view |
| Making the video; Make again | Rendering video; Render again |
| The view's round buttons (no names) | **3D**, **Plan**, **Structure**, **Irradiance**; the pad: Rotate view |

Verbs on a screen: **enter** (not type), **select** (not pick), **calculated** (not worked out), **rotate** (not turn),
**move** (not slide), **restore** (not bring back). No "the app", "we", "you", "by hand", "by itself" on a screen.
Kept: **Make** as the trade's noun (Makes, wattages and sizes), **House facing**, "Sets joined by their purlins",
"Wall 1 · faces S". The words test (`test/words171.test.js`) holds the list of what is not for a screen: a phrase he
finds wrong is added there, and the test then finds every place.
Not in this pass: the Electrical layout; How to use, the worked examples and the sample designs (6.17.3).

### 6.17.2 (Models 1)

New on the house's card: **Wall colour** (Cream, White, Light yellow, Peach, Grey: "Appearance in the 3D view, the
PDF and the video. Display only.") and **Adjoining road** ("Wall 1", "Walls 1, 2", "None"; the sheet: "Walls with a
road alongside. Shown in the 3D view; no effect on shading."). Quick start's question is as it was: "Wall 1 · S
(front): adjoining site", Open plot, Road, Building.

# SuryaX: structure types and App settings in groups. Proposal, 10 Dec 2026

Status: **built in 6.13.0** (his message of 21:36: "build this one now"), with the changes of section 14. Screens: 15,
on four boards sent with this paper (the app's own page and styles, the 3D pictures from the app's own engine). The
project's copy is `claude/suryax-structure-types-proposal.md`.

## 1. What Bharat asked (10 Dec, 21:03)

- "categorization of the structure ... we are working with only prefab ... in prefab we have hot dip and zam"
- "if i wanna do this for another firm or we have more sizes in prefab how can we add it's dimensions by
  ourselves so that we get the most accurate strutcure like for hat purlin or strut purlin or rafter and
  everything"; "easy form to fill nested and proper form for each part and it's dimensions needed for it"
- "names for these structure like for now we have 150mm hot dip and 160mm zam maybe we'll have 140mm or 125"
- "in the app settings we gotta have robust form ... work on the app settings properly categorized and it's ui/ux"
- "while putting in dimesnio can we have picture like graph or that code structure thing zam had or better
  solution ... in that section only we can see what is what and what we have to fill where to fill"
- "while making a structure type we can choose from like which type of purling we will be using or both
  purlin ... c channel or tube one ... see what are the most used things in north and south we can ask first
  what we are using then we put the dimensions"; "real like images for that while selecting"
- "propose me first the screens and the system ... then we go inside and put the dimensions"; "my hot dip and
  zam you already know about it so make mine already in the app"

## 2. Categories and names

| Level | What | Now |
|---|---|---|
| Category | **Prefabricated kits**: bought from a supplier in sets, every piece cut and punched at the factory | The only one built |
| | Site-cut structures (raised, low): cut on site to the roof | Stay in a plan's Solar, Structure, as today; into this form later |
| Supplier | Who makes the kit | ASK Solar Structures |
| **Structure type** | One product of one supplier in one coating, named **Supplier, column depth, coating** | **ASK 150 Hot dip**, **ASK 160 ZAM** |
| Set | The type sold for 2, 3, 4, 5 kW | 3, 4, 5 kW; 2 kW on trial |

The name is made by the app from the three fields (editable): it is how he and the supplier tell kits apart
("150mm hot dip", "160mm zam"), and a 140 or a 125 kit gets its name the same way.

Words on the screen: Structures, Prefabricated kits, Supplier, Structure type, Set, Frame, Bay, Part, Profile,
Section code, Coating, Purlin line, Lap, Ready, Draft, Default for new plans. Not: kit template, model,
config, preset.

## 3. What a structure type holds, and what each number is for

| Group | Fields | Used for |
|---|---|---|
| Basics | Supplier; name; coating of columns and rafters; numbers taken from (drawing, invoice, measured, datasheet) and its date | The list, the PDF's page 9, Arka's summary |
| How it is built | Columns a frame (two); column profile; rafter profile; the rafter on the column (bolted to its side, on a cap plate, hinged cleat); purlin profile (per line if asked); panels held by (bolts through the frame, mid and end clamps); side bracing (profile or none); rear bracing (one diagonal a bay, cross, none; profile); foot (plate on the roof with the block cast round it, plate on top of a pedestal, column cast in, ballast) | Which parts and sizes are asked; how heights are worked out; the 3D; the parts list |
| Parts (one form each) | Profile, its sizes by letter, coating: column, rafter, purlin, side bracing, rear bracing; base plate (length, width, thickness, holes); anchors (count a plate, kind); bolts (size and count at each joint); clamps (when used: width, end clearance) | The 3D steel to its true size; the lowest steel over things on the roof; weights and the parts list; page 9 |
| Frame (side view) | a front column, b back column (their lengths, standing on the plate), c column spacing, d rafter length, e rafter before the front column, f rafter top above the column top (or the cap plate), p purlin lines from the rafter's low end and which row sits on which, h side bracing points, the rear bracing's top bolt and hole distance | Tilt, panel heights, overhang, the fit, the shade, page 8 |
| Panels on a frame | Two rows in portrait (as ASK) | Build 1 keeps two rows in portrait; one row, three rows, landscape later |
| Sets (top view) | Frames; each bay's spacing; purlin pieces on a line; the lap; rear bracing a bay; offered or on trial; two may be joined | The sets of a system, places, the fit, the parts list |
| Fixing | Panel gap side by side (25 with bolts; the clamp's width with clamps); end clearance on the purlin | Places on a set, the glass width |

Plans keep a copy of their type, as plans keep their kit today (`plan.solar.kit`): a type changed in App
settings never changes an existing plan; Apply to this plan brings one up to date.

## 4. The questions first, then the sizes (screens 5 to 8)

New structure type, seven steps, a bar at the top: 1 Start, 2 How it is built, 3 Parts, 4 Frame, 5 Sets,
6 Fixing, 7 Checks. Saved as a Draft at any step.

1. **Start**: Copy a type (the fastest way for a new size from the same supplier: change only what differs) or
   Start blank. Supplier, coating, column depth; the name follows ("ASK 140 Hot dip"). Numbers taken from, date.
2. **How it is built**, three short screens of tiles with pictures, ASK's answers marked when copied:
   columns (lipped C, plain C, square tube, rectangular tube, strut channel, angle) and the rafter on the column;
   purlins (hat, lipped C, strut channel, Z, aluminium rail), two kinds on one table, two layers, panels held by
   bolts or clamps; side bracing, rear bracing, the foot of a column.
3. **Parts**: one form a part (column, rafter, purlin, side bracing, rear bracing, base plate and anchors).
4. **Frame**: the side view. 5. **Sets**: one top view a set. 6. **Fixing**: gaps and bolts. 7. **Checks**.

Only what the answers need is asked: a plain C has no lip, a tube no flange, no side bracing no bracing form.

## 5. Seeing what is what while filling (screens 9 to 15)

- **The section drawn to scale** from the sizes typed, every size lettered (D depth, B flange, C lip, t thickness;
  H, A, F, L of a hat), the one being typed in green, the others grey; a missing one in gold.
- **Section code, as on the invoice**: "C 150×60×15×2", "C 160×60×2", "Hat 70×40×20×0.9". Typed as the supplier
  writes it (also "70HAT-40x20x06", as ASK's drawing prints the purlin) the sizes fill in; filled by size, the
  code is written. A code that does not read is said in words, nothing guessed.
- **The weight a metre is worked out** (steel 7,850 kg/m³, the centre line times the thickness): 4.58 kg/m for
  C 150×60×15×2, 4.33 for C 160×60×2, 1.61 for the hat. Against an invoice by weight it shows a wrong thickness.
- **The number pad shows the drawing in its head**, the size being typed in green (screen 10), so the drawing
  stays in sight while typing.
- **The frame from the side** as ASK's side view, lettered a to h, the tilt and the panel heights worked out in
  gold; **a set from above** with its bays, its purlin pieces and the lap, its rear bracing, the places for each
  panel width.
- **Real-look pictures**: each choice of profile shows a piece of it drawn by the app's 3D from its sizes in its
  coating's colour (hot dip bright with spangle, ZAM dark grey, galvalume fine silver, aluminium light). No photos
  from the web: no rights question, and the picture is what will be built. A photo of the supplier's own part
  can be added to a type later (the phone's camera), if he wants.

## 6. Checks, Draft and Ready (screen 15)

A type is **Ready** only when every check passes; a **Draft** is not offered in plans. The checks: every part has
its sizes and coating; the frame stands (back column taller, tilt 3° to 35°); the rafter reaches past the back
column; the purlin lines lie on the rafter; the two rows of panels clear of each other with the longest panel
listed; each set's purlin line carries its panels; the rear bracing spans its bay; sizes in range (thickness 0.5
to 6, a lip shorter than its flange); sets that can be joined have matching ends. A set on trial (the 2 kW) says
so in gold. A tap on a failed check opens the field.

## 7. His two types, filled in

From ASK's drawings ("2P side view 1800-2400", 5 Dec 2026; "2Px4 top view"; "2Px5 HAT RCC") and the two PIs, as
read on 5 Dec (`claude/roof-planner-structure-solution.md`). P printed, M measured on the drawing, PI from the
invoice, B his word, D worked out.

| | ASK 150 Hot dip | ASK 160 ZAM |
|---|---|---|
| Column | Lipped C 150×60×15×2, hot dip (P drawing; the PI writes 150×60×2) | Plain C 160×60×2, ZAM (PI) |
| Rafter | Lipped C 75×40×15×2, hot dip, 4,000, bolted to the side of the column tops (P, PI) | Lipped C 75×40×15×1.6, ZAM (PI) |
| Purlin | Hat 70×40×20, lips 6, 0.9, galvalume (P "70HAT-40x20x06"; 0.9 B, the sheet prints 0.6) | The same |
| Side bracing | Angle 32×32×3, hot dip; 700 down the back column, 700 along the rafter (M) | The same |
| Rear bracing | Lipped C 75×40×15×1.6, ZAM; one a bay; 2,440, 2,575, 2,500 (PI) | The same |
| Base plate, anchors | 200×200×5 (P); 4 chemical anchors a plate (B "chemical", the 4 assumed) | The same |
| Bolts | M10×20 and M8×20, SS 304 (PI); M10: 2 at a column top, 1 at each bracing end, 2 where a purlin crosses a rafter; M8: 4 a panel, 4 at each purlin joint (to confirm) | The same |
| Frame | Columns 1,800 and 2,400, 2,732 apart (P); rafter 4,000, 600 before the front column (P); rafter top 15 above the column top (M); purlin lines at 100, 1,500, 2,500, 3,900 (M); tilt 12.39° (D) | The same ("ZAM column on the same holes", B) |
| Sets | 3 kW: 2 frames 2,180 apart (D), purlin 3,630, rear 2,440. 4 kW: 2,320 + 2,320, purlins 2,470 + 2,470, rear 2,575 (P). 5 kW: 2,250 + 2,250, purlins 3,050 + 3,050, rear 2,500 (P). 2 kW on trial: 2,320, purlin 2,470 on one span. Lap 150 (B). Panels 25 apart (P) | 3, 4 and 5 kW (the 4 kW on his word of 9 Dec) |
| Foot | Plate on the roof, the civil block cast round it, raises nothing (B, 8 Dec) | The same |

What changes for these two: today both share one geometry and differ only in labels and colour; as types, the
ZAM column is drawn 160 deep without a lip, and each type's numbers are its own. Every plan keeps its result.

## 8. In a plan; old plans; Arka; sharing (screen 4)

- Solar, Structure: **Structure type** lists the Ready types and the two site-cut choices, in place of Material
  hot dip or ZAM. The civil block and the column height adjustment stay on the plan, as today.
- Old plans: hot dip becomes ASK 150 Hot dip, ZAM becomes ASK 160 ZAM; numbers unchanged, nothing sent to Arka for it.
- Arka: the summary's structure text is the type's name.
- Types live on the phone, as App settings do today (open point 30). **Share as a file** and **Add a type from a
  file** move one to another phone; a type kept in Arka for every phone of the company comes with the company
  settings in Arka, later. Another firm using the app is the organisations step (7 Dec: not now).

## 9. App settings in four groups (screen 1)

| Group | Rows (each with what is set now, in one line) |
|---|---|
| Company | Company; Design PDF and video |
| Equipment | Panel models; **Structures**; Inverters |
| Design rules | Placing the panels; Buildings; Sun and generation; Electrical layout |
| This phone | This phone |

The login card stays at the top, the version at the foot. From today's Panels and structure: Structure kit,
Default structure and the 2 kW set move into Structures (the 2 kW set is a set of a type, with Offered on it);
the civil block and the column height adjustment for new plans move into Structures, For new plans. Nothing of
the Solar tab, its system or its tables changes (his word of 16:33: "don't interfere with that").

## 10. The engine, for the build

`engine/profiles.js` (the profiles, codes, rings, weights; written for the screens already), `engine/types.js`
(a type, its checks, `toKit(type)` giving the kit the engine reads today, the move of old settings and plans).
Steel sizes from the parts (the 3D, the lowest steel in the fit); the rafter's seat from its joint; the base from
the foot (a pedestal raises the columns by its height); the panel gap from the fixing; bracing by its kind.
`plan.solar.structure.type` names the type; `plan.solar.kit` stays the copy. One build:

- **6.13.0**: Structures in App settings (list, a type's page, the steps, the part forms with drawings, codes and
  weights, the frame and set forms with their drawings, the checks, Draft and Ready, copy, share, add from a
  file); App settings in groups; Solar, Structure picks a type; his two types filled in; old plans moved. Tests:
  ASK 150 Hot dip gives today's numbers to the mm; codes read; weights; checks; finger flows for the steps.
- Later: one column frames, rails on the roof, one row, three rows and landscape, site-cut types in the same
  form, types kept in Arka.

## 11. What is fitted in India (looked up on 10 Dec)

- Indian makers of mounting structures list roll-formed C channels with and without lips, hat (omega) sections,
  Z sections, angle bracing and tube posts (Utkarsh India); Pennar lists C channels, top hats, lipped channels
  and strut channels.
- Strut channel is sold 41×41, 41×21 and 41×62 in 1.6 to 2.5 mm (sellers in Ahmedabad); a Tamil Nadu seller
  supplies 41×41 strut across the state.
- PM Surya Ghar (Annexure 3) allows hot dip galvanised iron, aluminium, hot dip galvanised MS and, from May
  2026, ZAM to IS 18513:2023, with MS preferred for raised structures; the norm asks for 150 km/h of wind.
  Tenders ask for hot dip galvanising to IS 4759, at least 80 microns.
- Kerala installers fit hot dip GI and aluminium, aluminium on smaller and sheet roofs, at 5° to 15°.
- North Indian sellers (Jaipur, Ghaziabad, Noida, Varanasi) list hot dip C channel structures; Delhi sellers list
  hot dip hat purlins.
- A north and south split is thin on the web (sellers' listings, not a survey), so the steps ask, they do not
  assume by region.

Sources: utkarshindia.in/products/kusum-project-solar-structure; pennarindia.com (Solar PV Mounting Solutions
brochure); m.indiamart.com/vfit-engineering/strut-channel.html; m.indiamart.com/proddetail/ms-struct-channel-27619748930.html;
energetica-india.net/news/mnre-allows-zam-alloy-in-rooftop-solar-mounting-structures-under-pm-surya-ghar-scheme;
saurenergy.com (PM Surya Ghar ZAM, and the 150 km/h norm); qoobon.com/?p=6009 (Kerala);
m.indiamart.com/impcat/solar-panel-mounting-structure.html; m.indiamart.com/impcat/galvanized-purlins.html.

## 12. Questions for Bharat

1. The hot dip column: ASK's drawing prints C 150×60×15×2 (a 15 lip), the hot dip PI writes 150×60×2. Which is
   right? The app keeps the drawing's until he says.
2. "Both purlins": two kinds on one table, on different lines, or two layers (a purlin across the rafters and a
   rail on top)? Screen 7 shows both switches; build 1 makes the one he means.
3. The names ASK 150 Hot dip and ASK 160 ZAM: right, or another way (for example "150 Hot dip, ASK")?
4. The ZAM PI also lists base plates electroplated and GI mid clamps (ignored on 5 Dec, as told): are ZAM kits
   fitted with clamps, or bolted like the hot dip?

## 13. Assumptions (open points 154 to 160 of the handover)

- The weights are of the steel's centre line times its thickness; a rolled piece can differ by a few percent.
- Galvalume purlins: PM Surya Ghar's list names hot dip galvanised iron or MS, aluminium and ZAM. Whether the
  galvalume hat purlins of the kit pass an inspection is for ASK or the DISCOM to say; the app records the
  coating and says nothing more.
- Build 1 keeps two columns a frame and two rows in portrait; the other choices show "later".
- The real-look pictures are drawn, not photographed: in the sun a part may look a little different.
- Types stay on each phone until the company settings are in Arka: a type made on one phone goes to another by
  its file.

## 14. Built in 6.13.0: what differs from this paper

His messages of 21:36 (a photo of a hat purlin; "have you asked for all the dimensions ?? and why is your hat purlin looks
bit different from the photo one ?"; "render these type of proper structure on the roof too and in the phtos too"; "build
this one now"), 21:41 (the foot on a pedestal; "yes put the lip one too"; the purlin laps of the 4 and 5 kW sets) and
22:40 ("main measurements we gotta take from distributor"; the civil block 130 high).

| In this paper | Built |
|---|---|
| The hat: H, A, F, L, t; upright sides, square corners | H, A, **B the width at the foot of the sides** (56, read from his photo: to measure), F, L **with its direction** (up, as the photo), t, and the **inside bend radius** of every profile (1.5 t unless typed); every section drawn with round bends |
| The steel in 3D as before (boxes) | **Every member its true section** in its coating, set as fitted, with base plates, anchor nuts and bolts (his "render these type of proper structure on the roof too") |
| How it is built in three screens | One sheet with every question, the tiles with 3D pictures |
| The rafter on the column: side, cap plate, hinged cleat | Side and cap plate; the hinged cleat later |
| The foot: four kinds | **Anchored to the roof** and **on a pedestal** (the plate on the block, everything that much higher); also a choice of each plan (Solar, Structure); cast in and ballast later |
| Purlins: two kinds on a table, two layers | **Each purlin line its own profile** built (his "both purlins" still asked); two layers and the aluminium rail later |
| Fixing: gaps and bolts | **Fixing and holes**: the purlins punched at the factory for a panel width, the hole from the side of a panel; each set's **purlin pieces with their holes** drawn (the 4 kW lap carries a panel's holes on each side of the middle frame; the 5 kW lap none, each piece's on its own side); a plan with panels of another width is told to order them punched or drill on site; (22:40) **each piece's holes typed as measured**, every hole from the end that laps, a panel bolted where no hole was measured in red and a check |
| The civil block of new plans 300 × 300 × 300 | (22:40) **240 × 200 × 130**, in App settings, Structures, For new plans |
| Start blank | **Start from the usual sizes**: every part, the frame and every set marked to check, the type a Draft until each is typed or confirmed |
| A hero picture of a set on a type's page | The frame from the side drawn from its numbers, with the tilt and the panel heights |

ASK's drawings read again on 10 Dec (the PDFs, their vectors): both top views lap the two purlins 150 over the middle
frame, centred on it; the purlins pass the end frames by 75 on the 4 kW set and 725 on the 5 kW set; no hole is drawn on
either. The answers still asked and the assumptions: the handover's open points 162 to 176.

# SuryaX handover: section 12, not built yet, in the order planned

Part of the handover in `docs/handover/`. `CLAUDE.md` is read first and holds the map of all the files and how
to keep them. Kept in the STG project as `claude/roof-planner-handover-next.md`.

## The UI redesign: agreed on 22 Dec, 23:39; two more papers on 23 Dec, waiting for his word to build

**His answers (22 Dec, 23:39 and 23:42; `decisions-3.md`):** "yes to all the proposed ui till yet": boards 1 to 8 of the
eighth paper are agreed, with its terms (Optimise, slots, Irradiance map, Keep-out area) and company settings from Arka.
"more steel ... we don't need to worry more about that for now": Auto layout does not weigh steel (368 closed). "do the
solar tab and all coz my team is not trained yet": the Solar tab is redesigned whole. The samples and How to use: new,
clean, by level. "the icons of the app they look like ai slop icons". The 3D models as a proposal of their own.

| Paper | Holds | Boards |
|---|---|---|
| Eighth, `docs/ui-redesign-proposal.md` | A standard for words and screens, Layout without commands, Layout options, Size comparison, the larger view, the measurement run, Home and company settings, the terms. **Agreed.** | 1 to 8 |
| Ninth, `docs/solar-training-proposal.md` | The rule of Auto layout without steel; the Solar tab whole; the icons (Material Symbols Rounded, seven trade icons, objects by their picture); Training with nine sample plans in three levels and six guides. **Proposed.** | 9 to 13 |
| Tenth, `docs/models-proposal.md` | Every model as build 143 draws it; trees, palm, water heater, dish, AC, pole and the road tried on the app's scene; what more can be done. **Proposed.** | M1 to M3, `docs/models/` |

All boards: the canvas "SuryaX UI redesign proposal" (https://claude.ai/artifact/URovDbnJSNmReFJ2keNoHA), `docs/ui-redesign/`.
**No stage starts before his word.** A stage's build notes go into `docs/build-notes.md` on his yes, then the code.

| Stage | What | Proposed number |
|---|---|---|
| 1 | **Layout and the Solar tab**: a table moved manually is locked; one Layout cell; the rule without steel; the tables as a table; Layout options and Size comparison by result; the fault of open point 371; the words of the Solar and Sun tabs | 6.17.0 |
| 2 | **The words and the icons** of the whole app, each with its test | 6.17.1 |
| 3 | **Training**: nine sample plans, six guides, in place of How to use, Sample designs, Worked examples and Sample site; the tests moved to the new plans | 6.17.2 |
| 4 | **The view and the measurement run** | 6.17.3 |
| 5 | **Home and company settings** (the Arka thread) | 6.17.4 |
| | **Models 1** (trees, palm, water heater, dish, AC, pole, the road, wall colour): before Training or after stage 5, his word; Models 2 later | |

| | His answer needed | Recommended |
|---|---|---|
| Ninth Q1 | The rule: most units, 0.5% as equal, then shadow-free, empty slots, tables (379) | Yes |
| Ninth Q2 | The names: Training, Sample plans, Guides; System size, Orientation, Parapet clearance (382, 387) | As proposed |
| Ninth Q3 | The icon family: Material Symbols Rounded, or the lighter Phosphor (384) | Material Symbols Rounded |
| Ninth Q4 | The nine households: one missing? A tenth, 25 kW (388) | Nine |
| Ninth Q5 | Practice (rebuild a sample from its site data, compared with the reference) as a later stage (389) | Yes |
| Tenth Q1 to Q5 | The trees with the plain crown kept for Fast; the road; wall colour now, door and window with Presentation; kinds the app lacks; Models 1 before Training | Yes; his word on the kinds |
| | **Build stage 1, 6.17.0?** | His word |

## 6.16.0: his test (build 143)

**Next**, on his word: stage 1 of the redesign above (6.17.0, Layout and the Solar tab); or **6.15.2** (the design link) when his Cloudflare setup answers and
pull request 1 has his yes; or **6.16.1** (the design PDF and the approval).

| Where | What to look for |
|---|---|
| Any plan of his, Solar | Under the tables one row: **Best position**, Auto layout, Fit check. The units may differ from 6.15.1: the shade is counted by the cells of the panel now, and the sky's light with it. |
| Hold a table, slide it beside a taller neighbour, then **Best position** | "Table 1 moved ... mm. Generation from ... to ... units a year*." Undo puts it back. How long it takes on his phone (open point 352). |
| The last round button on the view (**Sun map**), under Steel | The roof in colours, green the most sun, red the least; the panels see-through; the mark **Best position** with what the move brings; a tap on it puts the table there. The button again: all gone. |
| Sun map on, then Build: a neighbour one floor taller | The colours follow a moment later. |
| **Add table** | It asks nothing: the table stands in the best free place. |
| A table's card, **Table size** | 4, 6, 8, 10 panels; Sets joined: 12, 14, 16, 18, 20. A size that does not fit where the table stands moves it to its best position. |
| Solar, Structure, ASK 160 ZAM | The same sizes, the 8-panel (2 x 4) too. |
| 8 kW with the 620 W panel on a wide roof | One 14-panel table with one place empty (two 8-panel tables before). |
| **Fit check** | Empty roof: every table of 4 to 20 panels, its margin or the mm missing. Beside the table placed: what still fits. |
| App settings, Equipment, **Column spacing** | ASK 150 Hot dip or ASK 160 ZAM; 4, 6, 8, 10 panels; the columns from above. Tap a number on the drawing and type his own: frame span, bay spacing. The diagonal follows. Gold notes for the purlins and the rear bracing, each set with one tap. Back to ASK's numbers. |
| A plan made before, Solar, Structure | "Apply the type as it is now" takes the new spacing; without it the plan keeps its own. |
| Solar, the units, tap | **Calculation**: 3.48 kW x 1,310 units, tilt and facing, shading loss, Generation*. |
| The **Sun** tab | Sunrise, solar noon, sunset, daylight; **Sun path** (the arc with its hours); Date; this day from 9 to 3; the year with a range while heights are not measured; What if a neighbour builds a floor. |
| Build, the house, House facing, **By the sun, from a shadow** | In sunshine, on a real roof: turn the shadow on the screen until it lies as a pole's shadow lies; compare with the compass and the map (open point 358). |
| Share, Video | The day of 21 December with the sun's path over the roof; App settings, Design PDF and video, Sun path in the video, Not shown: as before. |
| Share, Design PDF, a plan of 15 kW or more | Structure layout plan, then **Civil block positions** with every block. |
| How to use, Guides, **Best position for the panels** | The seventh guide with its picture. |
| How to use, 25 kW on a school roof | Three long tables: 20, 16 and 8 panels. |

Released 22 Dec, 19:52 (IST) as `SuryaX-6.16.0-build-143.apk` with `SuryaX-design-page-6.16.0.zip` (141 at 17:47 and 142 at 18:54
before it): 616 finger checks passed on the first try. Every emulator picture of build 140 was looked at one by one (branch
`shots`, the new ones `48-sun-map` to `55-school-tables`), then every changed screen at full size; what was wrong on them is
corrected in 142 and 143 (`versions-2.md`).

**Told him: the units against 6.15.1**, the same plans laid out by each version: open roofs 0 to 3% less (standard house 4,466 and
4,425; 6 kW 8,270 and 8,252; the school roof 33,240 and 33,078), between taller buildings more (Divesh Gupta's sample 4,172 and
3,682, 12% less): a shadow on a few cells takes its whole string, and taller buildings take part of the sky's light.

To hear from him: his own column spacing; whether the mark and the colours read at a glance; the sun's path in the video, on
or off by default (359); ASK's word on two sets that share a frame (345).

## 6.15.1: his test (build 139)

| Where | What to look for |
|---|---|
| Home, New plan, a name, the chip S, **Quick start: by questions** | A low sheet with the 3D view clear above it, "Step 1 of 7". Parapet height 900: the parapet appears. Rooftop objects, Mumty and Tank: the mumty at a back corner, the tank on it. Each wall in turn: Road, Building G+2 (drawn adjoining that wall), Open plot. System size 5 kW: the tables laid out, and a line with the panels and kW placed ("... placed for the best solar access."). Done. Count the taps. |
| The Share tab | **Before you share** first, gold: "N numbers not measured"; the same count on the tab's icon. |
| Before you share, tap | **To measure**: what can shade the panels first ("can put 2 panels in shade on 21 December"), each line with how it was found and its tolerance. A tap opens the thing and its pad. |
| Type the numbers of the list | Each leaves the list. When none is left: green, Ready to share; no Draft in the PDF or the message; Home tags it Measured. |
| Share, Design PDF, page 1 | While numbers are open, the Draft box beside the title. |
| Share, Message | Under the first line: "Draft: N numbers not measured (to be verified on site before installation)". |
| Share, Checklist | Six steps: Roof, On the roof, Surroundings, Panels, Check, Share; done, to do or a fault; a tap goes to what a step needs. |
| App settings, Device, Guide mode, On | Under the customer's name "Next: ..." in gold (a fault in red, Ready to share in green); six thin segments under the top bar; a tap on the name opens the Checklist. Off again: nothing of it on the working screen. |
| Home | Each plan tagged Draft or Measured. |
| Build, Add, Neighbouring building | Which wall of the house does it adjoin? Its floors, its gap: drawn along that wall. |
| Build, Add, AC | Length, Width, Height, then the two gaps, one pad after another, each saying "Next: ...". |
| A parapet typed as 2500 | "Outside the usual range for a parapet height: 300 mm to 1,500 mm." Keep 2,500 mm or Re-enter. |
| The AC's card, Standard size, 1.5 ton | 780 × 290 × 545, no longer in To measure. |
| A plan with nothing round the house | The pill "Surroundings not entered" in gold; in Solar a gold line under the numbers; No taller structures nearby clears both. |
| Under a table (turn to eye height) | The backs of the cells with the light through the glass between them, the frame, three junction boxes with their leads and connectors, the label: a bifacial module, not a plain backsheet. Sun tab, 7 pm: no light through the gaps. |
| App settings, Documents, Design page address | Type the address your host gave; Save; Open the address shows the setup check. |
| The words | The trade's words everywhere (`files-words.md`, 6.15.1). Any that still read wrong: tell me. |
| Releases | Beside the APK, `SuryaX-design-page-6.15.1.zip`: the web folder alone. |

Released 18 Dec, 00:37 (IST) as `SuryaX-6.15.1-build-139.apk` with `SuryaX-design-page-6.15.1.zip`: every finger check
passed on its first try (576), and the emulator took every picture, 58 (branch `shots`, the new ones `42-share` to
`47-design-page`; on Android the panels' backs show the cells with the light between them, as in the session).

## 6.15.0: his test (build 138)

| Where | What to look for |
|---|---|
| Any plan, the 3D view | Our house in its colours; the neighbours, their mumties and tanks, a tower, a pole in one white with grey edge lines; no windows on them; their panels grey; trees green; a pale sky and a pale floor with no horizon line. Turning the view as smooth as before (if not: App settings, 3D quality, Fast). |
| Under a table (turn to eye height) | Under each panel its three junction boxes; under a glass-backed panel the backs of the cells with the sky between them. |
| Share, Design PDF | The 3D pictures softer: shadows with soft edges, darker where things meet the roof. How long the PDF takes now against 6.14.3 (open point 330). |
| How to use, Worked examples | Nine new ones; each opens with What the app does here. Open each: Keep the roof usable (the worker under the raised table), A roof full of things, the crowded colony (Sun, Annual shade analysis), 25 kW on a school roof (Parts list). |
| Home's menu, Sample site | The G+2 house of Sanjay Mittal with its roof full and the street round it; the guide Your first plan opens Divesh Gupta's. |
| App settings, 3D quality, Fast | The steel as plain bars; Normal brings back the sections. |
| A plan of 20 kW or more | No table put in the shade of another on 21 December. |

Released 17 Dec, 22:27 (IST) as `SuryaX-6.15.0-build-138.apk`: every finger check passed on its first try, and the emulator
took every picture, 52 (branch `shots`, the new ones `03b` to `03e`, `24-sixkw`, `25-colony`), its log without a fault.

## 12. Not built yet, in the order planned

**First: make the repository private again** (GitHub, `shravanships2/suryax`, Settings, General, Danger Zone, Change
visibility): he made it public on 11 Dec about 16:54 for a few hours so that the builds run free while his billing is
held. It was still public on 13 Dec, 18:20, on 15 Dec, 23:38 and on 16 Dec (told him again each time). While it is private and
the billing is held, a push builds nothing: release by re-running the newest run once the billing is put right
(`traps.md`).

**16 Dec, 14:45: his answers, and his word to build 6.14.2.** A design is approved with the booking; one row "SuryaX
design: version, code" in the next print of his form; the design page automatic from its first version, **6.15.2**;
the samples and guides **6.14.3** (open points 292 to 295). **His setup for the design page** (sent him; 294):

1. A Netlify account on the free plan (it allows business use).
2. Import `shravanships2/suryax` from GitHub (`netlify.toml` sets the folder `web`, the command and Node 22).
3. `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` in Netlify's environment variables (the same values as the suryax
   secrets), then deploy again.
4. Open the site's address: the setup check shows three green pills.
5. Later: `design.stgreenenergy.in`, one CNAME record his developer adds, then the domain added in Netlify.
6. His word when no other thread is working on Arka's code (the table of design links and its functions).
7. His choice for arka-test: on the free plan it pauses after a week without use, and the links stop until resumed.

Waiting for: the address and the setup check green. Then 6.15.2 in its turn, or sooner on his word.

**17 Dec, 17:10: the design page as he means it** (open points 309 to 312). He sets up the site; the source is `web/`,
built by Netlify from the repository; he gives the domain or types it in App settings, Documents, Design page address
(6.15.2); the app makes each link. Left for him: steps 1 to 4 above, then a screenshot of the address (the pills); the
domain when he has it. Arka's code is free (311): no word needed for step 6. arka-test stays on its free plan (312).

**6.14.3 is built (17 Dec, build 137): his test.** `docs/build-notes.md` section 2a is cut to a line. Home, How to use
(or any plan's menu, How to use):

| Try | What should happen |
|---|---|
| How to use | Guides (six and Measuring around the house), Samples: questions the app answers (S1 to S8), Worked examples |
| Each guide | One screen: its picture, then its steps; Reading the shade result draws the chart of a sample after a moment |
| S1 | Opens as "Sample", not saved; its card: no shade on 21 December, the tower on spring and autumn mornings (92 days) |
| S1, The worst morning | The Sun tab on 22 March at 9:50 am, the tower's shadow on the panels |
| S2, Move the table 1 m west | Solar access 96% and 4,366 units a year* in the Solar tab, as the card said; Undo puts it back |
| S3, Raise the columns by 900 | Columns 2,700 and 3,300, no panel in shade on 21 December |
| S4 | Laid out by the app: a 6-panel and a 4-panel table, 8 panels; the card says why the 8-panel table does not fit |
| S6, Solar, Facing: Exact south | Two 6-panel tables, 10 units* more a year than one 10-panel table along the walls |
| S7 | The new table 415 mm clear of the old panels; its shade on them on winter afternoons, about 5.8% a year |
| S8, Solar, Parts list | 48 steel parts, about 336 kg, for 18 panels on two roofs |
| A sample's menu | Save as a new plan, The question and the answer, All samples; Back twice: the plan that was open |
| A house with a chajja, a mumty near wall 1, Roof edge, Stands on: The chajja edge | Refused in red while the mumty would stand on the chajja |
| The time a card takes on his phone | S4 and S6 lay out first: a few seconds on a computer (open point 324) |

The emulator's pictures of build 137 stopped at screen 27 of 41 (the runner was slow, `traps.md`); build 138 took the
samples and the guides on the emulator too (screens 39 to 41).

6.15.0 followed on his word of 17 Dec, 21:07 (built, build 138: its test list is at the head of this file).

**6.14.2 is built (16 Dec, build 136): his test.** `docs/build-notes.md` section 2 is cut to a line. On the Sample
site unless said:

| Try | What should happen |
|---|---|
| Pick the mumty, then the duct, the tank, the AC, the house | Every card: Size (three cells), Position (two walls, Turned), its own block, More, then Turn, Copy, Delete |
| With a thing picked | Add is still on the view, beside the card |
| The mumty with a parapet (Roof edge) | Size in two rows: Roof inside the parapet, and Walls |
| The tank, Copy, until the mumty is full | A red line in the tank's card: "No free place on Mumty for a copy of the tank 1,000 L." |
| The house with a chajja, Roof edge, the wall a neighbour stands against | Stands on: only The wall, and the reason |
| The AC picked near wall 1 | The wall numbers clear of its handles |
| App settings | Five groups: What we fit, A new plan starts with, Design rules, Documents, This phone |
| App settings, Defaults for new plans | Structure, civil block, column height, panel, inverters, floor height, parapet, house position, electrical layout |
| App settings, Structure types, ASK 150 Hot dip | A line "Complete. To measure: ..."; Parts list a row a table; Column distances drawn; Steel as a table with the sections |
| Its Column distances, Front to back, 2700 | The pad says "Tilt 12.53°, the glass ... mm above the roof" before Done |
| A Diagonal, a number measured on a built table | "agrees" within 5, else by how much |
| Steel, Purlin, B | The hat drawn; typing 30 narrows it; Done turns B red with the reason. Type 56 back |
| Parts list, 8-panel, Share | As a message (WhatsApp) or as a page (a PDF) |
| Structure types, New structure type | Blank type first; it says "To fill: ..." and is not offered in plans |
| Solar, the table's card, Parts list | Steel, base plates, anchors, bolts, the blocks and their concrete; Share |
| Solar, Structure set | 4-panel, 6-panel, 8-panel, 10-panel |
| Sun tab | Solar access, Shading loss, Generation*, Specific yield*, Shade zone; "30° high · 144° SE" on the slider |
| The design PDF, pages 1 and 10; the video's last card; the message | The same words; no Sun score anywhere |

His questions of 6.14.1 answered on 17 Dec: no wall numbers on a house merely picked (280, kept); a mumty stands over
the walls below (274, built in 6.14.3). 6.14.3 followed on his word of 17 Dec.

**6.14.1 is built (16 Dec, build 135): his test.** `docs/build-notes.md` section 1 is cut to a line. On the Sample
site (Home, Sample site) unless said:

| Try | What should happen |
|---|---|
| The AC, Length, 4000 | The pad says "At most 975: wall 2" in red; Done does not take it |
| The duct, its stretch dot pulled toward Neighbour 3 | It stops at the inside of the wall; the label ends "stops at wall 3" |
| The duct, From wall, a number far too big | Refused, with the most that fits |
| The tank on the mumty, Diameter, 3000 | "At most 1,700: wall 2" (wall 2 of the mumty) |
| The mumty, Turn, 45 | "Does not fit turned 45°: wall 3" |
| The duct, Copy | The copy stands beside it, inside the walls |
| The AC held and slid far onto a neighbour | It stays on our roof, and ours |
| The duct with a tin shade, slid into a corner of the roof | The sheet stops at the inside of the walls |
| The house, Chajja, all walls | A chajja at the front and on the free part of wall 2, none where a neighbour stands |
| The house, Roof edge, Stands on: The chajja edge | The walls stand in under the slab, one band a floor, the plinth, a gate and a balcony on the wall |
| The mumty, Roof edge, a parapet | Its card: Inside length and width, and Walls, length and width; either can be typed |
| The mumty, Stands on: The chajja edge | Its walls stand in under its slab, its door on the wall |
| A thing picked; Roof edge open | A round number on the two walls it is measured from; 1 to 4 while a sheet is open; none on the house merely picked |
| Solar, the steel view, close | The hat purlin as a hat; on a new plan the civil blocks 250 × 250 × 140 |
| A plan of his made before, with a thing past a wall | Its card red with the reason, and Move inside |

**Said plainly, not in 6.14.1** (open points 274 to 290): a parapet can still be put on the chajja edge of a wall a
neighbour stands against; the cards are not laid out again (6.14.2), so the mumty's card has four size cells; the
knob does not turn a thing that stands against two walls (the Turn pad does, moving it in); an outline drawn again
on a roof (Draw, Redraw outline) is checked only after, by the red card; the speed of the true steel sections was
not measured on a phone. **Next: 6.14.2** (cards, structures, settings, with the samples S1 to S8
and the guides H1 to H6), on his "build the app".

**16 Dec, 01:42: his points on the sixth paper, and his word to build** (the seventh paper,
**`docs/critic-proposal.md`**; the trials in `docs/prototypes/critic/`). Noted: the annual shade analysis and the
Project details table stay in the customer's PDF (8 pages), the Roof dimensions page by a tick; nothing about done and
missing on the working screen (the quiet guide); the site sheet after the booking; a copy for approval and a signed
copy, the paper form kept, the signing on the phone optional; **the design page for his Next.js, 6.15.2**; samples S1
to S12 and guides H1 to H10. **6.14.1 is built on his word** ("then build the first version from the list"). After
it: 6.14.2 (with the samples S1 to S8 and the guides H1 to H6), 6.15.0, 6.15.1 the quiet guide, 6.15.2 the design
page, 6.16.0, 6.16.1, 6.17.0: `docs/build-notes.md`. It waits for his answers to the paper's section 10 (open points
263 to 273).

**16 Dec, 00:28: his answers to the fifth paper and five new asks** (noted and proposed, not built: "don't code
yet"). The sixth paper, **`docs/flow-pdf-proposal.md`** (boards 1 to 4 in `docs/flow-pdf/`, the trials in
`docs/prototypes/flow-pdf/`), and **`docs/build-notes.md`**: for each version its scope, data, functions, numbers,
tests and what counts as done. **Code from the build notes.** Decided: the 3D look is the architect's (look A); the
PDF's side view stays as 6.14 draws it; a mumty and a room are typed inside the parapet; the terms, everywhere; the
civil block 250 × 250 × 140. It waits for his word on the paper's section 10 (open points 241 to 262); his "build
the app" for 6.14.1 came at 01:42. **The versions of that paper** (they replaced the table of 15 Dec, kept below as its
record; 6.15.1 became the quiet guide and 6.15.2 the design page at 01:42):

| Version | Holds |
|---|---|
| 6.14.1 Things stay on the roof | **Built, 16 Dec.** The row of 15 Dec, and: a mumty and a room typed inside the parapet with both sizes on the card; the civil block 250 × 250 × 140 (settings version 13) |
| 6.14.2 Cards, structures, settings | The row of 15 Dec, and: Parts and sizes (a part's drawing back, the parts list in front, where each number comes from, the plan's parts list); the terms everywhere |
| 6.15.0 The architect's look | Look A in the 3D view and in every picture: ours in colour and as it is made, the rest white with edge lines, the floor fading into a pale sky, the worker in colour; the block, the bolts, the module as it is made |
| 6.15.1 The guided plan | The Next line, six steps, To measure, type in a run, Quick start, unusual numbers, a fault said one way, the plan's state |
| 6.16.0 The Sun tab and accuracy | The row of 15 Dec, and: the margin said beside a result |
| 6.16.1 The design PDF and the approval | Customer design (6 pages), site sheet (5), full document; Approve the design on the phone with the signed copy on WhatsApp; Arka's side by Arka's rules |
| 6.17.0 Presentation | As before; it ends with Approve the design |

Later, on his word: the design link and the approval on it; the agreement signed in Arka with the same signing sheet;
Hindi; the bill and the saving; the fitting team typing what was built.

**His test of 6.14.0 came on 15 Dec, 22:38**, with six screens of the Sample site and a list of faults and wishes
("don't code yet"). All of it is in the fifth paper, **`docs/fixes-plan-proposal.md`** (boards 1 to 6 in
`docs/fixes-plan/`, the trials in `docs/prototypes/fixes-plan/`), **proposed, not built**. Each fault was tried on 6.14
with fingers and found in the code (its section 2); the fixes are worked out with the functions to change (section 3).
It waits for his word on its section 8 (open points 221 to 240 in `open-3.md`). **Its versions replace the table of
13 Dec further down:**

| Version | Holds |
|---|---|
| 6.14.1 Things stay on the roof | One check for every change of an outline (stretch, corner, typed size, typed distance, Turn, Copy, a slide to another roof; a plan made before it says what is wrong and offers Move inside); the duct's sheet stops at a wall; the parapet on the chajja edge by what was typed (a house's walls go in, a mumty's chajja and parapet go out), with the bands, the gate, the door and the windows on the wall; no chajja where a building stands against the wall; wall marks as numbers, only where a card or a sheet needs them; the hat purlin and the kit's true sections in the 3D; "the AC", "1,000 L" |
| 6.14.2 Cards and settings | Every card in one order (Size, Position, the kind's own, More), the mumty first; Structures: Column distances with the drawing and the diagonal, New structure type Blank, Copy or From a file; App settings in five groups with Defaults for new plans; with it the 4-panel table offered and in ZAM, galvalume without a note (11 Dec); the mumty and a room by their walls or inside the parapet as he answers (open point 224) |
| 6.15.0 The 3D model | The look decided on 13 Dec in the app: the module as it is made, shadows that touch, our house real and the rest pale and plain with no windows, a real sky and ground, the worker in colour (by his answer to open point 221) |
| 6.16.0 The Sun tab and accuracy | The Sun tab (the day's facts, the year in four numbers, shade by object, the months), the sun's path on the view, in Play, in the video and in Picture, the roof's sun map, the terms; the accuracy list of 11 Dec (shade per half cell with the wiring, the sky's light, What if, North by the sun, units checked against his plants, the measuring) |
| 6.17.0 Presentation | The plan as a story at the site visit, the day slider in the customer's hand, two or three sizes side by side |
| Later, on his word | The PDF reworked (the sun map and the sun's path on the sun page, the parts named, the measured drawing; the side view as it is); the design link, "See it in 3D", What happens next; opened and approved; a photo of the house; company settings in Arka; Hindi and money; a draft before the visit and the material list |

6.14.1 of this table is built (16 Dec): the head of this file has his test list, `versions-2.md` its row, `app-build.md`
and `engine-2.md` what it holds. The trials `repro-edits.cjs`, `repro-slide.cjs` and `repro-chajja.cjs` in
`docs/prototypes/fixes-plan/` show each fault as 6.14.0 had it.

Still to hear from that test: his word on the defaults taken in 6.14.0 (open points 183 to 190), and what he did not
speak of: the tables by panels, the 10-panel table's joint, the roof typed inside the parapet.

**Noted for the next build (6.15), not started** (his message of 11 Dec, 18:53: "note these things for now don't
build"; `docs/look-accuracy-proposal.md`, section 1): the mumty typed inside its parapet as the house (a room too,
open point 191; a plan made in 6.14 has its mumty taken in once, nothing moves); the 4-panel table offered, not on
trial, in both ASK types (192); galvalume without the PM Surya Ghar note (193); wall marks as small numbers shown only
while a wall is being set (the paper's section 5). With them, if he says yes: the quick look items of the paper's
6.15 row (the two faults of 3.9, the glass, the light, the shade under tables, the trees).

**His answers of 11 Dec, 21:40** (noted, not built): the order of the paper's section 6 agreed ("your plan of building
15,16 and 17 looks good"); a room inside its parapet (191), the 4-panel table in ZAM (192), **New structure type from
scratch or from a copy** (199): all with 6.15. 6.16: the truer Sun score and units (195), the units a kW from the
weather, checked against PVGIS and his plants' real generation (200), and a check of the measurement accuracy (202).
6.17: without the front wall's photo ("not yet", 201). The look: the first paper's items "okay", and a second paper,
`docs/look-design-proposal.md` (the studio model, our house in colour and the rest white, true cell gaps, edge lines,
callouts, the sun path, the sun map, before and after; six pictures), waiting for his word on its section 6.

**12 Dec, 22:38** (noted, not built): **no windows on the neighbours**, with 6.15 (open point 208); the sun's path
kept. And the third look paper, **`docs/look-real-proposal.md`** (pictures 11 to 19 in `docs/look-accuracy/`), waiting
for his word on its section 8: the true steel sections and the module as it is made in the 3D; the shadow box fitted to
the picture (today a shadow starts up to a tile away from its caster: picture 19); light gathered over 48 to 64 frames
for the PDF's pictures; the site as a model in a parallel view; the measured drawing and the section; the parts named;
**Presentation**, the plan shown as a story at the site visit. Its order (section 7): 6.15.0 the noted items, no
windows, the steel, the modules, the shadow box; 6.15.1 the gathered light and the drawings in the PDF; 6.16 accuracy
as agreed; 6.17 Presentation and the rest.

**13 Dec, 18:02** (decided: the worker stays in colour in every picture, open point 219; the rest proposed, not built):
the fourth paper, **`docs/best-of-proposal.md`** (pictures 20 to 27 in `docs/look-accuracy/`), waiting for his word on
its section 8. It holds what Aurora Solar, OpenSolar, ARKA 360 and Reslink say they do; twelve things worth taking
(B1 Presentation, B2 the roof's sun map, B3 the day slider in the customer's hand, B4 two or three sizes side by side,
B5 the design link, B6 one tap to WhatsApp and "See it in 3D" on the PDF, B7 opened and approved, B8 money by the
Quote Maker's method, B9 a draft before the visit, B10 the material list, B11 what happens next, B12 Hindi); **the look
as C**, our house real and the rest quiet, in place of the white studio model (the architect's look stays for the
drawings); and **the versions**, which replaced the order of the third paper's section 7 (and were themselves
replaced on 15 Dec by the table near the top; kept here as the record of what each holds):

| Version | Holds |
|---|---|
| 6.15.0 | The noted items (18:53, 21:40), no windows on neighbours, look C in the working view, the true steel sections, the module as it is made, the shadow box fitted, leafy trees, the two faults of the first paper's 3.9 |
| 6.15.1 | The gathered light for the PDF's pictures, page 1 in look C, standing on the roof and under the panels, the measured drawing, the section with the worker, the parts named, callouts, the material list (B10), a draft before the visit (B9) |
| 6.16 | Accuracy as agreed (the shade by half cell with the wiring, the sky's light, the units a kW from the weather checked against PVGIS and his plants, the truer Sun score, North by the sun, What if, the check of the measuring), the sun map (B2), the sun's path; the Quote Maker takes the same units (open points 65, 214) |
| 6.17 | Presentation (B1, B3) with "Your roof stays yours", two or three sizes side by side (B4), sizes drawn on the working view, the view that settles into real light if a phone can |
| 7.0 | The design link (B5), one tap to WhatsApp and "See it in 3D" (B6), what happens next (B11): needs Arka live and a page on his domain (open point 216) |
| 7.1 | Opened and approved (B7) |
| 7.2 | Hindi for the family (B12), the money card (B8) |

Before any of it: the repository private again and GitHub's billing put right (a private repository builds nothing
until then). Questions carried from the third paper: Presentation after the accuracy (as here) or
before it; the datasheet of the modules in use.

**Proposed on 11 Dec (18:53), waiting for his word**: `docs/look-accuracy-proposal.md` (the 3D look and the accuracy
of measurements and shade, as a hard critic; four pictures in `docs/look-accuracy/`; the trials and the checks in
`docs/prototypes/look-accuracy/`). Its questions are its section 7; its order of builds is its section 6 (6.15 the
look, 6.16 the shade per half cell with the wiring, the sky light, What if, the engine's shade on the glass; 6.17 the
front wall's photo, North by the sun, the hourly year, the PDF's steel close-up, the occlusion pass for pictures).

**And: his test of 6.13.1 on the phone**: the tight roof example's duct, a shade over it,
the duct made taller (the shade rises), Polycarbonate in its button, the tank's pipe Toward a wall and by a tap in the
parapet (refused), the house picked (Wall 1 to 4, no dots), the Roof edge drawing.

**And: his test of 6.13.0 on the phone**, once released (it passed every check; GitHub did not start the
release job for the account's billing: `traps.md`) (section 4; section 5 in `app-share.md`, "App settings", "Structures", and in
`app-solar.md`, "Structure type, the foot", "The 3D steel"): App settings in four groups; Structures, ASK 150 Hot dip,
Parts, Purlin (the hat with B, the lips up), type a code ("70HAT-40x20x06x0.9"), the pad with the drawing; Frame; Sets,
4 kW and 5 kW, the purlin pieces and their holes, **Holes of the 3,050 purlin**: type the holes measured on a 5 kW
piece from its end that laps (every hole along the purlin, the lap holes too) and see what the line under the drawing
says; Checks; a new type by its seven steps (copy, column 140); App settings, Structures, For new plans, Civil block
(240 × 200 × 130); in a plan, Solar, Structure: pick ASK 160 ZAM, On a pedestal (130 higher); the steel close up (the
steel view, two fingers to a side view); the design PDF's pages 8 and 9. To tell and to measure: open points 162 to
176 (the hat's B on a purlin, every hole on a 4 kW (2,470) and a 5 kW (3,050) purlin from the end that laps and
their size, the ZAM purlins' pieces, lap and holes, the ZAM panels bolted or clamped, the civil block 240 along the
table and 200 front to back or the other way, "both purlins"). Then: one column frames, rails on the roof, one or three rows and landscape, site-cut types in the same
form, types kept in Arka (the proposal's section 10, "Later").

**And: his test of 6.12.0 on the phone** (if not done): zoom in on a table, two fingers up together (a little apart, a little
sideways is fine): the view swings down to eye height over the roof and turns to a side view, then on up; two fingers
down: back. Over the sky: a twist turns where the camera is. To tell: does it feel right, should it stop at eye height
over the roof or go on down round the spot (open point 152). Not to start before his word: Electrical, the Roof
outline editor, the Order.

**And: his test of 6.11.0 on the phone** (section 4; section 5, "The cards in sections", "Roof edge", "Tank", "Tin shed",
"Duct", "Start over", "Home by lead"): the house and mumty cards; a railing on one wall and a section; a parapet on the
mumty and a table on it; the tank's pipe on a side and by a tap; a table placed near a tank (20 mm); a shed fixed to a wall;
the duct's shade; a wall's length typed with things on the roof; Start over and Undo; two plans on one lead on Home;
the 3D look. To tell: open points 144 to 151. The camera came after it, with his video: 6.12.0.

**The project copy of the handover**: solved in 6.12.0 (open point 153). `CLAUDE.md` and every file of `docs/handover/`
are in the STG project under the names of the map; each build sends only the files it changed.

**And: his test of 6.10.0 on the phone** (section 4, section 5 "Draw", "Gate", "Mumty door"): draw an outline and tap
corner 1; four walls round and Next; a gate seen from the street; the mumty's Door sheet, a door moved to each wall, the
swing on the roof, the check with a table moved close. Then **build 2, the camera**, from his video ("i wanted to move it
it zoom and we can move the place where it zooms that axis but i can loo upwards while zooming"): the video came at 19:11
and the camera is 6.12.0. **The look** (open point 141): the prototype on the branch `look-proposal` (`scene.js` only:
`LOOK`, `plaster`, `roofTex`, `aoBand`, `contact`, `windows`, the fog and the ground) was merged in 6.11.0, the roof finish
a choice on the building cards; windows on our house still wait for his word (open point 151).

**Next: his test of 6.9.0 on the phone** (section 4, section 5 "Electrical" and "How to use"): the worked example
The full electrical layout (it opens on the Electrical tab); Inside view, its storeys, a part placed on an inside
wall; Wall view (Close up, Whole wall, the walls round, Inside and Outside); a cable picked, Show the route, the
tags; a cable down a duct; the checks; App settings, Electrical layout; the video's wiring shot; the message; the
nine examples shown to someone. To tell: his cable rule (App settings now holds it, open point 125), what he wants of
the second build that is still out (partitions and doors inside, open point 131).

**Later (his question of 10 Dec, 11:41, "for future not now"): SuryaX on Windows, continuing a plan made on the
phone.** It can be built from what is there: the app is web code in an Android shell, so the same code runs in a
Windows shell (Electron or WebView2) with mouse and keyboard; plans are already kept on Arka's leads with a version
(Plans in Arka brings one to another device, and the Electrical layout is part of the plan). Needed: Arka live (today
`arka-test`), the Windows shell (mouse controls for the camera and the taps, the PDF saved to a folder, the video made
on the PC), and a rule that one device edits a plan at a time (today a save from an older version becomes a second
plan on the lead: a "being edited on" mark, or Take over). Not started.

**Done in 6.9.0: the Electrical layout's second build** (open point 128): Inside view, Wall view, the duct, Show the
route, the video's shot, the checks, the default for new plans, the message, the rule in App settings (his own rule
still to come). Still out: points on a wall the model does not have (partitions), doors, moving a part by a finger.

**And: his test of 6.8.0 on the phone**: the plan's menu, Electrical layout On; the parts placed by a tap; a cable
laid by taps (over the parapet, down a wall, Through the wall, a typed run, Finish); See-through; the PDF page and
page 2. To tell: the sizes taken (open point 126).

**And: his test of 6.7.0 on the phone** (section 4): the LA (its tile and card, Mounting, Height 1, 2 or 3 m,
Move to another purlin end, a slide to another table, on a pillar, its shadow line in the Sun tab at about 1:30 pm,
"Lightning arrester" in the annual analysis, page 9's row); the gate (Build, Add, House); the sky, the panels and the
steel in their colours; App settings, Inverters and Panel models, Look. To tell: which end and which LA (open
points 113 to 115), the default inverters (123).

**Proposed on 9 Dec (14:01, 18:49, 19:14), waiting for his answers** (`docs/outline-electrical-solution.md`; the
pictures on the design canvas, page "Outline and Electrical, 9 Dec"; of these, 6.7.0 built the LA, the gate and
the 3D look's step 1, and 6.8.0 the first build of B):

- **A. Roof outline** (one build). New plan takes the compass reading first (degrees typed, the phone's
  compass, or eight chips), then the floors, then the roof outline (Rectangle, Other shape, Map picture). One
  editor for every outline in place of Draw and Shape: a flat paper with the front at the foot; step 1 the
  shape (Rectangle, L, U, T, a finger sketch straightened by the app, drag a wall, Add step, Slanted, Turn,
  Flip); step 2 the wall lengths in any order, the walls the app can work out shown in gold (n − 2 typed
  lengths fix a right-angled outline); a tape check that names the walls and offers one tap to measure one
  again or to say a corner is not square (then one diagonal). New: `www/js/outline.js`, `fromStroke` and
  `ortho` in `engine/shapefit.js`; gone: `draw.js`, the shape mode. The plan's data does not change. Of the
  sketch he said (18:49) "i still didn't get it but yeah okay i'll try it": it is tried best in a build.
- **B. Electrical layout, laid by hand** (two builds; the paper's section 2; the first built as 6.8.0, the second
  next). Optional: a switch on the plan
  (its menu, This plan), off by default; off, there is no tab, no PDF page, no video shot. The person places
  every part (the inverter with its boards on any wall face, outside or inside on any floor; the meter board;
  the earthing pits; the lightning arrester on the structure, on the end of a purlin, or on its own pillar)
  and taps every turn of every cable. The app joins two taps along the building (square on the roof, along
  the parapet, over or through it, on a wall face, down a duct), measures, and shows; a stretch the model
  cannot follow (the stairs, an existing conduit) is a typed run; where two taps have no simple join it asks
  and guesses nothing. A point on a wall is two numbers: From the corner, Height above the floor. Three ways
  of seeing inside: **Inside view** (a storey cut open from above), **See-through** (the house as glass),
  **Wall view** (a wall flat, square on); a run behind a wall is always drawn dashed. Lengths: the route as
  laid and the cable to order by his rule. Out: a PDF page Electrical layout with each cable's way in words,
  page 2's inverter location and cable table, a shot in the video, summary keys for Arka. New:
  `engine/elec.js` (from `docs/prototypes/lay.js`), `elecui.js`, `plan.elec`. The first proposal of 14:01
  (every route worked out by the app, `route.js`) was dropped on his word: "we decide it according to use not
  by the computer".
- **C. The 3D look** (the paper's section 3). Step 1, small: a sky that fades to the horizon, glass and steel
  that reflect it, tone mapping that keeps colours true, thin edge lines; nothing new modelled. **Built in 6.7.0**,
  but for the edge lines. Step 2: Door and Window as things on a wall, placed by hand (6.7.0 built the gate
  only: "gate only for now"). Step 3, only if he likes it: windows on the neighbours and
  a road, drawn for the eye. Tried by a script on the app's own page.
- **D. The camera** (the paper's section 4). Read in `camera.js` where it differs from a map app (a two-finger
  move is a tilt or a zoom and turn, never both; the turn point can be far away; the camera is pushed out of
  buildings and jumps; no level look; Hold to move lifts a thing under a slow finger). Step 1 behind a switch
  so he can compare on his phone; step 2 a camera that goes inside with Inside view, looks level and up, and
  Stand here. Not built: how it feels cannot be tried here, and he is asked which of the four it is.
- **The UI points** of open point 104, with A.
- The questions he has to answer are in the paper's section 8 (was his plan on ZAM; build the Roof outline
  now; is Electrical laid by hand the way; how cable to order is counted; the numbers taken until he says;
  the 3D look, step by step; the camera; the phones in use; client or customer).

**Then: his test of 6.6.2 on the phone** (section 4): a 4 kW plan on ZAM stands on the 4 kW set and the
table's card lists 3, 4 and 5 kW; the Panels cell and the action Add or remove panels; a panel taken off and put
on another place; Set the system size to N panels. To tell: was his plan on ZAM (open point 107).

**Then: his test of 6.6.1 and 6.6.0 on the phone** (section 4): the Sun tab's Annual shade analysis (the
row, the sheet, a tap on a thing), the PDF's page 10 (full pictures) and page 11 (the analysis), page 1's
line, the video's last card (made again once), the message; How to use, Measuring around the house, on a real roof (where to stand,
a tape, Google Maps); a tower's distance now to its nearest side; the column heights on pages 1, 2 and 8;
the 2 kW set (App settings, Panels and structure, Offered, then a new plan of 2 kW) once ASK confirms it.

**Then: his test of 6.5.0 on the phone**: the tables under the numbers, Add table, a table's own set,
panels and column height, a table that does not fit and its two ways out, a panel moved from one table to
another, the question before a new layout, a slide against a wall and onto a top, the locked house. Open:
Add table by the sunniest free place, not the biggest (open point 88), asked on 9 Dec.

**The cable route and the inverter position** on the model (he named it for 6.7 on 9 Dec, 04:10): proposal B
above, laid by hand, its first build in 6.8.0 (his word of 22:46), the second next; the Roof outline (A) after it,
when he says.

**Then: his test of 6.4.1 and 6.4.0 on the phone**: the heights (Solar, Structure: Column lengths, panel
height; the table card; page 8 and page 9), the Column height adjustment in App settings and in a plan
(the chips, +/− for shorter), the worker; the video with its music (how it sounds, in WhatsApp too; his
Epidemic Sound plan, open point 72); the panels' front edge measured on an installed ASK table (open
point 77).

**And: his test of 6.3.2 on the phone** (section 4): existing panels moved onto a neighbour's mumty and
raised by the arrow, the Existing tiles, existing panels on our roof; the plan's menu and Home's menu; a
worked example and the sample site opened and left (nothing in the list), Save as a new plan; the units
(about 1,310 per kW less the roof's losses) and the Generation sheet; the floor height of the plan and of
one building; page 5's tolerance line and page 10's months; the video's last card. The Quote Maker's
units to 1,310 when he says so (open point 65).

Waiting for Bharat first: his test of 6.3.1 on the phone (a value changed in the Parapet or Chajja sheet
comes back to the sheet; a balcony on a neighbour and on another floor; a chajja on G+1; the PDF's pages 5,
6 and 7) and of 6.3 (Add or remove panels, the cards, a hoarding, a pole, the 3D view, Back); the Google Drive connection of Arka (open point 33); Rajkumar's phone number
and login (Arka, People); his test of 6.1 with Arka's new build (Arka's `docs/testing-notes.md`, "Roof
design and the Project Coordinator: what to test") and of 6.2 on his phone (the video: its time, its look
in WhatsApp; the folder: allow it, remove the app, install it again, restore); Offering type (open points
10 and 51); his answers on the PO (who signs when, the ST Green ID in place of the PO number) and on the
site assessment form's rows. The paper PO came on 7 Dec, 17:28 (front and back): the Order can be planned
from it.

Asked for, solution given, not drawn (7 Dec, 17:28): **the site assessment form on paper** for the
Project Coordinator: two pages in the PO's look (the S7 logo, numbered parts). Page 1, SolarSquare's rows
in ST Green's words (ST Green ID for SSE ID, the structure choices of the PO, "SuryaX design made" for
"Presales 3D availability", Sales Executive for Solar Consultant, the boxes "Site assessment done by" and
"Client signature"); page 2, the roof sketch with the compass and the boxes for what stands around. Not
part of the app. The paper PO then takes the ST Green ID and a revision number, with its terms, when he
changes them.

His three steps (7 Dec 05:16) are all built: Arka's database and SuryaX 6.0; Arka's Roof design row, the
Project Coordinator, the PDF link and SuryaX 6.1; the video, the PDF and the video together and the
SuryaX folder in 6.2. Nothing of that plan is left.
- Next, when he says so: **D, the Order (PO)** and its revisions (`docs/arka-link-solution.md`), after his
  photo of the paper PO and his word on Jobs (on hold in Arka).
1. Site pack for the team: marking sheet at a larger scale, material list (the count already equals the invoices).
2. The way past check (600 mm); the green margin patch in the top view.
3. Typing a side or a diagonal later in Shape, with the solver.
4. Sun extras: direction from a shadow, shadow check, sun path.
5. The cutting (site-cut) structure in full: free lengths, legs on different levels.
6. Hindi on the document. Windows version.
7. Organisations (to sell the app to other installers): not now (7 Dec 04:56). The accounts are Arka's
   logins since 6.0, and Prepared by is the person logged in.
8. The Home screen, a splash and About with the app's own look, once he designs them.

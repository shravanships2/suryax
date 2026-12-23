# SuryaX handover: section 11 (4 of 4), open points and assumptions from 345

Part of the handover in `docs/handover/`. `CLAUDE.md` is read first and holds the map of all the files and how
to keep them. Kept in the STG project as `claude/roof-planner-handover-open-4.md`. It goes on from `open-3.md`
(points 221 to 343), which had reached 44 KB. Point 344 is taken by the branch `web-static` (the design page as a
static export, pull request 1, not merged).

## 11. Open points and assumptions (from 345; a new point takes the next number, at the end)

345. (6.16.0) **Where two sets meet**, worked out from ASK's own overhangs, not from a drawing of theirs: 650 between the
    frames for 8+6 and 10+8, 1,300 for 6+6 and 10+10, **one shared frame** for 8+8 and 8+4, the purlins of both sets
    lapped over it. ASK to confirm: may two sets share a frame, is a lap of 150 with the same bolts enough there, and does a
    20-panel table (12 m) need a gap for the steel to grow in summer. Until then: the parts list counts what stands and
    says when a frame is left over.
346. (6.16.0) On a clear moment **three quarters** of the light on the glass comes straight from the sun (`CLEAR` 0.75), for
    Agra's hazy sky. Claude's; no measurement. It weighs the shade of the sun against the shade of the sky.
347. (6.16.0) All our panels are taken as **one line on one tracker**, three strings of cells a panel, each with its bypass
    diode, the inverter at the current that gives the most. A plant wired in two lines on two trackers loses less when only
    one table is shaded: the app then says a little too much loss. The wiring is not asked.
348. (6.16.0) The sky is even: every part of it as bright (192 patches). The real sky is brighter round the sun and at the
    horizon.
349. (6.16.0) **What is best**: the most units a year; a panel in shade on 21 December, 9 to 3, weighs 2% of its year, all of
    them together at most 1% of the system's units, so between two places that make about the same the one without shade in
    December wins (the usual rule for a roof plant is no shade from 9 to 3 on that day). His word was "the best position
    where they generate the most": where the app takes the December place with a few units less, the green line says both
    ("Generation from 6,460 to 6,410 units a year*. No panel shaded on 21 December (6 before)."). The 2% and the 1% are
    Claude's; he may want the units alone.
350. (6.16.0) Best position does not weigh the family's use of the roof, the way to the tank, the length of the cable, the
    wind at a roof's edge or the look from the street. Keep free marks a part of the roof. A wish such as "towards the
    back" could become a setting.
351. (6.16.0) **Auto layout**: fewest empty places first, then fewest tables and sets; where that way loses more than 3% to
    shade, up to four others with no more empty places are tried and one that makes 1.5% more is taken (Claude's numbers).
    So the sample site's 6 kW is two separate 6-panel tables (3.9% more units than one 12-panel table), and 8 kW of 620 W
    is one 14-panel table with one place empty, before two 8-panel tables with three.
352. (6.16.0) Time on his phone not measured: on a computer Best position takes 0.2 to 0.3 s for one table and up to 2 s for
    a plant on two roofs or of 25 kW, the Sun map 0.1 to 0.4 s. A cheap phone may take five to ten times that.
353. (6.16.0) **Hot dip and ZAM change together** in Column spacing while they have the same numbers ("these tables are for
    both zam and hot dip"); the switch "Same in ..." parts them.
354. (6.16.0) The terms, Claude's on his word "use proper terms": **Frame span**, **Bay spacing**, **Diagonal**, **Rear
    column** (R1, R2). He may rename any.
355. (6.16.0) When a bay is changed, the lengths suggested for the purlins and the rear bracing keep the overhang and the
    fall of ASK's own set (Claude's). The supplier must cut to them; a hole pattern is not worked out again.
356. (6.16.0) **The units**: 1,310 a kW a year for Uttar Pradesh and its months, as SolarSquare's own page gives, then this
    roof's tilt, facing and shade. Their number is an average that already holds the usual losses. Another page of theirs
    says 1,400 to 1,450 for 1 kW in Uttar Pradesh; the Quote Maker still uses 1,533: **one number for both apps is to be
    settled**. App settings, Defaults, holds it.
357. (6.16.0) What if a neighbour builds a floor: one floor of that building's own floor height, else 3,200; its mumty and
    tank stay on top.
358. (6.16.0) The facing from a shadow: about 2 degrees off by eye (Claude's guess, not tried on a roof); it needs the
    phone's clock right and a flat roof. Offered with the sun between 5 and 80 degrees high.
359. (6.16.0) The sun's path in the video is **shown by default** ("put option to show the sun path too while playing the
    day"): the default is Claude's.
360. (6.16.0) A table given a size that does not fit where it stands moves to its best position by itself, and a copy of a
    table goes to the best free place ("even when the structure is spawned it spawns in the best place"). Undo takes both
    back in one step.
361. (6.16.0) Fit check opens on the **empty roof** while the layout is the app's own (what does this roof take), beside the
    tables on a layout made by hand. A tap on the empty roof replaces our tables on that roof.
362. (6.16.0) The range beside the units puts every height not measured at the worse end together, then at the better: wider
    than it will usually be, on purpose.
363. (6.16.0) **Still to check against real plants** (the build notes' Done when): the yearly units of three of his plants
    drawn in SuryaX beside their inverters' own. Needs his data.
364. (6.16.0) A plan with more than 13 frames prints its civil blocks on a page of their own after the layout plan, 44 rows
    a page. The number is what fits under the plan.
365. (6.16.0) The best position counts what our tables take from **the panels the customer already has on the house** (a step
    beyond open point 318, which asks for a check of it on every plan: the Checklist still says nothing of it). The panels
    of a neighbour are not counted.
366. (22 Dec) The design link, 6.15.2, waits for his Cloudflare setup and his yes to pull request 1 (`web-static`); the
    address then goes in App settings, Documents, Design page address. His word: "we'll do design link after setting up
    cloudflare workers".

The eighth paper (`docs/ui-redesign-proposal.md`, 22 Dec, proposed, not built):

367. **Built in 6.17.0 as written.** Optimise is offered for a locked table when the optimised position makes 10 units a year* or more
    above the locked one, or has fewer panels shaded on 21 December, or the table does not fit. 10 units is Claude's
    number.
368. **Closed on 22 Dec, 23:39: steel is not weighed for now; the rule is open point 379.** It was his to decide (Q2): Auto layout today (open points 349 and 351) takes the fewest empty places, then the fewest
    tables, and another option only when the first loses 3% or more to shade and the other scores 1.5% more, a panel
    shaded on 21 December counting as 2% of its year. That weight is too small at 6 kW on the standard house: the choice
    has 2 panels shaded where two tables of 8 + 4 panels have none, for 2 more columns and 41 kg more steel. Proposed:
    the rule stays, the Layout cell says that a shadow-free alternative exists, and a setting can put shadow-free first.
369. **Built otherwise in 6.17.0, see 405.** A locked table stays through a change of size, panel, option or facing when the new layout has a
    table of its size. When it has none, one question names the table. Every other question on a manual layout goes.
370. **Not measured.** The times of the paper are the engine's in node on a two-core computer (a layout 0.1 to 2.3 s, the
    search for the optimised position 0 to 2.2 s, ten options about 5 s). On a phone they are longer: Layout options and
    Size comparison are calculated when their sheet opens, row after row, and kept until the plan changes; the loss of
    a locked table is searched after the finger lifts, with "Optimising" in the cell meanwhile.
371. **Corrected in 6.17.0** (12, 15 and 20 kW on the narrow roof place 10 panels now; `test/layout170.test.js`). It was: a fault found, not corrected (no code before his word): on the narrow roof 12 kW places 10 panels and 15 kW
    places 6. Proposed with stage 1: a size that does not fit whole is laid out as Maximum, and one button sets the size
    to what fits ("Set 5.8 kW": a custom size by the panels placed).
372. **Invented for the board:** the visits, names, lead codes, times and statuses on Home. To settle: what makes a plan
    Ready (no number pending and no fault, as Before you share) and Shared (its PDF sent at least once).
373. **Needs Arka.** Company settings from Arka: a table and two functions there, by Arka's rules, in the Arka thread.
    Assumed: every page of App settings but Device is the company's; a phone without network uses its last copy; only
    the Owner edits. "Synced with Arka today, 9:12 am" on the board is an invented line.
374. **His to decide (Q3).** The terms marked "Your call": Optimise for Best position, slots for places, Irradiance map
    for Sun map, Keep-out area for Keep free; the tabs stay Build, Solar, Sun, Share unless he asks.
375. The pass over the words reads all 3,008 texts of the code, the guides and the PDF with them (`words.py` marks 266
    outside those two, and undercounts: 5 on the Sun tab, where the board changes 20). The list of every change comes
    with that stage's build notes, for his reading. Two tests are proposed: the phrases of the "not" list, and every
    label on a 360 px phone.
376. **Assumption.** With the tray lowered, the results strip shows "units a year*" and the handle's line carries
    "*Estimate". Taken as meeting his rule that the units always carry an asterisk and a clear estimate note.
377. On the measurement board the dimension is drawn at a corner of the neighbour partly behind the house. Built, it is
    drawn on an edge in view, and the camera turns to the object.
378. **His to decide (Q1).** The order and the numbers: the redesign first, as "propse me the ui/ux redesign first"
    reads, would take 6.17.0 (Layout), 6.17.1 (the words), 6.17.2 (the view and the measurement run), 6.17.3 (Home and
    company settings); the design PDF and the approval (planned as 6.16.1) would be 6.18.0, Presentation 6.19.0, the
    design link the next number after his Cloudflare setup. Nothing is renumbered in `docs/build-notes.md` before his word.

### The ninth paper (23 Dec): the Solar tab, the icons, Training

379. **His to confirm (ninth, Q1).** The rule of Auto layout without steel: the most units a year; options within 0.5% of
    the most count as equal, and among them shadow-free on 21 Dec, then the fewest empty slots, then the fewest tables.
    The 0.5% and the order of the tie-breaks are mine. Tried on two roofs (`rule.js`): 4 of 14 cases change.
380. **Assumption.** "For now" (his word on steel): when steel counts again it enters the rule as one more tie-break.
    Steel, columns and civil blocks stay shown in Layout options and the parts list.
381. **My choice.** The Solar tray as a table of tables is 607 px of content against 707 px now; the first proposal
    (tiles) measured 463 px. If he wants the shorter tray, the tiles of board 1 stay.
382. **His call.** New terms of the Solar tab: System size; Orientation with the azimuth (Facing); Parapet clearance
    (Wall gap); Structure (Structure and Structure type as one cell).
383. **Not solved.** A size is struck out only once the roof's capacity is known: today after a layout that came short.
    To know it before the first tap, Maximum must be laid out in the background; its time on a phone is not measured.
384. **His call (ninth, Q3).** The icon family: Material Symbols Rounded, weight 500 (Apache 2.0): its licence text in
    App settings, About; about 45 symbols kept in the app as files, no network. Phosphor (MIT) is the lighter alternative.
385. **To build.** The object pictures (28 kinds) and the sample plans' pictures are made by a script at build time from
    the 3D view, as one sprite; made again when a model changes.
386. **My choice.** The view's four tools as one bar with names: 3D, Plan, Structure, Irradiance: 58 px wide where the
    round buttons were 44 px. One tap each, as today.
387. **His call (ninth, Q2).** The name Training (for How to use), Sample plans, Guides; the levels Basic, Intermediate,
    Advanced.
388. **Assumption, his to check (ninth, Q4).** The nine households: plot sizes (55, 100, 150, 200, 250, 300 sq yd) and
    roof sizes are the common ones of Agra's colonies as I know them, not measured; the localities are names only, with
    no customer. Left out: the Electrical layout; a 25 kW roof (a tenth plan if he wants the upper limit).
389. **Not designed.** What ticks an exercise as done; and Practice (a sample rebuilt from its site data and compared
    with the reference): suggested as a later stage (ninth, Q5).
390. **To build.** The old examples, the samples S1 to S8 and the sample site go; the engine tests and the finger tests
    written on them (`examples.js`, `guide.js`, `fingers.cjs`, `tools/screens.txt`) move to the new plans in the same build.
391. **Not written.** The six guides: the texts of the eight guides and the two blocks merged, in the terms of the standard.
392. **Order.** Five stages now (6.17.0 to 6.17.4) and Models 1; the design PDF and the approval, Presentation and the
    design link after them (378 extended). Nothing is renumbered in `docs/build-notes.md` before his word.
393. **To build.** A card's numbers come from the engine at build time (as `plans.json` in the trial), never typed.
394. **Fact.** The tower plan (Seasonal shade): shadow-free on 21 Dec, shaded by the tower on 135 days (14 Mar to 19 May,
    24 Jul to 29 Sep, 9:00 to 10:20 am); the taller neighbour plan: shaded every morning, 9 to 11 am
    (`RP.shade.yearShade` on build 143). A change of the engine changes these; the brief reads them when the plan opens.

### The tenth paper (23 Dec): the 3D models

395. **Not measured.** The new models on a phone: the leaves are see-through cards that throw shadows. In the trial the
    sample site goes from 26,600 to 33,300 triangles. To try on his phone and the team's oldest before the leafy tree is
    the default; in 3D quality Fast the plain crown stays.
396. **To build.** Quick start's answer for each side (Road, Building, Open plot) is used and dropped today; kept in the
    plan (a new field), the road is drawn where it is. Its width (6 m) and its distance from the front (1.5 m) are assumed.
397. **Not looked into.** A satellite picture as the ground: the map services' terms and price for pictures kept offline.
398. **Assumption.** The dish is aimed for the eye (150°, 38° up), not from the satellite's true position. The shade is
    counted from the object's volume as before.
399. **His call (tenth, Q4).** Kinds the app lacks that stand on roofs in Agra (a desert cooler, others).
400. **His call (tenth, Q5).** Models 1 before Training (so the team trains on pictures that stay), or after the five stages.

### 6.17.0 (23 Dec): Layout and the Solar tab, built in the run of six

401. **Assumption (Claude's rule).** An option that would leave a table less than half full (one panel on a 4-panel
    table) is weighed only when no other option fits whole. Tried on a 6.4 m wide roof, 11 panels of 580 W: a 10-panel
    table and one panel on a 4-panel table made 1.3% more than three 4-panel tables before the positions were optimised.
402. **Assumption (Claude's number).** An empty slot counts against an option as 5% of one panel's year, about 40
    units (`SLOT` in `layout.js`). Without it the sample site at 3 kW took an 8-panel table with two slots empty for
    0.8% more units than the 6-panel table. He asked for the fewest empty places on 6 Dec; on 22 Dec he said steel is
    not weighed for now. The four cases of the ninth paper are unchanged by it.
403. **Not measured.** The time of a layout on a phone. Up to six options are weighed, each at its optimised position:
    the standard house at 3 kW takes 0.8 s on the build machine (0.34 s before), at 6 kW 1.9 s (0.16 s), the school roof at
    25 kW 6.9 s (1.8 s). A phone may be two to three times slower. If it is too slow for him: fewer options weighed
    (`MOST`), or the first option shown at once and the others weighed behind it.
404. **Built beyond the boards.** A second kind of lock: a table with its own column height, civil block, legs or its own
    empty slots is locked as built (`'set'`), shown with the lock and "Locked · own settings", released by Unlock.
    Without it a new layout would drop those settings without a word. Optimise moves such a table and keeps its lock.
405. **Built otherwise than written.** A4 of the eighth paper: "A locked table stays if the new layout has a table of
    its size." Built: a locked table stays whenever its panels fit the size, and the rest is laid out round it; the
    question comes only when its panels are more than the size takes.
406. **Built beyond the boards.** A fifth state of the Layout cell: "Selected · 8 + 4 panels", when the sets are the
    person's (an option taken in Layout options; tables added or deleted by hand). Auto, in Layout options, returns to
    the app's choice.
407. **To know.** The loss in "Manual · −390 units a year*" is counted by moving the locked tables only, the others
    where they are (`RP.layout.best`). A whole new layout could gain more; it is never less.
408. **Built otherwise than drawn.** The table headers say "Generation*" (the terms of 6.14.2: Units a year* is not a
    label); boards 3, 4, 9 and 10 said "Units a year*". Under a number the unit stays "units a year*".
409. **Not measured on a phone.** Size comparison lays out eight sizes with the whole rule: 21 s on the build machine
    for the standard house, row after row, kept until the roof or the system changes. A row taken is laid out again
    (it is not copied from the kept row).
410. **Built as the boards drew it.** Add table adds at once (one tap), at the optimised position; "Sizes that fit"
    stands beside it and at the foot of Layout options. There is no Add table sheet.
411. **Kept.** One line under a table's card: "Press and hold to move. Drag the handle to rotate." (the table of terms
    of the eighth paper). The ninth paper's "no help on the tray" is kept for the Solar tray.
412. **For 6.17.4.** "*Estimate" stands at the top right of the Solar tray; the handle of the lowered tray takes it.
413. **Not understood, asked, not answered.** 23 Dec, 03:23: "other objects like wall which can be added on a wall or
    anywhere". The wall, chajja, balcony, gates, room, floor and part floor exist. Nothing is built for it.
414. **Told otherwise.** He was told five versions (6.17.0 to 6.17.4) and Models 1 without a number. Built as six:
    Models 1 is 6.17.2, Training 6.17.3, the view and the measurement run 6.17.4, Home 6.17.5.
415. **Built.** Each build stays as a release of its own, `v<version>-build-<n>`, beside `test-latest`. Android installs
    an older build only after the app is removed from the phone (the plans stay in Documents/SuryaX and in Arka).
416. **For 6.17.3.** The guides and worked examples of How to use were only renamed where they named a command that
    is gone (Best position, Auto layout, Fit check, Sets, Sun map). Their steps were written for 6.16 and are written
    new with Training.
417. **Built otherwise than written.** A6: the Position cell opens a table's card only when the table is locked or does
    not fit. On a table the app placed it would push "Add or remove panels" below the fold of the card, which he asked
    to see without a scroll (9 Dec; the check of 6.6.2). The Layout cell of the Solar tab says Auto for the system.

**6.17.1, the words and the icons** (Claude's picks where the papers left a choice, and what was not done; his to change):

418. **Not in the pass.** The Electrical layout (`elecui.js`, `engine/elec.js`) keeps its texts as they were ("Laid by
    hand: you place every part ..."): it is not to be started without his word. How to use, the worked examples and
    the sample designs (`guide.js`, `engine/examples.js`) are written new by Training in 6.17.3; the words test takes
    those two files in then.
419. **An eighth trade icon.** The ninth paper named seven (plan view, structure, irradiance map, sun path, table,
    keep-out area, lightning arrester). A wall is drawn as an eighth: the family has no symbol that reads as a wall.
420. **Built otherwise than written.** The ninth paper, section 4, rule 4: "A brand's mark (WhatsApp) as its owner gives
    it." The Message tile carries the family's chat symbol, not WhatsApp's mark: a brand's logo is not drawn into the
    app by Claude. His own choice: the mark as a file from WhatsApp's brand page, placed by him.
421. **Built otherwise than drawn.** Share is Android's share symbol and the menu is three dots upright (`share`,
    `more_vert`): the app is an Android app. Board 11 drew the other platform's share symbol.
422. **Inter's licence by its name.** Open-source licences shows the texts of the Apache License 2.0 (Material
    Symbols) and of the MIT License (three.js). Inter is listed with "SIL Open Font License 1.1" and where its text is
    read; the text itself is not in the app (it holds a dash, which the repository's rule on dashes does not allow;
    the font files carry their notice). His word if the text should be in the app as its authors wrote it.
423. **Terms beyond the paper's table: Claude's picks.** "Pre-share check" (was Before you share); "Rotate" and
    "Rotation" (was Turn, Turned); "Azimuth" for a table on its card, in the PDF and the video (was Faces, Facing);
    "Mounting" as the section's name; "obstructs"; "may shade 2 panels on 21 December"; "measurements pending";
    "Front view, oblique"; "Rendering video". All 494 are in `words-6.17.1.md` and `words-6.17.1-2.md`.
424. **Not measured on a phone.** The pictures of the kinds are drawn once after an update, one a frame, from 3 s
    after a plan opens: 6.6 s for the 29 of them on the build machine (software 3D). They are kept in the phone's
    local storage for that build (about 0.5 MB), so the next start has them at once. On a slow phone the view may
    stutter in those seconds.
425. **Built otherwise than drawn.** Board 11 drew each object on a roof. The pictures show the object alone on a
    clear ground (a chajja and a balcony on a piece of wall), so that it reads at 36 px. Proposed panels and Existing panels keep an icon: their picture would be the same blue table twice.
426. **Icons kept and removed.** App settings, the menus and the Share tiles keep an icon a row (board 7). The icon
    was removed from the options of a list that are of one kind (the positions of the lightning arrester, single or
    double gate, the walls a neighbour adjoins): there it said nothing the label did not.
427. **Kept.** "Make" as the trade's noun (Makes, wattages and sizes); "House facing" and "Wall 1 · faces S" (a
    house and a wall face a direction; a table has an azimuth); "this phone" for where a plan is stored (Plans on this
    phone), "device" in the two messages about a sensor.
428. **Changed, not in a paper.** The Height cell of a building: "Height · G+1" as its label and the mm as its value.
    "G+1 · 6,400" in the value was cut on a phone of 360 px.
429. **The words test is Claude's reading of his standard**: 56 rules (`NOT` in `test/words171.test.js`), two texts
    exempt as his own (a standing point of the PDF, the first line of the message to the customer). It reads texts
    in the code; a text made from his data (a structure type's name, a panel model, a note he typed) is not read.
430. **The Android part** has three messages of its own, changed by hand and not read by the test: "Restarted. All
    plans are saved.", "No application available to open this file.", "Select a file".
431. **"About" is not a screen.** The ninth paper put the licence text into "App settings, About". It opens from the
    row Open-source licences at the foot of App settings, under the version line. No screen shows the app's name
    (7 Dec).

**6.17.2, Models 1** (the tenth paper; Claude's picks and assumptions, his to change):

432. **Not measured on a phone** (395 stays open). Trees in leaves are what Normal and Sharp draw; Fast keeps the
    plain crown and the palm's plain strips. The sample site is 179 meshes and 33,254 triangles (26,600 before, by
    the paper's count). His phone and the team's oldest are to judge: if the view drags, 3D quality Fast; his word if
    the plain crown should be the default instead.
433. **Assumption (396, built).** The road is 6 m wide and starts 1.5 m off the buildings on its side; it runs 9 m past
    the outermost building both ways; where a building stands across it nearer than that, it narrows to no less than
    3 m. Trees and poles are drawn where the plan has them, also when that is on the road.
434. **Built beyond the paper.** The house's card has **Adjoining road**: a chip for each wall. The paper kept the
    road to Quick start's answer; without the card a wrong answer could not be corrected, and a plan made without
    Quick start could have no road.
435. **Kept, not drawn.** Quick start's answers Open plot and Building are kept in the plan too (`site.sides`); only
    a road is drawn (the open plot is M13, Models 2). A building answered adds the neighbour as before.
436. **Assumption.** The wall colours: Cream #EBDDC2 (as every plan before), White #F1EFEA, Light yellow #F1E6B6,
    Peach #F1D6C0, Grey #CFD0D2; the band, the plinth and the coping are tones of the colour (0.93, 0.78, 0.885).
    One colour for the whole house: its floors, rooms and mumty take it. For the 3D view, the PDF's pictures and the
    video; the measured drawings of the PDF are not coloured by it.
437. **Assumption.** The water heater's tubes face true south (the tank along the long side away from it). The
    engine shades from the object's whole volume as before, a little more than open tubes cast: on the safe side.
438. **Built as assumed (398).** The dish is aimed at azimuth 150 and 38 up, for the eye.
439. **His call.** Every pole taller than 4 m carries a street light on an arm, on the side away from our house
    (the paper drew it so). A pole that has none on site is drawn with one. A choice on the pole's card, if he
    wants it.
440. **Changed with it.** The contact shade round the foot of the water heater is gone (it is open underneath now).
    The pictures of the kinds are drawn again after the update and when 3D quality changes.
441. **Drawn a little small.** A card of leaves has its middle inside the engine's outline by 0.6 of its half size,
    so the crown drawn is slightly inside the volume that shades. The engine's shade is the one that counts.

**6.17.3, Training** (the ninth paper, section 5; Claude's picks and assumptions, his to change):

442. **Claude's pick (390 said: the old examples go and their tests move).** The old examples, the samples and the
    sample site are gone from every screen, and `guide.js` is removed. Their plans stay in the code as **the plans of
    the checks** (`www/js/engine/examples.js`): about 380 finger checks and 60 engine tests are written on their
    numbers and the emulator's pictures open them by link. Moving every one to a new plan would have changed hundreds
    of expected numbers in one unattended build for no difference on the phone. The nine sample plans have tests of
    their own. The words test does not read `examples.js` (no text of it is on a screen). The checks of the old
    screens themselves (a sample's card, an example's page) are removed; what S1 to S8 showed stays tested on the
    engine (`test/samples143.test.js`).
443. **Fact.** A card's numbers are counted with the default settings (1,310 units per kW a year, Waaree 580 W, the
    default structure type and column spacing). The brief of an opened plan shows the result on this phone: with
    other App settings the two differ. The card's note names the units per kW it was counted with.
444. **Assumption (388 stays open).** The nine households carry colony names of Agra as their address (Shastripuram,
    Tajganj, Kamla Nagar, Dayal Bagh, Sikandra, Balkeshwar, Khandari, Avas Vikas, Jaipur House), chosen by Claude
    for the kind of house, not from a survey. The customer of a sample plan is "Sample plan: <name>, <size>".
445. **Claude's pick (389).** An exercise is ticked once its screen was opened from the brief, for the session: not a
    test of the result, and not kept when the plan is closed. No Practice mode.
446. **Claude's pick.** A sample plan is a finished survey, every height measured by laser meter, so its design PDF
    carries no Draft mark. Obstructed roof alone has the heights of its two neighbours counted by floors, for its
    exercise Pending measurements. (The paper's trial had every neighbour counted by floors.)
447. **Written, for his reading (391).** The six guides are Claude's texts in the standard for words, with the facts
    of the eight old guides kept (tolerances, the order when a size does not fit, what the layout does not
    consider). `docs/handover/training-6.17.3.md` holds them word for word. The exercises are named after the
    screens as built, not as the paper named them ("Table sizes that fit", "Scenario: neighbouring building one
    floor higher", "Delete the water heater").
448. **Changed with it.** The site sketch (`RP.doc.sketch`, used by the guide First design only) writes a rectangular
    roof by its front wall and one side wall: the length across the rear ran through the mumty.
449. **Not measured on a phone.** A card's picture is drawn by the phone when the card is first shown: nine pictures
    in about 5 s on the build machine, kept afterwards (about 120 KB). The picture has no ground, no road and no
    shadows; a tower or a tree away from the house is outside it. The first drawings of the guides Layout and fit
    and Shadow analysis are calculated when the guide opens (some seconds here).
450. **Claude's pick.** The words of the brief: Brief, Site, Design, Exercises, "1 of 2 done", Duplicate as a new plan,
    View the plan (board 13's), and its rows Roof, Part floor, Roof edge, House facing, Rooftop objects, Existing
    panels, Surroundings, System, Generation*, Solar access, Panels shaded, 21 Dec.
451. **Corrected against the paper.** Two roof levels shows "Tables on two roofs, Civil block positions, Parts list":
    the engine lays a 10-panel and an 8-panel table there, no joined table, so "Joined tables" is not said. Shadow
    analysis in the guides and on the cards names the screen as it is titled: **Annual shade analysis**.
452. **Not built.** A tenth plan for the upper limit (25 kW) and Practice (388, 389): his word.

**6.17.4, the larger 3D view and the measurement run** (the eighth paper, 5 C and D; boards 5 and 6):

453. **Claude's pick: what raises a lowered tray.** Board 5 shows a table selected on the model with the tray lowered,
    so a tap on the model keeps it. The rest is not on a board: a tab (also the open one), a mode (Trace, Draw), a
    card asked for from a list or a pill, the number pad and a plan opened raise it. His to change.
454. **Claude's pick: one position for all tabs**, kept while the plan is open, not kept for the next plan or the next
    start of the app (the build notes said: per tab is not needed).
455. **The tray does not follow the finger.** The handle changes the position when the finger lifts (a tap, or a drag
    of 10 px or more). A tray that slides with the finger needs the 3D view sized on every frame; not built.
456. **At a fit the roof is about 11% larger in the lowered view on the standard house, not as much larger as board 5
    drew it.** The view never turns, and the fit of 6.17 is already as wide as the window, so the taller window shows
    more round the roof rather than a much larger roof. A person who zooms in gets the whole window. To make the
    lowered fit tighter the view would have to turn to the long side of the roof: not done (a view that turns when a
    tray moves reads as a fault).
457. **In the instant the window changes, what is nearer or farther than the roof shifts by 16 to 32 px** (the picture
    is held at the roof's depth; the camera's angle of view is fixed at 45°). The ease that follows is 420 ms. Not
    measured on a phone: his test.
458. **Not measured on a phone: the lowered view draws 61% more pixels.** On a slow phone the 3D view may drag while
    lowered; 3D quality Fast is the same setting as for the trees (432).
459. **The pad differs from board 6 in two places.** The units stand beside the number, not in the head (a long name
    keeps its line: "Gap from Neighbour 2 to the house"). Six floor chips are kept (G to G+5; the board drew five),
    with the floor height as the seventh cell, "Floor 3,200".
460. **The pad's own line of words is not shown in a run** ("From the inside face of the wall to the nearest side of
    the mumty."): the dimension drawn on the model says it, and the pad would stand over the view with it. It shows
    for a number with no dimension. A pad that stands alone keeps its line.
461. **Next keeps the number shown, typed or not, and it counts as measured** (as Done on a pad always did: a default
    confirmed is measured). Skip is the key for "not measured yet".
462. **A position counts as measured with the first of its two distances** (6.15.1). In a run both are asked; when the
    second is skipped the row still leaves the list. So "entered" and the count before do not always add up, and the
    closing message says what was entered and skipped, and "None pending." only when nothing is and nothing was
    skipped. Two marks a position would need a change of the plan's data: not in this build.
463. **In a run a touch on the model does not close the pad**; the view cannot be turned while a pad is open (its
    backdrop takes the touches, as every sheet's does). The view goes to the dimension by itself.
464. **At the end of a whole run nothing stays selected and the view returns to the whole roof.** Ended on the way
    (Done, the cross), the thing in hand stays selected and the view stays.
465. **The dimension of a gap of 0** (a neighbour against the house, a mumty in a corner) is its number at the place
    of contact, with the wall drawn; there is no line to draw.
466. **Feet and inches in a run: one key for the feet mark and the half inch.** The grid of board 6 has one free key.
    A pad that stands alone keeps its two keys.
467. **The emulator's pictures take about 53 s each since 6.17.2** (35 s in 6.17.0): 77 screens are over an hour. The
    pictures of 6.17.2 were made to number 50 only (the next push ended the job); those of 6.17.3 hold every screen
    of 6.17.1 to 6.17.3.

**6.17.5, Home by today's visits** (the eighth paper, 5 E; board 7):

468. **What a site visit of today is**: a lead of the person with `visit_today` (Arka's own mark for a visit today), or
    a technical survey asked of this person (`survey_at`) on today's date. Both in one list, by time; a survey says
    "Survey". If his team plans visits in Arka in another way (a follow-up with a time, say), Home does not
    see them: his word, and then Arka's function.
469. **Claude's pick: Open plan opens the newest plan of the lead** when the lead has several on the phone; the others
    are in the list below.
470. **Claude's pick: the statuses.** Draft while measurements are pending, also when a draft PDF was shared; Ready
    when measured whole (the tag said Measured since 6.15.1; board 7 says Ready); Shared when the design PDF went out
    as the plan stands. A plan changed after sharing is Ready again: what was shared is no longer the plan.
471. **Shared means handed to the phone's share sheet.** The app cannot know whether the message was sent. A plan
    restored from Arka or opened on another phone is not marked Shared there (the mark stays on the phone).
472. **Pending setup lists the Design page address although nothing uses it before 6.15.2.** The paper names it; the
    row says what it is for. And Column spacing stays pending until he changes a value or presses Confirm ASK's
    values: the app cannot know by itself that the supplier's values are his.
473. **Not built: the company's settings from Arka** (open point 373): a table and two functions in Arka, by Arka's
    rules, in the Arka thread. The board's "Company" marks and the sync row are left out until then.
474. **The emulator cannot picture Home with visits** (its build has Arka's address and nobody logged in: the login
    screen). The finger flow `build6175` draws it against the fake Arka; the pictures of it are from this session.

**The eleventh paper, 23 Dec** (`docs/home-structures-proposal.md`; proposed, not built):

475. **His to confirm.** 6 x 8 is read as the front column 6 ft and the rear 8 ft: the kit's 1,800 and 2,400 mm (5 ft
    11 in and 7 ft 10 in; the site-cut presets use 1,829 and 2,438).
476. **His call.** HDG or HDGI on the screens (he wrote "hdgi"); the paper uses HDG.
477. **Needs Arka.** Owner and Staff: one migration there (a right Manage SuryaX settings, `suryax_me` saying it, the
    company settings as a table and two functions), in the Arka thread, on his word (373 and 473 with it).
478. **Not looked up.** Whether Arka has a role with Use SuryaX and nothing else, for a person who uses only SuryaX.
479. **Assumption.** The proposed look of existing panels is the app's own older module (white backsheet), made for
    the two pictures by one changed line in a scratch copy. "On the customer's own house" is to be told by the block
    the table stands on; a neighbour's panels stay quiet.
480. **Claude's number.** A civil block keeps 300 mm clear of a rainwater outlet.
481. **No source.** Column stubs, the desert cooler and pipes on blocks are from site knowledge; his to confirm.
482. **To read before building.** The clearances of an overhead line: the text found is the Indian Electricity Rules
    (2.5 m above and 1.2 m beside a flat roof, low and medium voltage); the current CEA safety regulations, and the
    higher voltages, were not read.
483. **His to confirm (413 with it).** "On a wall or anywhere" is read as Mounting: on the roof, on the parapet, on a
    wall face.
484. **Claude's pick.** Option A for the three tab icons. At 24 px the sun with the shadow of a block is the busiest.
485. **Not measured.** The opening is 0.9 s on a cold start only; the prototype runs in a browser, not in the app, and
    its sun times come from a short formula of its own (7:05, 12:18 and 5:31 on 23 Dec), where the app has its engine.
486. **23 Dec, 14:28: yes to the whole paper, not to the tab icons.** Taken as proposed on his "yes to all" (not
    answered one by one): HDG (476), Column extension as To order, every site-cut size Not offered, Mounting as read
    (483), the opening on a cold start only (485), the Arka change planned in the Arka thread (477). The three tab
    icons are proposed again in three styles (C solid, D two-tone, E Sunlit in colour); Claude's pick is D. **The
    build of the paper starts on his pick.**
487. **23 Dec, 14:40: D · Two-tone, "for now", and his word to build.** Read as: the whole eleventh paper and the icon
    round, in one run (6.18.0, 6.18.1, 6.18.2; 6.18.3 waits for the Arka thread). Claude's pick: **Electrical and
    Share are drawn two-tone too**, so that the bar is one family (he was shown the three of the board with Share in
    its outline). "For now": the style or a subject may still change.
488. **6.18.0, the name of a structure.** "ASK 6 × 8 ft · HDG": the multiplication sign and "ft" as the app writes
    sizes; a height to the half foot (475). Elevated from a front column of 1,500 mm (the paper's number). A type with
    an entered name keeps it and is a row of its own; a copy made before 6.18.0 is so named ("ASK 150 Hot dip
    (copy)"): its Name row offers the generated name. "Hot dip" stays as the coating of a part ("C 150×60×15×2 · Hot
    dip"); only the name of a type says HDG.
489. **6.18.0, availability.** His two types In stock, the five site-cut sizes Not offered, the column extension To
    order: as the paper, on his "yes to all". A plan on a type or a size that is Not offered keeps it. **Anyone can
    change availability in App settings** until Owner and Staff are built (6.18.3). **To order changes nothing but
    the mark**: no document and no parts list says that a column extension or a type is to be ordered; whether the
    site sheet should, is his to say.
490. **6.18.0, Column extension is also the name of a shorter column** (a minus value, as since 6.4.1): "Column
    extension −150 mm". The trade's word for a column cut short was not looked up.
491. **6.18.0, the look of existing panels.** Blue polycrystalline cells, 6 by 12, on a white backsheet, whatever the
    customer's plant really is, at the size of the plan's own panel (an existing table has no panel size of its own);
    grey steel; a dark-blue outline; the tag only in the Plan view. Nothing of it was seen on a phone.
492. **6.18.0, the structure in a document.** "ASK prefabricated kit, elevated, 6 × 8 ft, hot-dip galvanised ·
    8-panel table (2 × 4) · Column height 1,800 mm (front) and 2,400 mm (rear)": the mm stand in the column heights
    of the same line, where the paper's example had them in brackets after the feet. A named type: "Prefabricated
    kit, <name>".
493. **6.18.0, the groups on a phone with one product.** With his two types the lists show one group, Elevated, and
    one row: the grouping costs a heading and tells nothing yet. Kept, as the paper has it; it earns its place with
    a second height.
494. **6.18.1, the greeting.** Morning to 12, afternoon to 5, then evening, by the phone's clock; the first name from
    Arka; with no visit today only the day stands. No "Welcome", no "My plans".
495. **6.18.1, Sun today.** The place of App settings (Agra), not where the phone is; the numbers as Home is drawn
    (they do not tick). **The card does not say why it is there** (a shadow is measured best between 10 and 2; the
    facing by the sun needs the sun 5 to 80° high): one line under it would, his to say.
496. **6.18.1, the plans.** A lead's several plans are one row only under All with no search; a filter's count is
    of all plans, not of the search; Not linked only where the build has Arka's address; Approved and Changed after
    approval (not made yet) have no filter. **A row keeps its menu button** (the prototype's row had none): Link to
    lead, Duplicate, Share the plan file and Delete need a way in.
497. **6.18.1, the pictures of the plans.** Made on Home, one at a time, which starts the 3D drawing on Home; kept in
    the phone's small store (about 4 KB a plan). How long a phone takes for twenty plans, and what the 3D drawing
    started at the opening costs an old phone, is not measured.
498. **6.18.1, the opening.** 0.9 s and 0.46 s; the company's own logo as one picture where App settings carry one;
    on the login as on Home; a plan left open is shown by a fade. The sun of Sun today moves once, after it.
499. **6.18.1, the mark of work in progress.** The paper's "Rendering views · 4 of 11" is not a stage of the app:
    each page of the document draws its own views, so the count is of pages ("Composing pages · 3 of 12"). **A
    stroke runs round the outline while work runs** (the paper: the mark "does not loop for show"): without it a
    long stage with no count would look stopped. With Reduce motion on nothing runs.
500. **6.18.1, the person in the head.** Initials and the menu; the role (Owner, Staff) stands there from 6.18.3.

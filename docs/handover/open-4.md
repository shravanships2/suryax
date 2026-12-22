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

367. **Assumption.** Optimise is offered for a locked table when the optimised position makes 10 units a year* or more
    above the locked one, or has fewer panels shaded on 21 December, or the table does not fit. 10 units is Claude's
    number.
368. **His to decide (Q2).** Auto layout today (open points 349 and 351) takes the fewest empty places, then the fewest
    tables, and another option only when the first loses 3% or more to shade and the other scores 1.5% more, a panel
    shaded on 21 December counting as 2% of its year. That weight is too small at 6 kW on the standard house: the choice
    has 2 panels shaded where two tables of 8 + 4 panels have none, for 2 more columns and 41 kg more steel. Proposed:
    the rule stays, the Layout cell says that a shadow-free alternative exists, and a setting can put shadow-free first.
369. **Assumption.** A locked table stays through a change of size, panel, option or facing when the new layout has a
    table of its size. When it has none, one question names the table. Every other question on a manual layout goes.
370. **Not measured.** The times of the paper are the engine's in node on a two-core computer (a layout 0.1 to 2.3 s, the
    search for the optimised position 0 to 2.2 s, ten options about 5 s). On a phone they are longer: Layout options and
    Size comparison are calculated when their sheet opens, row after row, and kept until the plan changes; the loss of
    a locked table is searched after the finger lifts, with "Optimising" in the cell meanwhile.
371. **A fault found, not corrected** (no code before his word): on the narrow roof 12 kW places 10 panels and 15 kW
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

# SuryaX handover: section 5 (5 of 5), the app: the redesign of 6.17.x

Part of the handover in `docs/handover/`. `CLAUDE.md` is read first and holds the map of all the files and how
to keep them. Kept in the STG project as `claude/roof-planner-handover-app-redesign.md`. Started with 6.17.0: the six
builds of the redesign (his word of 23 Dec 2026, 03:25: "build"), each under its own heading, as the screens are now.
The papers they come from: `docs/ui-redesign-proposal.md` (the eighth), `docs/solar-training-proposal.md` (the ninth),
`docs/models-proposal.md` (the tenth). Where an older file of section 5 describes a screen as it was, this file wins.

## 5. The app, feature by feature (continued)

### Solar (6.17.0): the layout without commands

**The model** (the eighth paper, rules A1 to A6). The layout is automatic: the app chooses the tables and puts each
where the system generates the most, and does so again after every change to the roof, the size, the panel, the
structure type or the orientation. There is no manual layout of the whole plan, and no button Auto layout, Best
position or Fit check.

| Rule | As built |
|---|---|
| A1 | A table moved or turned by a finger, turned 180°, or given a typed distance or azimuth is **locked** where it was put: `t.locked = 'pos'`. Only that table. A table with its own column height, civil block height, legs or its own empty slots is locked as built: `'set'` (not on the boards: without it a new layout would silently drop those settings; open point 404). `solar.mode` stays in the plan as a copy: `'hand'` while a table of ours is locked (`SO.syncMode`, called by `A.change`). A plan saved by 6.16 with the manual layout opens with every table locked `'pos'` (`PL.normalise`). |
| A2 | One **Layout** cell (`P.layoutState`, `data-lay`): `auto` "Auto · optimised" or "Auto · shadow-free alternative" (the layout has panels shaded on 21 Dec and an option weighed has none); `selected` "Selected · 12 panels (8 + 4)" (the sets are the person's: an option taken in Layout options, or tables added and deleted; open point 406); `manual` "Manual · −390 units a year*" with the lock, or "Manual · 1 table locked" while there is no gain; `short` "10 of 11 panels placed" with **Set 5.8 kW**; `unfit` "Table 2 does not fit"; `none` "No table placed" with the layout's reason under it; `busy`. The right end is the one command there is (Optimise, Set), else the link Options. |
| A3 | **Optimise** (`P.optimise`) shows only when there is a gain: `A.gainLater` works it out in the background on a copy 500 ms after a change, whenever a table is locked or does not fit (`RP.layout.best` for those tables, then the report with the shade before and after): `state.gain = { ver, ids, tables, units, dec, fit }`. `A.gainOf()`: 10 units a year or more, or fewer panels shaded on 21 Dec, or a table that does not fit would. Optimise moves the tables and releases their position locks; the tables stay what they are. A `'set'` lock stays. With no lock left the sets become the person's unless they are the ones Auto chose (the Layout cell then reads Auto again). One of several locked tables, from its card, is searched again by itself. Undo restores. |
| A4 | A size, a panel, a structure type, an orientation: the unlocked tables are laid out again, without a question (`A.change(fn, { placeAgain: true })`; `RP.layout.place` keeps every locked table and lays out the panels still wanted round them). The one question (`askLocked`, `RP.layout.lockedOver`): a locked table whose panels are more than the new size takes: "Release Table 1?", "Table 1 is locked with 8 panels. This size takes 4 panels.", Release and lay out, Cancel. As built the locked table stays whenever its panels fit the size (the paper: "if the new layout has a table of its size"; open point 405). After a hand move, a table the app placed that no longer fits is laid out again (`A.change` without `keepPanels`). |
| A5 | A size that does not fit whole is laid out as Maximum (never more than asked), so more asked never places fewer. The Layout cell says "10 of 11 panels placed"; Set 5.8 kW makes the size the panels placed (`target = { panels }`). The sizes that need more panels than the roof took are struck out in the size control (`roofCap`). Nothing is said in a message that leaves. |
| A6 | A table's card opens with the same cell, **Position** (`positionCell`), when there is something to state: "Manual · −390 units a year*" with Optimise; "Manual · placed manually" or "Locked · own settings" with **Unlock** (`P.unlock`); "Does not fit" with Optimise. A table the app placed has no cell: its head says "Fits", and the cell would push Add or remove panels out of sight, which he asked to see without a scroll on 9 Dec (open point 417). The card stays open when its table is laid out again (a new size on the card): `A.placePanels` picks the new table of the same size. |

**What the person does to the tables sets the size** (`SO.sizeFromTables`, called `follow` in `solarui.js`): Add table,
Copy, Delete, a table's size, a panel added or removed. The size becomes the panels on the roof (a size in kW stays
while the tables carry its panels) and `solar.sets` the sizes of the tables, so the next layout makes the same tables.
A site-cut system has no sets: its tables are locked as they stand. A new table (Add table, Copy, the mark of the
Irradiance map) stands at its optimised position and is not locked; with no free position it stands in the middle of
the view, locked, with the reason on its card. A size taken in Sizes that fit is locked on its roof and azimuth.

**The Solar tray** (`P.tray`, the block `.sv` in the tray; the ninth paper, section 3; 611 px of content on the
standard house against 707 px):

| Part | |
|---|---|
| "*Estimate" | At the top right (the handle of 6.17.4 takes it). |
| The result | One strip (`.sv-strip`): panels ("10 of 11" in amber when short), kWp with two decimals, units a year* (a tap: Generation, `data-gen`), solar access (amber with panels shaded on 21 Dec). |
| Surroundings | A row only while nothing is entered round the house: "Not entered · open site assumed", Enter (`data-around`). |
| System size, kW | One control of eight (`.sv-seg`, `data-kw` 2 to 10 and `max`), **Compare** beside the label. A custom size shows in the label: "System size · 5.8 kW · 10 panels". |
| Layout | The cell above. |
| The tables | A table (`.sv-tb`): Table, Panels ("3 of 4" with empty slots), Shaded, 21 Dec (amber when not 0), Generation* (the term of 6.14.2 for a label; the boards said Units a year*, open point 408). A locked table carries the lock (`data-locked`). A row opens the card. Last row: **Add table** (one tap, at the optimised position) and **Sizes that fit**. |
| Lightning arrester | One row: "1 m · Table 1, top purlin"; Add when there is none. |
| Design parameters | Four cells (`.sv-cell`, `data-cell`): Panel, Structure (the structure type; "Prefabricated kit" or "Site-cut · 2 rows · hot dip"), Orientation (Parallel to walls or True south, with the azimuth; a list of the two), Parapet clearance (This plan or Default). |
| Existing panels | Their tiles, as before, when the site has any. |

**Layout options** (`P.layoutOptions`; in place of Sets): Current first (Auto, Selected option or Manual, with its
empty slots, columns and steel), **Auto** when the layout is not the app's own (it releases every lock), the other
orientation on a house that does not face south, then the alternatives: each with its plan from above (`thumb`: the
panels shaded on 21 Dec in amber), "Shadow-free, 21 Dec" or "2 panels shaded, 21 Dec", its empty slots, columns and
steel, its units a year* and the difference to the current one. A joined table says its sets: "1 table · 12 panels
(8 + 4)". At its foot: Table sizes that fit. The options are those the layout weighed (`state.options`, kept for the
roof and size, counted in the background by `P.optionsLater`); when the layout ended at its first option, or the
sets were selected, the sheet weighs them itself (`place(..., { all: true, weigh: true })`, "Calculating alternatives").
An option taken sets `solar.sets` and lays out again.

**Size comparison** (`P.sizeComparison`; in place of the chip Other): 2 to 10 kW and Maximum, each as Auto lays it
out on this roof: Panels, Shaded, 21 Dec, Solar access, Generation*. A size that does not fit: "Does not fit · space
for 10 of 14 panels" (sizes past what the roof takes need no layout of their own). Row after row when it opens
(21 s for the eight on the standard house on the build machine, open point 409), kept in `state.sizes` until the roof
or the system changes. A row sets that size. **Custom size**: kW or Number of panels.

**Table sizes that fit** (`P.fitsHere`; was Fit check): the same sheet, by azimuth, "With the tables placed" (the
default from the tray) or "Empty roof" (from Layout options).

**Link parameters** (`main.js`, for the checks and the emulator's pictures): `sheet=options` (Layout options; `sheet=sets`
still opens it), `sheet=compare` (Size comparison), `lock=1` (the first table moved 1.6 m to the rear and locked),
`sheet=panel` and `sheet=structure` (the cells of the Solar tab). A link with `kw=` waits for its layout (up to two
minutes) before it opens a sheet.

**Terms changed with it** (the eighth paper, section 6; the ninth, 3): Optimise, optimised position; Layout options;
slots (was places); System size; Orientation and azimuth (was Facing); Parapet clearance (was Wall gap); Structure;
"Optimising position" on the pill; "Calculating layout" (was Placing the panels); Peak months, Minimum months, Monthly
generation, minimum to maximum; "Undo to restore". The Sun tab: View layers, Irradiance map, Shadow area, "30°
elevation · azimuth 144° SE", the day without "This day", Shadow-free period, Panels shaded, Average daily generation,
Annual, Shading by obstruction, No shading, Thin shadow line, Monthly generation*, Minimum and maximum, Scenario:
neighbouring building one floor higher, Shadow analysis in progress, of annual generation. The guides of How to use
were renamed where they named a command that is gone; Training (6.17.3) writes them new.

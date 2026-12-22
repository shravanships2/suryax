# The UI and UX redesign (the eighth paper)

22 Dec 2026. **Proposed. Nothing of it is built.** Written on Bharat's two messages of the evening:

- 21:44: "im not liking the ui/ux experience of the best position like its just confusing using auto layout or best
  position idk make the ui more smart robust. like even if you can you can make the whole ui/ux and the pages and
  settings of everything and all even more smart and robust and one should easily make the plan fast and accurate and
  can see properly so propse me the ui/ux redesign first"
- 22:32: "and also no ai slop terms proper terms professional all over the ui and no ai slop ui too professional ui and
  all"

Read as: (1) Best position against Auto layout confuses; (2) the whole app may change where it gets smarter and more
robust; (3) three goals: a plan made fast, made accurately, and the roof seen properly; (4) professional terms and a
professional UI on every screen; (5) the proposal first, no build.

The boards: the canvas **SuryaX UI redesign proposal** (https://claude.ai/artifact/URovDbnJSNmReFJ2keNoHA), eight
artboards, and the same eight as pictures in `docs/ui-redesign/`. Each proposed screen is the app's own page (build 143)
with the proposal drawn over it by a script; every number on it is asked of the engine as it is. The trials are in
`docs/prototypes/ui-redesign/` (section 10).

## 1. What was measured

Build 143, on a phone screen of 412 x 826 px (the app area of a common phone).

| # | Finding | Measured |
|---|---|---|
| F1 | One job has seven entrances. | Auto layout; Best position; Sets, Automatic; Add table, "In the best free place"; the Sun map's mark; the chip Best position on a table's card; "Move to the best position". |
| F2 | Best position does nothing on an automatic layout. | Standard house, 3 kW: "Table 1 is in the best position: 4,420 units a year*." Since 6.16.0 the automatic layout already puts every table where it generates most. |
| F3 | After Best position the layout is still "manual". | Table moved by hand, then Best position: the units are back at 4,420, but the next tap on a size asks "Manual layout: Auto layout or Keep the manual layout". Every later change of size, panel or facing asks again. |
| F4 | A manual move does not say what it costs. | Same table moved towards the mumty: 4,420 to 4,110 units a year*, 5 panels shaded on 21 Dec. The screen shows the new numbers, not the loss. |
| F5 | Sets lists the options by empty places, not by result. | 6 kW on the standard house: the app's choice (one 12-panel table) has 2 panels shaded on 21 Dec and 7,990 units*. Two tables of 8 + 4 panels are shadow-free with 8,050 units*, for 2 more columns and 41 kg more steel. The sheet cannot show this. |
| F6 | A size that does not fit is a passing message. | 8 kW on the narrow roof: "Only 10 of 14 panels fit with the kit tables." for 2.6 seconds, then an amber count. The size chip stays on 8 kW. |
| F7 | Asking for more can place fewer panels. | Narrow roof: 12 kW places 10 panels, 15 kW places 6. An engine fault, found while counting the sizes. |
| F8 | The 3D view is fixed at under half the screen. | View 396 px (48%), tray 322 px (39%). The tray's content: Solar 707 px on the standard house (2.2 screens) and 815 px on the sample site, a table's card 810, the mumty's card 877, Sun 1,104 (3.4 screens). |
| F9 | The number pad hides the roof. | 603 px (73% of the screen). 173 px of the view remain. |
| F10 | To measure is a list without a way through it. | Sample site: 23 numbers in 17 rows. After Done the app is on Build with a card open; the next row is 3 taps away (Share, Before you share, the row). 16 rows x 3 = 48 taps that type nothing. |
| F11 | App settings are each phone's own. | Structure types, column spacing, clearances, units per kW are kept on the phone only. Two phones can plan the same roof differently. |
| F12 | The words of many screens are plain sentences, not terms. | 3,008 texts in the code. Outside the guides and the PDF, 266 carry a plain phrase ("by hand", "brings it back", "stands on", "the app", "best"). The count is low: on the Sun tab it marks 5 texts, and the board changes 20. |

Times, on this computer (two cores), by the engine in node: an automatic layout 0.1 to 2.3 s; Best position 0 to 2.2 s;
the ten options of 6 kW on the standard house 0.2 to 1.2 s each, about 5 s in all. A phone is slower: not measured
(open point 370).

## 2. The standard

He has asked for proper terms eleven times between 6 and 22 Dec (the decisions files). A pass over the words has not
held: 6.15.1 made them the trade's, and 6.16.0 brought plain sentences back the same week. So the cure is a written
standard and a test, not one more pass. Both parts hold for every screen that is built or changed from now on.

**Words**

1. A label is a noun of the trade. An action is one verb: Add, Remove, Move, Rotate, Duplicate, Apply, Reset, Restore,
   Select, Measure, Calculate, Optimise, Lock, Share, Export, Sync.
2. A status is a fact with its number and unit, not a sentence: "2 panels shaded, 21 Dec"; "-310 units a year*".
3. A message says what happened and how to reverse it, in two short sentences at most: "Lightning arrester removed.
   Undo to restore."
4. Not on a screen: "the app", "we", "our", "you"; idioms ("brings it back", "stands on", "put right", "by hand", "by
   itself", "takes", "goes").
5. One name for one thing on every screen and in the PDF (section 6 starts the list).
6. A tray carries no paragraph of help. Help is in How to use and behind a sheet's question mark. An estimate keeps
   its asterisk and its note.
7. Sentence case. Section labels in capitals. Numbers with unit and separator.
8. A test fails the build on a phrase of the "not" list, and on a label that does not fit a 360 px phone.

**Screens**

1. The parts the app has, and no others: a cell (a label over its value), a row (label, value, arrow), a table (a head
   and rows), a tile (an object), a chip (a choice), a button (an action).
2. Data before words: numbers in columns under a head, right aligned, in tabular figures.
3. One filled button on a screen at most. An action sits with its object and shows only when it can do something.
4. Colour is state: green for an action or a selection, amber for attention, red for a fault. No tinted box for a plain
   fact.
5. The 3D view is never smaller than it is now.
6. Touch targets of 44 px or more.

The proposed screens on the boards follow both parts. The first drafts did not (a row with an icon tile and a
sentence, "Take 5.8 kW", "placed by hand"); they were drawn again after the message of 22:32.

## 3. A: Layout without commands (boards 1 and 2)

**The model.** The app chooses the tables and puts each where the system generates most, and does so again after every
change to the roof, the size or the panel. That is today's automatic layout. What changes is what happens round it.

| Rule | |
|---|---|
| A1 | A table moved or turned by hand is **locked** where it was put. Only that table: the others stay automatic and take the best free positions round it. There is no "manual layout" of the whole plan. |
| A2 | One **Layout** cell says the state: "Auto · optimised"; "Auto · shadow-free alternative"; "Manual · -310 units a year*"; "10 of 14 panels placed". |
| A3 | **Optimise** shows only when there is a gain: the optimised position makes 10 units a year* or more above the locked one (open point 367), or has fewer panels shaded on 21 Dec, or the table does not fit. It unlocks the table and moves it. Undo restores. |
| A4 | A change of size, panel, layout option or facing lays the unlocked tables out again, without a question. A locked table stays if the new layout has a table of its size. Only when it has none, one question names the table (open point 369). |
| A5 | A size with no room: Layout says "10 of 14 panels placed" and one button sets the largest size that fits ("Set 5.8 kW"). When a size does not fit whole, the app lays out as Maximum, so that more asked never places fewer (F7). |
| A6 | The table's card opens with the same cell (Position). |

**Where the seven entrances go**

| Now | Proposed |
|---|---|
| Auto layout (button) | None. The layout is automatic unless a table is locked. Layout options, Auto, releases every lock. |
| Best position (button) | Optimise, in the Layout cell, only when there is a gain. |
| Fit check (button) | In Add table and at the foot of Layout options: "Table sizes that fit". |
| Sets, Automatic | Layout options, the row Current. |
| Add table, "In the best free place" | Add table, "Optimised position". |
| Best position (chip on a table's card) | The Position cell of the card. |
| "Move to the best position" (a table that does not fit) | Optimise, in the same cell, in red. |
| The Sun map's mark | Stays, on its toggle, as he asked on 22 Dec. |

**The Solar tray.** Results first (a strip of four figures, the same four as today's tiles), the sizes, the Layout
cell, the tables with Add table and the lightning arrester in one row that slides. The cells under them stay as they
are, because he said on 10 Dec "im very satisfied with solar system setting and the tables setting": Panel, Structure
type, Facing, Wall gap. Two changes only: Structure and Structure type open the same sheet today and become one cell;
Sets becomes Layout options. Content on the standard house: 463 px against 707 px. The note "shadow-free alternative"
is one grey line in the cell, not a list of what is missing (his word of 16 Dec on a screen that always says what is
done and what is not: "that kinda annoying").

**Considered and not proposed:** the two buttons kept under clearer names (two commands for one job remain); a switch
Auto or Manual for the whole plan (it is today's mode with a handle on it: one moved table still makes every table
manual).

## 4. B: Layout options and Size comparison (boards 3 and 4)

**Layout options** takes the place of Sets. Each option of the size is laid out at its optimised position and shown
with its plan (the panels shaded on 21 Dec in amber), "Shadow-free, 21 Dec" or "2 panels shaded, 21 Dec", its units a
year*, the difference to the current one, its columns and its steel. 6 kW on the standard house:

| Option | Shaded 21 Dec | Units a year* | Columns | Steel |
|---|---|---|---|---|
| 1 table · 12 panels (current, the app's choice) | 2 | 7,990 | 8 | 192 kg |
| 2 tables · 8 + 4 panels | 0 | 8,050 | 10 | 233 kg |
| 2 tables · 10 + 4 panels (3 empty slots) | 0 | 8,060 | 10 | 240 kg |
| 3 tables · 4 + 4 + 4 panels | 0 | 8,040 | 12 | 267 kg |
| 3 tables · 6 + 4 + 4 panels (3 empty slots) | 1 | 8,040 | 12 | 274 kg |

On a house that does not face south the two facings (Parallel to walls, True south) are the first choice of the
sheet, each with its units*; on a south facing house the choice is not shown.

**The app's rule today** (`placeKit`, open points 349 and 351): the fewest empty places, then the fewest tables;
another option only when the first loses 3% or more to shade and the other scores 1.5% more, a panel shaded on 21
December counting as 2% of its year. At 6 kW that weight is too small to take the shadow-free option: the app keeps
the one table. The three numbers are Claude's, not his. The rule should not change silently, because more tables cost
steel: question Q2. Whatever the rule, the Layout cell says when a shadow-free alternative exists.

**Size comparison** takes the place of the chip Other: one table of every size on this roof (panels, panels shaded on
21 Dec, solar access, units a year*), a size that does not fit marked with the space there is, Custom size (kW or
number of panels) under it. On the Solar tray the chips of sizes that do not fit are struck out.

Both sheets are calculated when they open, row after row, and kept until the plan changes (open point 370).

## 5. C, D, E: the view, measuring, Home and settings (boards 5, 6, 7)

**C. A larger 3D view.** The tray becomes a panel with a handle and two positions: as now (the view keeps its 396 px)
and lowered to one line, the results strip (the view has 638 px, 77%). The same line in every tab: the results are no
longer on Solar only. The camera eases to the new window after the panel has moved, never while a finger is on the
roof. Not proposed: a panel that lowers by itself while something is moved (the view would change size under the
finger).

**D. Measurement run.** To measure gets one way through: Start, then for each number the pad with its place in the run
("1 of 23"), Skip, Next with the name of the next number, Done. 2 taps to start and one per number, against 3 taps to
come back to the list after each row. The pad is as high as the tray and the tabs (380 px against 603), so the view
keeps its whole window while a number is typed, and the dimension being typed is drawn on the model. A key "00". The
run after Add (6.15.1) is the same mechanism.

**E. Home and company settings.** Home lists today's site visits first, from Arka, with Start plan (today they are one
tap further, under New plan, Select lead), and every plan with its status (Draft, Ready, Shared). App settings keep
their pages and groups. New: what is not set yet stands first (today: Column spacing on the supplier's numbers, Design
page address), and the company's settings come from Arka, the same on every device, edited by the Owner only; the
Device page stays local. This part needs a table and two functions in Arka, by Arka's rules, in the Arka thread
(open point 373).

## 6. The words (board 8)

Board 8 is the Sun tab of 6.16.0, whole, beside the same screen with 20 phrases changed and nothing else.

| Where | Now | Proposed |
|---|---|---|
| Solar | Best position | Optimise (the action); optimised (the state). Your call. |
| Solar | In the best free place | Optimised position |
| Solar | This system: 1 table · auto layout / manual layout | Layout: Auto; Manual, on one table, with a lock |
| Solar | Finding the best position… | Optimising position… |
| Solar | Table 1 is in the best position: 4,420 units a year*. | Position optimised: 4,420 units a year*. |
| Solar | Sets | Layout options |
| Solar | 12 places, 1 empty | 12 slots, 1 empty. Your call. |
| Solar | The fewest empty places, joined or as separate tables, whichever generates more on this roof | Auto: fewest empty slots, then fewest tables |
| Solar | Other | Compare (Size comparison, with Custom size) |
| Solar | Only 10 of 14 panels fit with the kit tables. | 10 of 14 panels placed |
| Solar | Tap a panel to take it off. Tap + on an empty place to put a panel there. | Tap a panel to remove it. Tap + on an empty slot to add one. |
| Solar | Hold the table and slide to move it. The round handle turns it. | Press and hold to move. Drag the handle to rotate. |
| Solar | Lightning arrester removed. Undo brings it back. | Lightning arrester removed. Undo to restore. |
| Solar | Units, lowest month to best month; Best months | Monthly generation, minimum to maximum; Peak months |
| Sun | On the view | View layers |
| Sun | Sun map | Irradiance map. Your call. |
| Sun | Shade zone | Shadow area |
| Sun | 30° high · 144° SE | 30° elevation · azimuth 144° SE |
| Sun | This day · 21 Dec | 21 Dec |
| Sun | Shade free; Panels that get shade | Shadow-free period; Panels shaded |
| Sun | The year; Month by month* | Annual; Monthly generation* |
| Sun | Shade by object | Shading by obstruction |
| Sun | What if a neighbour builds a floor | Scenario: neighbouring building one floor higher |
| Sun | The shade is being counted. Try again in a moment. | Shadow analysis in progress. |
| Sun | Nothing shades the panels | No shading |
| Build | Stands on; Lift above what it stands on | Mounted on; Height above base |
| Build | Keep free | Keep-out area. Your call. |
| Plans | Make a copy | Duplicate |
| Plans | This plan was made with the old app and cannot be opened here. | Plan format not supported by this version. |
| Share | Not measured yet, in the order to take them. A tap opens the number. | Pending measurements, in survey order. |
| Share | Sends the plan and what the app did to the office | Sends the plan and the activity log to the office |
| Settings | The structures we fit, part by part. | Structure types and their parts. |
| Settings | A plan already made keeps what it was made with. | Existing plans keep their settings. |
| Settings | To put right; Yes, put them back | Issues to resolve; Restore defaults |
| Tools | How far is it from you? | Horizontal distance to the object |
| Tools | This phone gives no compass reading. Close this and pick the direction by hand. | Compass not available on this device. Select the direction manually. |

The tabs are Build, Solar, Sun, Share. In the terms of the trade they would be Site, System, Shading, Share. Not
proposed unless he asks: the team knows the four names.

The whole pass reads all 3,008 texts, the guides and the design PDF with them; the list of every change comes with
the build notes of that version, for his reading, as in 6.15.1.

## 7. What stays

The four tabs and their order. The look: the type, the colours, the cards, the sheets. The 3D view and its buttons.
The cards of the objects as 6.14.2 made them. The Add sheet. The Sun tab's parts (its words change). Share and Before
you share. How to use. Quick start. The design PDF. Hand placement: holding a table still moves it.

## 8. Where I disagree, and what I would not do

- **Not every screen again.** Build, the cards, the Sun tab and How to use were made new between 6.14.2 and 6.16.0 and
  the team is learning them now. A second redesign of them costs more than it gives. The numbers of section 1 point at
  five places; the proposal changes those, and the words everywhere.
- **Not "most generation" as the silent rule.** On the standard house it would add 41 kg of steel for 60 units a
  year*. The steel is his money: the app shows the choice, he sets the rule (Q2).
- **No live units while a table is dragged.** The count is too slow on a phone for every movement of a finger. The
  result shows when the finger lifts; the Sun map shows where to go.
- **No results strip in the half-open tray of Build, Sun and Share.** It would take 58 px from the objects. It is
  the lowered panel's line, and the head of Solar.
- **No wizard, no fifth tab** (as in the seventh paper).

## 9. Versions, and the questions

| Stage | What | Size | Needs |
|---|---|---|---|
| 1 | **Layout**: sections 3 and 4, with the words of the Solar and Sun tabs and their sheets | About the size of 6.16.0. Engine: the lock in place of the manual mode, the search after a manual move, the options by result, the size that does not fit. Many finger checks read the Solar tray. | His answers to Q1 to Q3 |
| 2 | **The words of the whole app**: section 6 on every screen, the guides, the PDF, and the two tests | Text only. All 3,008 texts read; the checks that read words change with them. | His reading of the list |
| 3 | **The view and the measurement run**: section 5, C and D | Smaller than stage 1. The pad is on every number, so every flow is tested again. | |
| 4 | **Home and company settings**: section 5, E | Home is small. Company settings need Arka. | The Arka thread; Q4 |

Proposed numbers, if the redesign goes first as his message says: 6.17.0, 6.17.1, 6.17.2, 6.17.3. The design PDF and
the approval (planned as 6.16.1) would become 6.18.0, Presentation (planned as 6.17.0) 6.19.0; the design link
(planned as 6.15.2) takes the next number when his Cloudflare setup is done (open point 378). Nothing is renumbered in
the build notes before his word.

**Questions**

| | Question | Recommended |
|---|---|---|
| Q1 | The redesign before the design PDF and the approval, starting with stage 1? | Yes |
| Q2 | When an option is shadow-free on 21 Dec but needs more steel: (a) keep today's rule (the fewest tables unless another scores 1.5% more) and show the alternative, (b) take the shadow-free option, (c) always the most units a year? | (a) |
| Q3 | The terms marked "Your call" in section 6: Optimise, slots, Irradiance map, Keep-out area. And the rest of the table? | As proposed |
| Q4 | Company settings synced with Arka and edited by the Owner only? | Yes |
| Q5 | Which two or three screens look machine made to him? Screenshots set the standard better than a rule. | |

## 10. The trials

`docs/prototypes/ui-redesign/`, the app served by `node tools/serve.mjs`:

| File | What |
|---|---|
| `numbers.js` | `node numbers.js house 6`: each size on a roof, each option of a size with units, shade, columns and steel, a manual move against the optimised position, with times. |
| `measure.cjs` | The view, the trays, the sheets and the pad of build 143 in px. |
| `mock.js` | The proposed parts, drawn over the app's page: the results strip, the Layout cell, Layout options with the roof plans, Size comparison, the lowered panel, the pad of the run with the dimension on the model, Home, App settings, the Sun tab's terms. `UX.outcome`, `UX.ways`, `UX.sizes`, `UX.handLoss` ask the engine. |
| `run.cjs` | `NODE_PATH=/opt/node-tools/node_modules node run.cjs <folder> [names]`: every screen of the boards, the app as it is ("now-") and as proposed ("new-"). |
| `boards.py` | `python3 boards.py <folder of screens> docs/ui-redesign`: the eight boards. |
| `words.py` | The count of texts and of plain phrases, by file. |

Checked on the boards against the engine's output: the five options of 6 kW (units, shaded panels, columns, steel);
the eight sizes on the standard house and on the narrow roof; 310 units a year* lost by the manual move; the tray's
content of 707 px and 463 px; the view's 396 px and 638 px; the pad's 603 px and 380 px; 17 rows and 23 numbers.

**On the pictures, invented for the board:** the visits, names, lead codes and statuses on Home; "Synced with Arka
today, 9:12 am". On the measurement board the dimension is drawn at a corner partly behind the house; built, it
stands on an edge in view (open point 377).

## 11. Open points

367 to 378, in `docs/handover/open-4.md`.

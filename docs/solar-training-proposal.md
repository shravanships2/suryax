# The Solar tab, the icons and Training: the UI redesign, part 2

The ninth paper. 23 Dec 2026. **Proposed, not built.** Nothing under `www/`, `test/` or `tools/` is changed.

It follows `docs/ui-redesign-proposal.md` (the eighth paper, boards 1 to 8) and answers his two messages of 22 Dec,
23:39 and 23:42. Its boards are 9 to 13, in `docs/ui-redesign/` and on the same canvas, "SuryaX UI redesign proposal",
https://claude.ai/artifact/URovDbnJSNmReFJ2keNoHA. Each proposed screen is the app's own page with the proposal drawn
over it; each number is the engine's own. The trials are in `docs/prototypes/solar-library/` (section 9).

The 3D models are a proposal of their own, as he asked: `docs/models-proposal.md` (the tenth paper).

## 0. His messages, and what each settles

22 Dec, 23:39: "q1. about more steel for now is coz it's prefab structure so we don't need to worry more about that
for now. also do the solar tab and all coz my team is not trained yet just do what's best see what we can so smart and
robust ui/ux for that tab with proper professional terms and also professional ui/ux not ai slop ui and yes to all the
proposed ui till yet and one more question like aren't you using the new models of trees and all?? coz it loosks like
old one in the pictures also redesign the samples plans and the how to use plans and all the plans properly categorize
and all hte plans new from easier to like pushing the limits proper professional tersm and properly using the app in
different practical real indian household scenarios not old ones they are not good. also keep it clean not like 20
plans list and also again resolve the samples and learning ones properly like the naming and all the ui thign too
propose these screens for those and plan the plans now. and after you build this solution build the proposal for the
3d models and all what bettter we can do more propose both things separately"

22 Dec, 23:42: "and also the icons of the app they look like ai slop icons"

| His words | Settles | Where |
|---|---|---|
| "more steel ... we don't need to worry more about that for now" | Auto layout does not weigh steel. Open point 368 is closed. | Section 2 |
| "yes to all the proposed ui till yet" | Boards 1 to 8 are agreed: Layout without commands, Layout options, Size comparison, the larger 3D view, the measurement run, Home and company settings, the table of terms with Optimise, slots, Irradiance map and Keep-out area. | The eighth paper |
| "do the solar tab and all coz my team is not trained yet just do what's best" | My objection "not every screen again, the team is learning them" is withdrawn: nobody has learnt them. The Solar tab is redesigned whole, not only its Layout cell. | Section 3 |
| "aren't you using the new models of trees" | He is right. Checked in the code. | Section 1 |
| "redesign the samples plans and the how to use plans ... keep it clean not like 20 plans list ... resolve the samples and learning ones" | One screen, Training, with nine new sample plans in three levels and six guides. | Section 5 |
| "the icons of the app they look like ai slop icons" | The icon set is audited and replaced. | Section 4 |
| "propose both things separately" | This paper, then the tenth. | |

## 1. Checked first: the trees

The pictures on the boards are the app as build 143 draws it. Its tree is the model of version 5.3.0 (`scene.js`: a
trunk and a crown turned from an outline, with a few clumps on it). 6.15.0 built look A: the colours, the edge lines,
the true steel sections and the module as it is made. It gave the tree its green and nothing else. The leafy trees on
the boards of 12 and 13 Dec were drawn by a trial script (`leafTex` and `trees` in
`docs/prototypes/look-accuracy/look3-page.js`); that code never went into a build, and no handover file says it did.
The same holds for the tank, the AC, the dish and the rest: their models are those of 5.3 to 6.11. The tenth paper
shows each model as it is and as it could be.

## 2. The rule of Auto layout, steel not weighed

**Today** (`placeKit`): the fewest empty slots, then the fewest tables; another option only when the first loses 3% or
more to shade and the other scores 1.5% more.

**Proposed:** the option with the most units a year*. Options within 0.5% of the most count as equal; among them the
one that is shadow-free on 21 December, then the fewest empty slots, then the fewest tables. Steel, columns and civil
blocks are shown in Layout options and in the parts list, and are not weighed.

Tried on the engine as it is (`rule.js`), each size on two roofs:

| Roof, size | Today | Proposed rule | Units a year* |
|---|---|---|---|
| Standard house, 2 to 5 kW | one table | the same table | no change |
| Standard house, 6 kW | one table of 12, 2 panels shaded on 21 Dec | 8 + 4 panels, shadow-free | 7,990 to 8,050 (+54) |
| Standard house, 8 kW | 8 + 6 panels, 3 shaded | 10 + 4 panels, 1 shaded | 10,120 to 10,180 (+60) |
| Standard house, 10 kW | 10 + 8 panels, 5 shaded | 12 + 6 panels, 5 shaded | 12,780 to 12,910 (+127) |
| Narrow roof, 3 kW | one table of 6, 2 shaded | 4 + 4 panels, shadow-free | 4,350 to 4,430 (+87) |
| Narrow roof, 2 kW and 4 kW up | | no second option fits | no change |

Four of fourteen cases change, each for more units, three of them with fewer panels in shade. The 0.5% and the order
of the three tie-breaks are my choice (open point 379). "For now" is noted: when steel is to count again, it enters
this rule as one more tie-break, and nothing on the screens changes (380).

## 3. The Solar tab, whole (boards 9 and 10)

### What is on it now (build 143, 6 kW on the standard house)

| Part | Now |
|---|---|
| System size | 9 chips in two rows: 2 to 10 kW, Other, Maximum |
| Result | 4 tinted tiles under the chips |
| Tables | A grey label "This system: 1 table · auto layout", then a tile for each table and a tile Add table |
| Commands | Best position, Auto layout, Fit check |
| Lightning arrester | A section of its own with one tile |
| Parameters | 6 cells: Panel, Structure, Sets, Facing, Structure type, Wall gap |
| Help | A paragraph at the foot |
| Height | 707 px of content in a 322 px window: 2.2 screens |

### Proposed

| Part | Proposed | Why |
|---|---|---|
| Result | One line at the top: panels, kWp, units a year*, solar access. It stays in view when the panel is lowered (board 5). | The answer first. Amber only when panels are shaded on 21 Dec. |
| System size | One control of eight: 2, 3, 4, 5, 6, 8, 10, Max, under the label "System size, kW", with Compare beside the label. | One row in place of two. Each segment is 47 px wide. A size that does not fit this roof is struck out. |
| Layout | The cell of board 1: "Auto · optimised", "Manual · -310 units a year*" with Optimise, "10 of 14 panels placed" with "Set 5.8 kW". | Agreed. |
| Tables | A table: Table, Panels, Shaded 21 Dec, Units a year*. A row opens the table's card. A locked table carries its lock. Add table is its last row. | Each table's result is read without opening it. With two tables one sees which one is shaded and what each generates. |
| Lightning arrester | One row: "1 m · Table 1, top purlin". | A row, not a section. |
| Design parameters | 4 cells: Panel, Structure, Orientation, Parapet clearance. | Structure and Structure type are one thing. Sets is Layout options (board 3). |
| Help | None on the tray. "*Estimate" on the handle line. | The standard, words, rule 6. |

Without a scroll one sees the result, the size, the layout and two tables. The content is 607 px against 707 px. The
first proposal measured 463 px with the tables as tiles; the table costs that height and gives each table's panels,
shade and units (open point 381).

**States (board 10).** A table moved manually: its row carries the lock, Layout states the loss, Optimise restores it.
A size that does not fit: Layout states "10 of 14 panels placed", one button sets the largest size that fits, and the
sizes that need more panels than the roof took are struck out. Nothing asks a question and nothing disappears after
2.6 seconds.

**New terms here, his call** (382): System size; Orientation, with the azimuth under it (now Facing); Parapet
clearance (now Wall gap); Structure (now Structure and Structure type). Per the eighth paper: Compare, Options,
Optimise, slots.

**Where the rest goes.** Fit check: in Add table and at the foot of Layout options, as agreed. Sets: Layout options.
Other: Size comparison, Custom size. The units by month: a tap on the units, as now.

## 4. The icons (board 11)

### What is there

68 icons, each typed by hand as one path (`ICONS` in `www/js/ui.js`), all in one weight, outline only. The plain
ones (back, add, close, undo) are sound. Sixteen are not:

| Fault | Icons |
|---|---|
| A roof object or a view drawn from a guess | Water heater (reads as an eraser), AC (a bench), tin shed, gate, wall, house, the structure view (a bell), Sun map, panel, tree |
| Two icons for one thing, or one for two | Two cubes, the 2 x 2 grid for the plan view, a plus in a circle for a target |
| A sign that says "made by a machine" | A wand with sparkles for Auto layout; a map pin with a tick for Best position |

Beyond the drawings: there is no filled form, so a selected tab differs by colour only; and an icon stands in front
of every chip and row whether it says anything or not.

### Proposed: three kinds, one rule each

| Kind | What | How many |
|---|---|---|
| Interface | **Material Symbols Rounded, weight 500**, 24 px (Google, Apache 2.0). Outline; filled for a selected tab and for a status (warning, done, locked, fault). | About 45 |
| Trade | Drawn on the family's grid (24 px, 2 px margin, 2 px stroke, rounded ends), only where the family has nothing: Plan view, Structure view, Irradiance map, Sun path, Table, Keep-out area, Lightning arrester. | 7 |
| Objects | A small picture of the model the app draws, made by a script when the app is built. In Add, in a card's head, in the parts of a guide. | 28 kinds |

Rules, added to the standard of the eighth paper (screens, rule 7):

1. An icon stands for an action, a view or a status. A label in a cell or a row has none.
2. An icon without its name only where every phone user knows it: back, undo, redo, close, more, add.
3. No wand, no sparkle, no emoji. One icon for one thing.
4. A brand's mark (WhatsApp) as its owner gives it.

**The view's tools** follow rule 2: the four round buttons become one bar in the same place, each tool with its
name: 3D, Plan, Structure, Irradiance. One tap each, as today. The bar is 58 px wide where the buttons were 44 px
(386).

**Why a family and not a new set by hand.** The present set was typed by hand, by me, and it shows. A family drawn
by a type foundry has what a hand-typed set lacks: one optical weight, filled forms, and every icon a later screen
will need. Android's own apps use this one, so the team has seen each glyph before. The licence allows use in a
commercial app; its text goes into App settings, About (384). If he finds it heavy, Phosphor (MIT) is the lighter
alternative; the sheet in `icons-try.cjs` shows both beside the present set.

## 5. Training (boards 12 and 13)

### What is there

How to use is one sheet 2,844 px long, 4.6 screens: two blocks of text, then 8 guides, 8 "sample designs" (S1 to S8,
each a question) and 9 "worked examples": 25 rows. A fourth kind, Sample site, is in Home's menu. Four names for
plans one can open, and nothing that says which to open first.

### Proposed: one screen, two lists

| | |
|---|---|
| Name | **Training**, in Home's menu and in a plan's menu, in place of How to use and Sample site (his call, 387) |
| Sample plans | Nine, in three levels of three: Basic, Intermediate, Advanced. One level on the screen at a time. |
| Guides | Six, in place of eight guides and two blocks of text |
| Gone | Sample designs, Worked examples and Sample site as lists and as names. What S1 to S8 taught becomes the exercises of the plans. |

A sample plan's card: the picture of its 3D model, its name and size, the plot and the floors, what is on the roof
or beside it, panels and units a year*, and what the app shows on it.

### The nine plans

Each is one household of Agra as a site executive meets it, built as plan data (`plans.js`) and laid out by the
engine of build 143 (`plans-run.js`, `plans.json`). Plot sizes are the common ones of the city's colonies, taken as
an assumption, not measured (388).

| Level | Plan | Household | The engine's design | Shows | Exercises |
|---|---|---|---|---|---|
| Basic | Independent house, 3 kW | 100 sq yd, G+1, roof 6,100 x 12,200, mumty with tank, neighbours of the same height | 6 panels, 3.48 kWp, 4,470 units a year*, solar access 98.3% | Complete workflow, Auto layout, Design PDF | Size comparison: 2, 3 and 4 kW. Share the design PDF. |
| Basic | Row house, 2 kW | 55 sq yd, G+1, roof 3,960 wide, wall to wall | 4 panels, 2.32 kWp, 2,950, 97.5% | Fit check, Maximum capacity | Fit check: the 6-panel table. Maximum capacity of this roof. |
| Basic | Corner house, 5 kW | 200 sq yd, G+1, faces 205°, two tanks, trees on the side road | 9 panels on one 10-panel table, 5.22 kWp, 6,730, 99.3% | Orientation, Layout options | Orientation: true south. Layout options. |
| Intermediate | Obstructed roof, 4 kW | 150 sq yd, G+1: a second tank on a stand, a water heater, two AC units, a dish, a shaft, pots | 7 panels, 4.06 kWp, 5,120, 96.6% | Obstructions and clearances, Shading by obstruction | Remove the water heater: panels gained. Pending measurements. |
| Intermediate | Roof in daily use, 5 kW | 150 sq yd, G+2, a joint family: the front third kept clear, a railing, columns raised 900 mm | 9 panels, 5.22 kWp, 6,740, 98.9% | Keep-out area, Elevated structure, Parts list | Column height: standard against raised. Parts list. |
| Intermediate | Taller neighbour, 3 kW | 100 sq yd, G+1, a G+3 building on the east wall | 6 panels, 3.48 kWp, 3,830, 84.6%, 3 panels shaded on 21 Dec; shade on every morning of the year, 9 to 11 am | Shadow analysis, Irradiance map, Scenario | Irradiance map. Scenario: west neighbour one floor higher. |
| Advanced | Seasonal shade, 6 kW | 250 sq yd, G+2, a mobile tower 18 m to the east-south-east, a neem across the road | 11 panels, 6.38 kWp, 8,110, 97.5%. Shadow-free on 21 Dec; the tower shades it on 135 days, 14 Mar to 19 May and 24 Jul to 29 Sep, 9:00 to 10:20 am | Annual shadow analysis, Shading by obstruction | 21 Dec against 21 Mar, 9 to 11 am. Raise the columns by 900 mm. |
| Advanced | Extension of an existing plant, 3 + 2 kW | 150 sq yd, G+1, 6 panels of another installer on the front of the roof | 4 new panels, 2.32 kWp, 2,950, 97.5% | Existing panels, Clearance, Shade on the existing plant | Shade of the new table on the existing panels. Move the new table 1 m to the rear. |
| Advanced | Two roof levels, 10 kW | 300 sq yd kothi, G+1 with a second floor on its rear half, a neighbour with panels | 18 panels on two roofs (10 + 8), 10.44 kWp, 13,500, 99% | Tables on two roofs, Joined tables, Civil block positions | Maximum capacity. Parts list for both roofs. |

Every capability of the Solar and Sun tabs is on at least one plan. Left out on purpose: the Electrical layout (his
word of 10 Dec) and a roof of 25 kW, which is not a household; it can be a tenth plan if he wants the upper limit
shown (388).

### A plan opened (board 13)

It opens unsaved, as a worked example does now, with its **brief** over the tray: Site (the roof, what is on it, the
surroundings, as the executive would note them on paper), Design (the engine's own numbers, read when the plan
opens), Exercises. An exercise is one action in the app with a result to read: it opens the screen it needs and is
ticked when done (389). Duplicate as a new plan keeps a copy.

**Suggested, not designed: Practice.** The brief's site data without the model: the trainee builds the plan and the
app compares it with the reference (roof, heights, panels, units within 2%). It would make the nine plans a test a
new executive passes before a first site. His call (389).

### The guides

| Now (8, and two blocks of text) | Proposed (6) |
|---|---|
| The workflow in five steps (text); First design, step by step | First design, step by step |
| Site measurement sequence; Measuring heights; Measuring the surroundings | Site measurement |
| Building orientation | Building orientation |
| Best position for the panels; When the system does not fit | Layout and fit |
| Reading the shadow analysis | Shadow analysis |
| Moving round the 3D view (text) | 3D view |

The texts are merged and put into the terms of the standard with the build; they are not written yet (391).

### What the build must keep true

The cards' numbers and pictures are made by a script when the app is built, from the engine and the 3D view, never
typed: a change of the engine cannot leave a card wrong (393, 394). The engine tests and the finger tests written on
the old examples move to the new plans (390).

## 6. The stages, with these parts

| Stage | Holds | Proposed version |
|---|---|---|
| 1 | Layout without commands, **the Solar tab whole, the rule without steel** | 6.17.0 |
| 2 | The words everywhere, **the icons**, each with its test | 6.17.1 |
| 3 | **Training**: nine sample plans, six guides | 6.17.2 |
| 4 | The larger 3D view, the measurement run | 6.17.3 |
| 5 | Home by today's visits, company settings from Arka | 6.17.4, with the Arka thread |
| | The 3D models (the tenth paper) | after his word on it |
| | The design PDF and the approval, Presentation, the design link | after these, as open point 378 |

Training comes third so that the team learns on screens that will not change again. Each stage starts on his word.

## 7. Where I disagree, or would be careful

1. **"Do everything" is right; all at once is not.** Five stages in five builds, each tested by him, each small enough
   to check on every screen at full size. One build of all five would be the largest ever made here.
2. **The Solar table is taller than the tiles** (607 px against 463 px). I think each table's shade and units are
   worth it. If he wants the shorter tray, the tiles of board 1 stay.
3. **The icon family is a dependency**: a licence text to show, and seven trade icons that need his eye, because no
   family will ever draw a mumty or a purlin.
4. **Nine plans are also nine things to keep true.** Hence the build script. Without it they age as the old ones did.
5. **Training teaches the app, not the roof.** A new executive still needs one real site with someone who knows.
   Practice (section 5) is the nearest the app can come to that.

## 8. Questions

| | Question | My pick |
|---|---|---|
| Q1 | The rule of section 2: most units, 0.5% as equal, then shadow-free, empty slots, tables? | Yes |
| Q2 | The names: Training, Sample plans, Guides; System size, Orientation, Parapet clearance? | As proposed |
| Q3 | The family: Material Symbols Rounded, or the lighter Phosphor? | Material Symbols Rounded |
| Q4 | The nine households: one missing that the team meets often? A tenth, 25 kW on an institution's roof? | Nine |
| Q5 | Practice, as a later stage? | Yes, after stage 3 |
| Q6 | Build stage 1, 6.17.0: Layout and the Solar tab? | His word |

## 9. The trials

`docs/prototypes/solar-library/`, each run on build 143:

| File | Does |
|---|---|
| `rule.js` | Each size on a roof: today's choice and the proposed rule's |
| `plans.js`, `plans-run.js`, `plans.json` | The nine sample plans as plan data; each laid out and counted by the engine |
| `lineup.js` | Every kind of object on one roof and round one house, for the object pictures (and for the tenth paper) |
| `icons.js`, `icons-now.cjs`, `icons-try.cjs` | The seven trade icons; the present set on a sheet; the present set beside two families |
| `mock.js`, `run.cjs` | The proposed screens drawn over the app's own page, and the runner that takes each screen |
| `sheets.cjs`, `boards.py` | The icon sheet and the plans sheet; boards 9 to 13 |

```
node tools/serve.mjs
node docs/prototypes/solar-library/plans-run.js
NODE_PATH=/opt/node-tools/node_modules node docs/prototypes/solar-library/run.cjs /tmp/u2
NODE_PATH=/opt/node-tools/node_modules node docs/prototypes/solar-library/sheets.cjs /tmp/u2
python3 docs/prototypes/solar-library/boards.py /tmp/u2 docs/ui-redesign
```

The icon families are fetched with npm into `/tmp/icons` for the sheets; nothing of them is in the repository. The
annual analysis of the tower plan and the taller neighbour plan was run with `RP.shade.yearShade` on the same plans.

## 10. Open points

379 to 394, in `docs/handover/open-4.md`.

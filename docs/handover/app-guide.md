# SuryaX handover: section 5 (4 of 4), the app: the quiet guide (6.15.1); Best position, the Sun map, the Sun tab (6.16.0)

Part of the handover in `docs/handover/`. `CLAUDE.md` is read first and holds the map of all the files and how
to keep them. Kept in the STG project as `claude/roof-planner-handover-app-guide.md`. Started with 6.15.1 because
`app-build.md` had reached 50 KB: what 6.15.1 brought to Build, Solar, Share, Home and App settings is here, each part
under the screen it belongs to. A later version adds its features to the file of its screen, or here when that file
is full.

## 5. The app, feature by feature (continued)

### The quiet guide (6.15.1; the sixth paper, G1 to G8; the seventh, P1 to P9; `docs/build-notes.md`, section 4)

His word of 16 Dec, 01:42: nothing about done and missing stays on the working screen. What a plan still needs is in
four places, none of them in the way:

| Where | What it says |
|---|---|
| **Before you share** (the first card of the Share tab, `share.js` `beforeShare`) | Red: "N faults to fix" and the first fault (a tap opens the Checklist). Gold: "N numbers not measured, surroundings not entered, house facing not set" and "The design PDF and the message are marked Draft until these are measured. Sharing is not blocked." (a tap opens To measure). Green: "Ready to share". Nothing is ever blocked. |
| **The count on the Share tab** (`A.measureCount`) | The numbers not measured (an item counts its numbers, `x.n`; surroundings not entered counts 1) plus the faults; red when a fault is among them. |
| **Draft** in what the customer gets | The message: a line under "Your rooftop solar design from ST Green Energy:", "Draft: 23 numbers not measured (to be verified on site before installation)". The design PDF: a box beside the title of page 1 ("Draft: ..."), under it when the title is long (`doc.js`, `roundRect`). |
| **The state on Home** (`R.stateOf`, `D.summary`) | A tag on each plan: Draft, Measured, Approved, Changed after approval (the last two come with the approval of 6.16.1: `plan.approved.key`). The summary for Arka carries `state` and `to_measure`. |

**To measure** (`H.toMeasure`; the engine `R.toMeasure`, `R.weigh`, `R.measureOrder`, `engine-2.md`). Every number that
is a default, counted, picked by a chip or traced, one row each: what it is ("Height of Neighbour 1", "Position of the
mumty", "Walls 1, 2, 3, 4 of the house", "House facing", "Surroundings"), how it was found and its tolerance ("counted
floors · ±500 mm", "approximate direction, within 22.5° · ±22.5°", "default position · ±1,000 mm", "standard for its
capacity" for a tank), and what it can change ("can put 2 panels in shade on 21 December", "affects every shadow",
"affects the fit", "affects the shading"). The order: a facing not set first; then what can put panels in shade, the
most panels first (the 21 December check run again with that one thing as much taller, or nearer, as its tolerance
allows, `R.weigh`); then the surroundings; then what can change a fit; then the walk round the roof. A tap goes to the
thing, its card and the cell of the number (`A.goTo`, `A.cellOf`): the pad opens on it.

A cell not measured is grey with "not measured" under it (`.cd.ask`); a facing not set is red (`.cd.unset`). A number
typed, a size picked from Standard size, a tank picked by its litres, a parapet typed (`m.par`) count as measured.

**The Checklist** (`H.checks`; `R.next`): the six steps of the plan, **Roof, On the roof, Surroundings, Panels, Check,
Share**, each done (green tick), to do or with a fault (red), with what it still needs ("Height of the mumty: not
measured · ..."); a tap goes there. Then "To measure · N", the design checks under **To review**, and Mark as verified.
The plan's menu shows "N of 6 done".

**Guide mode** (App settings, Device, Guide mode; off by default; `S.guideMode`): for training a new executive. Under
the customer's name the Next line ("Next: surroundings · 23 to measure" in gold, "Fix: House facing: not set" in red,
"Ready to share" in green; `#ttSub.gd-todo`, `gd-bad`, `gd-ok`), and the six steps as a thin line of six segments at
the foot of the top bar (`#ttSteps`). A tap on the title opens the Checklist.

### Home and New plan (6.15.1)

- **Quick start: by questions** under Start (`A.newPlan(f, { quick: true })`, `B.quickStart`): the plan is made, then a
  **low sheet** (`sheet({ low: true })`: at most 46% of the screen, no shade over the 3D view) asks one question a step,
  each answer drawn at once: **Parapet height (mm)** (None, 600, 900, 1,050, Enter; counted as typed); **Rooftop
  objects** (Mumty, Tank, Duct, AC, Water heater; a second tap takes it away; the mumty at the back corner of the roof on
  the left of the front, 1,500 in from both walls, the tank on the mumty, the rest in free space: open point 338);
  **each wall in turn**, "Wall 2 · E: adjoining site": Open plot, Road, Building, and for a building its floors (G to
  G+5), adjoining the house, its position known (`neighbourAt`); every wall answered with no building marks the site
  **No taller structures nearby**; **System size**: Maximum capacity or 2 to 10 kW, laid out at once, with a line such as "9
  panels, 5.22 kW, placed for the best solar access." Back and Next (Skip while unanswered); "Step 3 of 7"; tables on automatic that an
  answer puts out of place are placed again at once.
- **The facing chips** of New plan (N to NW) are within 22.5°: the facing stays in To measure (`site.facesHow:
  'chip'`) until it is taken with the compass, typed in degrees, or read from the satellite image (`'compass'`,
  `'typed'`, `'picture'`).
- The house's sizes ask once when far from usual (3,000 to 40,000 mm). "Start from a satellite image".
- **The state of each plan** as a tag on its row (above).

### Build (6.15.1)

- **Surroundings** (the tray's second heading, `build.js`): with nothing round the house, two chips, **Neighbouring
  building** and **No taller structures nearby** (`site.open`), and the 3D view's pill in gold, **Surroundings not
  entered** (a tap opens the choice: Neighbouring building, Tree, Mobile tower, Other structure, No taller structures
  nearby; `B.aroundAsk`). Adding anything round the house answers it too.
- **A neighbouring building by its wall** (`B.add('neighbour')`, `neighbourAsk`): Which wall of the house does it
  adjoin? (Wall 1 · S (front) to Wall 4, with their lengths, or Not adjoining: placed at the centre of the view), its
  floors (G to G+6), the gap (Adjoining, 3 m lane, 6 m road, or Enter the gap). It is drawn along that wall, as long as
  the wall and 9,000 deep (open point 338), counted floors (`how: 'floors'`), its position known when adjoining or typed.
- **Numbers one after the other after Add** (`measureRun`): a mumty, room, AC, water heater, pots, box, wall or duct
  added from Add asks its Length, Width, Height, then the gaps to the two walls its card names; each pad says what comes
  next ("Next: Width") and its Done key reads Next. Back ends the run; the rest stays to measure.
- **A number far from usual is asked about once** (`pad({ usual: [low, high], usualName })`): "Outside the usual range
  for a parapet height: 300 mm to 1,500 mm. Entered in feet?" (the last words only for a small number in mm), **Keep
  2,500 mm** or **Re-enter**. The ranges: a wall of the house 2,000 to 40,000; of a room or mumty 1,000 to 30,000; the
  height of a mumty or room 1,800 to 3,600; a parapet 300 to 1,500; a floor height 2,700 to 4,200 (open point 337).
- **Standard size** on the cards of an AC and a water heater (`B.USUAL`, `setUsual`): 1.5 ton 780 × 290 × 545, 1.5 ton
  large 860 × 350 × 550, 2 ton 845 × 320 × 700; 100 LPD 1,400 × 1,900 × 1,400, 200 LPD 2,400 × 1,900 × 1,400, 300 LPD
  3,200 × 1,900 × 1,400 (open point 337). A size picked counts as measured; typing a size or height clears it.
- **A refusal is said in the card** (`B.say(w, text)`, red, until the plan changes): a tank's litres, a size too large,
  no wall near a shed; the table card's refusals (a panel taken off, a table dragged or turned where it does not fit).
- **The house facing** on the house card: Compass, Enter degrees, or a chip; the chips say they are approximate.

### Solar and the 3D view (6.15.1)

- **The module's back as it is made** (`scene.js`, `panelBackTex`, `panelGapMask`; open point 339): under each of our
  panels the backs of its half cells (144 on his 144-cell modules; dark blue grey, fine busbars, the ribbon across the middle) with **light through
  the gaps** between them (an emissive mask that follows the sun: full by day, none at night; `glowK`), drawn at 1,024 px
  (512 on Fast) with the phone's best texture filtering, so it reads as a bifacial glass to glass module from any angle;
  the back glass 11 mm inside the frame; the frame's section (the flange, the wall, the lip); three junction boxes with
  their two leads and connectors, and the label (not on Fast). A neighbour's panels stay plain grey (look A).
- **Surroundings not entered** under the system's numbers (gold, a tap opens the choice): "generation and shading assume
  an open site".
- The pill on the 3D view: "3 panels shaded, 21 Dec" or "Shadow-free 9 am to 3 pm, 21 Dec".
- Solar, Structure: the row **Structure types** opens the type's page.

### Share (6.15.1)

The Share tab: **Before you share**, then **Send** (Design PDF, Video, Message, Image in one row), **This plan**
(Customer, Project details, Checklist "N of 6 done"), **Other** (Plan file, Report a problem).

### App settings (6.15.1)

Five groups: **Equipment**, **Defaults**, **Design rules**, **Documents**, **Device** (renamed from What we fit, A new
plan starts with, This phone). New parts:

- **Documents, Design page address** (`S.designPage`, the part `designpage`): the address of the customer's design page
  (the Next.js project in `web/`, deployed on his host). Typed as the host gives it (`suryax-design.netlify.app`) or his
  own domain; kept as the host alone, lowercase (`H.designHost`: a scheme, a path and spaces taken off; not a web address:
  "Not a web address..." in red; empty clears it). **Open the address** opens it in the browser (`H.openLink`,
  `RoofNative.openUrl`): the setup check with its three green pills. The line under it: "Each customer's design link is
  made on this address: https://<host>/d/ and the design's code" (the links come with 6.15.2).
- **Device, Guide mode** (above).

### The design page's folder in the release (6.15.1)

The release carries **`SuryaX-design-page-<version>.zip`** beside the APK: the folder `web/` alone, as it is in the
repository at that build (`git archive`, in the workflow's release job). For his host he connects the repository (the
host builds `web/` itself, `netlify.toml`); the zip is for a look or a manual upload.

### Solar (6.16.0): Best position, the Sun map, tables of 4 to 20 panels, Fit check

His word of 22 Dec: "can we have button to put the panels in the best position where they generate the most ... when building
we can see the best place to put the panel by some shade or like some help like the best area is shaded or something, only
when the button is toggles and put that button smarlty in the ui where it belongs".

- **Best position** (`P.best(ids)`, `[data-act="best"]`): the green button right under the system's tables, beside **Auto
  layout** and **Fit check** (one row of three). It moves our tables as they are (sets, panels, column height) to where the
  whole system makes the most units a year, on any of our roofs. The pill of the view says "Finding the best position"
  while it works (`A.job`). A green line then says what it did: "Table 1 moved 4,230 mm. Generation from 4,120 to 4,430
  units a year*. No panel shaded on 21 December (2 before)." (and what the customer's old panels keep, when that changed) or "Table 1 is in the best position: 4,430 units a year*."; gold when a table finds no place. Undo puts
  them back; the line goes with the next change. On a table's card the chip **Best position** moves that table alone; on a
  table that does not fit, the second button is **Move to the best position** (it was Move to free space).
- **A new table goes to the best place**: Add table (its tile says "In the best free place"), Auto layout, a table tapped in
  Fit check and Copy (`copy`: the same panels and column height; beside the first where no place is left) all use the same
  search.
- **The Sun map** (`sunmap.js`, `RP.sunmap`; the round button `#btnMap` on the view, under Steel; also a chip of the Sun
  tab): off until tapped. On, every roof of ours that takes panels is coloured by its Solar access at the height of the
  panels (the site, not our own tables, which move; our panels turn see-through), a key stands at the top left, and the
  **best position** is outlined with a label: of the table picked, of the only table, or, while panels are missing, of the
  next table. The label says what the move brings ("Best position +4.2%"); a tap puts the table there; "Best position"
  in green when it stands there already. The colours follow a change of the site a moment later. Not in the PDF or the
  video (`SC.build` shows it only with `o.map`); Share, Picture shows it as the screen does.
- **Table size** on a table's card (`[data-size]`; it was Structure set): 4, 6, 8 and 10 panels, and under **Sets joined by
  their purlins** 12, 14, 16, 18 and 20. The link at the top right names the sets of a joined table and lists the other
  ways to make it (`[data-ways]`). In hot dip and in ZAM alike. A size that does not fit where the table stands moves
  it to its best position in the same step (`setSize`); where there is none it stays, red, with the reason.
- **Fit check** (`P.fitsHere(az, beside)`): every table of 4 to 20 panels with its margin or the reason it does not fit.
  **Empty roof** or **Beside the table placed**: on the empty roof (the default while the layout is the app's own) a tap puts
  the table in place of ours on that roof, else it adds one.
- **Sets**: Automatic says what stands on the roof now, joined or as separate tables, whichever generates more. In short words
  (`setsShort`): "12-panel", "20 + 16 + 8 panels", and under a way how it is made: "One table, two 6-panel sets joined", "3
  separate tables, joined from sets of 10 + 10 and 8 + 8". The cell of the tray says the same and is never cut.
- **The cells of the tray**: the arrow of the units stands by its label, not its number (a system of 8 kW makes five digits); on
  a phone narrower than 400 px it is left out and the four labels keep one line. **Structure type** names the type (it was
  Material). **Panel**: each size says how many panels the tables carry (`K.carried`).
- **Generation**: under the months the **Calculation**, a line each: "3.48 kW x 1,310 units", Tilt and facing, Shading loss,
  Generation*.
- **Parts list**: with sets joined over one frame, "If the supplier sends complete sets, 1 frame is left over."

### The Sun tab (6.16.0; the fifth paper, 3.10)

It replaces the Sun part of `app-solar.md`, but for the annual shade analysis and Play, which are as they were.

- **The day**: 21 Dec, 21 Mar, 21 Jun, Today, and **Date** (any day of the year: the month as chips, the day on a slider). The
  slider with Play; the sun's height and bearing beside the hour. Four facts: Sunrise, Solar noon, Sunset, Daylight.
- **On the view**, four chips (`[data-view]`): **Sun path** (`RP.sunmap.togglePath`: the arc of the day over the roof, a dot an
  hour, the sun on it at the hour shown, the arcs of the other two seasons faint, N, E, S and W round the roof; the view
  moves so that the arc shows), **Solar access** (the panels in colours), **Sun map**, **Shade zone**.
- **At the hour shown**: "2 panels shaded by the mumty" or "No panel in shade". **This day**, 9 am to 3 pm: Shade free from
  when to when, Panels that get shade, Average day in the month*.
- **The year**: Solar access, Shading loss, Generation*, Specific yield*, each with its **range** while heights are not measured
  ("4,400 to 4,440 units"; "The ranges: 2 heights are not measured yet"). **Shade by object** with the period, the hours and
  the most panels. **What if a neighbour builds a floor** (`N.whatIf`): each neighbour one floor taller, then all of them:
  the units and the panels in shade; nothing in the plan changes. **Month by month***.

### House facing by the sun (6.16.0; `TL.sunFacing` in `tools.js`)

House facing, **By the sun, from a shadow**: the outline of the house with its wall numbers, wall 1 towards the person; the
shadow on the screen is turned by a finger (or 1 degree at a time) until it lies as the shadow of a pole or an upright edge
lies on the roof; from the hour and the place the app reads the facing. Not offered with the sun under 5 degrees or over 80.
`site.facesHow` 'sun', counted as measured. No steel turns it, so it beats the compass on a roof with tanks and railings.

### App settings (6.16.0): Column spacing, Sun path in the video

- **Equipment, Column spacing** (`Q.spacing` in `structui.js`, `&sheet=settings-spacing`; his word of 22 Dec: "don't use my
  terms use proper terms ... in settings i can change them easily and with picture in settings to pu the values"): the
  structure types as chips (ASK 150 Hot dip, ASK 160 ZAM), the tables (4, 6, 8, 10 panels), and the columns drawn from above
  with the numbers on the drawing. **Frame span** (front column to rear column: his "front to back"), **Bay spacing** (frame to
  frame, the same on the front and on the rear columns: his "front to front" and "back to back"; with six columns both bays,
  or **Each bay on its own**), **Diagonal** (worked out, to check that the marking is square; a measured one can be typed). A
  tap on a number, on the drawing or in its row, opens its pad with the drawing over it. **Same in ASK 160 ZAM** is on: hot
  dip and ZAM change together. Gold notes say when the purlins or the rear bracing no longer suit the new bays, with the
  length that does, set by one tap. **Back to ASK's numbers**. New plans take the numbers; a plan already made keeps its own
  until Solar, Structure, Apply the type as it is now. The type's own page (Structures) has the same drawing.
- **Documents, Design PDF and video, Sun path in the video** (`S.videoPath`, shown by default): the part of the video that
  plays 21 December has the arc of the day over the roof, its hours and the sun on it, seen from a lower angle; off, it is
  the closer view of before. `video.js` `MAKE` is 6: a video made before is made again.

### How to use (6.16.0)

A seventh guide, **Best position for the panels**, its picture the Sun map of the standard house worked out by the engine
(`figBest`, `RP.sunmap.roofOf`). The guides on the facing (the shadow), on reading the shadow analysis (the range, What if,
the sun's path) and on a system that does not fit (two 4-panel tables) follow the new screens. The worked examples: 25 kW on
a school roof is three long tables (20, 16 and 8 panels), 10 kW on two roof levels ends with Best position (about 275 units*
more a year). A note under an example that names units says that they are an estimate.

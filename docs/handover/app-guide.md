# SuryaX handover: section 5 (4 of 4), the app: the quiet guide (6.15.1)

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

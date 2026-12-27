# SuryaX handover: section 5 (3 of 3), the app: Share, the trays, Video, the SuryaX folder, How to use, App settings, Structures

Part of the handover in `docs/handover/`. `CLAUDE.md` is read first and holds the map of all the files and how
to keep them. Kept in the STG project as `claude/roof-planner-handover-app-share.md`.

## 5. The app, feature by feature (continued)

### Share
- **Design PDF** (5.2): the design document, section 7. Preview of every page, then Share PDF. With the
  setting "Separate PDF" the approval sheet follows the pages in the preview with its own button,
  **Share the approval sheet** (file `<customer>-approval-sheet.pdf`). In the phone app (6.2) the button
  is **Share** and asks: **Design PDF**, or **Design PDF and video** (both in one message; the video is
  made first when the plan has changed since the last one).
- **Video** (6.2): the second tile. See "Video" below.
- **Project details** (5.2; 5.5: "This customer only"): ST Green ID (6.0: the code of the plan's lead,
  shown, not typed; typed only on a plan without a lead), Inverter location, Payment type, Excess cable consumption, Offering type,
  additional charges (extra cable cost, inverter location charge, convenience fees), cable and conduit
  lengths (DC, AC, LA, Earthing, Conduit), notes, what the customer will arrange. Kept on the plan as
  `plan.doc`. Also on the plan menu (top right).
- Picture of the view, Message with the numbers (WhatsApp), Plan file, Check list (6.14.1: six lines, the sixth
  "Everything on the roof stands inside it", `R.checks`, key `inside`), Customer, Report a problem. 6.9: with the Electrical layout on, in the PDF and laid, the message says "• Inverter: G+1, wall 3 of the
  house, inside" and "• Cable lengths: DC 34 m, AC 24 m, earthing 33 m, LA 22 m". No settings of the app inside a plan (5.5). 6.6: the message says the shade over the year ("•
  Some shade 9 am to 3 pm: early Nov to early Feb", "• No shade on the panels, 9 am to 3 pm, all year"),
  worked out first when it is not yet.

### The trays (6.3)
Nothing in a tray scrolls sideways or is cut at the edge of the screen: rows wrap onto the next line, cells
are two to a line, the tiles of blocks and tables are a grid, the system sizes five to a line. A half-shown
chip at the edge read as an empty white button, and a sideways swipe from the edge of the screen is the
phone's Back gesture. The message pill on the view is not shown when it has nothing to say.

### Video (6.2, `video.js`, `VideoMaker.java`)
- A short film of the design for the customer, portrait, 720 × 960, 24 frames a second, about 20 seconds,
  MP4 (H.264, and from 6.4 AAC sound). Four shots, each coming in over the one before:
  1. **Round the roof** (6 to 9 s): from a little further at first, then a turn at one distance and one
     height (41° down). Not a full circle: from the side the panels face, to each side as far as the
     panels stay in sight (80%) and no neighbour's building fills the front of the picture, at most 105° a
     side, at least 24° (`VW.watch`: `panels`, `front`). Words: "Solar design for <customer>", "<kWp>
     rooftop solar", "<n> panels of <W> W".
  2. **Structure** (3.2 s): one table from the front at an angle, close, the camera drifting past, the
     worker under the panels. Words: the structure, "Panels <low> to <high> mm above the roof".
  3. **Sun and shade, 21 December** (7.5 s): the camera stays where the day is played (Play's view) and
     the sun goes from its rise to its set; the hour at the right, a line showing how far the day is.
  4. **The last card** (3 s; 6.3.2, his "i like the video last card new one keep it"): the roof at the top
     (a picture of its own at noon of 21 December, from the angle of page 1 of the PDF, `o.roofPic`) under
     the logo plate; a white panel over it with "Solar design for", the customer, the size as the one big
     number with the panels beside it ("6 panels / of 580 W"), the **shade line** (6.6: over the year,
     `R.yearLine`: green "No shade on the panels, 9 am to 3 pm, all year"; amber "Some shade 9 am to 3 pm:
     early Nov to early Feb", "Some shade every day: 9 am to 10:20 am and 2 pm to 3 pm" or "Some shade 9 am
     to 3 pm, about 3.5 months a year"; before 6.6 the line of 21 December, still used when the year is not
     worked out; open point 50), three facts without boxes (Units a year*, the
     asterisk on the label only; Sun score; Tilt and facing), the estimate note; a deep green band with a
     gold line: the company's name, website and two phones, and the credit line inside it.
  The company's logo (App settings, Company) is at the top left of every shot.
- Like the PDF's pictures it never follows the screen: the scene is drawn clean, the sun is 21 December
  (noon for shots 1 and 2), every angle is worked out by the app, and the same plan gives the same video.
  The camera, the hour and the view are put back as they were.
- How: the page draws every frame (`SC.film`: the 3D view at the frame's size, twice over and made smaller
  for smooth edges; the words in 2D over it) and hands it as a JPEG to the phone
  (`RoofNative.videoStart`, `videoFrame`, `videoEnd`), whose own encoder writes the file (`VideoMaker`:
  MediaCodec with an input surface, each frame given its own time, MediaMuxer). Nothing is recorded from
  the screen: a slow phone makes the same video, later. While it is made the screen shows the frames, a
  bar with the share done, and Cancel. About 500 frames; about a minute on a phone (an assumption: not
  timed on a real phone).
- **Music since 6.19.2: First Light, our own** (`app-view.md`, the section 6.19.2). The song below can still be chosen.
- **The song of 6.4** (Bharat, 8 Dec: "use the audio i've attached in the video"): **Brand New Beginning** by
  Öman, Epidemic Sound (2:24, 120 BPM), on ST Green's subscription. The app holds its last 32 seconds, from
  1:52 (`www/audio/brand-new-beginning.mp3`, 192 kbps, 770 KB). The song's own ending is used: its beat
  stops at 26.22 s of that clip (2:18.22 of the song; beats at 0.22 + k × 0.5 s) and only its ring is left,
  so that moment is laid on the first frame of the last card, and the video ends as the ring dies away
  (the video starts about 2:00 of the song, in the full groove). A fade of 0.3 s in and 0.6 s out, level
  0.9. The page decodes the clip (`OfflineAudioContext`) and sends 16-bit PCM, 44,100 a second, stereo, in
  pieces of 128 KB (`RoofNative.videoSoundStart`, `videoSound`, `videoSoundEnd`); the phone's AAC encoder
  makes the sound (160 kbps) and, once the picture is written, `SoundTrack.into` writes a new MP4 with both
  in time order and puts it in the video's place; if that fails the video stays silent
  (`sharedHasSound` tells the page). While it is made the screen says "Adding music". A video is made
  again when it was made before 6.4 or with other music asked for (`make`, `want` on the video's record);
  the Video sheet names the music. 6.6: `make` is 3 (the year's shade line), so a video made before 6.6 is
  made again once.
- 6.9: a **shot of the wiring** after Sun and shade when the plan's Electrical layout is on, in the PDF and laid
  (4 s: the house as glass with every part, run and tag, the camera drifting past the inverter's wall, `X.pose`;
  words "Electrical layout", "Inverter: Wall 3 of the house, inside, G+1", "DC 34 m · AC 24 m of cable"); `make` 5.
- **Video** tile: makes the video, then a sheet: **Share video**, **Share with the design PDF** (opens the
  PDF preview, whose Share sends both), Play (the phone's own player), Make again. With no change to the
  plan since the last video the sheet opens at once: nothing is made twice. Also on the plan menu.
- The file `<customer>-solar-design.mp4` is in the app's share folder and a copy goes to the SuryaX folder.
  **It is never uploaded**: not to Arka, not to Drive (Bharat, 7 Dec 14:52).
- Only the phone app makes it. In a browser the tile says so.

### The SuryaX folder (6.2, `backup.js`, `BackupFolder.java`)
- **Documents/SuryaX** in the phone's own storage, with **Plans**, **PDF** and **Videos**. It is not
  inside the app, so removing the app (or Clear data) leaves it. Nothing in it is uploaded.
- **By itself**: every plan a moment after each save (`<customer> <lead code> <plan id>.json`, the
  plan file as Share gives it; one file a plan, renamed with the customer); every design PDF when it is
  shared (`<customer> <lead code> <kWp>.pdf`); every video when it is made (the same name, `.mp4`). When
  Home shows, and when the app comes back to the front, every plan whose copy is missing or older is
  written again (copies, imports, plans brought from Arka).
- **Asked once**: the first time Home shows, a sheet says what the folder is for and **Allow file access**
  opens the phone's own screen (Android 11 and later: "All files access" for SuryaX; before: the storage
  permission). Not asked again after that; **App settings, This phone, Backup folder** shows On or Off,
  the count of plans, PDFs and videos, and switches it on later. The app reads and writes only inside
  this folder.
- **After a reinstall**: once the folder is allowed again, the plans in it that are not in the app are
  offered ("Plans found on this phone", **Restore**); also **Restore plans from the folder** on the
  folder's sheet. A restored plan on a lead is settled with Arka before anything is sent (`K.restored`,
  `settle` in `arka.js`): Arka does not have it, it goes as a new plan; the same, it is marked synced;
  Arka's is newer, Arka's is kept; the folder's is newer, it goes on top of Arka's version.
- Deleting a plan from the phone deletes its copy from Plans; its PDFs and videos stay.
- Not in the folder: the map picture under a site (as with the plan file and Arka), and the app's settings.

### How to use (5.2, `guide.js`; 6.9: the examples' plans in `engine/examples.js`)
- The work in five steps, and five worked examples. Each example shows the sketch as made on paper at the
  site, the taps in the app, and "Open this example" (a plan built by code, id `example-<id>`; 6.3.2: opened
  unsaved, section 5, "Worked examples and the sample site are not saved").
- **Measuring around the house** (6.6, `GD.measure`; Bharat, 9 Dec 09:39: "put this in the guid properly
  and also where to stand on the roof in the middle of front or like where make proper guide for this and
  to count distance in any direction"): a row under "On site" in How to use, and **How to measure** on the
  Distance pad and the Direction sheet. A drawing of our house from above (north, "Stand here: the middle
  of the roof", a mobile tower off a corner measured from the corner, a tree in front of a wall measured
  square to the wall, the directions drawn from the middle of the roof, a key), then three parts: 1.
  Distance from our house (the shortest gap to the nearest side; near: a tape on the ground to the trunk,
  the pole or the nearest leg, or a laser held level at the roof edge; far: Google Maps in satellite view,
  a pin on the nearest corner of our house, Measure distance, the circle on the near side of the thing; Lite
  mode has no measuring tool; type it in metres), 2. Direction from our house (stand in the middle of our
  roof, not at the front edge: every metre off the middle can move the thing about a metre; beside a mumty
  in the middle, as near as possible; the phone flat at chest height an arm's length from steel; the top
  edge pointed at the middle of the thing; a figure of eight when the number jumps; no compass: the eight
  directions or the degrees), 3. Then check (Top against Google Maps; its height on its card, Measure with
  the phone). The worked example "Neighbours, a tree and a mobile tower" points to it and to the analysis.
- **6.9: nine worked examples in three levels** (his "in order of difficulties ... so we can show right away to
  someone"), each under its level with a coloured dot: **Easy**: A simple roof, 3 kW; **6 kW on one 5 kW set** (new:
  10 panels of 620 W on the 5 kW set, no place empty; a water heater and the mumty behind the table); 6 kW: two 3 kW
  sets joined. **Medium**: A roof that is not a rectangle; A tight roof: what fits; **Over the mumty: longer columns**
  (new: a 6,000 × 9,000 roof with the stair room in its middle; the 3 kW table over it, its columns in front of and
  behind it, +750 on this table, what Increase column height offers). **Tough and big**: Neighbours, a tree and a
  mobile tower; **10 kW on two roofs** (new: a G+2 house with a part floor on its back half, Table 1 two 3 kW sets
  joined on the G+2 roof, Table 2 the 4 kW set on the G+3 roof, 18 of 18 panels, a G+3 neighbour with existing panels
  that shades two panels on winter mornings, a tree, the LA on a pillar of 2 m); **The full electrical layout** (new:
  opens on the Electrical tab; the inverter inside on G+1 on the back wall, the DC cable across the roof and down the
  duct, the AC cable along the inside, through the side wall and down to the meter board beside the double gate,
  three earthing pits, every cable laid). The plans are built in `engine/examples.js` (`RP.examples.build(id, S)`,
  `LEVELS`); the words, the steps and the tab are in `guide.js` (`EXAMPLES`). The five examples of 5.2 keep their ids
  and their plans.
- **6.14**: the examples and their steps name tables by panels ("6 kW on one 10-panel table", "6 kW: a 12-panel
  table", "Table 1: a 12-panel table, two 6-panel sets joined (11 panels)", "an 8-panel table (7 panels)", "the
  6-panel table fits with a small margin"); the first example measures the roof inside the parapet ("New plan: enter
  the roof inside the parapet, 7,600 × 12,200"). The examples are built inside the parapet (the tight roof's duct and
  AC units now stand inside it); the sample site keeps its walls and shows 7,700 × 11,700 inside.
- Examples: a simple roof 3 kW; a tight roof and Fit check (the coordinator's paper roof, 4,380 × 12,810);
  a roof that is not a rectangle (Draw); neighbours, a tree and a mobile tower; 6 kW as two sets joined
  (5.4: with the 580 W panel, 11 panels on 12 places, the empty place in the middle of the front row; the
  steps say that 600 W and up goes on one 5 kW set).

- **6.14.3: How to use in four parts** (his messages of 16 Dec, 01:42: "good examples and the good guides and samples plans
  like really that pushes the apps limits"; 17 Dec, 17:10: "then work on the next one"; the seventh paper, section 8):
  the five steps and Moving round the 3D view as before; **Guides** (`data-sec="guides"`); **Samples: questions the app
  answers** (`data-sec="samples"`); the worked examples. `GD.open(at)` opens it at a part (Back from a sample opens it
  at the samples).
  - **Guides** (`GUIDES`, `GD.guide(id)`, rows `data-guide`), each one screen: its picture (`data-fig`), its parts as
    numbered lists, How to use. **Your first plan in ten minutes** (`first`: the sample site's paper sketch; First, on
    the roof; Then, in the app; Open the sample site), **Measure once: the order of the tape** (`order`: a roof from
    above, the order 1 to 5 drawn and keyed: walls inside the parapet from the front left corner, the roof edge, each
    thing's size then From wall twice, heights, around; then check on the Roof dimensions page), **Heights without a
    ladder** (`heights`: our roof, the phone at the eyes, the sight line to a neighbour's top, "Its top above our roof
    = your eyes + d × tan a"; how far each way can be off as the app counts it; with the phone; why it matters),
    **The facing: why five degrees matter** (`facing`: the house turned, Facing 200° SSW, where to stand, steel kept
    away, the sky from above with the sun of 21 December at Agra and 5° drawn; why, with the phone's compass, check it
    from above), **Reading the shade result** (`shade`: the annual chart of S1 worked out when it opens, "Drawing the
    chart of a sample…" meanwhile; three results; what to tell the customer), **When it does not fit** (`nofit`: the
    tight roof to scale, one 8-panel table against a 6-panel and a 4-panel table, by their civil blocks; the ways out
    in order: Fit check, another place, two tables, longer columns, another roof, a smaller size; never hidden), and
    **Measuring around the house** (`measure`, as since 6.6). The pictures are drawn by `pen()` in `guide.js`.
  - **Samples** (`SAMPLES` of `engine/examples.js`, rows `data-sample`): **S1 Clear in December, shaded in March**
    ("The shortest day is clear. Is the year?"), **S2 One metre** ("Does it matter where on the roof?"), **S3 Raise it or
    move it** ("The mumty shades the front row. What now?"), **S4 Six or eight panels** ("Will 8 fit?"), **S5 Over the
    mumty** ("There is no free roof."), **S6 Along the walls or exact south** ("My house does not face south."), **S7
    Beside an old plant** ("I have 2 kW. Add 3."), **S8 10 kW on two roofs** ("How large can it be?"). A tap opens the
    sample unsaved (`GD.sample`, `A.openTemp` with kind `case`, id `sample-<id>`; the top bar "Sample" and "S1 · Clear in
    December, shaded in March · Not saved"), then its card (`GD.card`): the question, **The answer** (`data-answer`),
    worked out by the engine on the plan as it is (`RP.examples.facts`, after the app has laid out the panels; "Working
    it out on this plan…" meanwhile), **Where to look** (`data-look` rows: the Sun tab at a day and hour, the annual
    analysis, Move the table 1 m west, Raise the columns by 900, Move it back by 1,000, Solar Fit check, Facing Exact
    south or Along walls, Existing 1, Parts list; each a change Undo takes back), the estimate note when units are said.
    Its menu (the three dots): Save as a new plan, **The question and the answer** (the card again, worked out again),
    **All samples**, Try the outputs. Back twice leaves it for the plan that was open, How to use over it at the
    samples. What each card says on the plans as built: the version row of 6.14.3 and `next.md`.

- **6.15.0: the worked examples that show what the app does** (Bharat, 17 Dec, 21:07: "you haven't changes the how to use
  list easy medium hard i said to change those too so that they shows the capabilities of app"). Nine, three a level, each
  a real kind of roof; its sheet opens with **What the app does here** (`does`, a list), then The sketch from the site and
  In the app. **Easy**: **A usual house: 3 kW in five minutes** (`house`: a G+1 house of 9,000 × 12,000 with its mumty and
  tank, a water heater, two AC units, a dish; the neighbour to the west as tall, the one to the east a floor taller; a neem
  across the road; the app puts the 6-panel table at the front left, where no panel is in shade on 21 December: in the
  middle the taller neighbour would shade 3 panels on winter mornings); **6 kW: the app picks the table** (`sixkw`: 580 W,
  11 panels on two 6-panel sets joined with the empty place in the middle of the front row; 620 W, 10 panels on one
  10-panel table); **Keep the roof usable** (`free`: the clothes lines kept free along the front, pots along wall 4, the
  table behind them raised 600, its columns 2,400 and 3,000, so that the family walks under it). **Medium**: **An L roof
  with a slanted wall** (`lshape`: drawn wall by wall, a corner cut on a slant of 2,121, the last wall 9,500 closed by the
  app; 5 kW, 9 panels on a 10-panel table on the front arm); **A roof full of things** (`things`: a railing on wall 1, a
  screen wall 1,800 on wall 2, a tin shed on posts over the sit out, a tank on a stand, the duct with its tattar and a tin
  shade, two AC units, a dish, pots; 4 kW, 7 panels on an 8-panel table clear of all of them); **A tight roof: what fits**
  (as before). **Tough and big**: **A crowded colony: shade from every side** (`colony`: a G+2 house; west G+3 with its
  mumty and tank, east G+2 with its own panels and a hoarding, behind G+4; a neem, an ashoka and a palm across the road,
  the colony's overhead tank, a mobile tower, a pole; 5 kW, 9 panels on a 10-panel table where none is in shade on 21
  December; the annual analysis finds only the tower, on spring and autumn mornings, and the arrester's thin line);
  **25 kW on a school roof** (`most`: 16,000 × 22,000, two stair rooms at the back with their tanks, two ducts, the AC units
  of the office; 44 panels as five tables, three 10-panel, an 8-panel and a 6-panel, none in the shade of another; the
  parts list: 101 steel parts, about 690 kg, 28 base plates, 112 anchors, 454 bolts, 28 civil blocks; Maximum fills the
  same roof); **10 kW on two roofs** (as before). The words are in `guide.js` (`EXAMPLES`, with `does`), the plans in
  `engine/examples.js` (`B`, `LEVELS`). The plans of 6.9 that left the list (simple, sixone, joined, shape, over, around,
  wiring) stay for the samples, the links (`index.html?example=<id>`: `GD.plan` builds any plan of `examples.js`) and the
  tests. The Electrical layout example left the list (his word of 10 Dec, 19:13: "don't focus on the electrical
  section"); it still opens by its link.
- **6.15.0: the sample site** (his "and the sample house too"): Home's menu, Learn, **Sample site** opens `showcase`
  (`H.sample`): a G+2 house of 10,000 × 15,000 in Kamla Nagar, Agra (Sanjay Mittal, 98765 43210: a name and a number that
  belong to nobody), a railing on the front wall with pots along it, the mumty and its tank, a water heater, a tin shed
  over the sit out, the duct with its tattar and a tin shade, two AC units, a dish; a G+3 neighbour to the west with its
  mumty and tank, a G+2 neighbour to the east with its own panels, a G+1 one behind; a neem and a palm across the road, the
  colony's overhead tank, a mobile tower, a pole; 6 kW laid out when it opens (11 panels on a 12-panel table). The guide
  **Your first plan in ten minutes** keeps the plain sample it draws (`PL.samplePlan`, Divesh Gupta) and its button is
  **Open this plan** (`H.firstPlan`). `index.html?demo=1` is the plain one too: the tests and the emulator are written on it.

### App settings (5.4: in parts; 5.5: on Home only, seven parts; 6.9: eight; 6.13.0: ten in four groups; 6.14.2: five groups)

**Now (6.14.2, the fifth paper's 3.9):** five groups. **What we fit**: Structure types, Panel models, Inverters. **A new
plan starts with**: **Defaults for new plans**, one page of what five parts held: Structure, Civil block, Column height
adjustment, Panel (a model and a wattage), Inverters, Floor height, Parapet height and thickness, House position,
Electrical layout on new plans (`settingsPart('defaults')`; the old links `build` and `equip` open Defaults and
Structure types). **Design rules**: Clearances (was Placing the panels), Sun and generation, Electrical layout (the
cable rule and the inverters). **Documents**: Company, Design PDF and video. **This phone**: Your name or the person
logged in with Log out, then the backup folder, feet, eye height, 3D quality, Check this phone. The table below is 6.13.0.
One set for every plan on this phone, never part of a customer's plan (Bharat, 7 Dec 03:43: "keep the
app settings separate from the plan settings"). Opened only from Home, Menu, **App settings**. At the top
**Your name** ("Printed as Prepared by on the design PDF of your new plans"), then the parts, each opening
its own sheet over the list (Back returns to the list), and at the foot the version and "Developed by
Shravan Chaudhary". `RP.share.settings(part)` opens one part directly.

6.13.0 (his message of 10 Dec, 21:03: "work on the app settings properly categorized and it's ui/ux"): ten rows in
four groups, each row with its icon and one line saying **what is set now** (`partNow` in `share.js`): Company
(**Company**: "ST Green Energy · logo, phone numbers, website"; **Design PDF and video**: "3 points · approval page
last · music on"), Equipment (**Panel models**: "8 models · default Waaree 580 W"; **Structures**: "Prefabricated kits ·
2 types · default ASK 150 Hot dip"; **Inverters**: "Default Havells · Deye"), Design rules (**Placing the panels**,
**Buildings**, **Sun and generation**, **Electrical layout**), This phone (**This phone**). The part Panels and structure
is gone: its rows are Panel models, Structures (with the structure, civil block and column height adjustment of new
plans, and the 2 kW set as a set of the type) and Inverters. `settings('equip')`, the old link, opens Structures.

| Part | What is in it |
|---|---|
| **Company** | **Logo** (Change logo: a picture from the phone, made a PNG of at most 900 × 360 and kept in the settings; Use the ST Green logo goes back), company name, phone numbers, website. The logo heads every PDF page and Home; the phones and website print at the foot of page 1. |
| **Design PDF and video** (6.4: was Design PDF) | **Additional notes** (the company's standing points, numbered under Additional Note on page 2: one box a point, Add a point, remove with x, Save; empty boxes are dropped and spaces tidied); **Notes and approval page**: Last page of the PDF (default), Separate PDF (its own PDF, to print and sign), Not included (10 pages; the plan's notes and what the customer will arrange then print on page 2); **Generation month by month** (6.3.2: Shown, the default, or Not shown: the bars of page 10; `S.pdfGen`); **Measurement tolerance** (6.3.2: ±200, ±300 the default, ±400, ±500 mm or Not printed: the line of page 5; `S.tolerance`); **Annual shade analysis** (6.6: Shown, the default, or Not shown; 6.6.1: Shown is a page of its own after Sun and shade, Not shown leaves the year out of the PDF, page 1's line and the Days with shade row too; `S.pdfYear`); **Video music** (6.4: Brand New Beginning · Öman, the default, or No music; `S.videoMusic`, `'bnb'` or `'none'`). |
| **Panel models** | Makes, wattages, sizes; the default panel; 6.7: the Look of each (`RP.kitui.panels`). Each size group says the places a set of the default structure type gives it. |
| **Structures** (6.13.0) | The structure types (below). |
| **Inverters** | 6.7: on-grid and hybrid models with W × H × D as they hang, weight and source; a tap on a model makes its make the default of its kind; Havells and Deye at first; `S.inverter`, `RP.kitui.inverters`. |
| **Placing the panels** | **Empty places on a set**: Middle of the front row (default), Middle of the back row, End with less sun; Wall gap 300, Clearance around objects 300, Clearance above objects and walls 150, Side clearance of the steel 50; 6.11: Civil block to a tank or pipe 20. |
| **Buildings** | Floor height 3,200 (6.3.2: for new plans; a plan keeps its own, Build, Floor height), parapet 900 × 150, **House position** (6.5: Locked, the default, or Can be moved; `S.lockHouse`). |
| **Sun and generation** | Units per kW per year (6.3.2: 1,310, Uttar Pradesh, as SolarSquare; spread over the months; was 1,500), shade check hours on 21 December (9 to 3). |
| **Electrical layout** (6.9) | **On new plans** (Off, the default, or On: `S.elecNew`, read by `A.newPlan`); **Cable to order: extra** (10%) and **at each end** (1,000 mm) (`S.cableRule`, `{ slack, ends }` in m; `EL.ruleOf`); **Inverters**. The line under them: "Now: the route plus 10% and 1 m at each end, for each run." |
| **This phone** | **Backup folder** (6.2, the phone app: On or Off, what is kept, Allow file access, Restore plans from the folder), feet with mm, eye height, 3D quality, **Check this phone** (6.3.2: moved here from Home's menu). |

With the Arka login (6.0) "Your name" gives way to the person logged in (name and phone from Arka) and
**Log out**.

Saved settings are moved to new defaults by `loadSettings` in `app.js` (settings version 7: empty places
from the back row to the front row, the old Standard notes become the points, the tag line field is gone;
version 8: a list of points still exactly as drafted for 5.4 is dropped, so the 5.5 default shows;
version 9: units per kW per year 1,500 becomes 1,310, any other value typed is kept; version 10: the 4 kW set
put into the ZAM kit; version 11 (6.13.0): the one kit `S.kit` becomes the two structure types `S.types` by
`RP.types.fromKit`, every number changed in it before kept in both, the 2 kW set offered where it was;
`S.typeId` from the steel of the default structure; `S.kit` removed; version 12 (6.13.0): a saved civil block of
exactly 300 × 300 × 300 becomes 240 × 200 × 130; version 13 (6.14.1): a saved civil block of exactly 240 × 200 × 130
becomes 250 × 250 × 140, any other size typed stays, a plan keeps its own). App settings, Structures, Civil block: its
pads offer 130, 140, 150, 300, 450 high and 200, 240, 250, 300, 400 long or wide.

### Structures (6.13.0, made simple in 6.14.0; `structui.js`; the engine `engine/profiles.js`, `engine/types.js`)

**Now (6.14.2)** (the sixth paper's 2.3, the fifth's 3.8): **Structure types** (the list; New structure type: **Blank
type**, Copy of each type, From a file; a row to Defaults for new plans). **A type's page**, in this order: the pills; one
line, **Complete. To measure: purlin B (read from a photo), anchors a plate (assumed), the 4-panel table (assumed), the
6-panel table, front to front (assumed).**, or **To fill: frame 11 of 11, column distances, steel 6 of 6, a table
offered.** for a blank type (`TY.sourceLine`); the tilt line; what stops it in red; **Parts list**, a row a table offered
("22 steel parts · 6 base plates · 24 anchors · 94 bolts", 144 kg; `TY.summary`), opened with chips of the tables, the
civil blocks and their concrete, and **Share**: as a message, or as a page (one A4 PDF, `RP.doc.listPdf`); **Column
distances** with chips of the tables and the columns drawn from above (`SA.columns`): Front to back (the type's; its pad
says the tilt and the glass as it is typed, `o.live` of the pad), Front to front of each bay, Back to back (follows),
the Diagonal of each bay worked out and a measured one typed beside it (`set.diag`, agrees within 5: `TY.columns`);
**Frame** (eleven numbers); **Steel** as a table, a row a part with its section drawn small, the code, the sizes, the
coating and kg/m, and the base plate; **Tables**; **Other**. Every number has a mark under its name, where it comes from
(`t.src`, `TY.srcOf`; Measured, Drawing, Invoice, Photo, Owner's word, Assumed; gold when only a photo or assumed); its
pad has a last line "Source: ... Change", and a number typed is marked Measured unless Change picks another (`numPad`).
**A part's form and the base plate's** have their drawing again (`SA.section` with the letters, a size that cannot be
in red; `SA.plate`), redrawn in the pad as a number is typed (the pad's `art(v)`). Galvalume has no PM Surya Ghar note.
The 4-panel table is offered in both of his types, not on trial (settings version 14, `TY.upgrade14`).

**6.14.0**, Bharat, 11 Dec: "Go back to the previous structure simulation this is too much complicated ... keep it
simple the structure setting up process that's the priority while keeping it accurate":

- **Structures** (App settings, Equipment): the types under their supplier, each card with its column picture, name,
  column and rafter codes and its tables ("Tables of 6, 8, 10 panels · 4-panel on trial"), the pill **Default**, and
  **To put right** on a type that cannot be used; **New structure type** (a list of the types we have: the one picked
  is copied as "... (copy)" and its page opens), **Add a type from a file**; For new plans: Structure, Civil block,
  Column height adjustment, as before.
- **A type's page**, one page as the 6.12 Structure kit: pills Default for new plans and the source; a green line "With
  the 580 W panel: tilt 12.4°, the glass 1,687 to 2,725 mm above the roof, 940 mm past the front columns."; in red, what
  stops the type being used (a check of `TY.checks` that fails; unchecked numbers no longer stop it); **Frame** (Front
  column, Back column, Column spacing, Rafter length, Rafter before the front column, Rafter top above the column top,
  Purlin line 1 to 4, the side bracing's two numbers; each typed on its pad); **Steel** (Column, Rafter, Purlin, Side
  bracing, Rear bracing, Base plate: code and coating; a coating not on PM Surya Ghar's list (hot dip galvanised, ZAM,
  aluminium) marked in gold with that note, for information; a tap opens the part's form); **Tables** ("6-panel table
  (2 × 3)", its frames, bays, purlin pieces, where they meet and rear bracing; Offered, Off, On trial; **Add a table**:
  2 × 2 to 2 × 7, its numbers from the nearest); **Other** (Panel gap, Lap of two purlins, Panels fixed by, Foot of a
  column, Bolts, Supplier and name, Parts list and weight); Make it the default, **Apply to this plan**, Copy as new,
  Share, Delete; the source note.
- **A table's page** (`Q.set`): the green line "Purlin line 5,950, 725 past each end frame. 10 places for panels 1,134
  wide."; Frames and its bays; **Purlins, on each of the four lines**: Pieces on a line (one to four), each piece's length,
  **Where two pieces meet** (Lapped over a frame, Spliced end to end; one piece needs none); Rear bracing; Offered in
  plans, On trial; Delete this table.
- **A part's form** keeps the code, the profile, the sizes by letter, the lips, the bend radius, the coating (with the PM
  Surya Ghar note) and the weight, without its drawings. The base plate's form without its drawing.
- **Gone in 6.14**: the seven steps of a new type, How it is built, the Parts page (the Parts list and weight stays), the Frame, Purlin lines and
  Sets pages (now on the type's page), Fixing and holes with the holes typed as measured, the Checks page, the drawings of
  a part, of the frame and of a set (`structart.js` keeps the column picture of the cards). The text below is 6.13.0 as
  built, kept for its record.

**As built in 6.13.0:**
His messages of 10 Dec, 21:03 ("categorization of the structure ... we are working with only prefab ... names for these
structure like for now we have 150mm hot dip and 160mm zam"), 21:36 ("hat purlin looks like this ... have you asked for
all the dimensions ?? ... build this one now and use proper terms"), 21:41 (the foot on a pedestal; the purlin
holes of the 4 and 5 kW sets) and 22:40 (the holes as measured, "main measurements we gotta take from distributor";
the civil block of new plans 130 high). The proposal and its 15 screens: `docs/structure-types-proposal.md`.

- **Structures** (App settings, Equipment): the chips **Prefabricated kits** (on) and **Site-cut** (a tap says that
  site-cut structures are set in a plan, Solar, Structure); the types under their **supplier**, each a card with a 3D
  picture of its column, its name, its column and rafter codes, its sets ("Sets 3, 4, 5 kW · 2 kW on trial") and the
  pills **Ready** or **Draft** and **Default**; **New structure type**, **Add a type from a file**; **For new plans**:
  **Structure** (the Ready types and Site-cut, raised; `S.typeId`, `S.structure.kind`), **Civil block** (Length along
  the table, Width front to back, Height; 240 × 200 × 130 since 6.13.0, his 22:40; the pad offers 200, 240, 300, 400
  and 130, 150, 300, 450), **Column height adjustment**. A gold note when the default type is a Draft: new plans take the first Ready type meanwhile
  (`TY.defaultType`).
- **A type's page**: its name as the title (it follows a rename), supplier · prefabricated kit; pills Ready (or
  "Draft · n to fix"), Default for new plans, where its numbers come from and the date; the **frame from the side**
  drawn from its numbers (`SA.frame`) and the line "Tilt 12.4°. With 580 W panels (2,278 long) the glass is 1,687 to
  2,725 mm above the roof."; rows **Basics**, **How it is built**, **Parts**, **Frame**, **Sets**, **Fixing and
  holes**, **Checks**, **Parts list and weight** (each with one line of what it holds); **Make it the default for new
  plans** (a Ready type that is not), **Copy as new** (named "... (copy)", opened), **Share as file** (a JSON file
  `SuryaX structure <name>.json`, `TY.fileOf`, through the phone's share), **Delete this type** (not the last one;
  the default goes to the next Ready type; plans keep their copy).
- **Basics**: Supplier, Short name of the supplier in the type's name, Category (Prefabricated kit), **Coating of the
  columns and rafters** (Hot dip galvanised, ZAM, Galvalume, Pre-galvanised, Aluminium, Painted mild steel; the
  column and rafter take it), **Name** (made from the short name, the column depth and the coating: "ASK 140 Hot
  dip"; typed, it stays; "Use the made name"), Numbers taken from (Supplier's drawing, Purchase invoice, Measured on
  the parts, Supplier's datasheet), Date, Note.
- **How it is built**, the questions first, as tiles with pictures (a 3D piece of each profile in its coating, from
  its sizes, `SA.picture`; small drawings `SA.icons`): **Columns** (Lipped C, Plain C, Square tube, Rectangular tube,
  Strut channel, Angle); **The rafter on the column** (Bolted to the side of the column top, web to web, two bolts; On
  a cap plate, centred over the column); **Rafter**; **Purlins** (Hat section (omega), Lipped C, Plain C, Strut, Z,
  Rectangular tube) and the switch **Each purlin line its own profile** (two kinds on one table, his "both purlin",
  open point 165); **Panels held by** (Bolts through the panel frame, gap 25; Mid and end clamps, gap 20 and the
  clamps drawn in 3D); **Side bracing** (Angle, Lipped C, Plain C, None); **Rear bracing** (One diagonal a bay, Cross
  (X) in each bay, None); **Foot of a column** (Plate anchored to the roof, the civil block cast round it; Plate on
  top of a civil pedestal). A profile changed here takes its usual sizes and is marked **to check** (open point 167).
- **Parts**: Column, Rafter, Purlin (or Purlin, line 1 to 4), Side bracing, Rear bracing (each with its code,
  coating and kg a metre, "To fix" in red or "Check" in gold), **Base plate and anchors**, **Bolts**.
- **A part's form** (`Q.part`): the **section drawn to scale** from the sizes typed, every size by its letter (the
  one being typed green, one missing gold; `SA.section`); the **section code, as on the invoice**, with the kind and
  the 3D picture: a tap opens a line to type the code as the invoice or drawing writes it ("C 150×60×15×2",
  "C-75x40x15x2mm", "70HAT-40x20x06x0.9", "A-32x32x3mm") and **Read the code** fills the sizes (`PF.parse`; a code
  that does not read is said, nothing guessed; the hat's width at the foot of its sides, not in any code, is kept and
  the toast asks to check it); **Profile** (the kinds offered for this part); **Sizes, mm, outside**: one row a letter
  with its name and where it is measured (a lipped C: D depth, B flange width, C lip, t thickness; a hat: **H height,
  A top width, B width at the foot of the sides, F bottom flange each side, L lip, t thickness**); a tap opens the
  number pad with the section in its head, the size being typed green (`pad({ art })`); a hat's **Lips turned** (Up,
  Down, No lips); **Inside bend radius** (1.5 times the thickness unless typed; Clear gives it back); **Coating**;
  **Weight** worked out (the centre line with its round bends times the thickness, 7,850 kg/m³: C 150×60×15×2 4.48
  kg/m, C 160×60×2 4.28, hat 1.59, L 32×32×3 1.38; "Check it against the invoice"); what is wrong, by its letter, in
  red ("C: A lip shorter than its flange"); **These sizes are right** for a part to check; the note of where its
  numbers come from.
- **Base plate and anchors**: the plate drawn from above with its holes; length, width, thickness, coating; anchors a
  plate (2, 4, 6), kind (Chemical anchors, Expansion anchors, J bolts cast in the block). **Bolts**: frame bolts (M10 ×
  20), panel bolts (M8 × 20), material (SS 304), the counts at a column top (2), each bracing end (1), where a purlin
  crosses a rafter (2), a panel (4), a purlin joint (4).
- **Frame**: the side view lettered **a** front column, **b** back column, **c** column spacing, **d** rafter length,
  **e** rafter before the front column, **f** rafter top above the column top, **p** purlin lines (a sheet of the
  four), **h** side bracing (down the back column, along the rafter); the rear bracing's top bolt and its holes; each
  on the number pad with the drawing, the letter green; "Worked out: tilt, the glass above the roof, past the front
  columns, the two rows apart".
- **Sets**: each set with its frames, bays, purlin pieces, rear bracing and **Offered**, **On trial** or **Not
  offered**; **Add a set** (2 to 10 kW, its numbers from the nearest set, to check). **A set** (`Q.set`): from above
  (`SA.set`: panels, rafters, columns, purlin pieces lapped, rear bracing, bays and pieces dimensioned); **Purlin pieces
  and their holes** (`SA.pieces`, one line: the frames, the rafter bolts, the panel bolts for the width the purlins are
  punched for, the lap shaded, each piece's length, "holes measured" on a piece typed as measured, a panel bolt with
  no hole under it in red); a row **Holes of the 2,470 purlin** for each length of piece, "From its end that laps:
  48, 103, 1,207, 1,262, 2,366" (a single piece "From either end"), **Worked out**, **Measured** or **Measured, 1
  off** in red; a tap opens a line to type **every hole along the purlin, the lap holes too, each from the end that
  laps**, as the supplier's drawing gives them or a tape measures them (`TY.readHoles`: numbers in any
  separator, within the piece), **Save the holes**, **Use the worked-out holes** (6.13.0, his 22:40); then the line
  saying where the panels are bolted and what the holes measured give (the 4 kW set: "Panels are bolted in the lap of
  the two pieces, on each side of the middle frame."; the 5 kW set: "No panel is bolted in the lap: each piece carries
  the panel bolts on its own side of it."; then "Holes worked out for panels 1,134 wide, as the purlins are punched:
  measure a piece, or take its drawing from the supplier, and type its holes below." or "As measured: 2 panel bolts
  with no hole under them, marked red: drill on site, or ask the supplier."); Name, Size (kW), Frames, Bay 1..n, Purlin pieces on a line,
  Piece 1..n, Rear bracing, Lap (for every set); the switches **Offered in plans**, **On trial**, **Used alone only**;
  "Worked out: purlin line, past each end frame, places by panel width"; Delete this set.
- **Fixing and holes**: Panels held by, Panel gap (with clamps: the width of a mid clamp), Lap; **Panel holes in the
  purlins**: Punched at the factory (switch), Punched for panels (width), Hole in from the side of a panel; the pieces
  drawing of the first set.
- **Checks** (`TY.checks`): every part has its sizes and coating; every number checked against the supplier's drawing
  (a type started from the usual sizes, a part changed to another profile, a set added); the frame stands (back column
  taller, tilt 3° to 35°); the rafter reaches past the back column (50 at least); four purlin lines on the rafter, low
  to high; the side bracing meets the column and the rafter; every purlin line as high as the others (per line); the
  two rows clear of each other with the longest panel listed; each set's purlins carry its panels; the rear bracing
  spans each bay; sets with the same ends can be joined; a set on trial (gold); the purlins punched for a panel width;
  **Holes as measured on the purlins** (when a piece's holes are typed: gold "Not where the panels are" when a panel
  of the punched width is bolted more than 10 mm from every hole measured).
  A tap on a check opens its form. **Ready** when none fails; a **Draft** is not offered in plans.
- **Parts list and weight**: chips of the offered sets; each part with its code and coating, count × length; base
  plates, anchors, M10 and M8 bolts (`K.bom`); the steel worked out ("About 144 kg" for the 4 kW set of ASK 150 Hot
  dip, without bolts and anchors).
- **New structure type**, seven steps with a bar at the top (Start, How it is built, Parts, Frame, Sets, Fixing and
  holes, Checks), each with **Next**, the last **Done** (the type's page opens and a toast says Ready or Draft):
  **Start**: **Copy a type** (the default first; Type to copy) or **Start from the usual sizes** (every part, the frame
  and the sets to check); Supplier, Short name, Coating, **Column depth** (the size its name carries); the name made
  as typed; Numbers taken from, Date. The type is saved at Start and with every change: Back at any step leaves it as
  it is (a Draft until its checks pass).
- **Add a type from a file**: the phone's file picker (`.json`); `TY.fromFile` gives it a free id and, when its name
  is taken, "(from file)"; it opens on its page.
- In a plan: Solar, Structure (section 5, `app-solar.md`).

### 6.15.1 (in `app-guide.md`)

6.15.1 changed the Share tab (Before you share, then Send, This plan, Other), the Checklist (six steps), App
settings (the groups Equipment, Defaults, Design rules, Documents, Device; Design page address; Guide mode) and the
words of How to use: see `app-guide.md` and `files-words.md`, 6.15.1. What is above is as it was before.

### 6.16.0 (in `app-guide.md`)

App settings, Equipment, Column spacing; the sun's path in the video and its switch; the seventh guide; the parts list's line
on a frame left over. The structures' words: frame span, bay spacing, diagonal, rear columns.

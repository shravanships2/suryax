# SuryaX handover: section 5 (3 of 3), the app: Share, the trays, Video, the SuryaX folder, How to use, App settings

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
- Picture of the view, Message with the numbers (WhatsApp), Plan file, Check list, Customer, Report a
  problem. 6.9: with the Electrical layout on, in the PDF and laid, the message says "• Inverter: G+1, wall 3 of the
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
- **Music** (6.4; Bharat, 8 Dec: "use the audio i've attached in the video"): **Brand New Beginning** by
  Öman, Epidemic Sound (2:24, 120 BPM), on ST Green's subscription. The app holds its last 32 seconds, from
  1:52 (`www/audio/brand-new-beginning.mp3`, 192 kbps, 770 KB). The song's own ending is used: its beat
  stops at 26.22 s of that clip (2:18.22 of the song; beats at 0.22 + k × 0.5 s) and only its ring is left,
  so that moment is laid on the first frame of the last card, and the video ends as the ring dies away
  (the video starts about 2:00 of the song, in the full groove). A fade of 0.3 s in and 0.6 s out, level
  0.9. The page decodes the clip (`OfflineAudioContext`) and sends 16-bit PCM, 44,100 a second, stereo, in
  pieces of 128 KB (`RoofNative.videoSoundStart`, `videoSound`, `videoSoundEnd`); the phone's AAC encoder
  makes the sound (160 kbps) and, once the picture is written, `SoundTrack.into` writes a new MP4 with both
  in time order and puts it in the video's place; if that fails the video stays silent
  (`sharedHasSound` tells the page). While it is made the screen says "Adding the music". **App settings,
  Design PDF and video, Video music**: Brand New Beginning · Öman (default) or No music. A video is made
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
- Examples: a simple roof 3 kW; a tight roof and Fit check (the coordinator's paper roof, 4,380 × 12,810);
  a roof that is not a rectangle (Draw); neighbours, a tree and a mobile tower; 6 kW as two sets joined
  (5.4: with the 580 W panel, 11 panels on 12 places, the empty place in the middle of the front row; the
  steps say that 600 W and up goes on one 5 kW set).

### App settings (5.4: in parts; 5.5: on Home only, seven parts; 6.9: eight)
One set for every plan on this phone, never part of a customer's plan (Bharat, 7 Dec 03:43: "keep the
app settings separate from the plan settings"). Opened only from Home, Menu, **App settings**. At the top
**Your name** ("Printed as Prepared by on the design PDF of your new plans"), then seven rows, each opening
its own sheet over the list (Back returns to the list), and at the foot the version and "Developed by
Shravan Chaudhary". `RP.share.settings(part)` opens one part directly.

| Part | What is in it |
|---|---|
| **Company** | **Logo** (Change logo: a picture from the phone, made a PNG of at most 900 × 360 and kept in the settings; Use the ST Green logo goes back), company name, phone numbers, website. The logo heads every PDF page and Home; the phones and website print at the foot of page 1. |
| **Design PDF and video** (6.4: was Design PDF) | **Additional notes** (the company's standing points, numbered under Additional Note on page 2: one box a point, Add a point, remove with x, Save; empty boxes are dropped and spaces tidied); **Notes and approval page**: Last page of the PDF (default), Separate PDF (its own PDF, to print and sign), Not included (10 pages; the plan's notes and what the customer will arrange then print on page 2); **Generation month by month** (6.3.2: Shown, the default, or Not shown: the bars of page 10; `S.pdfGen`); **Measurement tolerance** (6.3.2: ±200, ±300 the default, ±400, ±500 mm or Not printed: the line of page 5; `S.tolerance`); **Annual shade analysis** (6.6: Shown, the default, or Not shown; 6.6.1: Shown is a page of its own after Sun and shade, Not shown leaves the year out of the PDF, page 1's line and the Days with shade row too; `S.pdfYear`); **Video music** (6.4: Brand New Beginning · Öman, the default, or No music; `S.videoMusic`, `'bnb'` or `'none'`). |
| **Electrical layout** (6.9) | **On new plans** (Off, the default, or On: `S.elecNew`, read by `A.newPlan`); **Cable to order: extra** (10%) and **at each end** (1,000 mm) (`S.cableRule`, `{ slack, ends }` in m; `EL.ruleOf`); **Inverters** (as in Panels and structure). The line under them: "Now: the route plus 10% and 1 m at each end, for each run." |
| **Panels and structure** | Panel models (makes, wattages, sizes; the default panel; 6.7: the Look of each), Structure kit, **Inverters** (6.7: on-grid and hybrid models with W × H × D as they hang, weight and source; a tap on a model makes its make the default of its kind; Havells and Deye at first; `S.inverter`, `RP.kitui.inverters`), **2 kW set** (6.6: Not offered, the default, or Offered: the set in the hot dip kit of new plans; `RP.kitui.twoOffered`, `twoSheet`: '2x2' in `S.kit.sets.hdg.sizes`), Default structure, Civil block (cast round the foot of each column), **Column height adjustment** (6.4 as Extra column height; 6.4.1: longer or shorter, None by default, chips −300 to +600, typed −600 to +3,000, the +/− key; for new plans, `S.structure.extra`). |
| **Placing the panels** | **Empty places on a set**: Middle of the front row (default), Middle of the back row, End with less sun; Wall gap 300, Clearance around objects 300, Clearance above objects and walls 150, Side clearance of the steel 50. |
| **Buildings** | Floor height 3,200 (6.3.2: for new plans; a plan keeps its own, Build, Floor height), parapet 900 × 150, **House position** (6.5: Locked, the default, or Can be moved; `S.lockHouse`). |
| **Sun and generation** | Units per kW per year (6.3.2: 1,310, Uttar Pradesh, as SolarSquare; spread over the months; was 1,500), shade check hours on 21 December (9 to 3). |
| **This phone** | **Backup folder** (6.2, the phone app: On or Off, what is kept, Allow file access, Restore plans from the folder), feet with mm, eye height, 3D quality, **Check this phone** (6.3.2: moved here from Home's menu). |

With the Arka login (6.0) "Your name" gives way to the person logged in (name and phone from Arka) and
**Log out**.

Saved settings are moved to new defaults by `loadSettings` in `app.js` (settings version 7: empty places
from the back row to the front row, the old Standard notes become the points, the tag line field is gone;
version 8: a list of points still exactly as drafted for 5.4 is dropped, so the 5.5 default shows;
version 9: units per kW per year 1,500 becomes 1,310, any other value typed is kept).

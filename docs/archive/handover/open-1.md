# SuryaX handover: section 11 (1 of 2), open points and assumptions 1 to 99

Part of the handover in `docs/handover/`. `CLAUDE.md` is read first and holds the map of all the files and how
to keep them. Kept in the STG project as `claude/roof-planner-handover-open-1.md`.

## 11. Open points and assumptions (confirm with Bharat)

1. 3 kW set: columns 2,180 apart is calculated (ASK's 2x3 top view not received).
2. Joint of two sets: lap taken as 150 (his "I guess"), so 1,300 between the sets' columns. To measure once.
3. 8 kW taken as 4 + 4 (on ZAM 5 + 3 until 6.6.2, now 4 + 4 too), 10 kW as 5 + 5. He only stated 6 kW.
4. Chemical anchors per base plate: 4.
5. Panel sizes are from web datasheets. Waaree 605 to 630 taken as 2,382 long (a 2,465 version exists and
   does not fit the kit). Reliance 710 HJT size not confirmed.
6. Lattice tower shade 25%, antennas 60%: assumptions. Tree 85% and 45% follow published measurements.
7. The default panel of a new plan is Waaree 580 W.
8. Company lines on the document: 97626 69501 · 97626 69702 and stgreenenergy.in on page 1 only. The logo is
   the S7 Sketch Stack (he calls it "our latest new logo design"; he has not named a final logo, so it may
   change).
9. **The additional notes are SolarSquare's points 1, 3 and 5, word for word** (his choice, 7 Dec 03:43;
   the five drafts of 5.4 are gone). Two of them name a "Design Approval Payment" and a "payment milestone
   following Design Approval": if ST Green has no such payment stage, the words promise one. "16-20
   meters will be added in the Budgets for each floor beyond G+2" is SolarSquare's budget rule. Changed in
   App settings, Design PDF, Additional notes.
10. "Offering type" on page 2 is SolarSquare's product line (theirs reads a product name): what ST Green
    writes there is not known. It prints "To be confirmed" until typed in Project details.
11. Empty places: 6 kW with 11 panels of 580 W on two joined 3 kW sets puts its one empty place in the
    middle of the front row of the first set (slot 1). He has not said which set.
12. 6 kW on one 5 kW set: 10 × 600 W = 6.0 kW, 10 × 620 W = 6.2 kW, only with panels 1,134 wide. 3 frames
    instead of 4, no empty place, purlin line 5,950 instead of 7,110. To ask ASK once: 10 of the 2,382 long
    panels on this set. Other sizes keep their sets (8 kW as 4 + 4, 10 kW as 5 + 5). The rule in the code is
    general (one set with exactly the panels comes first); today it changes only 6 kW.
13. 3D models (5.3) are drawn for the eye only. The engine and the shade use the measured shapes as before.
14. The app's name is **SuryaX: Solar Roof Planner** (the capital X and the spelling Planner are Claude's
    reading of "suryax: solar roof planer"). Two quick web searches found no solar software named SuryaX.
    Near names in solar: Suryatech (AHAsolar's app for rooftop solar work), SuryaLogix (solar monitoring),
    SolarX (a startup challenge of the International Solar Alliance). Trade mark register, Play Store and
    domains are not checked. Rejected before: Mihira, Vishwakarma, Chhaya, Sanjaya, Dhruva, Akshaya (round 1);
    Vyuha, Pushpak, Syamantak, Meru, Shanku, Khaga, Tvashta, Trinetra (round 2). Not Arka, Aruna or Konark
    (taken in solar).
15. **The label under the icon is "SuryaX"** (Claude's choice: Android needs a label, and the full name is
    too long for it). He has not objected; another label (for example "ST Green") is one line in
    `AndroidManifest.xml`.
16. **The app icon is approved** (7 Dec 03:43, "keep this logo you made right now 5.4 logo"). It is the
    5.3 icon (cream house with a mumty, two panel tables, the sun on a dotted gold path, on a green plate
    and a deep green tile) redrawn with gloss, shading and depth. The PDF's credit carries it at 36 px. Logo concepts dropped before it: round 1, an X made of sun
    rays over a roof with panels; round 2 (on the PDF canvas), A Plan sheet, B Roof block, C Words and sun.
17. The credit line of page 1 carries the app's name and icon (Claude's choice: without the name the line
    reads as if Shravan had made the customer's design, which he does not want). Credit designs rejected
    before: a title block, a signature line, a small mark (round 1); a deep green band, a name lockup, a
    design seal (round 2); any credit on the last page.
18. The approval page setting's place (Settings, Design PDF) and its three choices ("Last page of the
    PDF", "Separate PDF", "Not included") are Claude's words. Default: last page of the PDF.
19. "Design done by" is Claude's wording of SolarSquare's "DEV Done By" (what DEV stands for there is not
    known); the other candidate is "Site survey done by". "Client signature" is his word.
20. The list of repeated details cut from the pages is Claude's (footers, the table of page 3 with one
    table, the picture of page 4, the System size row of page 10). He has seen the sample PDF and did not
    object.
21. The flat plan shows the house with 3.5 m of ground all round (Top) and 6 m (Trace): Claude's numbers.
22. Home will be designed later (he said so on 7 Dec 00:05). Splash and About are not drawn.
23. The ST Green ID is the lead code of the plan's lead (6.0); on a plan without a lead it is typed in
    Project details. Left empty, page 2 prints "To be confirmed" and page 1 shows none (5.4 printed the
    plan's own number, `STG-` and the plan id, which is not an ST Green ID).
24. A logo of App settings, Company is any PNG or JPG; it is drawn at most 84 px tall and 520 px wide at
    the head of a page. An SVG may fail to load on some phones: use PNG or JPG.
25. Page 2 drops the panel count and model from Project Capacity (kWp only, as SolarSquare), since page 1
    carries them ("no repeated info").
26. (6.0) Arka's `floors` of a lead is read as storeys: 3 floors is G+2. If Arka means floors above the
    ground floor, New plan picks one storey too few (the chip shows it and can be changed).
27. (6.0) A plan without a lead is still allowed (Continue without a lead). It stays on the phone only
    until linked. He said "okay good" (7 Dec, 14:52).
28. (6.0) Two phones on one plan: the later save is kept as a second plan on the lead, never merged
    (Claude's rule: nothing is ever overwritten). Change the lead of a plan already in Arka: the copy on
    the first lead stays there (Arka has no delete or move for a plan yet).
29. (6.0) A phone shared by two people: the plans on it show to whoever logs in; a change waits in the
    outbox for the person who made it.
30. (6.0) The company's settings (logo, notes, panel models, kit) are still per phone: `settings.suryax`
    in Arka (the solution's step A) is not built.
31. (6.0) The migration gave Use SuryaX to the people with People and roles (Shravan); R95 gave it to the
    Project Coordinator (Rajkumar); everyone else is switched on by him, person by person.
32. (6.0) The panel of a lead's requirement is taken only when one of the Panel models has its make and
    watt (Waaree 620 is the G12R), and then its number of panels is the target (Claude's choice: the
    design holds what the quote offered); else the default panel and the requirement's kW. Arka's
    structure "gi", the mounting and the height are not read.

33. (6.1) **The PDF link needs Arka's Google Drive connection**, which is not made yet (four secrets in the
    `ark` repository, `docs/ACCOUNTS.md`, section 7, his to do). Until then Share PDF works as before and
    Linked lead says "Link not saved: Google Drive is not connected in Arka yet".
34. (6.1) The PDF in Drive is private to the Drive account; Arka reads it through its server for whoever
    sees the lead (Claude's choice: a customer's document gets no public link). Only the newest PDF of a
    plan is kept.
35. (6.1) Rajkumar's name in Arka is "Rajkumar" (he said "in short Raj"): the name prints as Prepared by.
    Shravan can change it in People. His phone number is not known here: his login waits for it.
36. (6.1) Arka's role key stays `installation_lead` (its Jobs rules use it); only its name changed.
37. (6.1) Opening from Arka needs Use SuryaX on the person and SuryaX 6.1 on the same phone; Arka on
    Windows shows no SuryaX button. Not tried on a real phone from here: the finger tests call `K.open`.
38. (6.1) "Ask Shravan" stays in the login help (as in Arka): he is the one admin. To sell the app later
    these lines become "your administrator".
39. (6.1) "Professional terms all across the apps" is done for the 6.0 and 6.1 screens of SuryaX and for
    what R95 touched in Arka. A full reading of every older screen of both apps is not done.
40. (6.2) **The video is not tried on a real phone.** Its frames are checked in a browser (finger flow
    `phone`) and the encoder on the build's emulator, Android 14 (`tools/emulator-check.sh`, `31-video`;
    the MP4 and the plan's copy are in the branch `shots`, folder `folder/SuryaX`). Measured there on 7 Dec
    (run 6): a short video of 47 frames came out as H.264, 720 × 960, 24 frames a second, upright, at 3.5
    million bits a second, so the whole video should be about 9 MB (worked out, not measured). How long it
    takes on his phone, and how it looks in WhatsApp, he has to say. The PDF and the video go in one message as two files; whether WhatsApp then plays the
    video in the chat or shows it as a file is not known from here.
41. (6.2) What the video shows is Claude's choice: the four shots and their lengths, portrait 720 × 960 at
    24 frames a second, no sound and no music (6.4: his music, open point 72), the words on each shot, the
    three tiles of the last card. He said only "the video" and that it stays on the phone.
42. (6.2) The last card carries the credit line "SuryaX Solar Roof Planner · Developed by Shravan
    Chaudhary" (Claude's choice, as on page 1 of the PDF: "only on front page and minimal" was said of
    the PDF). One line in `endCard` (`video.js`) removes it.
43. (6.2) The turn round the roof stops where a neighbour's building would fill the front of the picture
    (`front` below 0.72) or the panels go out of sight (below 80%): Claude's numbers, set on the sample
    site. A roof between two taller buildings gets a short turn.
44. (6.2) The video's sun is 21 December for every plan, as in the PDF. The customer never sees a summer
    day. Units a year on the last card carry the asterisk and the estimate note.
45. (6.2) **The folder needs "All files access"** on Android 11 and later: the only way a folder outlives
    the app and is read again after a reinstall without the person picking it each time. Fine for an app
    installed from the Releases page. Google Play does not allow this permission for an app like this:
    before SuryaX goes to the Play Store the folder must become one the person picks once (a change in
    `BackupFolder.java` and `backup.js`).
46. (6.2) A person who taps away the first ask is not asked again (App settings, This phone switches it
    on). Then nothing is copied, and a plan without a lead is only in the app. Claude's choice, to keep
    Home quiet; a standing line on Home is the other way.
47. (6.2) The folder's files are plain files in Documents: any app with file access on the phone can read
    them, and they hold the customer's name, phone and address, as the plan file always did.
48. (6.2) Two plans of one customer with the same size share one PDF name and one video name in the
    folder (`<customer> <lead code> <kWp>`): the newer one replaces the older. The plans themselves never
    clash (the id is in the name).
49. (6.2) A deleted plan's copy leaves the folder too (Claude's choice: else a reinstall would bring back
    what was deleted). The videos and PDFs made of it stay until someone deletes them in the phone's Files app.
50. (6.3.2, built with the last card he approved) The shade line of the video's last card: "No shade on the
    panels on 21 December, 9 am to 3 pm" (green), or "2 of 6 panels get some shade on 21 December, 9 am to
    3 pm" (amber); the hours are the shade check hours of App settings. The count is the engine's own
    (`res.shade.decPanels`): a panel counts when, at any check time, any of its six points loses half the
    sun or more. So the thin shadow of a lattice tower (25%) or of a thin tree (45%) alone reads "No
    shade", though its loss is in the units. The words and that rule are Claude's. 6.6: the line is over
    the year (`R.yearLine`, section 5, "Video"); the line of 21 December shows only while the year is not
    worked out.

51. The Offering type row (open point 10): proposed on 7 Dec to print the PO's own words, Category and
    Type ("PM Surya Ghar, On-grid"), or to drop the row. His answer is awaited.
52. (6.3) "It comes back to the home again" was not seen here: every card stayed open after adding and
    changing a block. Taken as (a) the phone's Back gesture, a swipe in from the edge, made while moving the
    view or a row (now: Back twice to leave a plan, the view's side edges kept from the gesture, no row
    scrolls sideways), and (b) the phone closing the app behind another (now: the plan opens again). If it
    still happens, his exact steps are needed.
53. (6.3) The balcony and the chajja hanging on a wall are Claude's model: their sizes, the balcony's floor at
    the top floor's level (a G house: at its roof), the railing 1,000 on three sides, the chajja at 2,100.
54. (6.3) The hoarding's legs: two up to 7 m, three up to 12 m, then four, 200 square, solid for the shade:
    assumptions. A hoarding on a neighbour's roof is made as one on the ground with the legs as high as the
    roof plus the legs.
55. (6.3) Claude's numbers: a touch within 22 px picks a thin thing; the move handle for thin things and
    blocks under 16 px on the screen; the glide (from 0.35 px a ms, slowing by half in about 0.14 s, at most
    1.1 s); the twist starts at 7°; zoom in stops 0.9 m from the point, zoom out at four times the site; a tap
    on the Turn pad turns a quarter (anticlockwise seen from above); Back twice within 2.5 s.
56. (6.3) The view's edges kept from the Back gesture, the plan opened again after the phone closed the app,
    and the glide are not tried on a real phone from here (the gesture rects only exist on a phone).
57. (6.3) Things set down around the house go on free ground in sight on the camera's side: a pole may land
    a few metres from where the view looked.
58. (6.4) "5.8 feet" is read as 5 ft 8 in, 1,727 mm (as heights are said in India, and as "5.6 feet" was read
    in 6.3.1). If he meant 5.8 feet in decimals it is 1,768 mm: one number, `PERSON_H` in `scene.js`.
59. (6.3.1) "It goes back one more step" is read as the Parapet and Chajja sheets closing after a value
    was typed in one of their rows (the same in the Solar tab's Structure and Panel sheets). The app
    lands on the card, one step behind the sheet he came from. If he meant something else, his steps.
60. (6.3.1) A balcony slides onto another building's wall when that wall is 400 nearer than the old one,
    only onto buildings standing at its height; it keeps its height above the ground. A balcony on a
    wall shared with a neighbour is not stopped (it would stand inside the neighbour).
61. (6.3.1) The PDF's clutter fixes are Claude's reading of "fix it smartly": the zoomed Structure layout
    plan with a key plan (from 1.35 times larger, 900 round the tables), only things above our roof on
    page 6, roof items only on page 5, no worker in the plans, one asterisk. He has not seen them.
62. (6.3.1) The walls for the column distances changed on L-shaped and other roofs with inner corners
    (now walls the whole table faces). On a rectangular roof nothing changed.
63. (6.3.2) The menus are Claude's design of "fix it smartly" (section 5): the plan's menu with the outputs
    as tiles (they repeat the Share tab on purpose, one tap from any tab), the plan's rows with their state,
    Make a copy (before only on Home), Delete apart; Home's menu in Plans, Learn and App settings; Check this
    phone moved to App settings, This phone; a plan's dots on Home lost Open (a tap opens it).
64. (6.3.2) Worked examples and the sample site open unsaved (section 5). Save as a new plan keeps the
    example's name ("Example: ..." or "Divesh Gupta"); the person renames the customer. The one-time
    clean-up (his yes, 8 Dec 00:33) removed from each phone the plans with the ids `demo` and
    `example-...` and every sample copy (customer "Divesh Gupta", mobile 98765 43210), unless linked to a
    lead, with their copies in the SuryaX folder. The demo link of the tests (`?demo=1`) still saves `demo`.
65. (6.3.2) Generation (section 6, "Units"): 1,310 units per kW a year for Uttar Pradesh (his pick: "keep
    solar square one for up"), SolarSquare's month shape (their Delhi table for 5 kW, the only month table
    they print near Agra; an assumption that UP's months follow Delhi's), then SuryaX's tilt and facing
    factor and the shade month by month (SolarSquare's figures count no shade). The sample site: about
    4,220 units a year (4,840 with 1,500). The Quote Maker still shows 1,533 (4.2 a day): the quote and the
    design differ until it changes too ("we'll change the quote one to that too later"). The months on
    page 10 are shown by default (Claude's choice; "keep it optional"): App settings, Design PDF.
66. (6.3.2) Floor height (section 5): the plan's own (Build tray) and one building's (Height pad, Change).
    A plan made before 6.3.2 follows App settings until its Floor height is set once. A building whose
    height was typed in mm keeps it when the floor height changes (its floors do not count).
67. (6.3.2) The tolerance line of page 5: ±300 mm by default (he said "idk what should we keep 300 or
    400"; Claude's choice, a setting: 200, 300, 400, 500 or Not printed). "Verified on site before
    installation" is Claude's addition (a tolerance alone reads as an excuse): true for his team? Not
    repeated on page 7.
68. (6.3.2) The video's last card as approved (section 5, "Video"). Its roof picture is taken at noon of 21
    December from the angle of page 1 of the PDF, not the last frame of the film (the film's last shot is
    the sun going down). Checked in the browser (a fake phone) and in the build's emulator video (the
    real encoder: branch `shots`, `folder/SuryaX/Videos`, its last frame); not on his phone yet. The
    emulator pictures 32 (the plan's menu), 33 (Generation) and 34 (the house's Height pad, from the next
    build: build 110 opened its Width) show the rest.
69. (6.3.2) Existing panels: the arrow moves both edges by the drag on the screen, so far from the view a
    short drag moves them a lot (as the height arrow of a block); the card's Low edge and High edge are
    the exact way. A set on our roof that overlaps our table makes our table red ("Over the existing
    panels"); the drag of existing panels itself is never refused.
70. (6.3.2) The units tile in the Solar tab carries a small arrow (›) in its corner to say it opens
    Generation: Claude's choice.
71. (6.4) Page 8: the column drawn on its plate from the roof, the block drawn over its foot with its height
    in it, the column's length along the column, no dimension to the column tops (6.3.3's are gone).
    Claude's layout; he saw it as a picture on 8 Dec, not on his phone.
72. **Music for the video** (6.4): Brand New Beginning by Öman, his own file from Epidemic Sound. What his
    Epidemic Sound plan is, is still not known: the Creator plan covers no business use, Pro and Business
    do; whether a video sent to a customer on WhatsApp from many staff phones is covered is for Epidemic
    Sound to confirm. The app holds a 32 second cut of the song (not the whole song) in a private repository
    and its APK; anyone who has the APK can take the cut out, so the APK stays within ST Green. If his plan
    does not cover it, App settings, Design PDF and video, Video music, No music turns it off on a phone.
    The alignment (the song's ending on the last card, the video beginning about 2:00 of the song), the
    level (0.9) and the fades are Claude's choices; not heard by Claude (it cannot listen) but checked by
    numbers: the beat grid, the ring's level after 2:18.22. Not tried on a real phone: the sound is made by
    the phone's AAC encoder and joined to the picture in `SoundTrack.java` (the build's emulator checks it,
    `31-video`). Run 12 (build 112) on the emulator, Android 14: the short video of 47 frames came out with
    its sound, AAC, 44,100 a second, stereo, 161 kbps, as long as the picture (mean level -16 dB, peak -1 dB;
    branch `shots`, `folder/SuryaX/Videos`). A whole video of the sample site made the same way on a
    computer (a fake phone, ffmpeg in place of the phone's encoder): 19.7 s, the music to its last frame;
    sent to Bharat on 8 Dec as a preview.
73. (6.4) The column stands on a 5 mm base plate, so its top is 1,805 above the roof, and the panels are
    5 mm higher than if the 1,800 of the supplier's drawing already held the plate. If ASK's 1,800 is to the
    bottom of the plate, all is as drawn; else 5 mm less everywhere (`f.plate[2]` in `geom`).
74. (6.4) The column height adjustment of a plan is copied from App settings when the plan is made; changing App
    settings later leaves existing plans as they are (like the civil block). A plan made before 6.4 has
    none. The engine changed for every plan, though: an old plan opened in 6.4 has its panels 300 lower,
    its fit checked again (a table that passed over a mumty or a slab by a little may now be red), its
    units and shade counted again. Its summary in Arka (low_mm, high_mm) changes at its next change.
75. (6.4.1) The column height adjustment's limits and chips are Claude's: 600 shorter at most (the front
    column 1,200, the panels' front edge 1,087 with the 580 W panel, the rear bracing's low bolt about 600
    above the roof), 3,000 longer at most, chips −300, −150, None, +150, +300, +600 (+450 of 6.4 left out,
    so six fit one line on a 360 wide phone; it can be typed). The name "Column height adjustment" is
    Claude's (Extra column height read wrong below zero). Shorter columns are cut on site or ordered short:
    whether ASK supplies them, and at what price, is not known here.
76. (6.4.1) Page 8's plan lengths do not add up: 940 + 2,732 + 905 = 4,577, the total says 4,562 (the 580 W
    panel). The two overhangs are measured to the glass's outer corners (`pastFront`, `pastBack` in `geom`),
    the total between the inner ones (`sideDrawing` in `doc.js`); 15 is the panel's thickness on the slope.
    Also, the column's bottom 300 is drawn under the grey block, so the "Column 1,800" bar looks shorter
    than the 1,687 line beside it. Both shown to Bharat on 8 Dec (13:30); "nahh it's fine the page 8"
    (13:37): left as they are until he asks.
77. (6.4.1) The panels' front edge, 1,687 above the roof with the 580 W panel, comes from the kit as read
    from ASK's drawing: the rafter runs 600 past the front column, each row of panels is centred on its
    two purlins, so the glass starts 939 along the slope in front of the column. Asked of him on 8 Dec
    (13:30): measure an installed ASK table, roof to the panels' front edge. About 1,690: the kit is right.
    About 1,800: ASK's 1,800 is the panel height, not the column, and the columns are about 113 longer.
78. (seen on 8 Dec in 6.4.1, on a 360 × 760 phone, for the proposal of 19:05) Add table puts a 3 kW set
    under the middle of the view, often on Table 1 (both red, "On Table 1"). The card's Set row offers the
    single sets only (a joined table only through Solar, Sets). "Panel height" on the card opens Column
    positions and changes nothing (the adjustment is the plan's). Add or remove panels is the first chip of
    the row under the cells: below the fold on our tables, half hidden on existing panels. Panel and
    Structure are in the tray, which the card hides. Since 6.4 lowered the panels by 300, tables pass over
    a mumty less often: on the sample site the 4 kW, the 5 kW and the joined 6 kW sets are "too low over
    the mumty: 82 mm short".
79. (the same) "The height of existing panels" is read both ways: our own tables (new, per table) and
    Existing panels (shade only: the arrow, Low edge and High edge since 6.3.2, Add or remove panels since
    6.3). One panel model for the whole plan is Claude's recommendation (Arka's requirement and the PDF
    hold one model; panels of two wattages on one string lose output): his word is awaited.
80. **The 2 kW set** (asked on 8 Dec, 22:15 and 22:56; tried with a copy of the kit's data, nothing in the
    repository): `'2x2': { label: '2 kW', kw: 2, J: [2320], K: 75, purlin: [2470], rear: 2575 }`, one bay of
    the 4 kW set: 2 frames 2,320 apart, one purlin of 2,470 a line (75 past each frame), 4 places for panels
    1,134 wide (2 across are 2,293 mm, 88 spare at each end), only 2 places for panels 1,303 wide; 2.20, 2.32
    and 2.48 kWp with 550, 580 and 620 W; panels 1,687 to 2,725 above the roof as on the other sets. Parts by
    `bom`: 2 front and 2 back columns, 2 rafters, 4 purlins of 2,470, 2 side bracings, 1 rear bracing of
    2,575, 4 base plates, 16 anchors (the 4 kW set: 3 frames, 8 purlins, 2 rear bracings). The engine takes
    it as data: `options` then offers 5 kW as 3 + 2 and 6 kW as 4 + 2 (joined: 4 frames 2,320 apart, purlin
    line 7,110, 12 places); 2 + 2 joined is the 4 kW set. Hot dip only (the 2 kW set is not in the ZAM kit). Each
    frame carries 1,235 mm of purlin line, as an end frame of the 4 kW set. **Not confirmed by ASK**: the
    purlin is then a single span of 2,320 with 75 past each frame and no lap. By beam maths with an even
    load w its bending at mid span is 0.670 w, against 0.331 w in the 3 kW set (725 past each frame): about
    twice; against the 4 kW purlin up to 1.8 times (if the lap over the middle frame is stiff), else the
    same. Claude's rough check (assumptions, not ASK's figures: wind on the panels about 1.2 kN/m2 for
    Agra, a hat of 70 x 35 x 0.9): about 19 mm of sag at mid span in the design wind, and the strength
    passes only if the purlin is of high tensile steel. So ASK is to confirm the purlin for a single span
    of 2,320, the hole at both ends on the rafter line, the supply and the price. Until then a 2 kW system
    stands on the 3 kW set with 4 panels (the app's choice today). 6.6: built as data and **not offered**
    until App settings, Panels and structure, 2 kW set, says Offered (Claude's default; open point 95).
    9 Dec (14:01), Bharat: "no it's not confirmed yet". Still open with ASK.
81. **Placement of things, checked on 8 Dec** (the sample site in a phone-size browser, real touches;
    scripts outside the repository). Right: a tank slid from the mumty down to the roof; a thing added with
    the view on the roof or on the mumty's top; our table slid onto or into the mumty is refused with the
    reason; existing panels onto our mumty; an AC slid onto a tank lands beside it; a tank under a table is
    allowed with its clearance. Wrong: (a) a tank slid at roof level against the mumty's wall ends inside
    the mumty, no warning; (b) a tank slid up with the finger on the mumty's top, 950 in from its near edge,
    ends on the roof inside the mumty (the block is held at the height it was grabbed at, so it first
    climbs, then drops); (c) an AC added with the view on a tank lands in the tank's place; (d) two tanks
    added from the same view overlap; (e) a pole or a tree slid to our roof stays at ground level, inside
    the house; (f) a neighbour slid into our house overlaps it, no warning; (g) Add table lands on Table 1;
    (h) a hold on the bare roof and a slide moves the whole house against the neighbours (by design; Undo
    brings it back).
82. **Shade over the year, tried on 8 Dec** (every day, every 10 minutes, a sun 10 degrees up or more, 7 am
    to 5 pm; 0.2 to 0.5 s in the browser on a computer, a phone not measured; scripts outside the
    repository). The sample site: Neighbour 2 (east) all year 9:00 to 10:20, up to 3 of 6 panels, up to 80
    minutes a day; Neighbour 1 (west) all year 2:00 to 3:00 pm, up to 4 of 6, 70 minutes; midday clear. The
    worked example with the mobile tower (9 panels): the check of 21 December finds no panel, but the
    tower's antennas shade up to all 9 panels from 10 Feb to 2 Apr and from 10 Sep to 31 Oct, 10:50 to
    12:40, up to 90 minutes a day (104 days). So page 10's sentence "If the panels are clear on this day
    they are clear all year" is not always true. A trial with a building 6.4 m above our roof across a 1.5 m
    lane to the south (the simple example, 6 panels): shade from 3 Nov to 8 Feb (98 days), none from March
    to October, the front row (3 panels) for all the check hours in December, loss 2.3% a year; with its
    height 300 more or less the period moves 2 to 4 days at each end, with 500 more or less 5 to 6 days.
    Periods on the PDF are therefore to be given as early, mid, late month. The engine already has a doubt
    check (`shadeOf`: the heights not sure made taller by `HOW_ERR`, counted floors 500). Built in 6.6: the
    app's own analysis gives the same tower dates (10 Feb to 2 Apr, 10 Sep to 31 Oct, 10:50 am to 12:40 pm, 9
    of 9 panels, 1 h 30 min) and, new, Neighbour 1 at 9 am on 12 to 16 Jan and 17 Feb (one panel, 10 minutes).
83. (22:15) **Terms**: he called "Fits with columns +150 on this table" (the pictures of 19:05) not proper
    terms. Used in the second proposal: Structure set, Panel model, Panels ("5 on 6 places", Add or
    remove), Column height ("1,800 · 2,400", Standard, "+150 mm · this table"), As the system, Join two
    sets, "Does not fit: 137 mm too low over the mumty", Increase column height by 150 mm, Move to free
    space, Annual shade analysis, Period of the year, Time of day, Longest in a day. His word on them is
    awaited. "Margin" (Fit check, 5.1) and "places" (6.3) are in the app: offered to him as "Free space"
    and left as it is.
84. (22:15) Weak points of the model today, named in the proposal: a system size chip places the panels
    again and a manual layout is gone (Undo brings it back; the hint says "Changing the system size runs
    the layout again"); one panel model and one column height for the whole plan; the placed count against
    the wanted one shows only as small text ("panels of 11"); Add table lands on Table 1.
85. (22:15) **The panel model per table**: not built. His answer (9 Dec, 04:10): "lets keep the panel model
    same", one panel model for the system.
86. (22:15) Star features named by Claude, none asked to be built: the annual shade analysis sold by name;
    the cable route and the inverter position on the model (DC, AC, earthing and conduit lengths measured,
    the extra cable cost agreed at the survey; that such disputes happen at ST Green is an assumption); the
    design as a live 3D link for the customer (needs Arka live and one web page); smaller: "Maximum
    capacity of this roof" on the PDF, the design approval signed on the phone, Hindi on the PDF and a
    Hindi voice on the video.

87. (6.5) The house lock is per phone (App settings), locked by default; a house moved before 6.5 stays
    where it is. Claude's reading of "house doesn't move": no slide and no turn by a finger; its size,
    height and walls still change (dots, card), so a wrongly measured house can still be corrected.
88. (6.5) **Add table** weighs geometry only, not the sun: the middle of the biggest free pocket for the set.
    On the sample site it put Table 2 behind Table 1, in its winter shadow (the sun score says so: 9 panels
    in shade on 21 December). Auto layout weighs the sun. If he wants Add table to pick the sunniest free
    place, it is a step of the layout's own search (heavier: a second or more on a phone).
89. (6.5) A table's own column height (`t.extra`) is read only by 6.5 and later. A build before 6.5 opens the
    plan (from Arka or a file) with the system's column height for that table: its panel heights and fit
    differ. Every phone should be on 6.5 before a table is given its own column height. (The proposal said
    an older build would refuse such a plan: that is not possible for builds already on the phones.)
90. (6.5) "Distance from our house" is measured along the line from the middle of our house, from where it
    leaves our outline to the middle of the thing. Google Maps' Measure distance from the nearest corner of
    the house gives a little less for a thing off to one side; for shade a metre either way is small. The
    direction is the compass bearing from the middle of our house. 6.6: replaced by the gap to the nearest
    side (open point 96).
91. (6.5) The placement rule's numbers are Claude's: touching allowed to 10 mm; a tree's trunk a circle of 12% of
    its crown across (300 to 800); a free place searched in rings of 200 (500 for a neighbour with a mumty);
    longer columns offered in steps of 50, at most 1,500 more. A stretch by the dots is not stopped: what it
    makes overlap is red and named.
92. (6.5) On a manual layout the facing chip of the Solar tab (Exact south, Along walls) also asks, as it
    lays the tables out again; Keep the manual layout keeps the tables and the new facing waits for the next
    Auto layout.
93. (6.5) Not tried on a real phone: the slide along walls, the hold on a locked house, Add table's time
    (about 0.7 s on a computer for the sample roof; a big roof checks more places).

94. (6.6) The analysis's numbers are Claude's: the chart 7 am to 5 pm by the half hour; grey where the sun is
    under 10 degrees on most days of the month; gaps of 6 days or less closed into one period; early, mid and
    late a month as days 1 to 10, 11 to 20, 21 on; "about N months" to the half month (days ÷ 30.4), weeks
    under 45 days, days under 14; the objects of the PDF table as many as fit; possible shade only for heights
    with a doubt of 300 mm or more (counted floors 500, by phone 400, traced 300, by finger 600), and only
    things that shade nothing as set. A thing that shades on one day only is listed too ("Mid February (1
    day)"): it is in the model.
95. (6.6) **The 2 kW set is not offered by default**: its purlin spans 2,320 with nothing lapped over a
    middle frame, and ASK has not confirmed it (open point 80). App settings, Panels and structure, 2 kW set,
    Offered: new plans then have it (a plan keeps the kit it was made with, as always); the app takes it by
    itself only for a system it carries whole (2 kW: 4 panels of 550 to 620 W), never joins it, and every
    table can be changed to it on its card. 9 Dec (14:01): he has no answer from ASK yet ("no it's not
    confirmed yet"), so the setting stays Not offered and nobody should switch it on for a client's plan.
96. (6.6) The distance of a thing round the house is now the gap to its nearest side: a plan made in 6.5
    keeps every thing where it stands, only the number on its card changes (a tower 12.2 m to its middle
    reads its gap, a few metres less for a wide base). A tower's base is its outline (the base width); for a
    lattice tower the nearest leg is about there. A tree is measured to its trunk (a 12-sided outline of 12% of
    its crown, 300 to 800 across), not to its crown.
97. (6.6) The direction is counted from the middle of the house's outline (its centroid). On an L-shaped
    roof that middle may fall in the notch, off the roof: stand at the middle of the larger part and accept a
    metre or two. Not handled further.
98. (6.6) Not tried on a real phone: the time the analysis takes (node: 0.2 s for 6 panels, 0.5 s for 16 on a
    computer; a phone a few times slower, worked out in slices in the background), the chart's sharpness,
    the compass's new title. Every video made before 6.6 is made again once (its last card changed).
99. (6.6) Page 1's year line and page 2's wrapped structure fit the sample site and the worked examples;
    a two-line address with a two-line shade line leaves about 30 px above the credit line (worked out).

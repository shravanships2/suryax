# SuryaX handover: the story so far, 6.0 to 6.11

Part of the handover in `docs/handover/`. `CLAUDE.md` is read first and holds the map of all the files and how
to keep them. Kept in the STG project as `claude/roof-planner-handover-story.md`.

The version line of the old single handover, as it stood at 6.11.0 (10 Dec 2026). Not updated any more: each
version is in `versions-1.md` and `versions-2.md`, each decision in `decisions-1.md` and `decisions-2.md`.

Version now: **6.11.0** (10 Dec 2026). Repository `shravanships2/suryax`, branch `main`. SuryaX logs in with
the Arka login, keeps its plans on Arka's leads, opens from Arka's lead page and sends the shared design PDF
to the lead as a link (section 5, "Arka"). 6.2 added the video of a plan (made on the phone, never uploaded),
the PDF and the video shared together, and the folder Documents/SuryaX on the phone, which keeps the plans,
PDFs and videos when the app is removed (section 5, "Video" and "The SuryaX folder"). 6.3 answers Bharat's
test on the phone (7 Dec, 20:13): panels taken off and put on one place at a time, cards and trays that fit
a phone, a balcony and a chajja that hang on a wall, a hoarding on legs, thin things picked by a touch
beside them, a smoother 3D view, and Back pressed twice to leave a plan (section 5). 6.3.1 answers his
next message (22:17): a sheet of options (Parapet, Chajja, Structure) comes back after one of its values
is changed, a balcony on any floor and on a neighbour's wall, a chajja by its floor, the worker 5 ft 6 in
(1,676 mm), and the design PDF without its clutter (section 7). The three steps
Bharat set on 7 Dec (05:16) were built as 6.0.0 (build 103), 6.1.0 (build 105, with Arka's request R95),
6.2.0 (build 107). 6.3.2 (8 Dec, his yes at 00:33 to the designs of 00:04) is built: existing panels on any
roof, raised by an arrow and listed; the menus of Home and of a plan; worked examples and the sample site
not saved, Back to where they came from, Save as a new plan; generation as SolarSquare works it out (1,310
units per kW a year for Uttar Pradesh, month by month, in the app always and on page 10 when App settings
says so); the floor height of the plan and of one building; the tolerance line on page 5; the video's new
last card (section 5, 6, 7). 6.3.3 read his question of 8 Dec (09:56) the wrong way round and showed the
300 mm civil block added under the columns. 6.4.0 (his message of 12:30) is what he meant: the base plate
is anchored on the roof and the civil block is cast round the foot of the column, so the block raises
nothing (columns 1,800 and 2,400 from the roof, panels 1,687 to 2,725 with the 580 W panel); an Extra
column height in App settings (0 by default) and per plan; the worker 5 ft 8 in (1,727 mm); and the
video with music, Brand New Beginning by Öman, its own ending on the last card (section 5, 6, 7). 6.4.1
(his message of 13:37) lets the columns be shorter too: the setting is now the **Column height
adjustment**, None by default, from 600 shorter to 3,000 longer, with a +/− key on its pad; page 8 stays
as it is (his word). A solution for the table's card (his message of 19:05: a table added is hardly
configurable) was proposed; he found it confusing (22:15) and asked for a robust concept of a system in
two or three tables, a check that things stand on each other and not inside each other, the days of shade
over the year, and a 2 kW set from one purlin of the 4 kW set. A second proposal followed; on 9 Dec (04:10)
he chose the order: 6.5 the system and its tables with one placement rule, 6.6 the annual shade analysis
and the 2 kW set, 6.7 the cable route; one panel model per system; the house locked by default, with a
switch; things around the house in metres. **6.5.0** is built (section 5, "Solar" and "Build", section 6,
"6.5"): the tables under the system's numbers with Add table in free space, a table's own structure set,
panels and column height (standard 1,800 and 2,400), a table that does not fit says why and offers longer
columns or free space, a panel moved from one table to another, nothing placed by hand replaced without a
question; two solid things never share the same space (a slide stops against a wall or a thing, a thing
added goes on free space, overlaps are red and named); the house locked (App settings, Buildings, House
position); a tree, a pole, a tower, a hoarding by its distance from our house in metres and its direction.
On 9 Dec (09:39) he asked for the measuring of things round the house in How to use (where to stand on
the roof, the distance in any direction), for proper terms in place of "columns 300 mm longer than
standard", and for 6.6. **6.6.0** is built (section 5, "Sun", "Build", "How to use", section 6, "6.6",
section 7): the **annual shade analysis** (every day of the year, every 10 minutes, by object: the Sun
tab's sheet, the PDF's shade page with a Generation page after it, page 1, the video's last card, the
message); the **2 kW set** in the hot dip kit, offered only by a setting until ASK confirms its purlin;
**Measuring around the house** in How to use, with the distance now the gap from our house to the
nearest side of the thing; the column heights as a specification in mm. **6.6.1** (his message of 10:26,
"we should have separate page for shade analysis lets not squeeze the shade photo page"): the analysis has a
page of its own after Sun and shade, which is back to its full pictures with its numbers; design checks
that do not fit on it go to the approval page (section 7). On 9 Dec (14:01) he said ASK has not confirmed the
purlin of the 2 kW set (it stays Not offered) and asked, before any code, for two proposals and a UI check:
one **Roof outline** editor with the compass reading first, and **Electrical** (the inverter, the meter,
earthing, the cables worked out from the model, as a fifth tab). Both are proposed with screens and tried as
prototypes; **nothing of them is built** (`docs/outline-electrical-solution.md`, section 12). On 9 Dec (18:49) he
rejected cable routes worked out by the app ("we decide it according to use not by the computer") and asked for
the Electrical section to be optional, for a view of what is inside the house, and for better looks of the 3D
blocks; at 19:14 for real ways of wiring in Indian houses, not only the ones he named, and for the camera to move
"like google maps". Proposed again as **Electrical layout, laid by hand** with Inside view, See-through and Wall
view, tried as a prototype; the 3D look and the camera are proposed too; nothing of these is built (section 12).
**6.6.2** (the same message, 19:14: "where is the 4k.w set in the table section only 3 and 5 when im doing the 4kw
system it's automatically fetching 5 k.w set", "where is the ... option or adding and removing panels ... in the
table we should have this na why you removed it (imp)"): the ZAM kit has the 4 kW set as the hot dip kit has, in
plans made before too; the table's card says **Add or remove panels** across its width, with the places drawn
small, and among its actions; in that mode one tap makes the panels placed the system size (section 5, "Solar",
section 6, "6.6.2"). On 9 Dec (22:46) he chose, and said "make now code it": a **gate** only (double or single
door), the **lightning arrester** in the panel model without the Electrical layout (on a purlin by default, moved
to the end of any purlin of any table, or on a pillar moved anywhere; 1, 2 or 3 m; its shadow as in the real
world), the colours of the listed panel models and of ZAM and hot dip, the sizes of the inverters of the brands he
named with a default, and "first let me try and use this electrical tab" (the cable rule later). **6.7.0** is built:
the LA with its worked-out thin shadow (it counts in the shade, the annual analysis, the units, the PDF and the
video), the gate, the sky and true-colour tone mapping (the 3D look, step 1), each panel model in its own look,
the steel in its coating's colour, and App settings, Inverters (section 5, "Solar", "Build", "The 3D models",
section 6, "6.7"). **6.8.0** is built, the first of the two builds of the **Electrical layout, laid by hand** (his
"first let me try and use this electrical tab"): a switch on the plan (its menu, This plan, off by default), a fifth tab
Electrical, the inverter (the model of App settings, Inverters) with its DCDB and ACDB, the meter board and three
earthing pits placed by a tap on a wall or the ground, every cable laid by taps and joined along the building (on the
structure, across the roof, over or through the parapet, on a wall face, across the ground, a typed run), its length
and the cable to order, its way in words, See-through, a PDF page Electrical layout, page 2's inverter location and
cable lengths, six keys in Arka's summary (section 5, "Electrical", section 6, "6.8", section 7). Inside view, Wall
view, the duct, the video's shot and the checks are the second build (section 12). **6.9.0** is that second build
(his message of 10 Dec, 11:41: "build 6.9 okay do it by your assumptions you took and what will be better for the
cables view"; section 5, "Electrical", section 6, "6.9"): **Inside view** (one storey cut open from above), **Wall
view** (one wall drawn flat, square on, to scale, close up or whole), a cable picked drawn bold with the others faint
and **Show the route**, length tags on the view, cables on one path drawn side by side, a cable **down a duct**, the
**checks** of the layout (an inverter outside in the hot sun, a cable across a keep free area or a gate, a part on a
wall a neighbour stands against, what is not placed or laid), **App settings, Electrical layout** (on new plans, the
cable to order rule), a **shot of the wiring** in the video, the inverter and cable lines in the message; and **nine
worked examples** in How to use, Easy, Medium, Tough and big, three each (his "create good examples ... in order of
difficulties ... so we can show right away to someone"; section 5, "How to use"). His question of the same message, a
Windows app that continues a plan made on the phone through the cloud, is answered (yes, later: section 12). His
message of 10 Dec (14:46) asked for three things in order, "don't touch anything else", "don't go for the electrical
section": a proposal for the look of the 3D models ("is there anything we can learn from unreal"), then build 1 (the
drawing, the gate, the mumty door), then build 2 (the camera, from a video he made; the video did not arrive). The
**look** is proposed with pictures, tried on the local branch `look-proposal` (pushed, not merged; section 12): contact
shade, plaster, a roof finish of 300 mm tiles with a choice on the house card, windows on the neighbours, the ground fading
into the sky. **6.10.0** is build 1 (section 5, "Draw", "Gate", "Mumty door"): in Draw a tap on corner 1 closes the outline
and walls that come back to it close by themselves (it made a fifth wall of no length: "when im joinging or tapping on the
first point after coming round it makes 5th wall it's not joining"); a gate closes an opening in the wall (dark behind its
bars, a lintel, jambs: "when we put front gate there is wall behind it"); the door of the mumty is set on its card (its
wall, from the corner, width, which way it opens, hinges), the floor it sweeps is drawn on the roof while the mumty is
picked, and a check names what stands in its way (a column, a table too low, a thing on the roof, the parapet, the LA's
pillar). His message of 10 Dec (16:33) asked, before any code, for a proposal: an outline redrawn and a plan started over,
the Build cards in categories (the Solar tab and the tables not touched), a railing on any wall of the roof edge, a tin
shed on posts or fixed to a wall and sloped, a shade over a duct, an air vent pipe beside a tank, a Wall inside the parapet,
the accuracy on a tight mumty with one or two tanks. Proposed with 8 screens (`docs/settings-proposal.md`); **nothing
built**; after his yes one build (6.11.0) with these settings and the 3D look of `look-proposal`, then the camera after his
video. Found while trying it: the overhang of a table on a mumty at the house's edge is measured from the mumty (open
point 142). His answers of 10 Dec (17:40): a civil block 15 to 20 mm from a tank ("then give warning till 0"); "almost
100% accurate" for the team, the 300 mm tolerance for the customer; the door's swing shown only when asked or blocked; Clear
the roof takes the electrical parts too ("don't work on electrical for now"); a parapet on the mumty, one or two courses of
brick or any thickness, counted in the fit; tanks may stand under the panels; one plan or several plans on a lead,
categorised, and plans without a lead; the pipe moved to any side, any gap or anywhere; "don't start workiing camera after
this build". **6.11.0** is that build (section 4; section 5, "Build", "Roof edge", "Tank", "Tin shed", "Duct", "Start over",
"Home"): the Build cards in sections (Outline and Roof edge rows first), the roof edge wall by wall (parapet, railing, none,
sections taller or lower), a low parapet on the mumty, the roof finish, the tank's measured size, its air vent pipe and
its clearances, the civil block 20 mm from a tank in Auto layout and a warning nearer, a tin shed on posts or fixed to a
wall and sloped, the duct's shade, things keeping their distances from their walls, Start over, the plan name and Home by
lead, the overhang measured from the house, and the 3D look of `look-proposal`.

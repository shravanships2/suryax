# SuryaX handover: section 11 (2 of 2), open points and assumptions from 100

Part of the handover in `docs/handover/`. `CLAUDE.md` is read first and holds the map of all the files and how
to keep them. Kept in the STG project as `claude/roof-planner-handover-open-2.md`.

## 11. Open points and assumptions (from 100; a new point takes the next number, at the end)

100. (6.6.1) Where the design checks go is Claude's: page 10 while they fit (with the months shown, none
    fits), then the Notes and approval page before the approval (customer and executive see them before
    signing), else the end of the analysis page, else the heading counts what is printed. A plan shared with
    a customer should have no check: they are for the executive to clear first. With the analysis Not shown
    and the approval page not in the PDF, at most one or two checks print (open: a page for them).
101. (6.6.1) Analysis Not shown now leaves the year out of the whole PDF (page 1's line, the Days with shade
    row): Claude's reading of the setting's "The shade of 21 December only". The video and the message
    still say the year.

102. (9 Dec, proposal A, not built) Roof outline: the tape check spreads a difference up to 50 mm without a
    question (Claude's number); the compass reading is taken at the front wall looking out at the gate (as his
    team reads it); Draw and Shape go once the editor is in (his word awaited). The sketch straightener was
    tried only on strokes from a model of a shaky hand written for the trial (99.9% right for an ordinary
    hand, 97.2% for a rougher one, nine shapes, 1,500 strokes each): not on fingers on a phone.
103. (9 Dec, proposal B, not built) Electrical: every number is Claude's until he answers: the inverter and
    the meter 1,500 above the floor; cable to order = route + 10% slack + 1 m at each end, rounded up; DC as
    two runs for one string; conduit = DC route + AC route; three earthing pits (structure, inverter,
    lightning arrester), after UPNEDA's vendor primer for 3 kW read on 9 Dec; amber above 1 hour of direct sun
    on the inverter; the inverter between 1,000 and 1,800 above the floor. The included cable and the rate
    for an extra metre are not known here. Inverter sizes are from datasheets found on the web (Sungrow
    SG3.0RS, Deye SUN-3K-G04). The route prototype takes a rectangular house and boxes on the roof only; the
    figures of the sample site (DC 28 m, AC 27 m, earthing 44 m, arrester 29 m, conduit 33 m) are its own.
    Nothing inside a house is modelled: a way down the stairs is a typed length.
104. (9 Dec) The UI check found, on 24 screens at three phone sizes, nothing running off the screen and no
    page error, and nine points to improve (the solution paper, section 6): the Solar tray holds about three
    screens (Auto layout below the fold on every size tried); small grey text at 2.8 to 3.1 to 1 contrast; the
    units tile on three lines at 360 px; touch targets of 32 to 34 px (Close, the sun chip, the pill); the Sun
    tab's results under its switches; Project details one long form with Save at its end; New plan's Start
    below the fold; cut text on the top bar and on the plan menu's Design PDF tile; Draw left without a
    question. None is fixed. Which phones the executives use is not known.
105. (9 Dec) On 9 Dec (04:10) he named the cable route for 6.7. The paper proposes 6.7.0 Roof outline with the
    small UI points, 6.8.0 and 6.9.0 Electrical in two parts: his word decides.
106. (9 Dec) "Client" or "customer" on the design PDF: his own papers say client (he said so of the PO); the
    PDF says customer in places. Asked, not changed.

107. (6.6.2) **The ZAM 4 kW set**: added on his word of 9 Dec (19:14) that a 4 kW system should stand on a 4 kW
    set. Claude's reading is that his plan was on ZAM (only there were the sets 3 and 5 kW): the app cannot
    see his phone, and he has not said ZAM. Its geometry is the hot dip 4 kW set's (ASK's 2Px4 top view), its
    steel as the other ZAM sets (column C 160×60×2); its parts list is counted by the app, not read from an
    invoice. If ASK does not sell a 4 kW set in ZAM, one line in `kit.js` takes it out again (and the read in
    `K.setSizes` follows). 8 kW on ZAM became 4 + 4 joined (was 5 + 3): he has not said which.
108. (6.6.2) The places drawn small on the Panels cell are as seen from the table's own front (its low edge),
    left to right, the back row on top; not turned with the view. For a table of more than 14 columns or 4
    rows (existing panels can be 40 by 12) only the number is shown.
109. (6.6.2) **Set the system size to N panels** turns a size asked in kW into a number of panels (the Other
    chip of the Solar tab): the kW chips are then none of them marked. It is offered only in Add or remove
    panels, and only when the count is not what the size needs. Claude's addition, not asked for.
110. (6.6.2) Where the empty places of a set go by themselves is unchanged (App settings, Placing the panels:
    the middle of the front row, a place in shade first). His "how do i rearrange it" is answered by the two
    taps; holding a panel and sliding it to another place is not built.
111. (9 Dec, proposal Electrical layout, not built) Claude's numbers until he answers: the wall 230 thick; the
    inverter 1,500 above its floor; the arrester's rod 1,000; a duct runs straight down through the floors;
    cable to order = route + 10% + 1 m at each end, DC twice; AC and DC in conduits of their own; three pits.
    The ways a real house is wired (the paper's 2.3) are from UPNEDA's vendor primer and installer guides
    read on the web on 9 Dec and from general practice, not from his sites. A build before it keeps `plan.elec`
    when it saves a plan (`normalise` keeps keys it does not know, as for `plan.la` in 6.7), and does not draw it.
112. (9 Dec, the camera) "like google maps properly 3d moving or maybe like camera we can move anywhere" was
    not tried on a phone here; what `camera.js` does differently from a map app is listed in the solution
    paper. Asked of him: what goes wrong under his fingers (the view jumps near buildings, two fingers do
    not turn and tilt as he expects, he wants to go inside or look level).

113. (6.7) **What the LA is made of** is Claude's assumption, as LAs are sold in India (conventional copper LAs of
    1, 2 and 3 m on a rod or pipe of 16 to 25 mm): a copper rod of 25 mm, a head of five spikes 300 tall and 35
    across, clamped 45 mm out from the end of the purlin line, its foot 120 below the purlin's middle; on a pillar
    a GI pipe of 50 on a plate of 200 × 200. Which LA ST Green fits (copper or GI, its diameter, a conventional or
    an ESE head), how it is held (on the purlin, the rafter or the column) and how tall the pillar is, he has to
    say. The shadow's width follows the rod's (dark up to 108 rod widths from it, half dark up to 266).
114. (6.7) **The default end** is the left end of the top purlin of Table 1 as seen from the front of the table
    (west on a table facing south), Claude's choice: on the sample site its line crosses one panel 12:50 to 2:50
    pm every day, 0.7% of the units; the east end 9:10 am to 12:00, about 1%. The top purlin keeps the line off
    the panels most of the day (the card says so in Move to another purlin end). The app does not choose the end
    with the least shade by itself: the person moves it.
115. (6.7) **An LA on every plan**: a plan whose panels were clear all year now reads, in green, "Only the thin
    shadow line of the lightning arrester between 9 am and 3 pm, every day" (page 1, page 11, the Sun tab; the
    video's last card and the message in their short form), and its units are about 0.5 to 1% lower. The line is
    kept apart from the shade of the things round the panels (Claude's choice: counted in with them, every plan
    read "Shade every day" and carried a design check for 21 December): it is never a check, never in the 21
    December count, the year's periods or its chart; its loss is in the units. A plan in Arka changes its
    summary at its next change. If he wants it counted as shade like the rest, or no LA on a new plan, it is one
    rule in `shade.js` or `la.js`: his word.
116. (6.7) The loss of the line: the share of one cell it darkens (the cells of a panel in series), at most a
    third of the panel for each string of cells it crosses (its bypass diode); how the inverter's tracker takes
    one panel's loss in a string is not modelled. Claude's model from the physics; not measured on a roof.
117. (6.7) The LA throws no shadow in the shadow map (a rod of 25 mm is finer than its texels): its line is drawn
    by the app on the glass and on the roof it stands on, not on a neighbour's roof or a wall; far out, the line
    is thinner than a pixel. The numbers count it all the same.
118. (6.7) A pillar's default height: its top level with the highest edge of the panels on that roof, rounded to
    50 (else 1,500); it stands on the roof inside the parapet, clear of what stands there. On the ground beside the
    house it is not offered. Claude's choices.
119. (6.7) The gate: 3,000 or 1,000 wide, 2,100 high, mild steel tube with a sheet below the middle rail and bars
    above, painted dark grey (Claude's drawing: the colour and the pattern of his sites are not known). It takes
    no space and throws no shade on the roof. A build before 6.7 reads a gate as a room (a box 50 thick) that
    takes space: every phone should be on 6.7 before a gate is put on a plan sent to Arka.
120. (6.7) The LA is in the 3D pictures, in the shade (pages 1, 10, 11) and on page 9 (its row); pages 5, 6 and
    7 do not list or measure it (the roof's items, the shadow objects, the structure layout plan). To add when he
    wants its position marked for the team.
121. (6.7) **The looks of the panels**, read on 9 Dec on the makers' and sellers' pages: Waaree Elite BiN-08 and
    Elite R BiN-21, framed dual glass bifacial; Adani ELAN SHINE G12R, dual glass bifacial with an anodised frame;
    Premier G12R, TOPCon bifacial glass to glass; Avaada ENLUME AVN66G12G, glass to glass; Reliance HJT, bifacial;
    Waaree Plexus HJT, dual glass; Waaree G12 DCR, TOPCon bifacial. The frames of the two HJT panels were not
    stated (silver taken). Premier's all-black NeoBlack is not in the list. The colours are drawn, not measured:
    in the sun a panel may look a little different. App settings, Panel models, Look changes a model.
122. (6.7) **Steel colours**, read on 9 Dec: hot dip galvanised steel bright silver with a faint spangle when new
    (matte grey when weathered: the app draws it new); ZAM a darker, smooth grey without spangle; galvalume a fine
    spangled silvery matt. Before 6.7 the app drew ZAM lighter than hot dip.
123. (6.7) **The inverters** (App settings, Inverters): sizes from the makers' datasheets and sellers' pages read on
    9 Dec. Not found: Havells 5 kW and the Su-Kam hybrid ("Size to measure"). Taken: Polycab 5 kW as the larger of
    the two cases of its datasheet; Luminous NXI 150 8.9 kg (an older Luminous catalogue says 11.5); V-TAC 5 kW's
    513 × 370 × 192 upright (the sellers do not say which side is up); Deye hybrid's weight not clear. The defaults,
    Havells on-grid and Deye hybrid, are Claude's assumption ("and the default": his word awaited). Which models and
    sizes ST Green buys (3, 4, 5, 6 kW; single or three phase) is not known here.
124. (6.7) The 3D look, step 1 (the sky, the reflections, true-colour tone mapping) changes the colours of every
    screen, the PDF and the video a little from 6.6.2; every video is made again once (`make` 4). Not tried on a
    real phone: a slow phone may draw a little slower (one sphere for the sky, one reflection picture made once).
125. (6.8) **The cable to order**: the route + 10% + 1 m at each end, rounded up to a metre, for each run (DC two runs
    for one string); conduit: the DC and AC routes off the structure + 10%, AC and DC apart. Claude's rule until his
    ("yes ill tell you that later"). The inverter's size for a plan: the smallest model of the make whose AC size is
    at least the panels' kWp over 1.25 (3.48 kWp on 3 kW; an assumption).
126. (6.8) Sizes taken: the DCDB and the ACDB 220 × 300 × 110, 80 from the inverter on either side; the meter board
    300 × 400 × 150; a pit's cover 300 square; an inverter of unknown size 330 × 330 × 180; every wall below the roof
    230 thick; a cable 30 off a face. A wall part goes 1,500 above the floor tapped.
127. (6.8) Where the cables start: a DC cable at the end of its table nearer the inverter, down the back column of
    the end frame, with its run on the structure counted (along the top purlin from its middle, down the rafter and
    the column) and not drawn; the structure's earthing from Table 1 only (other tables bonded to it, the bond not
    counted); the LA's down conductor from its foot down the structure, or down its pillar. One DC cable a table (one
    string a table): two strings on one table, or two tables on one string, are not modelled.
128. (6.8) **Not in this build** (the second build of the Electrical layout, the paper's 2.11): Inside view (a storey
    cut open from above), Wall view, a point on a wall inside that the model does not have, the duct as a way down
    (a typed run meanwhile), Follow a cable, the video's shot, the checks (direct sun on an inverter outside, a cable
    across a door or a keep free area, a wall a neighbour stands against), App settings' default for new plans, a line
    in the message, moving a part by a finger (its card and Move do it). Inside, today: a part or a point on the
    inside face of an outer wall (Face Inside, Inside face), seen through See-through.
129. (6.8) Arka keeps the summary as it comes (the fake Arka of the tests does): the six new keys reach Arka; its lead
    page does not show them (a change in Arka, when wanted). A build before 6.8 keeps `plan.elec` and shows nothing of
    it; its page 2 prints only the typed lengths.
130. (6.8) Not tried on a real phone: a tap on a wall needs the wall in view (from in front for the outside face);
    See-through's look; the time to lay five cables (estimated 3 to 5 minutes in the paper, not timed).
131. (6.9) Inside view's numbers are Claude's: the cut 2,100 above the floor (`SC.CUT`), the inner walls 230 thick,
    the camera about 69° down. Our house has no rooms inside: a storey opens as one room with its outer walls. A
    partition, a door or the stairs inside are not modelled; a run along them is a typed run.
132. (6.9) The duct: down to 300 under the ceiling of the floor of the wall point, then square along the ceiling. That a
    shaft goes straight down through every floor of the house, and where it opens on each floor, is an assumption.
    A duct on a neighbour, or one that opens on a lower roof, is not joined.
133. (6.9) The inverter's sun check: the hot hours (11 am to 4 pm) of April to June, more than 1 hour on the 21st of a
    month, at a point 40 in front of its face (Claude's numbers; makers' manuals ask for shade, not a number of hours).
    Morning sun is left out. A canopy or a chajja over the inverter counts only when it is in the model.
134. (6.9) The checks print in the customer's design PDF (when the layout's page is in it): the paper's rule that a
    plan shared with a customer has no check holds; the executive clears them first.
135. (6.9) Cables on one path side by side: 38 mm a cable, in the order of the list, the cables round the middle.
    Drawing only: the lengths are those of the route as laid.
136. (6.9) The examples' numbers are Claude's: the "over" roof (6,000 × 9,000, the mumty 3,200 × 2,100 in its middle,
    +750), the "big" house (10,000 × 16,000, G+2, the part floor 5,500 deep, a G+3 neighbour 1 m away, 18 panels of
    580 W), the wiring house (9,000 × 12,000, G+1, the duct by the mumty, the double gate on the front wall). The
    sample site is unchanged.
137. (6.9) Not tried on a real phone: Inside view's speed (the house drawn again for each storey), the Wall view's
    labels on a 360 wide phone, the tags' size on his phone, the video's wiring shot (checked by its shots' list only).
138. (6.10) Claude's numbers in Draw: a tap within 36 px of corner 1 closes; walls within 30 mm of corner 1 have come
    back; a slanted last wall with no length tapped within 600 mm of corner 1 is not a wall. His exact steps that made
    the fifth wall were not seen: taken as a tap on corner 1 after three or four walls (the tap started a slanted wall
    to it, and Close then added a wall of a few mm with no length).
139. (6.10) The mumty door opens **out onto the roof** by default (Claude's assumption: he asked to see "if it is opening
    or not" when the structure is near; Into the mumty is one tap). Its width (900) and height (2,100, at most the
    mumty's height less 300) are assumptions of 5.3 kept. The check counts a table as in the way when its lowest steel
    or glass over the swing is less than 50 above the door's top; the door's frame and handle are not counted.
140. (6.10) The opening behind a gate reads the gate as one to a parking or a porch in the house's wall. A gate in a
    boundary wall in front of the house (with the yard between) is not modelled: a boundary wall is not a block yet.
141. (6.10) The look of 10 Dec is a proposal only (branch `look-proposal`, pushed for safe keeping, never built): his
    three choices are asked (a roof finish on the house card or one look; windows on our house drawn by the app or
    placed by hand; the look with build 1 or after build 2). 10 Dec (16:33): with the settings build, after his yes.
142. **The overhang of a table on a mumty (or any building on the house) past the house's outer wall is measured from
    that building, not from the house** (`checkKit`, step 5: the distance to the nearest edge of `poly`, the surface's
    own outline). A mumty 3,600 × 3,200 flush with the back and side parapet of a 9,000 × 12,000 house, the 3 kW set
    facing south: "panels overhang the house by 685 mm at wall 2" (to the mumty's corner, the mumty's wall number);
    the glass passes wall 3 of the house by 535 mm. Page 2 of the PDF says the same. Fixed in 6.11: "panels overhang the
    house by 535 mm at wall 3" (an engine test).
143. (10 Dec, proposal) The numbers of `docs/settings-proposal.md`, section 9, are Claude's until he answers: railing
    1,000 on a base wall of 150; shed slope 10°; duct shade 1,000 high, 150 past the opening; vent pipe 75 mm, top
    1,500 above the roof, 100 from the tank; civil block to a tank or pipe 150; steel over a tank's lid 450. 6.11: the
    gap to a tank is his (15 to 20 mm: 20 taken); the others are built as proposed and still Claude's.
144. (6.11) The civil block to a tank or pipe: 20 mm, the upper end of his "15-20mm" (a block needs its shuttering;
    15 if he says so, App settings). It is kept by Auto layout and Add table; by hand nearer the table still fits and the
    Check list warns, for the team only. The steel over a tank's lid (450 for the lid to open) and the pipe under the steel
    are said on the tank's card, not refused: "tanks can be under the panels in case".
145. (6.11) A parapet started on a mumty or a room: 200 high (two courses of about 100) and 115 thick (half a brick):
    Claude's numbers for "small 1,2 layers of bricks". A course is taken as 100 with its mortar (a modular brick of 90 and
    10 of mortar; an old brick of 70 makes 80). Typed values are kept.
146. (6.11) The railing: bars every 120, posts every 1,500, 40 square posts, its shade 22% of the sun (bars) or 12% (two
    pipe rails); a section's height is its top above the roof (a section at 0 leaves a gap). Claude's numbers.
147. (6.11) A shed's posts take no room on the roof (sheets are soft since 6.5) and stop no sun; a polycarbonate sheet
    stops 30% of the sun, bamboo all of it (a tattar of bamboo strips: an assumption, some let light through). A shed
    fixed to a wall is put square to the nearest wall by Fix to the nearest wall; held and slid it moves freely (it does
    not run along the walls as a balcony does); Fix to the nearest wall puts it back on a wall.
148. (6.11) The air vent pipe: 75 mm PVC, its top 1,500 above the roof, 100 from the tank, a cowl (Claude's numbers);
    its shade is a rod's (as the LA's), counted in the units and named in the year; it stands on the roof of its tank
    even when tapped onto another roof.
149. (6.11) Things keep their distances from their walls only when the outline keeps its number of walls (and, redrawn,
    each wall the same way round, within about 30°). The two walls a thing follows are the ones its card measures it from.
150. (6.11) Home by lead: plans group by the lead's id (or its code); a lead's plans are numbered "Plan 1, 2" (oldest
    first) when they have no name; Make a copy names it Option N (N counts the plans of that lead, or of that customer
    without a lead, on this phone). Plans in Arka of the same lead on another phone are not counted.
151. (6.11) The 3D look of `look-proposal` is built as it was tried (contact shade, plaster, terrace tiles grey, windows
    on the neighbours, the ground fading into the sky); the roof finish is a choice on our buildings' cards; windows on our
    house are not drawn (his choice of 10 Dec is still asked: by the app or placed by hand).
152. (6.12) The camera's numbers are Claude's: eye height 1.5 m over the building or the ground under the camera; up to 57°
    (`PLOOK` -1.0 rad); the swing round the spot stops 3° down (`LEVEL`); a tilt is 0.006 rad a pixel the fingers'
    middle moves (100 px: 34°); the gesture decided at 10 px a finger (tilt) or 22 px of spread, 26 across, 7° of turn,
    40 up or down (the rest); the fingers side by side within 50° of level; over the sky or ground more than 80 m off, a
    turn where the camera is. Only buildings (rooms) are a floor: over a tank or a tree the camera counts the roof under
    it. Not tried on a real phone: how the tilt feels under his fingers, and whether he wants the camera to stop at eye
    height over the roof or go on down round the spot (a worm's view).
153. (6.12) The handover's files are kept under about 50 KB each (the largest, `open-1.md`, is 36 KB): one `Read` takes
    25,000 tokens, about 60 KB of this text, so each can be read whole and sent to the STG project with `local_path`.
    The project's old single file (`claude/roof-planner-handover.md`, 297 KB, the 6.10 text) is replaced by the new
    `CLAUDE.md`; the 16 files are new docs there, `claude/roof-planner-handover-<name>.md`. A build sends only the
    files it changed. Nothing of the old text was dropped: a script checked every line of the old file is in one of
    the new ones (the intro's version line went to `story.md`, and is no longer updated).
154. (10 Dec, structure types proposal) The hot dip column: ASK's side view prints C 150×60×15×2 (a 15 lip), the hot dip
    PI writes 150×60×2. The app has kept the drawing's since 5 Dec. Asked. Answered at 21:41 ("yes put the lip one
    too"): the lipped C 150×60×15×2, as built in 6.13.0.
155. (the same) "Both purlins" read two ways: two kinds of purlin on one table, on different lines; or two layers, a
    purlin across the rafters and a rail on top. Screen 7 shows both switches; asked which he means.
156. (the same) The name "supplier, column depth, coating" (ASK 150 Hot dip, ASK 160 ZAM) is Claude's reading of
    "150mm hot dip and 160mm zam". Asked.
157. (the same) The ZAM PI also lists base plates electroplated and GI mid clamps (ignored on 5 Dec, as told): whether
    ZAM kits are clamped, not bolted, is asked; a type's Fixing holds either.
158. (the same) Weights a metre from 7,850 kg/m³ and the centre line times the thickness: a rolled piece can differ by a
    few percent; enough to show a wrong thickness against an invoice by weight.
159. (the same) PM Surya Ghar's Annexure 3 names hot dip galvanised iron or MS, aluminium and, from May 2026, ZAM to
    IS 18513:2023. Whether the kit's galvalume hat purlins pass an inspection is for ASK or the DISCOM to say; the
    app records each part's coating and nothing more.
160. (the same) Build 1 keeps two columns a frame and two rows in portrait (as every frame the engine draws today);
    tubes, strut channel and angle are drawn and weighed; one column frames, rails on the roof, one or three rows
    and landscape show "later". What is fitted north and south rests on sellers' listings read on 10 Dec (the paper's
    section 11), not a survey: the steps ask, they do not assume by region.
161. (releases) This session cannot edit a release (a PATCH of the release or its file answers HTTP 403, "not
    permitted for this session type"): build 126 keeps its title and `suryax-android.apk`; the workflow names the
    builds from the next one (`SuryaX-<version>-build-<n>.apk`, the title "SuryaX <version>, build <n> (latest test
    build)"); the emulator's own run takes the file by its ending.
162. (6.13) The hat purlin's width at the foot of its sides, B 56: read from his photo of 10 Dec (the sides lean out
    about 6.5° from upright); ASK's code "70HAT-40x20x06" gives no B. To measure on a purlin: across the bottom, outside,
    where the sides meet the flanges. With it the hat is 96 across its flanges (56 + 2 × 20); the panels' height (H 70)
    does not depend on it.
163. (6.13) The inside bend radius of every profile: 1.5 times its thickness (cold-rolled sections are bent at 1 to 2
    times; no drawing gives it). Only the section drawing, the 3D and the weight use it (about 2% lighter than square
    corners: C 150×60×15×2 4.48 kg/m, 4.58 square).
164. (6.13) The purlins' panel holes: ASK's top views draw no hole (read again from the PDFs on 10 Dec: both laps 150,
    centred on the middle frame; 75 past the end frames on the 4 kW set, 725 on the 5 kW set). Assumed: punched for
    panels 1,134 wide (the panels the top views draw), two holes a panel on each purlin, 15 in from the side of the
    panel, the panels in the middle of the line as the drawings show them; the rafter bolts on the rafter's top flange,
    50 off the column's middle (the rafter is bolted beside the column). His reading of 21:41 (the 4 kW lap with a
    panel's holes on both sides of the frame, the 5 kW lap with none, each piece's holes on its own side) comes out of
    this geometry (`TY.holesOf`, the engine test). To measure on a 4 kW and a 5 kW purlin: each hole from the end of the
    piece, round or slotted and its size, and which bolts go through the lap (the kit counts 4 M8 at each purlin joint
    besides the 2 M10 into the rafter). 22:40, his words again: on the 4 kW purlin "the plates holes are above the
    joining one" (as worked out: panel bolts over the lap, on each side of the middle frame); "the 5k.w purlins only one
    end have the overlapping and the plate holes above it an one side beside it": this does **not** come out of the
    geometry (the 5 kW lap, 2,900 to 3,050 along the line, has no panel bolt over it: the middle panel's bolts are 552
    each side of the middle frame, 627 from each piece's lapped end). Not guessed: each piece's holes can now be typed
    as measured (open point 176).
165. (6.13) "Both purlins" (point 155) is not answered: built as the switch Each purlin line its own profile (two kinds on
    one table, on different lines, every line as high as the others); two layers (a rail across the purlins) are not built.
166. (6.13) The ZAM kit's panels (point 157): bolted through the panel frame, as the hot dip (assumed). "it's anchored like
    hot dip in the roof" (21:41) answers the foot, not the panels: asked again in plain words.
167. (6.13) A profile changed in How it is built takes its usual sizes (`PF.SAMPLE`, keeping the old part's sizes that
    apply) and is marked to check: the type is a Draft until its sizes are typed or confirmed ("These sizes are right").
    A type started from the usual sizes has every part, the frame and every set to check; a set added too.
168. (6.13) The 3D steel is drawn as fitted, from Claude's reading of the drawings and his photo: each column's web toward
    the rafter, its flanges away; the rafter bolted web to web on the column top, its flanges outward; the side bracing's
    angle flat on the outside of the column web and inside the rafter channel (1 mm off each, not seen); the rear
    bracing on the back faces of the back columns; the second purlin of a lap one sheet higher; base plates and anchor
    nuts shown where no civil block hides them (on a pedestal, or no block); M10 heads at the column tops, where purlins
    cross rafters and at the bracing ends; panel bolts (under the panels) not drawn. Only the drawing changed: the fit,
    the heights and every number are as before (the engine test compares the kit of ASK 150 Hot dip with the kit of
    5 Dec to the mm, members, sets and parts list).
169. (6.13) On a pedestal (his 21:41): the base plate anchored on top of the civil block, everything above raised by the
    block's height (the plan's civil block, 130 high by default since 22:40; the fit, the shade, the PDF follow). A plan's own foot
    (Solar, Structure) else its type's. Columns cast into the block and ballast are not built.
170. (6.13) Types live on each phone, as App settings do (point 30); Share as file and Add a type from a file move one to
    another phone. Types kept in Arka for every phone of the company come with the company settings in Arka, later.
171. (6.13) His two types: ASK 160 ZAM has the hot dip's frame and sets ("the same holes", his word of 9 Dec), its column
    C 160×60×2 without a lip (the ZAM invoice), its rafter C 75×40×15×1.6. The 2 kW set is in ASK 150 Hot dip only,
    on trial (6.6). The names (point 156) are made by the app from the short name, the column depth and the coating; a
    typed name stays.
172. (6.13) Plans made before 6.13.0 keep their kit with the two steels and are not changed by being read (the engine
    test): their structure reads as ASK 150 Hot dip or ASK 160 ZAM by their steel, and they are drawn with the parts of
    that type (a ZAM plan's columns now 160 deep). The PDF and the message name the type ("Prefab kit, ASK 150 Hot dip");
    Arka's summary text too (not part of the plan's version).
173. (6.13, 22:40) "by default keep the height of civil 130mm ... and the width to 200 and 240": the civil block of new
    plans 240 along the table × 200 front to back × 130 high (App settings, Structures, For new plans; settings
    version 12 moves a saved block of exactly 300 × 300 × 300, the old default, to it). Read as one block 240 × 200, not
    as two choices (200 × 200 or 240 × 240): to confirm, and which way the 240 runs. The base plate is 200 × 200: a
    block 200 front to back leaves no concrete in front of the plate or behind it. Plans made before keep their block.
174. (6.13, 22:40) "does the purlin comes in the whole length??": purlins are rolled and sold in stock lengths (6 m
    the usual one; 3, 9 and 12 m are made too) and cut to size. ASK's 4 kW line (4,790) and 5 kW line (5,950) would
    each come out of one 6 m length, yet both top views draw two pieces lapped 150 over the middle frame: why (carrying
    up the stairs, transport, galvanising, the punching) is not known, ASK to say. The app keeps it simple: a set has 1
    piece a line (whole length) or 2 lapped over the middle frame (Purlin pieces on a line), the lap one number for every
    set (150). One maker of light hat purlins (Onduline, for roof sheets) asks a lap of at least 15% of the span and the
    end screws 25 from the end; ASK's 150 is about 6.5% of a 2,320 bay: noted only, ASK's design is theirs.
175. (6.13, 22:40) "in zam one look our for that too": ASK 160 ZAM has the hot dip's sets, purlin pieces (2,470 and 3,050),
    lap (150) and holes (punched for 1,134 wide panels), by his word of 9 Dec ("the same holes"). To check on a ZAM
    purlin: the same pieces and lap, the holes in the same places.
176. (6.13, 22:40) "main measurements we gotta take from distributor ... keep it real accurate": the holes of a purlin
    piece typed as measured (Structures, a type, Sets, a set, **Holes of the 2,470 purlin**): every hole along the
    purlin, the lap holes too, each from the end that laps (a piece with no lap from either end), in mm, from ASK's drawing or a
    tape. They take the place of the worked-out holes on every piece of that length in that type (the drawing of its
    pieces and the check; the 3D draws no holes);
    a panel of the punched width bolted more than 10 mm from every hole measured is marked red and makes the check
    **Holes as measured on the purlins** gold (the type stays Ready). The app does not tell lap holes from panel holes:
    both are typed in one line. Assumed: the two pieces of a set are the same length, holes as typed from either piece's
    lapped end (true of ASK's sets); the panel holes in the top of the hat, one across its width at each place.
    The worked-out holes stay the default until a piece is measured.
177. (6.13.1, 11 Dec 14:25) The shade over a duct keeps its low side `PL.DCLEAR` = 100 mm above the duct's wall: an
    assumption (the least gap for the sheet to clear the wall and its plaster), not measured. A duct made taller lifts
    the shade; the height he typed stays kept and comes back when the duct is made lower.
178. (6.13.1) The worked example "A tight roof" (4,380 × 12,810, parapet 130) was measured inside the parapet, the way the
    team measures (his 14:25): its duct and its two AC units stand at the outer line of the house, so inside the parapet
    of 6.13. Not moved in 6.13.1: the 6.14 proposal (roof inside the parapet) puts them right without changing the
    example; "Over the mumty" has its AC in the corner the same way.
179. (6.14 proposal, asked) The roof measured inside the parapet for House, Floor and Part floor; Mumty, Room and
    Neighbour measured outside. Plans made before: kept as drawn (recommended) or read again as inside sizes.
180. (6.14 proposal, asked) A parapet or railing on the chajja edge: the roof runs over the chajja; may columns stand on
    the chajja strip (a cantilever)? Proposed no.
181. (6.14 proposal, asked) ASK's sets: their papers show 2 × 3 (6 panels), 2 × 4 (8), 2 × 5 (10); his message says
    "4 (2kW) panels, 6 (3kW) panels and 5kW". The 4-panel table (2 × 2, one bay of the 8-panel set) is on none of
    ASK's papers and is on trial in the app.
182. (6.14 proposal, asked) "Go back to the previous structure simulation": the setup (one Structure kit page as 6.12)
    for sure; the 3D steel too (6.12's plain shapes) is asked. Also: ASK's invoices show the purlins as galvalume
    ("HAT-GaL") in both kits, and PM Surya Ghar's Annexure 3 (amended May 2026) lists hot dip galvanised iron, aluminium,
    hot dip galvanised MS and ZAM only: to check with ASK (ZAM purlins?) or the DISCOM's inspector.
183. (6.14.0, default for 179) The roof is typed inside the parapet for the house, a floor and a part floor; a mumty, a
    room and a neighbour outside. A floor or part floor with a parapet stands on the roof below by its outside (its walls
    grown by its parapet): where its walls are flush with the walls below, type its inside sizes from the tape.
    **11 Dec, 18:53**: "do mumty also like this": the mumty too, from the next build (a room: 191).
184. (6.14.0, default for 179) Plans made before 6.14 are kept as drawn (taken in by their parapet, nothing moves); their
    cards now show the inside sizes. A test plan whose sizes were typed as inside sizes before 6.14 is now smaller by
    two parapets: retype its Inside length and width.
185. (6.14.0, default for 180) No column, civil block or leg on a chajja strip under a parapet on its edge (a cantilever
    slab). Panels may overhang it. Assumed: the parapet on the chajja edge has the parapet's own thickness, its outer
    face on the chajja's edge; the wall below stands the chajja's projection in from that face, so the strip on the roof
    is the projection less the parapet's thickness (600 less 150: 450).
186. (6.14.0, default for 181) ASK's tables offered: 6, 8 and 10 panels; the 4-panel table (2 × 2) on trial and off.
    **11 Dec, 18:53**: "switch it on we can install 4 panels plant too": offered from the next build (ZAM: 192).
187. (6.14.0, default for 182) The 3D steel back to 6.12's plain shapes at the true sizes, each part in its coating;
    the true sections and bolts of 6.13.0 no longer drawn. Each purlin line drawn as one length.
    **11 Dec, 18:53**: "if it helps or looks good then show it": tried, they look the same from where anyone
    looks; proposed for a close-up picture in the PDF only (`docs/look-accuracy-proposal.md`, 3.7).
188. (6.14.0) Purlin joints: Lapped over a frame (the type's one lap, 150 for ASK) or Spliced end to end (no number:
    the pieces butt). Not checked: that a lap falls on a frame, the length of a splice plate, its bolts (counted as a
    lap's four M8). Assumed for a spliced line: 4 M8 a joint, as a lap.
189. (6.14.0) The PM Surya Ghar list of structure materials as read in May 2026 (hot dip galvanised iron or MS, ZAM,
    aluminium): a part in galvalume, pre-galvanised or painted steel is marked, for information only; nothing is
    refused. ASK's purlins are galvalume on both invoices: to ask ASK or the DISCOM (open point 182).
    **11 Dec, 18:53**: "galvulume purlins are allowed so yeah don't disable it": no note on galvalume from the next
    build (the other coatings: 193).
190. (6.14.0) A house traced on the map picture is taken in by its parapet (the picture shows the outside); with no
    parapet set yet, nothing is taken in, and a parapet added later grows the walls outward from the traced line.
    **11 Dec, 18:53**: "keep it like we do the inside thing we just fixed like that": kept.
191. (11 Dec, 18:53, assumed) A room on a roof is measured inside its parapet as the mumty (his word names the mumty);
    a neighbour stays outside. A mumty's or a room's From wall distances stay to its outer walls, as taped on the roof
    below. A plan made in 6.14 has its mumty taken in once by its parapet when opened (nothing moves).
    **11 Dec, 21:40**: "1. yes".
192. (assumed) The 4-panel table offered in ASK 160 ZAM too, with ASK 150 Hot dip's numbers (one bay of 2,320, one purlin
    of 2,470 a line, rear bracing 2,575, used alone), none of them on ASK's papers or confirmed by ASK (9 Dec).
    **11 Dec, 21:40**: "2.yes".
193. (assumed) Galvalume allowed on his word; pre-galvanised and painted steel keep the PM Surya Ghar note, for information.
194. (proposal of 11 Dec, 4.2) The wiring taken for the shade check: a 144 half-cell panel in two halves of three strings,
    three bypass diodes each across a pair; "in a string": the panels in sun hold the current; "at its best": each pair
    gives what it can. To check with the datasheets of the panels in use.
195. (proposal, 4.3) The sky taken as equally bright all over (the bright ring round the sun counted as sky); the app's
    own split of each month into direct sun and sky light (`BEAM_SHARE`). To ask: is App settings' 1,310 units a kW a
    figure for an open roof, or does it allow for some shade already (then shade would be counted twice)?
    **11 Dec, 21:40**: "3. yes get the best true number according to wheather and all the things considering true accuracy
    double tested and checked with real data and all": the truer numbers are shown; the units a kW come from the weather (200).
196. (proposal, 4.4) The compass's pull near steel was not measured here; the gap between magnetic and true north at
    Agra is to be looked up once (a declination calculator) before the app corrects for it.
197. (proposal, section 3) The look numbers are Claude's, from trials on the sample site in a computer's software
    drawing, not on a phone: the sun 1.2 times and the sky light 0.74 times; clear coat roughness 0.045; ambient
    occlusion radius 1.0 m; the shade under a table 0.42 dark, 900 round its steel, kept on its roof; about 1,000 leaf
    cards a tree. A picture took 2.0 s now and 4.3 s with the occlusion pass: to be timed on a phone.
198. (proposal, section 5) Wall marks: 18 px with the number only, shown only while a wall is being set; no switch.
199. (11 Dec, 21:40) **New structure type: from scratch or from a copy.** From scratch: a blank type (no number taken from
    ASK), for another installer with its own kit; from a copy: as 6.14. Assumed: a blank type stays To put right until its
    Frame, its Steel and one table are filled (its red lines say what is missing). With his other decisions in 6.15.
200. (11 Dec, 21:40) **The units a kW from the weather**, not a fixed 1,310: the site's hourly typical year (direct and sky
    light, the panel's tilt and facing) with the losses of a real plant (heat, dust, inverter, cables, mismatch); checked
    twice, against PVGIS's own calculation for the place and against the real generation of some of his plants (month by
    month from the inverters' apps, a year if there is one: to ask when it is built). With 6.16 if the data is in hand,
    else 6.17. The asterisk and the estimate note stay.
201. (11 Dec, 21:40) The front wall's photo (`docs/look-accuracy-proposal.md`, 3.2a): "not yet". Not built; our house keeps
    plain walls; doors and windows by hand (3.2b) stay later.
202. (11 Dec, 21:40) 6.16 also checks **the measurement accuracy**: how far each input can be off (a length by tape or
    laser, a height counted or seen through the phone, the facing, a gap to a neighbour), how much each moves the shade
    and the fit, and whether the PDF's ±300 still holds. "don't do it now".
203. (`docs/look-design-proposal.md`) The trials' numbers are Claude's: the slab 3.4 m round the site, 0.7 m thick, its
    corners 1.8 m round; the white of the model #EFECE7, its dark parts #C4C7CB; edge lines at 30°; the sun path's radius
    0.95 of the house's longer side; the sun map one point a 200 mm at 2 m above the roof, the 21st of each month hour by
    hour, weighted by the direct sun on level ground; true cell gaps 1 px of 512 (about 2 mm), the middle gap 6 px; rounded edges 25 to 40 mm; a sky photo about 1 MB.
204. (`docs/look-real-proposal.md`, S2) The module's numbers are Claude's, of a usual 144 half-cell module of 2,278 × 1,134:
    the frame's lip 11 over the glass, the glass 1.8 under the frame's top, the laminate 7.5, the flange 30 × 2 at the
    back; cells 182 × 91, gaps 2, the middle gap 14; 16 busbar lines a cell; three junction boxes 70 × 52 × 18 at 17%, 50%
    and 83% of the width, leads to the next module, a label 160 × 100. To check with the datasheet of the modules in use
    (the frame 30 or 35 deep).
205. (the same, section 4) The light's numbers are Claude's, tried in a computer's software drawing, not on a phone: 64
    frames (48 for drawings); the sun's disc 0.27° of radius; the sky one direction a frame, even over the dome, 70% of
    its light with a shadow and 30% without; the ground's bounce without a shadow; shadow maps 4,096 (sun) and 1,024
    (sky) fitted to the picture (the house and 1.5 m round it for a close view: about 4 mm a texel), bias 0.7 and normal
    bias 1.6 of a texel; the lens 2.5 mm of radius. 0.32 to 0.55 s a frame here: to time on a phone before the PDF
    takes it (about 8 pictures a PDF).
206. (the same) The sky's light as a second directional light glints on glass: the trial drops its shine by changing one
    shader chunk of three.js for every material; the build needs its own way, and the working view is not to carry it.
207. (the same, S1) The true steel sections of the pictures are 6.13.1's code (`git show d8f8d39:www/js/scene.js`,
    `kitSteel`), served beside 6.14; 6.14's types still hold each part's profile and sizes (checked: `TY.partsOf`). Plain
    beyond about 8 m in the working view: Claude's number. The hat's B 56 is still to measure (162).
208. (12 Dec, 22:38) **No windows on the neighbours** ("for no reason"): `LOOK.windows` off, the working view too (assumed);
    their plinth, floor lines and coping stay, as the floors are typed (asked).
209. (the same, P1, P2) Presentation is a mock-up: its steps and words are Claude's. "The roof that stays free" counts the
    panels' area on plan against the roof inside the parapet (the sample: 15.8 of 90.1 m²); what stands on the roof is
    not taken off: to decide.
210. (the same, section 6) What other tools show the customer was read on their own pages on 12 Dec 2026 (Aurora Solar,
    OpenSolar, ARKA 360, Reslink), not tried.
211. (the fourth paper, `docs/best-of-proposal.md`, 13 Dec, section 5.2) The numbers of look C are taken on the sample
    site, not measured: a neighbour's colour pulled 55% toward white at about a third of its strength, no plaster picture
    on it; its panels #8496AE; the ground #D9D8D4 with no picture; haze from 40 to 330 m; the sky #E6EEF5 at the horizon
    and #7FAEE0 overhead; the sky's own shadows at 0.6 of its light; the light off the floor an even light from below
    (0.5, #FFF0DC): too strong under a table, where the floor is in shade. To settle on his phone.
212. (the same) The pictures of 13 Dec show 21 March at noon (the first three papers: 21 December at noon); a picture
    names its day and hour. Which day page 1 shows is his to say (proposed: 21 March, noon).
213. (the same, section 3) The mock-ups (pictures 24 to 26) are pages drawn for the paper, not the app. Their numbers are
    the sample plan's in 6.14 (3.48 kWp, 4,160 units, the months 237 to 452, 8 to 15 units a day, Sun score 92%, shade
    loss 8.2%, 15.8 of 90.1 m²; with `&kw=5`: 9 panels on a 10-panel table, 5.22 kWp, 6,135 units, 90%, 9.7%, 26.4 m²);
    the pictures are the trial's on 6.13.1's steel. Times, days, the address `stgreenenergy.in/design/…` and the Arka
    card are examples. The steps and days of "What happens next" are the backend app spec's defaults.
214. (the same, section 7) The rupees of picture 24 are the Quote Maker's own example (400 units a month, 3 kW: ₹2,840,
    ₹470, ₹2,390), not the sample plan's. The Quote Maker counts 4.2 units a kW a day (1,533 a year); SuryaX 1,310 a year
    less the roof's losses (the sample: 1,195 a kWp). One number must feed both before a rupee stands beside the design
    (6.16; open point 65).
215. (the same, section 2) What the four tools do was read on their own pages and help articles on 13 Dec 2026, with no
    trial account; their 3D was not seen in the session (the image search showed its results to him only). "Not read" in
    the table is not "does not have". OpenSolar's 3D proposal and WhatsApp sharing are stated as India only; Aurora AI
    needs HD imagery and LIDAR at the address. Two OpenSolar cells (bill of materials, CRM) rest on the reading of the
    same day before the session was summed up, not checked again.
216. (the same, B5 to B7) The design link needs Arka live (today `arka-test`), a page hosted on his domain, an address
    that cannot be guessed, his word on what a customer may see (no price unless he says), and tables in Arka's database
    for opens and the approval (by Arka's rules). The approval is a recorded yes (name, phone, time), not a legal
    e-signature. Whether the app's 3D code runs well in a phone's browser from a link was not tried.
217. (the same, B9) A draft before the visit rests on the executive's own map screenshot and one known length (no
    tracing on a live map: Google's terms) and on counted floors. How far such a draft is from the measured plan is not
    known: to try on three roofs he has built, before a lead is sent one. Who makes it, and for which leads, is his.
218. (the same, B12) The Hindi of picture 26 is Claude's wording, for him to read. The app has no Hindi typeface: the
    mock-up took Noto Sans Devanagari (OFL licence, about 53 KB a weight) from the package registry; it is not in the
    repository.
219. (13 Dec, decided) The worker stands in colour in every picture, the drawings too; the grey figure of the third
    paper's section is dropped.
220. (the fourth paper, section 6) The version numbers are proposed: 6.15.0, 6.15.1, 6.16, 6.17, then 7.0 for the design
    link (SuryaX then serves a page to customers), 7.1, 7.2. A draft before the visit (B9) is put early, in 6.15.1,
    because his first aim now is the lead up to the visit: his to move.

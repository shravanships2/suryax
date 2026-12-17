# SuryaX handover: section 5 (1 of 3), the app: sheets of options, Arka, Home and New plan, Build

Part of the handover in `docs/handover/`. `CLAUDE.md` is read first and holds the map of all the files and how
to keep them. Kept in the STG project as `claude/roof-planner-handover-app-build.md`.

## 5. The app, feature by feature

Four tabs under the 3D view: **Build, Solar, Sun, Share** (6.8: a fifth, **Electrical**, before Share when the
plan's Electrical layout is on). A tap picks a block or table and its card replaces the tray. Hold to lift and move. Undo and redo in the top bar. Every change is saved on the phone.

**Sheets of options** (6.3.1): a sheet with several rows (Parapet, Chajja, Structure, Panel, the legs of a
site-cut table) stays open under the number pad or list opened from one of its rows; Done or Back there
comes back to the sheet, drawn again with the new value (`back` of `pad` and `pick`, `api.refresh()` of
`sheet` in `ui.js`; a sheet over another lies above its scrim). Its chips change in place. Only a final
choice (a panel model, a set combination, a direction, Remove parapet) or the X closes it. In 6.3 a value
changed from such a sheet closed it and the app landed on the card: "it goes back one more step".

### Arka (6.0, `arka.js`)
- **Log in** (a screen of its own before Home): phone number and password of the person's Arka login
  (`<phone>@staff.stgreenenergy.in`, as Arka). Only a login whose person has **Use SuryaX** switched on in
  Arka (People, the person, the right `suryax.use`) gets in; others are told why. The password is the one
  Shravan set in Arka's People: nobody chooses or changes their own (6.1; the Choose your password form of
  6.0 is gone, and a login marked temporary just logs in). **Forgot password?** sends Arka's request to
  Shravan (`ask_password_reset`), button Send request. The login
  stays on the phone: the app works on a roof with no network. Each start and every return to the app
  (at most every 10 minutes) checks the login; switched off in Arka, the app goes back to the login
  screen with the reason, and the plans stay on the phone. **Log out** is in App settings.
- **New plan** first lists the person's leads in Arka (sheet **Select lead**; **today's visits first**,
  with the visit time, then the technical surveys asked of the person, tag "Survey" with the time or the
  day (6.1: the Project Coordinator's leads come this way, by site access); search by code, name or phone). The list, and the facts of today's visits, are kept on the phone, so a
  lead can be picked with no network ("Your leads as on ..."). A lead that already has plans in Arka
  offers them first ("Open the plan saved ..."), then **Make a new plan**. The New plan form is filled
  from the lead: name, mobile, address, floors (Arka's floors read as storeys: 3 is G+2), and its newest
  requirement: the panel model when one of the Panel models has the requirement's make and watt, then
  the number of panels it offers (8 × 620 W stays 8 panels, not 5 kW worked out again), else its kW;
  and the steel (hot dip or ZAM). **Continue without a lead** stays possible (a quick check):
  such a plan stays on the phone only until it is linked.
- **Opened from Arka** (6.1, `K.open`): Arka's lead page and its technical survey screen open
  `suryax://plan/<plan id>` (the plan opens; brought from Arka when this phone does not have it) or
  `suryax://lead/<lead id>` (the lead's saved plan is offered, else New plan with the lead's details filled
  in; a plan of that lead still only on this phone opens, so no second plan is made). The Android shell
  takes only these two forms (`MainActivity.takeLink`), hands the link over once (`RoofNative.takeLink`),
  and before the login the link waits for it.
- The plan carries its lead (`plan.lead`): the **ST Green ID** is the lead code (page 1 and 2 of the
  PDF; Project details shows it, not typed). Prepared by is the person logged in.
- **Sync** (automatic; nobody sends anything): every save on the phone puts a plan on a lead in the outbox; it goes to Arka
  at most 15 seconds after the first change, at once when the plan is left (Home), when the app goes to
  the background, when the network comes back, and every minute while something waits. The plan on the
  screen goes once its panels are placed and its shade counted (so the summary is whole). A new
  version is made only by a change to the plan: not by opening it, not by the sun's hour on the screen.
  With no network it waits: Home says "1 plan pending sync. It syncs automatically when the phone is
  online." and the plan's tag is **Sync pending**.
- **Two phones**: a save from an older version is refused by Arka (`stale_version`); nothing is
  overwritten. This phone's work becomes a second plan on the same lead (the plan on the screen takes
  the new id), and the other phone's plan comes back under its own id. A message says so.
- **Refused** (not this person's lead any more, too big): the plan stays on the phone, tag **Sync
  failed**, Home says so, the plan's menu says why (6.3.2: the tag at its head and the Linked lead row) and
  Linked lead offers **Retry sync** (the only time a sync button shows).
- **Plans in Arka** (Home, Menu; and on an empty Home, **Restore plans from Arka**): the plans of the
  person's leads, "On this phone" or "Update available"; a tap brings one and opens it, **Download all**
  brings the rest (after a reinstall or on a new phone).
- **Linked lead** (the plan's menu; 6.3.2: a row "Linked lead" with the sync under it and the lead code
  beside it, and the code and the sync as tags at the head of the menu): the lead with the sync's status ("Synced with
  Arka. Version 3, ...", "Sync pending. It syncs automatically.", "Sync failed: ..."), the **Design PDF**'s
  status, and Change lead (a plan already in Arka on another lead stays there; this phone's plan goes to
  the new lead as a plan of its own). No Send button (Bharat, 7 Dec: "shouldn't it happen automatically?").
  On Home a plan with no lead has the tag **Not linked** and its menu **Link to lead**.
- **The design PDF on the lead** (6.1, option A of 7 Dec): Share PDF also hands the PDF to `K.pdfShared`.
  It waits on the phone (`arka.pdf.<plan id>`) until the plan itself is synced, then goes to Arka's
  `drive` function, which keeps one PDF per plan in Google Drive (folder "Roof designs", private to the
  Drive account) and writes its link on the plan; a later share replaces the file. Arka's lead page opens
  it inside Arka. With no network it uploads later by itself. When Google Drive is not connected in Arka
  the PDF is dropped and Linked lead says why. A video is never uploaded.
- Deleting a plan deletes it on the phone only; the question says whether Arka keeps it.
- Without Arka's address in the build (a computer, the tests) none of this shows and the app opens
  without a login, as in 5.5 (App settings then keep "Your name").

### Home and New plan
- The company's logo at the top (5.4: no app name; 5.5: the logo of App settings, Company, else the ST
  Green logo). List of plans (6.0: each with its lead code, and a tag when it is not in Arka); a tap opens
  a plan, its dots offer Make a copy and Delete (6.3.2: no Open there).
- **Home by lead** (6.11; Bharat, 10 Dec 17:40: "for a lead we can have single plan that opens directly or we can make
  mulitple plans for a lead categorized properly and we can have plans of a non lead"; `A.drawHome`): once any plan is on
  a lead, Home lists **Plans by lead** (newest first): a lead with one plan shows that plan as before (a tap opens it); a
  lead with several shows a head row "AG1042 · Ramesh Kumar", "3 plans", and **New plan** (with the Arka login: New plan
  with the lead's details filled in, `RP.arka.newFor`), its plans under it, oldest first, each by its **Plan name**
  (else "Plan 1", "Plan 2"); then **Plans not linked to a lead** (Link to lead on a plan's dots, as since 6.0). With no
  plan on a lead, "Plans on this phone" as before. The **Plan name** (`plan.site.title`, optional) is typed in the
  plan's Customer sheet ("Plan name (optional, for several plans of one customer)"), shown on Home and under the plan
  menu's title, and goes to Arka in the summary (`title`), where the Open plan list of a lead names it. **Make a copy**
  (the plan's menu and its dots on Home) keeps the customer's name and names the copy **Option N** (N: the plans of that
  lead, or of that customer without a lead, plus one); before 6.11 it added "(copy)" to the customer's name.
- **Home's menu** (6.3.2, `H.homeMenu` in `share.js`): its title is the person logged in ("Logged in with
  Arka · phone"), then three groups, each row saying what it does: **Plans** (Plans in Arka, Import a plan
  file), **Learn** (How to use, **Sample site**), **App settings**. Check this phone moved to App settings,
  This phone.
- New plan (6.0: after the lead, above): house size (or "Start with a custom outline", or from a map
  picture), floors **G to G+5** (5.4), house facing.
- **Back** (6.3): it closes a sheet, a tool, a mode, then lets go of the picked thing; with nothing open it
  says "Press Back again to close the plan" and leaves the plan only when pressed again within 2.5 s
  (`A.back`). The phone's Back gesture is a swipe in from the edge of the screen and was easily made while
  the view was moved: the middle of the left and right edges of the 3D view (200 dp, as Android 10 and later
  allow) are kept from it (`A.edges`, `RoofNative.gestureEdges`). The top bar's arrow leaves at once.
- **The plan comes back** (6.3, the phone app only): the open plan is kept (`open.plan` in the key store);
  if the phone closes the app while it is behind another (low on memory), the next start opens that plan,
  not the list. Going to Home clears it.
- **The plan's menu** (6.3.2, the dots in the top bar, `H.planMenu`): the customer as its title with the
  size and address under it; with Arka the lead code and the sync as tags; the outputs as tiles (Design
  PDF, Video on the phone, Picture, Plan file; the Share tab is one tap away too, on purpose); **This plan**:
  Customer, Project details ("5 to fill" or "Filled", `RP.doc.detailsLeft`), Linked lead or Link to lead
  (with its sync), Check list ("3 of 5 done"), 6.8: **Electrical layout** (On or Off, `data-m="elec"`, a tap
  switches it); then Make a copy and How to use; Delete this plan apart, red.
- **Worked examples and the sample site are not saved** (6.3.2, `A.openTemp` in `app.js`; Bharat, 8 Dec:
  "if i open any worked example or sample plan it does not go to the list"). Opened from How to use
  ("Open this example") or Home's menu (Sample site), the plan is shown as **Worked example** or **Sample
  site** with "<title> · Not saved" in gold under it. Nothing of it is saved, synced, copied to the SuryaX
  folder or kept as the open plan; a PDF shared from it is not kept either. Back twice (or the top bar's
  arrow) goes back to where it was opened: the plan that was open, else Home, and an example opens its
  page in How to use again (`A.leave`). Its menu: **Save as a new plan** (a copy with its own id, in the
  list, prepared by the person logged in; `A.saveTemp`), the example's page, All worked examples, and Try
  the outputs (Design PDF, Video, Picture, Message). Once after the update to 6.3.2 the examples and sample
  copies the app had saved (ids `demo` and `example-...`, and every "Divesh Gupta" sample copy) left the
  list, unless linked to a lead (`A.cleanOnce`, key `clean.632`; his yes, 8 Dec 00:33).

### Build
- **Add**: House (Floor, Part floor, Room, Mumty, Wall, Chajja, Balcony), On the roof (Duct, Tank, Tank on
  a stand, AC, Water heater, Dish, Tin shed, Pots, Keep free, Other thing), Around (Neighbour, Neighbour
  with mumty, Tree, Mobile tower, Pole, Overhead tank, Hoarding), Solar (Our panels, Existing panels).
- **A thing's card, one order for every kind** (6.14.2, the fifth paper's 3.7; `frame` in `build.js`): the head (name,
  what it stands on, its size in one line; red with Move inside when its place is wrong); **Size**, three cells (Length,
  Width, Height; a duct Opening length, Opening width, Duct height; a tank Diameter, Height, Litres; a mumty or room
  typed inside its parapet two rows, Roof inside the parapet and Walls); **Position** (From wall a, From wall b, Turned;
  the house its facing; a thing around our house its distance and direction; a thing on a wall From the corner and its
  floor); its own block under a heading (the mumty's Door with its hinges and Top of the mumty; Roof edge and chajja;
  the duct and Shade over the duct; the tank's Stand, Air vent pipe, Clearances; the shed; the tree; the tower; the
  hoarding); **More** (Outline, Lift, Roof finish, Panels on it); then Turn, Copy, Delete. Typed values are marked
  measured. A refusal of Copy, Turn or the knob is a red line under the head (`B.say`, `state.note`) until the plan
  changes or another thing is picked. **Add** stays on the view while a thing is picked (P7 of the seventh paper); its
  sheet is called Add, the tray says "Tap a thing to pick it. Hold a thing to move it." (P11).
- **One placement rule** (6.5; Bharat, 8 Dec: "if we put something on something it goes above it not inside
  it if it works in real world"): two solid things never share the same space (`PL.clash`). Things on a
  surface take its space: a thing on a roof stays inside the inside face of the parapet (a room, a floor or
  a mumty up to the outer face), and away from every other solid thing on that roof; a tree takes only its
  trunk; a keep free area, a duct, a tin shed or bamboo shade (over things) and a balcony or chajja on a wall
  take none. Touching is allowed (10 mm). **Held and slid** (`dragMove` in `edit.js`): against a wall or a
  thing it stops, flush, and goes along it as the finger moves on ("Against the mumty" on the label); pointed
  at a top that can carry it, it goes up onto it where the finger points, kept inside it (before 6.5 it was
  held at the height it was grabbed at, went past the top and dropped to the roof inside the mumty); where it
  cannot stand it stays at the last place it could. A block that starts in another's space (an old plan)
  moves freely until it is clear. Trees, poles, towers, hoardings, overhead tanks and neighbours stay on the
  ground and stop at walls; a neighbour may touch our wall. **Added** (`freePlace` in `build.js`,
  `PL.freeSpot`): on the free place nearest to where it was put, on the surface in view. **What still
  overlaps** (an old plan, a typed distance, a block stretched by its dots) is red where it stands (the
  marks of `E.refresh`) and named in the checks: "The AC overlaps the mumty. Move it clear." (`res.clash`).
- **The house is locked in place** (6.5; Bharat, 9 Dec: "make a switch in the settings for this by default
  house doesn't move"): App settings, Buildings, **House position** (6.14.2: Defaults for new plans): Locked (default) or Can be moved
  (`S.lockHouse`). Locked, a hold or a slide on the house moves the view; the first time a message says
  "The house is locked in place. To move it: App settings, Defaults for new plans, House position." (6.14.2; its card
  says the same in place of Hold to move); it has no turn
  handle. Its size, its height and its walls still change by its card. (The message shows once
  a session.) **6.13.1** (11 Dec, 14:25: "lock the house after it's made coz its getting mistapped easily or make some
  mechanism so it does not get mistapped"): locked, it has **no stretch dots and no raise arrow** either, so a finger
  near its walls moves the view; its sizes are typed in its card, its shape set by Edit corners or Redraw outline (the
  ways that ask for it on purpose). Can be moved: its dots and arrow as before.
- **Wall marks** (6.13.1; 11 Dec, 14:25: "put small marks on walls so that we know which wall is which ... do something
  smart about it"): **Wall 1, Wall 2 ...** on the 3D (`.wl.wn`, `wallNumbers` in `edit.js`), the numbers of From wall,
  the Roof edge and the PDF: on a picked building (on the house in place of its dots), and on the walls of the roof a
  picked thing stands on (the walls its From wall cells name). Not on a building small on the screen (under 90 px from
  its middle to a corner: they would cover it), not under the buttons on the view. The **Roof edge** drawing shows what
  stands on that roof where it stands (the mumty, the duct dashed, the tank, the AC; named when there is room) and a
  red north arrow, so a wall is known by what is near it. The pickers of a side (the duct's low side, the pipe's side)
  name the wall of the roof it faces ("Wall 4 · W", `wallFacing`, `sideWord` in `build.js`).
- **Floor height** (6.3.2; Bharat, 8 Dec: "can we chagne the floor height from the plan itserlf ours and
  neigbours without cluttering the ui??", then "looks a bit cluttered fix it smartly"). The Build tray's
  Floor height is **this plan's** (`plan.floorH`, every building counted in floors, ours and the
  neighbours; 10', 10' 6", 11' or typed). A new plan takes it from App settings, Buildings; a plan made
  before 6.3.2 has none and follows App settings as before. One building can have its own: its Height pad
  shows the floors as six short chips on one line (G to G+5) and under them one quiet line, "Floor height
  3,200 · Change" (or "Floor height 3,353, this building only · Change"); Change opens the floor height of
  that building over the pad (with "Same as the plan" when it has its own), and the Height pad comes back
  with the new height. A height typed in mm stays as typed. `A.floorH()`, `A.fhOf(b)` in `app.js`;
  the pad's `grid`, `link` and `valueOf` in `ui.js`.
- **Parapet**: one height for all walls, or per wall, or none on a wall. 6.11: on a building with an outline, the Roof edge
  row and its sheet below; the old Parapet sheet stays for a balcony and a wall.
- **Option buttons** (the rows of two or three choices, `.setpick`, `choose` in `build.js`, the sets in `solarui.js`):
  6.13.1 (11 Dec, 14:25: "Ui is also squeezed", "Polycarbonate" spilling out of its button on his phone):
  `RP.ui.fitLabels` makes a label wider than its button smaller, half a pixel at a time, down to 10.5 px, after the row
  is drawn; a button never lets its text out (`overflow: hidden`).
- **The cards in sections** (6.11; Bharat, 10 Dec 16:33: "properly in their respective categories ... easily seeable ...
  not hidden"; `buildingCard`, `tankCard`, `shedCard`, `ductCard` in `build.js`): as the table's card, full rows first,
  then the cells two to a line, the actions at the end. A **building** (house, floor, part floor, room, mumty,
  neighbour): **Outline** ("Rectangle · 4 walls · 96.0 m²", **Edit corners** "type a wall, move a corner" and **Redraw
  outline** "wall by wall, from corner 1", the Shape and Draw chips of before), **Roof edge** (its words, "Parapet 900 ·
  walls 1, 3, 4", "Railing 1,000 · wall 2", "Section 1,500 on wall 1", "No parapet"; a small drawing of the outline with
  each wall by kind; **Edit walls ›**), Length, Width, Height, House facing (the house), Door (a mumty), From wall twice,
  Chajja, **Roof finish** (our buildings: Terrace tiles, Terracotta tiles, Mosaic chips, Plain concrete; drawing only;
  `b.finish`, a mumty plain by default), Panels on it; Turn, Copy, Delete. Other blocks keep their card, the chips now
  **Edit corners** and **Redraw outline**.
- **Roof edge** (6.11; Bharat, 10 Dec: "option for parapet to change it to railing one like first we do parapet normally
  and then choose any wall or walls to convert it into railing"; `roofEdge`, `sectionSheet`): a sheet "Roof edge, house":
  the outline from above, each wall drawn by its kind and numbered (FRONT under wall 1 of the house; key: Parapet,
  Railing, Section, None); for **each wall** ("Wall 2 · faces E · 12,000 long") the chips **Parapet**, **Railing**,
  **None** and its height (a parapet's height a link to its pad); **Parapet**: Height (chips "1 course of brick · 100",
  "2 courses · 200", 300, 600, 900, 1,050 or typed) and Thickness (115, 150, 230, 250 or typed); **Railing**: Height,
  from the roof (900, 1,000, 1,100, 1,200), Base wall under it (0, 100, 150, 230, 300), Type (Steel bars, Steel pipes);
  **Sections of another height**: each "Wall 1, 300 from its corner, 2,300 long, 1,500 high", **Add a section** (a
  sheet: the wall, From the corner, Length, Height: taller (a raised part by the stairs) or lower (a step down), 0 a gap
  in the parapet; Remove this section); **No edge on any wall**. A parapet started on a **mumty** or a room is 200 high
  and 115 thick (Bharat, 10 Dec 17:40: "parapet on the mumty too ... small 1,2 layers of bricks in height or maybe more
  or they can be any thick if we are putting panels there we gotta take that too"); on the house and a floor, App
  settings' 900 × 150. Kept as `b.par.ks` (a wall each, 'rail' or none), `b.par.rail` ({ h, base, type }),
  `b.par.secs` ([{ i, at, len, h }]); Edit corners keeps them with their walls (a new corner splits a wall into two of
  the same kind; a removed corner drops the sections of its two walls).
- **Tank** (6.11; Bharat, 10 Dec: "air pipe beside the tank have that in tank settings with adjustments and placement
  have default no pipe", 17:40: "we can move this pipe line on which side or anywhere or distance from tank and all"):
  **Diameter** and **Height** first, amber with "typical: measure it" until typed (Litres fills the typical size of that
  many litres and marks them typical again); **Air vent pipe**: **None** (the default) or **Beside the tank** (75 mm, its
  top 1,500 above the roof, 100 from the tank, on the side nearest the edge of the roof with room: `PL.pipeSpot`); its
  cells **Pipe** (50, 75, 110 or typed), **Height**, **Gap from the tank**, **Side** (eight compass points; the gap kept),
  **Top** (Cowl, Bend, Open); **Place the pipe by a tap** (mode `pipe`: a tap on the roof puts it there, anywhere, beside
  the tank or away from it; no handles meanwhile). **6.13.1** (11 Dec, 14:25: "Ui of tank amd all the thing that are
  related like this is mixed.and the pipe placement procedure is not great"): the card in parts with headings
  (`secHead`, `.cdsec`): **Tank** (Diameter, **Tank height**, Litres, **On a stand** when it has one, From walls), **Air
  vent pipe** (the None / Beside row, **Pipe height**, **Pipe size**, Gap from the tank, **Toward** a wall of the roof the
  tank stands on, "Wall 4 · W", in place of the eight compass points, Top), **Clearances**; a spot for the pipe (a gap, a
  side, a size, a tap) is checked: inside the walls of that roof, clear of solid things and of the tank, else refused
  with "No room there" or "The pipe stands on the roof, inside the parapet and clear of other things" (`pipeFree`); a
  tank slid with its pipe stops where the pipe would enter a wall or a thing; **Clearances** when a table of ours stands on that roof near it: "Civil
  block B2 of Table 1: 25 mm from the tank" (red under the setting), "Steel over the lid: 941 mm" (amber under 450, said
  only: tanks may stand under the panels, his word of 17:40), "Civil block B1: 230 mm from the pipe", "Air vent pipe: 413
  mm under the steel" (150 needed). Kept as `b.pipe` ({ dx, dy, d, h, top }). The pipe is drawn grey PVC with its cowl,
  casts the thin shadow of a rod (as the LA's) and is named "Air vent pipe" in the shade over the year.
- **Civil block to a tank or pipe** (6.11; Bharat, 10 Dec 17:40: "take it like 15-20mm gap from the tank.(then give
  warning till 0)"): App settings, Placing the panels, 20 mm by default (`S.tankGap`); Auto layout and Add table keep it
  (`fit.near`, `layout.js`); placed by hand nearer, the table still fits and the Check list warns, for the team only (not
  in the design PDF): "Civil block B2 of Table 1 is 12 mm from the tank 1000 L; 20 mm is kept to cast it." A tank or
  pipe is measured by its true circle (before 6.11 by its 24-sided outline).
- **Tin shed** (6.11; Bharat, 10 Dec: "the teen can be individual or can be attached to wall of anything like wall or
  mumty or roof wall like parapet ... could be lower than the height of that wall ... mostly at small angles"; `shedCard`):
  **Type** On posts ("stands on its own") or **Fixed to a wall** ("posts on the open side": **Fix to the nearest wall**
  turns it square to the nearest wall, the inside of the parapet or a wall of a mumty or room on that roof, its high side
  against it, and says which); **Sheet** Tin (GI, corrugated), Polycarbonate (lets light in: 30% of the sun stopped),
  Bamboo (tattar); **Height, high side** or **Height at the wall** ("200 below its top" when lower than the wall);
  **Slope** (Flat, 5°, 10° the default of a new shed, 15°, 20°; the low side worked out); **Slopes toward** (a side, on
  posts); Length (along the wall) and Width (Projection); **Posts** (4 on posts, 2 fixed to a wall, 75 square). A shed
  made before 6.11 stays flat. Its shade is the sheet in four strips at their heights (`PL.sheetOf`); the posts take no
  room (open point 147).
- **Duct** (6.11; Bharat, 10 Dec: "we have teen shades on duct too"; `ductCard`): Opening, Width; **Shade over the duct**
  None (the default), Tin or Polycarbonate, on four posts at the corners of the opening, with **Height** (1,000, its high
  side above the roof), **Slope** (10°), **Slopes toward** (a wall of the duct), **Overhang** (150 past the opening);
  **Cover on the opening** (Tattar, Tin sheet, Open: as before); Kerb. Kept as `b.shade`; a block of its own for the
  shade (`W.extra`, kind `dshade`). **6.13.1** (11 Dec, 14:25: "Height of duct and shade is mixed their adjustments are
  mixed ... duct is getting higher than it's tin"): the card in two parts, **Duct** (Opening, Width, **Duct height** (the
  kerb: "its wall, above the roof" or "flush with the roof"; presets 0, 300, 450, 600), Cover on the opening, From walls)
  and **Shade over the duct** (**Sheet** None, Tin, Polycarbonate; **Shade height**; **Shade slope** with "low side 651
  high"; **Low side toward** a wall of the roof, "Wall 3 · S"; **Shade overhang**). The shade's low side stays
  `PL.DCLEAR` (100) above the top of the duct's wall (`PL.dshadeOf`): a duct made taller lifts the shade, its cell says
  "raised to clear the duct"; the pad refuses a height lower than that ("At least 1,010"). The posts stand on the duct's
  wall. **A duct slides only inside the walls round the roof** (`PL.walled`: it takes no space from others, legs may stand
  on its cover, but it is an opening in the slab); the drag stops at the parapet's inside face.
- **Things keep their distances from their walls** (6.11, `PL.followWalls`): a wall's length typed, a wall stretched by
  its dot, a corner moved, or the same walls drawn again (as many, each the same way round): what stands on that building
  moves with the two walls it is measured from, with all that stands on it; a balcony, chajja or gate stays at its place
  on its wall; the tables and an LA's pillar on it too. With other walls, things stay where they stand and what no longer
  fits turns red, as since 6.5.
- **Start over** (6.11; Bharat, 10 Dec: "if we wanna start over everything is gone"; `H.startOver`): the plan's menu,
  This plan, **Start over** ("Redraw the house, clear the roof, or clear the whole site"): **Redraw the house outline**
  (Draw on the house; things keep their distances when the same walls are drawn), **Clear the roof** (the house stays with
  its floors, part floors, roof edge and what hangs on its walls; everything on its roofs goes, our tables, the LA), **Clear
  the whole site** (every block and table goes; a house of 9,000 × 12,000 with the floors of the old one is put down and
  picked). Each is one change: Undo brings it back. The customer, the lead and Project details stay; the parts of the
  Electrical layout come off their walls (his "yes", not more on the Electrical layout: "don't work on electrical for now").
- **Chajja** on any building: projection, thickness, drop below roof level, all walls or chosen walls.
- **House facing**: on the house card, on the north arrow (tap it), on New plan. Compass or degrees.
- **Draw**: an outline wall by wall. Pick a direction, enter the length. Slanted: tap where the wall ends.
  Close calculates the last wall. Where the shape is not square the app asks for the last wall and one
  diagonal; an angle is never asked. Calculated values are gold. (`draw.js`, `engine/shapefit.js`)
  6.10 (his message of 10 Dec, 14:46: tapping corner 1 "after coming round it makes 5th wall it's not joining"):
  once two walls are drawn **corner 1 is ringed in gold** and a tap within 36 px of it closes the outline, as Close
  does (a pending arrow wall with its length is kept first); it never starts a wall. Walls that come back to corner 1
  (within 30 mm) close by themselves on Next, on an arrow or on Slanted: their last wall is the closing wall and no
  wall of 0 mm follows (`SF.walk`: `back`; the last wall's first corner is put square onto the line through corner 1).
  Square walls whose closing would run along wall 1 or along the last wall are a gap, not a wall: "Walls 1 and 3
  differ by 100 mm, so the outline does not come back to corner 1. Check the lengths." A last slanted wall with no
  length tapped within 600 mm of corner 1 is dropped (the closing is worked out); with a length typed it is the
  closing wall as measured. Closed, the outline is drawn and numbered as the app worked it out; with every wall typed
  it says "Shape closed. Every wall is as typed." The hint: "Close, or a tap on corner 1 (ringed in gold), works out the
  last wall."
- **Tree** (5.2): Height, Crown width, Trunk (where the leaves begin), Shape (Round, Tall and narrow,
  Wide and spreading, Palm), Leaves (Dense: stops 85% of the direct sun; Thin: 45%).
- **Mobile tower** (5.2): Height, Base, Top, Type (Lattice on four legs: a thin net of shadow counted as
  25% shade; Single pole: full narrow shadow). Antennas at the top count 60%.
- **Overhead tank** (5.2): a big tank on legs beside the roof.
- **Balcony** and **Chajja** (6.3): they hang on the outside of a wall (`b.att`, kind `wall: true`). Added on
  the wall of the building in view (else the house) that faces the camera, in its middle; a balcony goes
  on a neighbour when the neighbour is in the middle of the view. A balcony: 3,000
  long, 1,200 out, a 150 slab whose top is the floor level of the top floor (G+1 on a G+1 house), a railing
  of 1,000 on its three open sides. A chajja: 2,500 by 600, 100 thick, its underside 2,100 above the floor of
  its building. Their height counts from the foot of the building (`w.base` is the building's base, not its
  top). Held and slid, they move along the walls and round the corners, flush with a corner or the middle of
  a wall by a click (`wallMove` in `edit.js`); 6.3.1: slid near the wall of another building that stands at
  their height (a neighbour, a floor on the house), they go onto it at the same height above the ground
  (that wall must be 400 nearer than the old one). The arrow sets the height: a balcony's floor clicks to
  the floors, a chajja to 2,100 above the floor of each storey. Card of a balcony: Length, Projection,
  Floor level (G+1 up to the top storey of its building), Railing, Slab, From the corner. Card of a chajja
  (6.3.1): Length, Projection, **Floor** (G to the top storey), **Height above the floor** (2,100 at first;
  any height), Slab, From the corner. The head says "Wall 2 of the house" or "Wall 1 of Neighbour 2". Not a fault that they stand outside the house. A balcony or chajja
  made before 6.3 (no `att`) keeps its old rule: on the roof, its lift above it. The building card's own
  Chajja (per wall) is unchanged.
- **Distance and direction** (6.5; Bharat, 9 Dec: "if i wanna put like the mobile tower or the things how do
  i measure it is how much distance ?? let's do that one in meters by default these big distances"): the card
  of a tree, a pole, a mobile tower, a hoarding or an overhead tank (not a neighbour, whose gap to our wall
  stays in mm) has **Distance from our house** ("12.2 m", feet under; the pad opens in metres) and
  **Direction from our house** ("325° NW", from north; the eight directions, **Use the phone's compass**,
  or the degrees typed). A typed distance keeps the direction, a new direction keeps the distance. Held and
  slid, the label says "18.4 m from our house" and under it "135° SE". 6.6 (Bharat, 9 Dec 09:39: "where to
  stand on the roof ... and to count distance in any direction"): the distance is the **shortest gap from
  our house to the nearest side** of the thing (a tree: its trunk), square to the wall it faces or from the
  corner when it stands off a corner, as a tape or Google Maps measures it (6.5 counted to its middle along
  the line from the middle of the house); the direction is the compass bearing from the **middle of our
  house**, where the person stands on the roof (`PL.fromHouse`, `PL.atFromHouse`). The pad says so ("The
  shortest gap from our outer wall to the nearest side of the mobile tower: square to the wall it faces, or
  from the corner when it stands off a corner.") with a link **How to measure**; the Direction sheet says
  "Stand in the middle of our roof" and has **How to measure** too; the phone's compass opens as
  "Direction of the mobile tower" (it said "Which way the house faces" in 6.5).
- **Things around the house** (6.3: tree, mobile tower, pole, overhead tank, hoarding) are set down on the
  ground where the middle of the view meets it, and if that is inside a building, on the free ground nearest
  to it on the camera's side, 800 clear of every building and in sight (`clearOf` in `build.js`; a pole
  added while the view looked at the roof stood inside the house).
- **Hoarding** (6.3): the board up on steel legs: Board length, Board height, Height to the board (the
  legs), Legs (two up to 7 m long, three up to 12 m, then four; or typed), Top above the ground. The legs
  are 200 square, under the middle of the board's depth, drawn on base plates and counted for the shade as
  solid columns (`PL.legsOf`).
- **Gate** (6.7; Bharat, 9 Dec 22:46: "you can put gate only for now double gate setup or likr single door gate
  setup only for now"): Add, House, **Double gate** (two leaves, 3,000 wide, 10 ft) or **Single door gate** (one
  leaf, 1,000 wide), both 2,100 high (7 ft): on the outside of the wall of the building in view that faces the
  camera, on the ground (`addOnWall` with `b.leaves`). Mild steel, painted: each leaf a frame of square tube, a
  sheet below its middle rail, bars above it, a handle. Its card: **Type**, **Width**, **Height**, **From the
  corner**; held and slid it moves along the walls as a balcony does; no arrow, stretched only along the wall.
  Drawing only: it takes no space and throws no shade (`shade.js` skips it). 6.10 (Bharat, 10 Dec 14:46: "when we put
  front gate there is wall behind it"): it closes an **opening in the wall**, as a gate to the parking or the porch
  does: behind it the wall is dark (`gateIn`, with a floor line), a lintel 160 high over it and a jamb 120 wide each
  side, in the colour of the bands (`gate()` in `scene.js`, from `PL.wallOf`). Drawing only.
- **Mumty door** (6.10; Bharat, 10 Dec 14:46: "the gate of mumty either we can rotate mumty or move it's gate which
  ever is easy for you and that gate opens if the structure is near that we can see like if it is opening or not ...
  show warning that if mumty door is clashing with our column or panel or pillar"): the mumty's card has a cell
  **Door** ("Wall 1, opens onto the roof"; amber when something is in its way) and its sheet (`doorSheet` in
  `build.js`): a note (green "The door opens clear of everything on the roof.", or the check in red), **Wall, and the
  way it faces** (a chip a wall of 1,000 or more: "Wall 1 · S"), **From the corner** (facing the door from the roof,
  from the left corner of its wall to the door frame), **Width** (750, 900, 1,000, 1,200 or typed), **Opens** (Out onto
  the roof, the default, or Into the mumty), **Hinges, as you face the door from the roof** (Left, the default, or
  Right). The sheet stays open with the new values. Kept on the mumty as `b.door`; a mumty with none keeps the door
  where it was drawn before (the longest wall looking onto the roof, in its middle, 900 wide). In 3D the door has its
  handle on the side away from the hinges. While the mumty is picked, the floor the door sweeps when it opens out (a
  quarter circle round the hinge, as wide as the door) is drawn on the roof, green when clear, red when something is in
  its way, with the leaf standing fully open over it, see-through, so a table it would hit cuts into it (`E.refresh`;
  `SC.mark` draws an item's `leaf`). 6.11 (Bharat, 10 Dec 17:40: "don't show the opening of door thing in all of the pdf or
  normally viewing only when we wanna check it ... and give warning if it is colliding otherwise don't show it by
  default"): the swing shows only while the Door sheet is open (`st.doorOpen`) or while something stands in its way; the
  check is in the Check list, not in the design PDF. The **check** (warn, in the Check list; 6.10 also in the PDF's design checks): "The door of the mumty
  cannot open fully: column B1 of Table 1 stands in its swing. Move the door (the mumty, Door) or what is in the way."
  (also: "Table 1 is 1,615 mm above the roof over its swing; the door is 2,100 mm high", "the tank stands in its
  swing", "the parapet of the house at wall 3 stops it", "it opens past the edge of the house", "the pillar of the
  lightning arrester stands in its swing"; two at most, then "and n more"). Only our mumty is checked. Turning the
  mumty (Turn) is still there; moving the door was the easier way and covers it.
- **Picking and moving** (6.3): a touch within 22 px of a thin upright thing (a pole, a dish, a single-pole
  tower) picks it unless something solid stands in front there (`thinNear` in `scene.js`). A thin block, or
  one under 16 px on the screen, has a **move handle** beside it (drag it; a tap says what it is). A tap on
  any handle says what it is for. Handles are kept on the screen, clear of the view's buttons (a big block
  put them past the edges), and are not drawn again while a finger is on one. The card ends with how to
  move the block. A round block's size is its **Diameter**.
- **Trace** (Build tab): tap the corners of a building in a flat plan of the house with 6 m of ground all
  round (5.4), or on the map picture when there is one.
- Measuring with the phone: heights by camera and tilt, compass (`tools.js`). Map picture and tracing
  (`picture.js`).
- **The roof measured inside the parapet** (6.14; Bharat, 11 Dec: "house or roof outline the measurement does not
  include the parapet thickness ... we measure roof size without parapet"): the **house, a floor and a part floor**
  (`PL.INSIDE`) are typed to the **inside face of the parapet**: the card's **Inside length** and **Inside width** (their
  pads: "Inside the parapet, from wall to wall"), Edit corners (the corners and lengths of the inside face; its pad "From
  the tape, inside the parapet"), Redraw outline and Draw ("Inside the parapet" under each wall), New plan ("The roof
  inside the parapet, wall to wall"). The Outline row gives the area inside ("90.1 m² inside"). The walls stand outside
  by the parapet's thickness on each wall that has one (a wall with no edge has none). A **neighbour** is measured
  outside, as before (in 6.14.0 a mumty and a room too: since 6.14.1 they are typed inside their parapet, see below). A plan made before 6.14 (`p.inside` not set) is taken in once when it
  is opened (`PL.toInside` in `normalise`): its outline moves in by the parapet, so its walls, everything on it and the
  neighbours stay where they were, and its card shows the inside sizes; the sample site is laid out so too (7,700 ×
  11,700 inside, 8,000 × 12,000 to the outside). A house traced on the map picture is taken in by its parapet (the
  picture shows the outside). A **section of the parapet** is measured from the inside corner of its wall.
- **A parapet or a railing on the chajja edge** (6.14; Bharat, 11 Dec: "it can be on the chajja edge too parapet of
  bricks or the railing too"): in **Roof edge**, a wall with a chajja and a parapet or a railing has the chips **Stands
  on: The wall** (as before) or **The chajja edge** (`b.ch.pe`, a true or false a wall; the chajja is then at roof
  level, its drop set to 0; a drop typed later takes the parapets off its edge). On the chajja edge the walls below
  stand the chajja's projection in (`w.body`), the chajja is a strip of the roof slab (a virtual chajja with `edge`),
  the walls below are dashed in the Roof edge drawing, and the Roof edge row says "On the chajja edge · wall 1". A
  column or a civil block of a kit table, or a leg of a site-cut one, on that strip is refused: "Column F1 is on the
  chajja of wall 1, 300 mm past the wall below it: a cantilever".
- **Things stay on the roof** (6.14.1; Bharat, 15 Dec, his test of 6.14.0: "the duct is going out side the wall again with
  teen also to the neighbour ... these things here on the roof when colliding with parapet should stay inside that fix
  the colliding and physics all of it"). One check for every way an outline changes: `PL.misfit(W, w)` (past a wall of
  the roof it stands on, in the place of another solid thing, or a thing on it no longer inside it) and `PL.settle` (the
  value nearest to the wanted one that still fits). The limit is the 6.5 rule: a thing inside the inside face of the
  parapet, a room, a floor or a mumty up to the outer face; touching is allowed (5 mm at a wall, 10 at a thing).
  - **A typed size or distance** (Length, Width, Diameter, From wall n, a wall in Edit corners, the walls of a mumty):
    the pad says in red the most or the least that fits and what stops it, "At most 975: wall 2", "At least 1,200: the
    tank on it"; Done shakes and the pad stays open (`o.check` of the pad in `ui.js`, `B.fitCheck` in `build.js`).
    **A tank's Litres** (a typical size by a choice, `setLitres`, `tryFit`): a larger tank that would stand past a wall
    is moved in by up to 600, else it is not taken: "A tank of 2000 litres does not fit here: wall 2. Move the tank
    first."
  - **A stretch dot** stops where the thing touches the wall or the thing in its way; the label ends "stops at wall 3".
    **A corner** (Edit corners) is not taken where the thing would no longer fit ("Stops at wall 2").
  - **Turn**: the knob does not take an angle that does not fit (the label: "45° does not fit: wall 3"); the pad tries
    the turn, then the turned thing moved by up to 600 to a free place, else refuses ("Does not fit turned 45°: wall 3").
    A thing against two walls is not turned by the knob: move it first, or use the pad, which moves it in.
  - **Copy** stands beside the original, 300 apart, on the first side that has the room (ahead along its length,
    behind, left, right), else in the free place nearest to that; with none nothing is copied and a line says so ("No
    free place on House for a copy of the duct."). A copy of a duct keeps clear of its original (`o.clear` of `PL.clash`).
  - **Held and slid**: only a surface of the same owner holds it (`holds` in `dragMove`, `landOn`): our AC slid far no
    longer ends on a neighbour's roof as "theirs", and a neighbour's thing does not come onto ours. To put a thing on a
    neighbour's roof: Add, with that roof in the middle of the view. A thing that starts past a wall (a plan made
    before) moves only toward where it fits.
  - **A thing that does not fit** (a plan made before 6.14.1): the head of its card is red with the reason ("425 mm
    past wall 2 of the house", "In the place of the mumty") and the button **Move inside** (`moveInside`: the free
    place nearest to it). The Check list has a sixth line, **Everything on the roof stands inside it**, and the checks
    name it: "The AC stands 425 mm past wall 2 of the house. Move it inside." This is also what catches a way that is
    not checked while it is made: an outline drawn again (Draw, Redraw outline) on a roof (open point 290).
  - **The shade over a duct** stops at the inside face of a wall where its low side is lower than the top of the
    parapet plus 50, and never passes the outer face (`dshadeOf`, `DWALL`; the cut sheet carries `cut`).
- **A chajja stops at a neighbour** (6.14.1; "automatically if the neighbour house is touching our house we shoudn't
  have chajja on those sides right??"): a wall's chajja is cut where another building stands within its projection
  and is as high as its underside (`chajjas(w, W)`, `piecesOf`): as deep as the gap where the gap is 50 or more
  (`CH_GAP`), no piece shorter than 600 (`CH_MIN`), a corner filled only where the chajja before runs whole to it. What
  was cut and by which building is in `w.chCut`. The sample with a chajja on all walls: wall 1 whole, wall 2 its free
  1,000, walls 3 and 4 none. Not built: the strip under a parapet on the chajja edge is not cut (open point 276).
- **A mumty and a room are typed inside their parapet** (6.14.1; Bharat, 11 Dec: "do mumty also like this"; 16 Dec:
  "roof mumty my guy measure the roof without the parapet then he add the parapet thickness in addition to that roof
  measurements"): `PL.INSIDE` is now house, floor, part floor, mumty and room (`PL.insideOf(plan, kind)`; `plan.inside`
  is 2 once the mumties and rooms are taken in, `PL.toInside` in two stages, nothing moves in a plan made before). A
  mumty with a parapet: **Inside length**, **Inside width** (its roof inside the parapet) and **Walls, length**,
  **Walls, width** on its card; either can be typed, the other is worked out (`typeWalls`; `b.m.walls` marks typed
  walls, and they then stay where they were measured when the roof edge changes: `setBlock`). Typed 3,000 × 2,900
  with a parapet 150 thick: walls 3,300 × 3,200. Without a parapet the card is as before (Length, Width: its walls).
- **The parapet on the chajja edge, the walls where they are** (6.14.1; "when i do the papapet of chajja ... it's
  bugging and on the houes it's making chajja on every floor ... squeezed ... the gate of house and mumty door is also
  glitching"): the typed roof stays and the walls below stand in by the projection less the parapet's thickness (a
  mumty typed 3,000 × 2,900, chajja 600, parapet 150: walls 2,100 × 2,000). In 6.14.0 the plinth, the floor bands, the
  windows, the gate and the door were left on the line of the parapet: the bands there looked like a chajja on every
  floor. Now the plinth and the floor bands go round the walls (`details` in `scene.js`), the windows and the ground
  contact too, a gate, a balcony or a chajja fixed to a wall is seated on the wall (`world()`: an attached block on a
  host with `body`), the mumty's door is on its wall (`doorOf` on `PL.wallsOf`), and the flags of the chajja edge
  (`b.ch.pe`) stay with their walls when a corner is added or removed. A chajja outside the parapet has a plain top
  (plaster); only the strip under a parapet on the chajja edge has the roof's finish.
- **Wall marks** (6.14.1; "on say "1" "2" instead of whole wall 1 all the time only show 1 2 on the settings where
  ti's needed"): a round number on a wall (`.wl.wn`, `aria-label` "Wall n"), no word. Shown on **all walls of the
  building while a sheet is open** (Roof edge, a pad, Door, Stands on: `RP.ui.sheetOpen()`, redrawn by
  `RP.ui.onStack`), on **the two walls a picked thing's distances are measured from** (`PL.wallDists`), in Edit corners
  and Redraw outline as before, and **not** on a building that is merely picked (open point 280). 6.14.2: drawn after
  the handles and never under one (moved along the wall, or left out; open point 291, `wallNumbers` in `edit.js`).
- **A building stands over the walls below** (6.14.3, open point 313; Bharat, 17 Dec: "idk just fix it", of open point
  274): where the parapet of a roof stands on its chajja edge, a building of ours on that roof (a mumty, a room, a floor,
  a part floor) may reach the outer face of the walls below, not the chajja (`PL.limitOf(P, room)`: `P.body` for a
  room, the inside face of the parapet for a thing). Past it: the pad "At most ...: the chajja of wall 1", a stretch dot
  and a slide stop there, Move inside puts it over the walls; one that stands on the chajja in a plan made before has
  its card red ("400 mm on the chajja of wall 1 of the house, past the wall below") with **Move inside**, and the check
  "The mumty stands 400 mm on the chajja of wall 1 of the house, past the wall below it. Move it inside.". In **Roof
  edge**, **Stands on: The chajja edge** is refused with a red line under its wall (`[data-standsrefuse]`) while it
  would leave a building of ours on the chajja: "The mumty would stand 400 mm on the chajja of wall 1, past the wall
  below: a building stands over the walls. Move it first." A tank, an AC, pots and the like may stand on the chajja
  inside the parapet, as before.
- **Names inside a title or a sentence** (6.14.1): `PL.low(label)` keeps "AC" and the L of litres in capitals
  ("Length of the AC", "the tank 1,000 L"; 6.14.2: the litres written with the comma).
- **Stands on** (6.14.2, open point 276): a wall where another's building stands against the walls below all along has
  only The wall (`PL.chajjaBlocked`), with the reason in the Roof edge sheet. **Draw** (290): an outline drawn on a
  roof that would stand past a wall or in another's place says so in red before Use this shape (`misfitOf` in
  `draw.js`).

### 6.15.1 (in `app-guide.md`)

This file is at its limit (50 KB). What 6.15.1 brought to Home, New plan and Build (Quick start, the surroundings, a
neighbouring building by its wall, numbers after Add, Standard size, an unusual number asked once) is in
`app-guide.md`, section 5 (4 of 4); a later version's Build features go there too.

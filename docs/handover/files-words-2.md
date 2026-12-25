# SuryaX handover: section 9 (2 of 2), the words to use on the screen, from 6.17.0

Part of the handover in `docs/handover/`. `CLAUDE.md` is read first and holds the map of all the files and how
to keep them. Kept in the STG project as `claude/roof-planner-handover-files-words-2.md`. Started with 6.17.3, when
`files-words.md` reached its 50 KB: that file keeps section 8 (the files of the repository, a new file is a row
there) and the words to 6.16.0; the words of a new build go here, at the end. The standard itself is
`docs/ui-redesign-proposal.md`, section 2, its table of terms section 6, and `test/words171.test.js` holds both as a
test.

### 6.17.0 (the eighth paper, section 6; the ninth paper, section 3; his word of 22 Dec, 22:32: "no ai slop terms proper terms professional all over the ui")

The standard (the eighth paper, section 2): a label is a noun of the trade; a status is a number with its unit, not a
sentence; no paragraph in a tray; a message that leaves after 2.6 s states no condition.

| Was | Now |
|---|---|
| Best position (button, chip, the Sun map's mark) | **Optimise** (the command, only with a gain); **Optimised position** (the mark); "Auto · optimised" (the state) |
| Auto layout (button); This system: 1 table · auto layout, manual layout | The **Layout** cell: **Auto**, **Selected**, **Manual** (with a lock), "10 of 11 panels placed", "Table 2 does not fit", "No table placed"; **Options** |
| Manual layout? Auto layout, Keep the manual layout | None. Only: "Release Table 1?", "Table 1 is locked with 8 panels. This size takes 4 panels.", **Release and lay out**, Cancel |
| Sets (cell and sheet); Automatic | **Layout options**: Current, Alternatives, Auto, "2 tables · 8 + 4 panels", "1 table · 12 panels (8 + 4)", "Shadow-free, 21 Dec", "2 panels shaded, 21 Dec", "1 empty slot · 10 columns · 233 kg steel" |
| Other (chip), System size (a list of In kW, Number of panels) | **Compare**: **Size comparison**, "Does not fit · space for 10 of 14 panels", **Custom size**: kW, Number of panels |
| 2 kW ... 10 kW, Maximum (chips) | **System size, kW**: 2 3 4 5 6 8 10 **Max**; "System size · 5.8 kW · 10 panels" for a custom size |
| Fit check; Empty roof, Beside the table placed; Facing 180° S | **Sizes that fit** (the link), **Table sizes that fit** (the sheet); With the tables placed, Empty roof; **Azimuth 180° S**; "Fits · margin 650 × 1,800" |
| Add table, In the best free place | **Add table** (the last row of the tables) |
| places | **slots**: "3 of 4", "8 of 8 slots", "1 empty slot" |
| Structure and Structure type (two cells); Steel | **Structure** (one cell: the type, "Prefabricated kit" under it) |
| Facing (cell) | **Orientation**: Parallel to walls, True south, "Azimuth 180°" |
| Wall gap | **Parapet clearance**: "This plan", "Default" |
| kW (the result) | **kWp**, two decimals |
| Units a year* (a table's head, on the boards) | **Generation\*** as a head; "units a year*" under a number |
| Finding the best position; Placing the panels | **Optimising position**; **Calculating layout**; "Calculating layout options", "Calculating size comparison", "Calculating alternatives" |
| Only 10 of 14 panels fit with the kit tables. (a message) | "10 of 14 panels placed" (the Layout cell) |
| Surroundings not entered: ... (a gold note) | The row **Surroundings**: "Not entered · open site assumed", **Enter** |
| Tap a panel to take it off. Tap + on an empty place to put a panel there. | "Tap a panel to remove it. Tap + on an empty slot to add one." |
| Hold the table and slide to move it. The round handle turns it. | "Press and hold to move. Drag the handle to rotate." |
| Undo brings it back; Use Undo to restore | "Undo to restore." |
| Units, lowest month to best month; Best months; Lowest months | Monthly generation, minimum to maximum; **Peak months**; **Minimum months** |
| On the view; Sun map; Shade zone | **View layers**; **Irradiance map**; **Shadow area** |
| 30° high · 144° SE | "30° elevation · azimuth 144° SE" |
| This day · 21 Dec, 9 am to 3 pm | "21 Dec, 9 am to 3 pm" |
| Shade free; Panels that get shade; No panel in shade | **Shadow-free period**; **Panels shaded**; "No panels shaded" |
| Average day in December* | "Average daily generation, December*" |
| The year; Month by month*; Lowest ..., best ... | **Annual**; **Monthly generation\***; "Minimum ..., maximum ..." |
| Shade by object; Nothing shades the panels; A thin shadow line | **Shading by obstruction**; "No shading"; "Thin shadow line" |
| What if a neighbour builds a floor | **Scenario: neighbouring building one floor higher** |
| The shade is being counted. Try again in a moment. | "Shadow analysis in progress." |
| of the year's units | "of annual generation" |

New words: **Position** (a table's card: "Auto · optimised", "Manual · placed manually", "Locked · own settings",
"Does not fit"), **Unlock**, **Set 5.8 kW**, "shadow-free alternative", "1 table locked", "1 more shaded, 21 Dec",
**Design parameters**, "*Estimate".
Not on a screen: Auto layout, Best position, Fit check, Sets, Other, Wall gap, Facing (as a label), places, manual
layout, best free place, Sun map, Shade zone, What if.

### 6.17.1 (the eighth paper, sections 2 and 6: every text of the app against the standard)

The whole list, text by text: `words-6.17.1.md` and `words-6.17.1-2.md` (494 texts). The terms that changed:

| Was | Now |
|---|---|
| Stands on; Lift; Lift above what it stands on | **Mounted on**; **Mounting** (the section); **Height above base** |
| Keep free (the kind and its area) | **Keep-out area** |
| Make a copy; Copy | **Duplicate** (a plan, an object, a table) |
| Turn; Turned; the round knob | **Rotate**; **Rotation**; the rotation handle |
| Faces, Facing, Tilt and facing, Panel facing (a table) | **Azimuth**, **Tilt and azimuth** |
| Before you share; numbers not measured | **Pre-share check**; **measurements pending** |
| To put right; Yes, put them back | **Issues to resolve**; **Restore defaults** |
| Empty places on a set; Wall gap | **Empty slots on a table**; **Parapet clearance** |
| Hold it to move it | "Press and hold to move" |
| is in the way; stands N mm past wall; where it opens | "obstructs"; "extends N mm beyond wall"; "swing area" |
| can put N panels in shade on 21 December | "may shade N panels on 21 December" |
| From the front; From the front, at an angle; From the side; From the back (the PDF's views) | Front view; Front view, oblique; Side view; Rear view |
| Making the video; Make again | Rendering video; Render again |
| The view's round buttons (no names) | **3D**, **Plan**, **Structure**, **Irradiance**; the pad: Rotate view |

Verbs on a screen: **enter** (not type), **select** (not pick), **calculated** (not worked out), **rotate** (not turn),
**move** (not slide), **restore** (not bring back). No "the app", "we", "you", "by hand", "by itself" on a screen.
Kept: **Make** as the trade's noun (Makes, wattages and sizes), **House facing**, "Sets joined by their purlins",
"Wall 1 · faces S". The words test (`test/words171.test.js`) holds the list of what is not for a screen: a phrase he
finds wrong is added there, and the test then finds every place.
Not in this pass: the Electrical layout; How to use, the worked examples and the sample designs (6.17.3).

### 6.17.2 (Models 1)

New on the house's card: **Wall colour** (Cream, White, Light yellow, Peach, Grey: "Appearance in the 3D view, the
PDF and the video. Display only.") and **Adjoining road** ("Wall 1", "Walls 1, 2", "None"; the sheet: "Walls with a
road alongside. Shown in the 3D view; no effect on shading."). Quick start's question is as it was: "Wall 1 · S
(front): adjoining site", Open plot, Road, Building.

### 6.17.3 (Training; the ninth paper, section 5)

**Training** (Home's menu and a plan's menu: "Sample plans and guides"), **Sample plans**, **Guides**; the levels
**Basic**, **Intermediate**, **Advanced**. A plan opened: the top bar "Sample plan · Not saved"; its sheet the
**brief** with **Site**, **Design**, **Exercises** ("1 of 2 done"), **Duplicate as a new plan**, **View the plan**; in
its menu **Brief** ("Site, design and exercises"). Back: "Press Back again to close the sample plan."

Rows of the brief: Roof, Part floor, Roof edge, House facing ("180° S · road at wall 1"), Rooftop objects, Existing
panels, Surroundings ("Neighbour G+3, Neighbour G+1 × 2"), System ("6 panels · 3.48 kW"), Generation*, Solar access,
Panels shaded, 21 Dec ("None").

The guides: First design, step by step; Site measurement; Building orientation; Layout and fit; Shadow analysis; 3D
view; at the foot of each **All guides**. A guide names a screen by the name the screen carries, in bold: **Auto
layout**, **Options**, **Compare**, **Sizes that fit**, **Optimise**, **Increase column height**, **Panels on top**,
**Keep-out area**, **Pre-share check**, **Pending measurements**, **Annual shade analysis**, **Irradiance**.

Not on a screen any more: How to use, Sample site, Sample designs, Sample, Worked example, "Open this example", "Save
as a new plan" (it is Duplicate as a new plan), "Question and result".

### 6.17.4 (the larger 3D view and the measurement run; the eighth paper, 5 C and D)

| On the screen | Where | Not |
|---|---|---|
| **Start · 23 measurements** | To measure | Begin, Go, Measure all |
| **Skip**, **Next**, **Done** | The pad of a run. Next carries the name of the number that follows | Continue, Later, Finish |
| "2 of 23 · not measured, ±1,000 mm" | The pad's line in a run: its place, how the number stands now | Step 2, Question 2 |
| "3 measurements entered, 1 skipped." "None pending." | The message at the end of a run | Saved, All done |
| **Floor 3,200** | Beside the chips of the floors: the floor height, a tap changes it | Floor height 3,200 Change (the line of a pad that has no chips in a row) |
| **00** | A key of the pad, for mm and whole numbers | |
| Collapse, Expand | The name of the tray's handle for a screen reader | Lower the panel, Raise the panel (the notes' words) |
| "*Estimate" | On the handle's line, over the results | |

The names of a run's numbers are To measure's: "Height of Neighbour 2", "Gap from Neighbour 2 to the house", "Parapet
height of the house", "From wall 3 to the mumty", "Length of AC 2", "Diameter of the tank 1,000 L", "Distance of the
tree", "Direction of the tree". The pad of a height that stands alone is named the same way now ("Height of Neighbour
2", not "Height of the neighbour 2").

### 6.17.5 (Home by today's visits; the eighth paper, 5 E)

| On the screen | Where | Not |
|---|---|---|
| **Site visits today** | Home, the first group, with the day at its right ("Wed, 23 Dec") | Today's leads, Your visits |
| **Start plan**, **Open plan** | A visit's button | New plan, Continue, Resume |
| "AG1050 · Sikandra · Survey" | A visit asked of this person as a survey | Survey lead |
| "Offline. Site visits as of 23 Dec, 9:12 am." | Under the visits, with no network | No internet, Could not load |
| **Plans by lead**, **Plans** with "4 on this phone" | The head of the plans | Plans on this phone (as a head) |
| **Draft** "9 pending", **Ready**, **Shared** "21 Dec" | A plan's status on Home | Measured (6.15.1 to 6.17.4), Incomplete, Done, Sent |
| **Pending setup** "2 items" | App settings, first group | To do, Setup incomplete |
| "Supplier values in use. Company values not confirmed." | Pending setup, Column spacing | Default values, Please confirm |
| "Not set. Required for the design link." | Pending setup, Design page address | Missing |
| **Confirm ASK's values**, "Column spacing confirmed." | The Column spacing page | Accept, OK |


## 6.18.0: structures by their height

| Use | Not | Where |
|---|---|---|
| ASK 6 × 8 ft · HDG, ASK 6 × 8 ft · ZAM | ASK 150 Hot dip, ASK 160 ZAM | The name of a type: the supplier, the height (front × rear column, in feet), the coating |
| HDG | HDGI, Hot dip (in a name) | The coating in a type's name. A part's coating stays "Hot dip" |
| Site-cut 6 × 8 ft | Raised 6 × 8, Low 1 × 3, Site-cut, raised | A site-cut structure, by its height |
| Elevated, Low, Site-cut | Raised, Prefabricated kits | The groups of structures (Elevated: the front column 1,500 mm and more) |
| In stock, To order, Not offered | Available, Enabled, Off | Availability of a type, a site-cut size, the column extension |
| Availability | Stock status | The row and the sheet's title |
| Column extension | Column height adjustment, raised columns, raise by 900 mm | Columns longer than the kit's, for a plan or one table: "Column extension +900 mm" |
| Kit columns | Standard, Standard columns | The columns as the kit has them |
| Column section C 150×60×15×2 | Column C 150... | On a structure's row |
| Columns 1,800 / 2,400 mm | 1,800 front, 2,400 rear (on a structure's row) | The two column lengths of a structure |
| Existing · 6 panels | Existing panels (as a tag) | The tag of an existing table in the Plan view and its row on the PDF's roof page. "Existing panels" stays the name of the object |
| ASK prefabricated kit, elevated, 6 × 8 ft, hot-dip galvanised | Prefab kit, ASK 150 Hot dip | The structure in a document |

## 6.18.1: Home and motion

| Use | Not | Where |
|---|---|---|
| Good morning, Good afternoon, Good evening, with the first name | Welcome, Welcome back, Hello | The greeting |
| Today | Site visits today (as a head) | The head of today's visits; the count beside it: "2 site visits" |
| Plans | Plans by lead, Plans not linked to a lead, My plans, Your plans | The one list |
| All, Draft, Ready, Shared, Not linked | Pending, Done, Unlinked | The filters, each with its count |
| Search plans | Search, Find a plan | The search field |
| No matching plans | Nothing here, No results | The search or the filter finds none |
| 2 plans | 2 designs | A lead's row |
| New plan for this lead | Add plan | Under a lead's plans |
| Sun today · Agra; Altitude now 31°; Below the horizon | Sun position, Elevation | The sun's card |
| Sunrise, Solar noon, Sunset | Dawn, Midday, Dusk | Its three times |
| Synced, Sync pending, Sync failed | Saved to cloud, Uploading | The sync state in the head |
| Log out | Sign out | The menu |
| Rendering the model; Calculating annual shade; Composing pages · 3 of 12; Design document ready | Preparing, Loading, Please wait, Almost there | The stages of the design document |
| Rendering video; Adding music; Encoding video | Making your video | The stages of the video |

## 6.18.2: objects and Mounting

| On the screen | Not | Where |
|---|---|---|
| Rooftop structures; Rooftop services; Use of the roof | On the roof, Roof items, Stuff on the roof | The heads of the Add sheet |
| Desert cooler; Vent pipe; Antenna mast; Pipe run; Rainwater outlet; Column stub; Walkway; Lift room; Masonry tank; Overhead power line | Cooler box, Chimney pipe, TV antenna, Water pipe, Drain, Pillar stub, Path, Lift machine room, Cement tank, Electric wire | The kinds |
| Planters | Pots, Flower pots | The kind named Pots before |
| Mounting: On the roof, On the parapet, On a wall face | Placement, Sits on, Fixed to | The row on the card of an AC unit, a cooler, a dish, a mast |
| On the slab; Wall 2 · 900 mm; Wall 2 · outside face | On the floor, On top of the wall, Hanging | Under each choice |
| Parapet of wall 2 of the house | on House (parapet) | The card's head |
| From the corner; Height above ground; Depth | Offset, Height from floor, Thickness | The cells of a thing on the parapet or on a wall face |
| Civil block clearance 300 mm | Keep away, Safe gap | A rainwater outlet's card |
| Line: Voltage, Conductor height, Statutory clearance | Wire height, Safe distance, Legal gap | A power line's card |
| Up to 650 V; 11 kV; 33 kV; 66 kV; 132 kV; Horizontal clearance 1,200 mm | LT, HT, Low tension | The voltages to choose (the short "LT" is used only inside a fit's reason) |
| 1,200 mm horizontal | 1.2 m gap | The clearance on the card |
| Under the 11 kV line: no structure under an overhead line; 800 mm beside the LT line: 1,200 mm needed | Too close to the wire, Danger | Why a table does not fit |
| Front block 1 is 100 mm from the rainwater outlet: 300 mm needed | Block near drain | Why a table does not fit |
| Distance of the overhead power line from the house | Wire distance | To measure |

### Build 159 of 6.18.2: the share and its message

| On the screen | Not | Where |
|---|---|---|
| Send message · Sent with the design | Add text, Caption, Include message | The switch on the Share sheet and the Video sheet |
| Design queries · Contact name, Role, Contact phone | Message contact, Sender details, Who to call | App settings, Company |
| Share video · Step 2 of 2. The video is sent as a second message, after the design PDF. | Now send the video | The sheet after the PDF went |
| Sent one after the other: the PDF, then the video. | Both in one message, Two messages | Share, Design PDF and video |

The message to the client itself is not a screen: it addresses the client ("your"), carries emoji and one
exclamation mark, as the messages he pasted do. The words test leaves its lines out by name (`OWN`).

### 6.18.2, build 161

| Say | Not | Where |
|---|---|---|
| Send message · Step 2 of 2. The message is sent after the design PDF. | Now send the text, Caption | The sheet after the PDF went alone |
| Share video · Step 2 of 2. The video is sent after the design PDF. | (as before, shorter) | The sheet after the PDF went, with the video to follow |
| Render again | Refresh, Rebuild, Regenerate | The design document's bar; the Video sheet |
| 12 pages · rendered 24 Dec, 10:12 am. Review, then share. | Cached, Saved copy | The note of a document opened from its kept pages |
| Plan changed since the last video · Video settings changed · Video file no longer on this phone | Outdated, Stale | While a video is made again |
| Videos and design PDFs · Rendered files on this phone, and their deletion | Clear cache, Purge, Clean up | App settings, Device |
| Shared files · Held on this phone for sharing | In the app, App storage | That sheet |
| Backup folder · Design documents · Pages kept for reopening | Cache | That sheet |
| Delete videos and design PDFs · Plans are not deleted. | Purge, Plans stay | The button and its question |
| Hot-dip galvanised, elevated, 6 × 8 ft · ZAM coated, elevated, 6 × 8 ft | ASK, the supplier's name | The video's structure card |

### 6.19.0, build 162: the view, the customer's chat

| Say | Not | Where |
|---|---|---|
| Send to Divesh Gupta · WhatsApp · 98765 43210 | Chat with, WhatsApp this person | Share, over the four outputs; the two share sheets |
| Mobile number not entered · Required for the WhatsApp chat | Add a number to send | The same row without a number |
| Mobile number not valid | Wrong number | The same row with a number that is none |
| Send from the share sheet · WhatsApp is not installed on this phone | No WhatsApp | The same row on a phone without WhatsApp |
| Send to · Another contact · Share sheet of this phone: any contact, email, Drive | Other app, More | The choice behind the row |
| Change mobile number · Customer's mobile · WhatsApp number of the customer. Saved in this plan. | Edit phone | The number's sheet |
| Message, Design PDF, 3D video: Opened in WhatsApp, Next | Sent, Done (the app does not know it) | The steps of a share |
| Send design PDF · Send video · Send image · Opening WhatsApp… | Continue, Go on | The button of the next step |
| Collapse view options · Expand view options | Hide, Show | The bar of the view, for a screen reader; on the screen an arrow |
| 2 panels shaded, 21 Dec · Shadow-free 9 am to 3 pm, 21 Dec · Surroundings not entered | (as before) | The line the shading mark opens |
| All measurements complete. The design PDF carries no Draft mark. | ... and the message carry no Draft line | Pre-share check |

The message to the client (exempt from the standard, `OWN` in the words test): "Your rooftop solar design is ready! 📐",
"Your rooftop solar design in 3D is ready! 🎥", "Your revised solar design is ready! 📐", "Your rooftop solar design in
brief: 📐", "Please review it and share your confirmation."; one sign for a kind of line, always the same: ☀️ no shade,
⛅ shade, 📄 document, 🎥 video, ⚡ system, 🏗️ structure, 📏 a measurement, 💡 generation, 🔌 inverter, 👷 survey.

**6.19.1** (build 163):

| On the screen | Not | Where |
|---|---|---|
| Good morning, Shravan · Happy New Year · Happy Republic Day · Happy Independence Day · Happy Diwali · Merry Christmas | Welcome back, Hi | The greeting |
| First site visit at 11:30 am · Next site visit at 2 pm · No more site visits today · No site visits today | You have 2 visits | The line under it |
| 2 designs ready to share · 1 draft with measurements pending | To do | The same line without visits |
| 3:13 pm · 24° | | The hour and the sun's altitude under a finger |
| Opening plan · Opening sample plan · Loading plan · Loading lead · Restoring plans | Please wait, Hang on | A scene over a screen |
| Calculating layout · Optimising position · Calculating annual shade · Calculating shade · Calculating | Working on it, "…" | The small loader before a line |
| Logging in · Opening WhatsApp · Downloading 2 of 5 | | A button whose work runs |
| Rendering · Page 3 of 12 · Rendering video · Adding music | Preparing the pages… | The design document, the video |

No dots after a line of work: the loader says that it runs.

**6.19.2** (build 165):

| On the screen | Not | Where |
|---|---|---|
| First Light · First Light · Piano and strings · Brand New Beginning · Öman · No music | Our song, Track 1 | App settings, Video music |
| Composed for this video, a part for each sequence · The same composition without percussion · Epidemic Sound · A silent video | | Under them |
**6.20.0** (build 166), in the app:

| On the screen | Not | Where |
|---|---|---|
| Design link | Web link, Share online, Magic link | The first row under the customer on Share; App settings, Documents |
| Send · Send Design 2 · Send reminder · Send again | Share now, Push | Its button |
| 3D design page with approval · Design 1 sent 4:12 pm, not opened · Opened twice, last 4:12 pm · Open on the customer's screen now | Seen, He looked at it | Its line |
| Change requested · Approved · Changed after approval · Plan changed since Design 1 | Rejected, Not OK | Its state, the statuses on Home |
| Preview · Copy link · QR code · Show the spot · Mark as done · Reopen | See it, Where? | The sheet Design link |
| Record approval: Sign on this phone · On paper · On WhatsApp; Withdraw the approval; Send to the customer (the signed record) | He said yes | |
| Switch the link off · on | Delete, Kill | |
| Customer responses | News, Notifications | Home |
| Viewing now · Opened · Approved | Online | The status of a plan |
| Save for the team · Set by Shravan for every phone of the team | Sync settings | The address of the page |
| structure 9 × 11 ft · 6 × 8 ft kit, columns +900 mm | ASK 6 × 8 ft for raised columns | The structure in every list and text |

On the customer's page, which speaks to him ("you", "please" are right there):

| On the page | Not |
|---|---|
| Rooftop solar design · Design 2 · Draft | Your amazing solar journey |
| Play tour · 3D view · Full view | Explore, Discover |
| Position on the roof · Raised structure · Sun and shade · Sunlight on the roof · Generation · Equipment · Next steps | Why choose us |
| Units a year*, with "*Indicative estimate, not a guarantee" | You will save |
| Approve design · Request a change · Show the spot on the roof · Ask a question on WhatsApp | I accept, Contact us |
| Design approved · Change requested · This design was revised · A newer design is available | Thank you!!! |

The message with the link (exempt from the standard, `OWN` in the words test): "Your rooftop solar design is ready! 📐",
"🏠 See your roof in 3D:", the shade in one line, "Please review it. You can approve it or ask for a change on the same page."
With a record signed at the visit: "Thank you for approving your rooftop solar design. ✅", the design, its code, the day.

# SuryaX handover: section 12 (3 of 3), the two runs of builds (6.17.x, 6.18.x): where each stands, and his test of each build

Part of the handover in `docs/handover/`. `CLAUDE.md` is read first and holds the map of all the files and how
to keep them. Kept in the STG project as `claude/roof-planner-handover-next-3.md`. Started with 6.17.1, taken out of
`next.md`: this file changes with every build of the run and is copied to the STG project after each; `next.md`
(what is not built yet, in the order planned) is copied once, at the end of the run.

## 6.21.0, builds 178 and 180: the look of the 3D view, his messages of 25 Dec, 19:23, and 26 Dec, 11:13 and 12:42

As built: `app-look.md`. The rounds and what the judges said: `docs/look/rounds.md`. Before, now and his website beside each other, with the accuracy report: Claude artifact
"SuryaX 3D look, build 180", https://claude.ai/artifact/5rXfBedzwXAsZ38n98CKgz. Open points 579 to 592. Nothing of the screens, the sizes, the names or the count of the shade changed.

### His test of build 180

1. **Does it turn as smoothly as build 167?** A plan with neighbours, trees and two tables, on his phone and on the team's oldest one: turn, tilt, pinch, drag a table. Which phones are they (579)? If
   the old one is slow: App settings, 3D quality, Fast (plain crowns, no wiring, no view at rest).
2. **Let go of the view for a second**: the shadows go soft and the thin lines calm. Does the picture stay in its place, or does it seem to jump?
3. **Open a plan**: how long until the light on walls and under the table stands (it is counted once for each site)? And first of all: does a plan open at all on every phone of the team? If the app goes down at the first one, it opens at the second start with a
   flatter shade (589): then the phone's name, please.
4. **From 7:00 to 18:30 on the Sun tab**, 21 December: noon as on the website, gold at 16:45, blue after sunset, lamps in the rooms. Too much anywhere?
5. **Under the table and at a column**, close by: is it their steel? The two cables on the back purlin and the conduit down the column are drawn by a rule (580): right, or away with them?
6. **Our house**: windows, front door and step stand by a rule too (581). Would a customer say "that is not my door"? Then a tick to leave them away is the next small thing.
7. **The customer's page** (Preview; opened and closed twice: 592) and **the design PDF** of the same plan: the same look, on paper white behind it. How many seconds does the PDF take on the oldest phone?
8. **What is still ugly in his eyes**, with a screenshot: the judges are done, his eye is the last one.

### What was checked for builds 178 and 180, and what was not

| Checked | How | Result |
| --- | --- | --- |
| Every size of 13 plans, build 167 against 6.21.0, the same tables in both | `tools/look/dims.js`, `dims-check.py` (`TD`) | 11,730 numbers, 0 different; every panel drawn 0.0 mm from the plan. Laid out anew, Auto puts one table of two sample plans 13 and 325 mm elsewhere: places of equal sun, chosen by the more exact sun |
| The sun against NREL's algorithm | `sun-times.js`, `sun-check.py` | 13,259 moments of 2026: at most 0.0005 degrees (it was 0.015) |
| The shadow of a 3 m post as drawn, at rest and moving | `shadow.js`, `shadow-check.py` | 1 to 9 mm on shadows up to 3.8 m, 12 to 31 mm on those of 10.5 m (build 167: 10 to 42 and 64 to 80); the direction within 0.06 degrees |
| What a turn of the view costs the chip | `measure.js` of the bench, a page as big as his phone | Draws 116 to 69 and 289 to 125, texture reads 13 to 1.2 and 27 to 3.4 million a frame; a build after a change 36 and 54 ms of JavaScript here (20 and 39 before) |
| The engine and the words | 240 tests | All pass |
| Every screen by finger | 1036 checks in a phone-size Chrome | All pass |
| On Android | The emulator with both of its graphics back ends, before the release; then its pictures of every screen | Build 170 took it down with the first house: two shaders written another way, the same picture to the last point. Builds 176 and 177 were held back by a fault of the emulator's own with Preview (592); the app's own view rests under the customer's page since. It opens and draws on both. The pictures of build 180 (88 screens, the short video by the phone's own encoder, the self test): each looked at, none wrong, no error in the log. Two screens are missing (Irradiance map with a table selected, Size comparison): there the emulator itself ended (`traps-2.md`), and what came after shows the way without the light of the sky (589), whole |
| The shade of a roof between tall houses | The sample site from above at 10 am against Blender, sixteen places | 22 of 255 too dark in the mean before (53 at the most), 8 now (24) |
| The design PDF, the customer's page, the pictures of the kinds | Looked at, page by page | As the 3D view |

**Not checked**: a real phone: how it turns there, how long the first plan after the update takes (the chip makes more drawing programs than before, once), how the view at rest looks on its screen, how long the design PDF takes (on a computer without a graphics chip 68 s, 89 in build 178, 18 in build 167: there the chip's work is done by the processor). An iPhone with the customer's page.

## 6.20.0, build 167: the design link, his message of 25 Dec, 12:37

As built: `app-link.md`. The process and what is best to send: `docs/design-link-solution.md`. Open points 559 to 578.

### Before his test: the address of the page

Arka's test database has the design link since 25 Dec, 17:59 (562). What is left is his:

**The address of the page** (576): in Cloudflare, Workers, `suryax-design`: the `workers.dev` address. Opened with `/setup` behind it,
every row is green. Then in SuryaX: App settings, Documents, Design link, the address, Save for the team. Typed by him it is
on every phone of the team.

### His test of build 167

1. **A plan with his own number on its lead** (links are for testing: 563): Share, Design link, Send. One message in the chat, with
   a card (picture, name). Does it read well (`R.shareText`)?
2. **Open the link on another phone**, not on the one SuryaX is on (565): how many seconds until the roof stands (564)? Scroll
   slowly to the end: does the camera go with the finger, is anything jerky? Play tour. Full view: turn, tilt, the four
   standpoints, the sun by finger.
3. **Is it the look he wants**: the typeface, the pictures, the length? What would he leave out?
4. **On his phone**: "Design opened" from Arka; on the plan: Opened once, the time, the parts; on Home: Customer responses.
5. **Request a change** on the other phone, with the spot shown on the roof. In SuryaX: Show the spot. Move the panels, Send
   Design 2 with a line on what changed. The old link names Design 2; Design 2 says what changed.
6. **Approve** with a name and a signature. The picture that is downloaded; Home: Approved; the design PDF: the code on page 1,
   the approval on the last page.
7. **At the visit**: Preview, Approve on his own phone, signed there, **Send to the
   customer**. Then Withdraw the approval; Record approval, On paper.
8. **Without a network**: Preview opens; Send says that it needs the network.
9. **His word on**: the days of the next steps (559), approval before the booking (560), a draft that can be approved (561), how
   often Arka rings (566), Hindi (568), his own address before customers have links (569).

### What was checked for build 167, and what was not

| Checked | Where | Result |
| --- | --- | --- |
| The engine and the words | 239 tests, here and on GitHub | All pass |
| Every screen by finger, the customer's page with it | 1021 checks in a phone-size Chrome, here and on GitHub (run 67) | All pass |
| The phone app itself | An Android 14 emulator, 80 screens and a short video (run 68) | All stand. The Preview of the customer's page is ready 37 s after the start of the app there, where the 3D is drawn without a graphics chip |
| Arka's side | 1329 database tests, then applied to `arka-test` (17:59) | All pass |
| The page as Cloudflare serves it | `wrangler dev` here, the same files as on the web | Opens, approves, takes a change; 372 KB at the first opening, 35 to 60 KB for a design |

**Not checked**: a real phone; an iPhone; the page at its own address on the web (576); a link made by the app in the real Arka and
opened by somebody else. That is his test above, and points 1, 2 and 4 of it are the ones that matter first.

## 6.19.2, build 165: the music of the video

As built: `app-view.md`, the section 6.19.2. Open points 556 to 558.

### His test of the music, in build 165

1. **App settings, Design PDF and video, Video music**: listen to First Light and to its quiet version, on the phone's own
   speaker and with earphones. Which one? Is anything in it wrong to the ear: the tune, the beat, too full, too loud (556)?
2. **Make a video of a real plan**: does the music fall in with the pictures: the change to the structure, the sun at noon,
   the last card?
3. **Send it on WhatsApp** and play it there: the sound whole to its end?
4. With his yes: **Brand New Beginning is taken out** of the app and the repository (557).

## 6.19.1, build 163: his messages of 25 Dec, 01:26 and 02:19, built at once

As built: `app-view.md`, the section 6.19.1. Open points 544 to 555. After it, on his word of 25 Dec, 02:02: **the music of the
video** (6.19.2). Then, on his word: the design link (6.15.2), once his Cloudflare page stands.

**Builds 163 and 164 were not released**: in 163 two checks on the build machine looked before the login had gone over into Home
(the check was wrong, not the app: `traps-2.md`); 164 was ended after five minutes for a last correction of the greeting.
Everything of both is in build 165: he tests all of it with that one.

### His test of 6.19.1, in build 165

1. **Close the app fully, then tap its icon.** The sun stands in the middle of the screen from the tap on, rises into the
   logo over the roofs, the view draws back into the card of the greeting. Is there a jump or an empty moment between the
   phone's own start screen and the app (548)? Does anything stutter, on his phone and on the team's oldest (549)? Too long
   for every day (550)?
2. **The greeting** in the morning, at noon, in the evening, at night: the sky, the roofs and the sun of the hour, the
   typeface (544), the line under it and the marks on the path: today's site visits (545).
3. **A finger on the sun, moved sideways** (553).
4. **Which days should have a greeting of their own?** Now: New Year, 26 January, 15 August, Diwali, Christmas, each with
   something on the roofs (547).
5. **Log out and in again**: the button, the sun, the card that grows (554). Once with a wrong password.
6. **Open a plan, share a design document, make a video, open Size comparison**, Select lead and Plans in Arka on a slow
   network: a movement of its own for each kind of work, does the small house run smoothly while the phone works (555)?
7. **The plans on Home**: names whole, the status on the line under them (552).
8. **The design document** on its light ground and **the video's screen** with the sun going over the small house (551).

**What was checked for build 165, and what was not** (25 Dec). On the build machine (run 65 of the workflow): the 223 engine
tests, the 962 finger checks at the first try, the phone app's Java compiled, the release made. The emulator (Android 14),
all 86 pictures and the two films of a start read: no error in `app-messages.txt`, no crash, the self test passes. **The
start**: the sun of the phone's start screen and the sun of the page stand at the same place, nothing empty between the two;
the scene fills the screen to both edges, the three buttons light on the dark ground, and draws back into the card of the
login. **The video check**: made by the phone's own encoder with First Light under it (AAC, 44,100 a second, stereo, -16.5 dB
in the mean, no silence). **Not checked**: anything on a real phone. The emulator has no graphics chip and shows about five
pictures a second there, so how smooth it is cannot be read from it (549, 555); the start screens of Xiaomi, Realme, Oppo
(548); the music by an ear (556); a login with a real account, and the greeting with real visits.

## 6.19.0, build 162: his message of 24 Dec, 22:08, built at once

**His word on it, 25 Dec, 01:26: "everything is working great".** Not answered yet: two presses of Send or three (535), whether
the client's PDF drops the name ASK (532).

As built: `app-view.md`. Open points 534 to 543.

### His test of build 162

1. **One finger on the view**, first at the standard angle, then after two fingers tilted it low, then level: the view moves
   with the finger and the house stays as big. Is there an angle at which it still zooms?
2. **Two fingers up and down**: tilt. **Two fingers left and right**: the view goes round the house (new). The house keeps
   its place. **A pinch**, a **twist**, a **double tap** as before. How does it feel on the oldest phone of the team
   (539)?
3. **Move a thing from a low angle** (a tank, a table): it goes as far as the finger.
4. **Lower the tray** (the full view): the bar 3D, Plan, Structure, Irradiance is a small tab at the right edge. Tap it:
   the bar. Move the view: folded again. In the half view the arrow at its foot folds it (540).
5. **Build and Solar with the tray raised**: the shading result is a round mark, a tick or a sign with the number of panels
   shaded. Tap it: the line. Move something so that the result turns: the line comes by itself for a moment (541).
6. **Share, on a plan with the client's mobile number**: "Send to <name>, WhatsApp". **Design PDF**: WhatsApp opens the chat
   of that number with the message typed: Send, back; WhatsApp opens again with the PDF. **Does the PDF open in that
   chat, or does WhatsApp ask for a contact?** Try a number that is in the contacts and one that is not (534).
7. **Design PDF and video**: message, PDF, video: three presses of Send. Is that right, or rather the PDF and then the video
   with the message on it, two presses (535)?
8. **The message**: the signs, the order, the words. No word of the lightning arrester while its shadow is very small
   (537). **Message** alone (the figures) has the same form.
9. **Send to**: WhatsApp Business where it is on the phone, Another contact, Change mobile number.

**What was checked for build 162, and what was not** (24 and 25 Dec). On the build machine (run 62 of the workflow): the 212
engine tests, the 930 finger checks at the first try, the phone app's Java compiled, the release made. The emulator's
pictures of that run were read: no error in `app-messages.txt`, no crash in `phone-log.txt`, the self test passes, the
video check made a video with the phone's own encoder; the tab of the view bar in the full view (66, 67), the shading mark
in every tab of the half view, the row of Share (75). The chat's functions of the phone app answer there
(`ROOFAPP chatprobe {"apps":"","write":true,"text":false,"file":false}`): no WhatsApp on it, so nothing opens. The gestures
were measured here with touches sent to the page (`app-view.md`, the table), not with fingers. **Not tried on any phone**:
WhatsApp itself: the chat of a number by the link, a file straight to that chat (534), the next step by itself on the
return; and how the gestures feel.

## The eleventh paper: built in one run on his word of 23 Dec, 14:40

**The run is complete: 6.18.2, build 158, is its last build (157 was released an hour before it and differs only in how the pictures of the objects are drawn; 154, 155 and 156 failed checks on the build machine and were not released).** **Build 161 (24 Dec) is his test of build 160, built at once** (the message as a share of its own, the kept design document, files deleted with their plan: his test of it below). **Build 160 (24 Dec) is his first feedback on the run, built at once**: the share of the PDF and the video, the message, the switch Send message, room at 360 px (his test of it below). It was written as build 159, which failed one check on the build machine and was not released (the room of one label, drawn wider there: `traps-2.md`); 160 differs by the width of the columns of the Solar tab's strip and by that check. 6.18.3 is not built in this thread: on 24 Dec, 03:28, he asked for it with two things more (accounts from the Owner's login, a plan limit); it waits for Arka's change and his answers (520 to 523).

Three builds in order, each tested and released by itself (`decisions-3.md`, 23 Dec, 14:40; `docs/build-notes.md`,
section 10; `docs/home-structures-proposal.md`). No question is asked on the way: an open choice is taken from the
paper and noted in `open-4.md` (from 487) and `open-5.md` (from 501). As built: `app-home.md`.

| Build | What | State |
|---|---|---|
| **6.18.0** | **Structures by their height, existing panels, the tab icons**: "ASK 6 × 8 ft · HDG" and "· ZAM"; Elevated, Low, Site-cut; In stock, To order, Not offered; Solar, Structure as one row a product with its coatings; Column extension; existing panels on the customer's own house as panels, tagged in the Plan view; the icons of the five tabs two-tone | **Built**, build 152 (`app-home.md`) |
| **6.18.1** | **Home and motion**: the greeting, Sun today, Today, Plans with a search and filters and a picture of each plan; the opening on a cold start; the mark of work in progress | **Built**, build 153 (`app-home.md`) |
| **6.18.2** | **Objects and Mounting**: vent pipe or chimney, antenna mast, pipe run, rainwater outlet, column stub, overhead power line, desert cooler, walkway; Lift room and Masonry tank as presets; Mounting on the roof, on the parapet or on a wall face; five groups | **Built**, builds 157 and 158 (154 to 156 were not released; `app-home.md`) |
| **6.18.3** | **The Owner's account**: company settings for the Owner alone, kept in Arka; Team (new account, Active, SuryaX access); a plan limit | Not built: Arka first (477, 520 to 523; `docs/build-notes.md`, 10.4) |

### His test of 6.18.0 (build 152)

1. **The bottom bar**: the icons of Build, Solar, Sun and Share, two-tone. Do they sit right beside the 3D view and
   the green of the selected tab? Share and Electrical were drawn the same way (487).
2. **Solar, Structure**: the row "ASK 6 × 8 ft" with HDG and ZAM on it, In stock; the column extension, To order.
   Is the name right as he says it on site, and "HDG" (476, 488)?
3. **App settings, Structure types**: Elevated with his two types, Site-cut with the five sizes, each Not offered.
   Tap a site-cut size and set it To order: it is then offered in a plan. Is that how he wants to switch a structure
   on (489)?
4. **A plan made before**: its Structure cell reads the new name; nothing says its type was changed.
5. **Training, sample plan Extension of an existing plant** (Advanced): the six existing panels in blue, as panels;
   in Plan they carry "Existing · 6 panels". Is this the difference he meant (491)?
6. **The design PDF** of any plan: the Structure line (492).

### His test of 6.18.1 (build 153)

1. **Open the app from closed**: the logo's sun rises, the logo moves into the head, Home comes in. Is it short
   enough when the app is opened many times a day (498)? A tap ends it.
2. **Home**: the greeting with his name and the day; Sun today (are sunrise and sunset right for Agra today?); Today
   with the visits; Plans.
3. **Plans**: type a name, a lead's code or a phone number in Search plans; tap Draft, Ready, Shared, Not linked.
   A lead with two plans is one row: tap it. Are the filters the right ones, and is one list better than the two
   groups it had (496)?
4. **The pictures of the plans**: they come one by one after Home opens. How long do they take on his phone and on
   the team's oldest, and does Home still move well meanwhile (497)?
5. **The initials at the top right**: the menu, with Log out. The check beside them: Synced.
6. **Share, Design PDF**: the mark while the pages are made (its shape changes with the stage). **Video**: the mark
   beside Rendering video. Does it read as the app working, not as decoration (499)?
7. **Phone settings, Remove animations on**: the app opens at once and nothing moves.

### His test of 6.18.2 (build 158; 157 is the same but for point 9)

1. **Add**: the heads House, Rooftop structures, Rooftop services, Use of the roof, Surroundings, Solar. Is each
   object where he would look for it (508)? Planters in place of Pots.
2. **The new objects**, each added once and looked at in 3D: Desert cooler, Vent pipe, Antenna mast, Pipe run,
   Rainwater outlet, Column stub, Walkway, Lift room, Masonry tank. Are the usual sizes near what he sees on roofs
   in Agra (505), and is anything common still missing?
3. **Mounting**, on the card of an AC unit, a cooler, a dish or a mast: On the roof, On the parapet, On a wall
   face. On the parapet: From the corner. On a wall face: Height above ground. Is this what he meant by "wall which
   can be added on a wall or anywhere" (506, 413)?
4. **Rainwater outlet** beside a civil block: the table does not fit within 300 mm of it, and Auto layout moves
   the table by itself. Is 300 mm his number (504)?
5. **Overhead power line** (Surroundings): it comes along the front of the house, 3 m out. Set its voltage and
   move it to where the line runs on a real site. A table under it, or nearer beside it than 1,200 mm (11 kV:
   1,200; 33 kV: 2,000), does not fit. **The rule and the numbers are from the CEA safety regulations of 2023:
   his electrical contractor to confirm them before the team relies on this (501, 502).**
6. **A long fault** in the 3D view ("... 1,200 mm needed") is read whole now, in three lines.
7. **A plan made before**: nothing changed but the name Planters.
8. **Right after the update, the first plan opened**: the pictures of the Add sheet are made in the first seconds.
   They now wait while a finger is on the screen: does the 3D view answer every tap in that first minute (424)?
9. **The pictures of the Add sheet and of the tiles of Build** (build 158): each shows its object alone. On the build
   machine's emulator a picture carried the ones drawn before it (a vent pipe with a desert cooler behind it). Did
   his phone ever show that, on 6.17.1 to 6.18.2 build 157 (512)?

### His test of build 160 (6.18.2; his feedback of 24 Dec, 02:28 and 03:28; written as build 159)

1. **Share, Design PDF** to a WhatsApp chat: the PDF arrives with the short message under it. Are the words right
   (519), the greeting with "ji" (513)?
2. **App settings, Company, Design queries**: type the contact name, the role (Project Coordinator) and the phone a
   client should call. Until then the message gives the first company phone number (515).
3. **Share, Design PDF and video**: the PDF goes first, with the message. **Back in the app, does the video open in
   WhatsApp by itself?** If the sheet Share video stands instead, its button sends it: tell Claude which happened
   (517). The video arrives as a second message with one line.
4. **Share video** alone (Share, Video): its own message.
5. **The switch Send message** on both sheets: on each time; switched off, the files arrive without a text.
6. **Change the plan and share again**: the message says revised and is shorter (516).
7. **Sun tab, View layers**: two rows of two. **Solar tab**: the heads of the table and the four figures no longer
   touch.

**Asked on 24 Dec, 03:28, not built** (it needs Arka first: `docs/build-notes.md`, 10.4; open points 520 to 524):
company settings for the Owner alone, accounts made, activated and deactivated from the Owner's login, a plan
limit for each person. His answers wanted: 521 (the limit counts what, and what happens at it), 522 (a new account:
SuryaX alone or Arka too), 523 (where Arka's change is planned).

**24 Dec, 10:26: SuryaX Editions** (`open-5.md`, 525): the accounts and the plan limit were for trials of people
outside the company; that part of 6.18.3 waits, and 521 and 522 with it.

### His test of build 161 (6.18.2; his test of build 160 of 24 Dec, 10:41)

1. **Share, Design PDF** to a WhatsApp chat: the PDF arrives alone. Back in the app, **does WhatsApp open again by
   itself for the message?** Pick the client again and send: the text arrives under the PDF. If the sheet Send
   message stands instead, its button sends it: tell Claude which happened (527).
2. **Share, Design PDF and video**: the PDF, then the video with the message under it. Did the video follow by
   itself (527)?
3. **Open the design document again** with nothing changed: it stands at once, with the time it was rendered.
   **Render again** at the top right makes it new. Change the plan: it is rendered again by itself.
4. **Share the video twice** with nothing changed: rendered once. Add a note or tick a measurement: still not
   rendered again. **If a video is rendered again, the screen says why: tell Claude the words** (528).
5. **Delete a plan** that has a video and a PDF: both are gone from Documents/SuryaX too (530).
6. **App settings, Device, Videos and design PDFs**: what the phone holds, and Delete videos and design PDFs. The
   plans stay; the folder's copies go too (531).
7. **The video's structure card**: "Hot-dip galvanised, elevated, 6 × 8 ft" or "ZAM coated, ...". Should the design
   PDF leave ASK out as well (532)?

**What was checked for build 161, and what was not** (24 Dec). On the build machine (run 61 of the workflow): the
209 engine tests, the 884 finger checks at the first try, the phone app's Java compiled, the release made. The
emulator's pictures of that run were read: no error in `app-messages.txt`, no crash in `phone-log.txt`, the self
test passes, the video check made a video with the phone's own encoder (`ROOFAPP videocheck`, 47 frames), the
pictures' check says `"quad":0`, and screen 74 opens Videos and design PDFs with the phone app's own list of files
(`sharedList`; the Backup folder row shows only where the folder is in use). **Not tried on any phone**: WhatsApp
itself, the second share starting by itself (`RoofApp.shareDone`), a text straight to the chosen app
(`shareTextTo`), the deletes on a real folder. His test above is the first.

## The redesign: built in one run on his word of 23 Dec, 03:25 ("build")

**The run is complete: six builds, 6.17.0 to 6.17.5, builds 144 to 151 (145 and 149 each failed one check on the build machine and were not released).** What follows waits
for his tests and his word.

Six builds in order, each tested and released by itself (`decisions-3.md`, 23 Dec; `docs/build-notes.md`, section 9).
No question is asked on the way: an open choice is taken from the papers and noted in `open-4.md`. The papers: the
eighth (`docs/ui-redesign-proposal.md`, boards 1 to 8, agreed on 22 Dec, 23:39), the ninth
(`docs/solar-training-proposal.md`, boards 9 to 13) and the tenth (`docs/models-proposal.md`, boards M1 to M3). The
boards: the canvas "SuryaX UI redesign proposal" (https://claude.ai/artifact/URovDbnJSNmReFJ2keNoHA), `docs/ui-redesign/`,
`docs/models/`.

| Build | What | State |
|---|---|---|
| **6.17.0** | **Layout and the Solar tab**: a table moved manually is locked; one Layout cell; the rule without steel; the tables as a table; Layout options and Size comparison by result; the words of the Solar and Sun tabs | **Built**, build 144 (`app-redesign.md`, `engine-3.md`) |
| **6.17.1** | **The words and the icons** of the whole app: 494 texts against the standard, with a test; Material Symbols Rounded with its licence in App settings, eight trade icons; objects by a picture of their own model; the view's tools as one bar with names | **Built** (`app-redesign.md`; the texts: `words-6.17.1.md`, `words-6.17.1-2.md`) |
| **6.17.2** | **Models 1**: trees with leaves (Normal and Sharp; the plain crown for Fast), palm, water heater, dish, AC guard, street light on a pole, the road with each side's kind kept in the plan, wall colour | **Built**, build 147 (`app-redesign.md`) |
| **6.17.3** | **Training**: nine sample plans in three levels, each opening with its brief and two exercises; six guides; in place of How to use, Sample designs, Worked examples and Sample site. The old examples stay as the plans of the checks. No Practice mode | **Built**, build 148 (`app-redesign.md`, `training-6.17.3.md`) |
| **6.17.4** | **The larger 3D view and the measurement run**: the tray with a handle and two positions (lowered: one line of results in every tab, the view 639 px of 826); the number pad as high as the tray and the tabs, with the dimension drawn on the model; To measure with Start, each number with its place, Skip, Next, Done, a key 00 | **Built**, build 150 (149 was not released; `app-redesign.md`) |
| **6.17.5** | **Home by today's visits**: today's site visits from Arka first, each with Start plan or Open plan; every plan with its status (Draft with its measurements pending, Ready, Shared); App settings with Pending setup first. Company settings from Arka are not built here: the Arka thread | **Built**, build 151 (`app-redesign.md`) |

**Claude's picks where the papers asked him** (each an open point, his to change): the rule and its numbers (379, 401,
402); the names Training, Sample plans, Guides, System size, Orientation, Parapet clearance (382, 387); Material
Symbols Rounded (384); nine sample plans (388); no Practice yet (389); the leafy tree as Normal with the plain one for
Fast (395); Models 1 before Training (400); the old examples kept as the plans of the checks (442); an exercise
ticked when its screen was opened (445); a sample plan as a finished survey (446); what raises a lowered tray (453);
the pad where it differs from board 6 (459, 460); Next keeps the number shown (461); what a site visit of today is
and the three statuses (468, 470).

**After the six**, on his word: 6.15.2 (the design link, after his Cloudflare setup and his yes to pull request 1),
6.16.1 (the design PDF and the approval), Presentation, Models 2.

## 6.17.5: his test (build 151)

Home and the head of App settings. Nothing in a plan works differently.

| Where | What to look for |
|---|---|
| Home, logged in to Arka | **Site visits today** first, with the day: each lead with a visit today and each technical survey asked of him for today, by time. **Whether these are the visits his team means** (open point 468): if a visit is planned in Arka in another way, it is not here. |
| A visit, **Start plan** | The New plan form of that lead, filled from Arka: one tap from Home. |
| A visit of a lead with a plan on the phone | **Open plan**, and the plan's status beside the lead. |
| Home with the network off | The visits still stand, with "Offline. Site visits as of ...". |
| The plans | A count at the head; each plan **Draft** with "9 pending", **Ready**, or **Shared** with the day. Share a design PDF of a plan with nothing pending: it turns Shared; change the plan: Ready again. |
| App settings | **Pending setup** first: Column spacing (the supplier's values, not confirmed) and Design page address (not set). Column spacing has **Confirm ASK's values**: pressed, or a value changed, the row goes. |
| Not there | Company settings from Arka, the same on every phone: the Arka thread (open point 473). |

## 6.17.4: his test (build 150)

The tray can be lowered, the number pad is lower, and To measure runs through its numbers. Nothing is counted
differently.

| Where | What to look for |
|---|---|
| Any plan, the small bar over the tray | A tap lowers the tray to one line (panels, kWp, units a year*, solar access) and the 3D view takes the room; a tap raises it. A drag down or up does the same. The view does not turn: it stays on the roof and settles in the new window. **How this moves on his phone** (open points 457, 458). |
| Lowered, a tap on a table | It is selected and can be moved and rotated with the whole roof in view; the line of results follows when the finger lifts. The bar raised: its card. |
| Lowered, a tab | The tab's tray comes up. Lowered again: the same line in Build, Sun and Share. |
| Any number (a height, a size, a distance) | The pad covers the tray and the tabs only: the model stays in view, with **the dimension being entered drawn on it** and its number as it is typed. A distance from a wall shows that wall with its number. A key **00**. |
| Share, the Pre-share check card, **Start · 23 measurements** | Each pending number opens in turn: its name, "2 of 23 · not measured, ±1,000 mm", **Skip**, **Next** (with the name of the number that follows), **Done**. The view goes to each thing by itself. |
| In a run | Next with nothing typed keeps the number shown as measured (open point 461): if his team should have to type each one, say so. The cross ends the run. At the end: "22 measurements entered, 1 skipped." |
| Build, **Add**, a thing | Its numbers run the same way: "1 of 5", "Length of AC 2". |
| Feet and inches in a run | One key: the feet mark first, then the half inch. |
| Whether the pad's line of words is missed | In a run the pad no longer says "From the inside face of the wall to the nearest side of the mumty."; the drawing on the model says it (open point 460). |

## 6.17.3: his test (build 148)

Training, in place of How to use and Sample site. Nothing else works differently.

| Where | What to look for |
|---|---|
| Home's menu and a plan's menu | **Training**. How to use and Sample site are gone. |
| Training, **Sample plans** | Basic, Intermediate, Advanced: three plans each. Each card has a picture of its own 3D model: **how long the pictures take to appear on his phone** the first time (open point 449). |
| A sample plan | It opens unsaved with its **brief**: Site, Design, Exercises. The numbers under Design equal the card's (unless his App settings differ from the defaults: open point 443). |
| An exercise | It opens its screen; back on the brief (the plan name at the top) it is ticked. |
| **Duplicate as a new plan** | A copy in the plan list, named "Sample plan: ...". |
| The nine households | Whether each is a house his team meets in Agra, and what is missing (open points 388, 444). The colony names are Claude's. |
| Training, **Guides** | Six. **Read each**: the texts are Claude's, in the standard for words (`training-6.17.3.md` has them all for reading). Any term his team does not use, say which. |
| Guide Layout and fit, guide Shadow analysis | Their first drawing is calculated when the guide opens: how long it takes on his phone. |
| The card of a tree, a pole or a tower | **How to measure** opens the guide Site measurement at Surroundings. |

## 6.17.2: his test (build 147)

Nothing is counted differently: the 3D models, a road and a wall colour.

| Where | What to look for |
|---|---|
| A plan with a tree | Leaves in place of the smooth crown; its shadow has light in it. **How the 3D view moves on his phone, and on the oldest phone of the team** (open point 432). If it drags: App settings, Device, 3D quality, Fast, which keeps the plain crown. |
| A tree, its form Palm | Fronds with their leaflets. |
| A water heater | A tank, tubes and a stand, the tubes to the south. A longer heater has more tubes. |
| A dish, an AC, a pole | An offset dish on its mast; a wire guard over the AC's fan; a street light on the pole. |
| Quick start, the question for each wall | **Road**: a road is drawn along that wall at once. |
| The house's card | **Adjoining road** (a chip for each wall) and **Wall colour** (Cream, White, Light yellow, Peach, Grey). The colours are Claude's (open point 436): any that is wrong for Agra, say which. |
| Build, **Add** | The pictures of the tree, the water heater, the dish and the AC are the new models. |
| The design PDF and the video | The same models, the road and the colour in their pictures. |
| The numbers | No unit and no shadow differs from 6.17.1. |

## 6.17.1: his test (build 146)

Nothing works differently: the words, the icons and how an object is shown.

| Where | What to look for |
|---|---|
| The 3D view, top right | One bar in place of the round buttons: **3D**, **Plan**, **Structure**, **Irradiance**, each with its name. Plan looks straight down, 3D comes back. A table's rotate handle stands beside the bar, not under it. |
| The tabs | The selected tab shows its icon filled. |
| Every screen | One family of icons (Material Symbols Rounded), and eight drawn for the trade: plan view, structure, irradiance map, sun path, table, keep-out area, lightning arrester, wall. An icon that still reads wrong: tell Claude the screen. |
| Build, **Add** | Each kind by a picture of its own 3D model, four in a row. After an update the pictures are drawn once, in the first seconds a plan is open: how long that takes on his phone, and whether the view stutters meanwhile (open point 424). |
| Build, the tiles; a card's head | The same pictures. |
| A card | Mounted on, Height above base, **Rotate**, **Duplicate**, Delete; "Height · G+1" with the mm as the value. |
| Share | **Pre-share check**, "23 measurements pending"; To measure: "Pending measurements, in survey order." |
| The plan's menu | **Duplicate**. |
| The design PDF and the video | Front view; Front view, oblique; Side view; Rear view; Tilt and azimuth; "Draft: N measurements pending"; Rendering video. |
| App settings, at its foot | **Open-source licences**: Material Symbols (Apache License 2.0, its text opens), three.js (MIT), Inter. |
| The texts | `docs/handover/words-6.17.1.md` and `words-6.17.1-2.md`: every changed text, as it was and as it is (494). A term he wants otherwise: one word to Claude, the words test then finds every place it stands. |
| Not changed | The Electrical layout; How to use, its examples and samples (6.17.3 writes them new as Training). |

## 6.17.0: his test (build 144)

| Where | What to look for |
|---|---|
| Any plan, Solar | One strip of four figures at the top; **System size, kW** as one row of eight; **Layout**; the tables as a table with Panels, Shaded 21 Dec and Generation*; the lightning arrester as one row; four cells under Design parameters. No Auto layout, Best position or Fit check. |
| A size, one tap | The layout follows without a question. How long it takes on his phone: the app weighs up to six options now (open point 403). Tell Claude if it feels slow. |
| 6 kW on a roof with a mumty | The app may take two tables where 6.16 took one: the option with the most units a year (the ninth paper, section 2). **Options** shows the others, each with its plan, its shade on 21 Dec, its columns and steel. |
| Hold a table and slide it | That table gets a lock, the others stay automatic. Layout: "Manual · −... units a year*" and **Optimise** a moment later. Optimise moves it back; Undo restores. |
| With a table locked, another size | The locked table stays, the rest is laid out round it. Only when its panels are more than the size takes: "Release Table 1?". |
| A size too big for the roof | "10 of 14 panels placed", **Set 5.8 kW**, the sizes that do not fit struck out. No message that leaves. |
| **Compare** | Every size on this roof, row after row; a size that does not fit says the space there is; Custom size. How long the eight rows take on his phone (open point 409). |
| **Add table**, then Delete | One tap adds a table at its optimised position; the system size follows the tables. **Sizes that fit** beside it. |
| A table's card | It opens with **Position**. A table with its own column height reads "Locked · own settings", with Unlock. |
| Add or remove panels | A panel removed: the system size follows, the table is kept as built. |
| Sun | The terms: View layers, Irradiance map, Shadow area, Shadow-free period, Panels shaded, Annual, Shading by obstruction, Monthly generation*, Scenario. |
| A plan made with 6.16 with tables placed by hand | Every table carries a lock; nothing moved. |


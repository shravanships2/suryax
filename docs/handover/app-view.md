# SuryaX handover: section 5, the app, from 6.19.0: the view and its gestures, the customer's chat

Part of the handover in `docs/handover/`. `CLAUDE.md` is read first and holds the map of all the files and how
to keep them. Kept in the STG project as `claude/roof-planner-handover-app-view.md`. Started with 6.19.0 because
`app-home.md` came near its limit. Where an older file of section 5 describes the camera (`app-solar.md`), the bar
of the view (`app-redesign.md`), the line at the foot of the view or the share (`app-home.md`) as it was, this file
wins.

## 6.19.0, build 162: his message of 24 Dec, 22:08

His words are in `decisions-3.md`. Five things of the app; the sixth, the Cloudflare setup, is steps for him, not
code (below). Open points 534 to 543 (`open-5.md`); his test: `next-3.md`.

### Gestures: one rule at every tilt (`camera.js`)

His fault: "when it's titled like the angle is low ... when i use my one finger to move camera it zooms in and out
instead of behaving like before from the default angle". One finger slid the view along the ground at every tilt. From
the side a finger's breadth of ground is tens of metres, straight ahead: that is a zoom.

| Gesture | What it does |
|---|---|
| One finger, drag | Moves the view: the spot under the finger stays under it, at every tilt. A quick flick glides on, a touch stops it |
| Two fingers together, up or down | Tilts, down to a level side view; the house keeps its place in the picture |
| Two fingers together, left or right | Rotates round the house (new; before, it moved the view, as one finger does) |
| Two fingers apart or together (pinch) | Zooms on the spot between them |
| Two fingers turned (twist) | Rotates round the spot between them |
| Double tap | Closer to that spot |
| Rotate view, the round button | The same rotation and tilt with one thumb; a tap turns by a quarter |
| On the flat plan | One finger and two fingers across move the plan, a pinch zooms, two fingers up or down go back to 3D |

Measured on the sample site, one finger dragged 110 px, how much larger or smaller the house became:

| Tilt | Build 161, down and up | 6.19.0, down and up |
|---|---|---|
| 46 degrees (the standard view) | x1.17 and x0.81 | the same |
| 35 degrees | x1.25 and x0.72 | x1.12 and x0.87 |
| 15 degrees | x1.84 and x0.16 | x1.01 and x0.99 |
| 8 degrees | x1.82 and x0.20 | x1.00 |
| 3 degrees | x2.48 and x0.54 | x1.00 |

How it is made:

- **`slidePlane()`**: the plane a slide runs on. Level at the standard tilt (`REF`, 0.8 rad) and steeper; below it
  the plane leans back towards the camera, until at `LOW` (0.2 rad, 11 degrees) it is square to the view.
- **`hold(x, y)`**: what a finger takes hold of: the thing under it, but never much farther off than the house
  (twice as far at the standard tilt, 1.1 times from the side). The sky and the far ground are held at the distance
  of the house, so a pinch over the sky comes nearer to the house (build 161 lost the house there).
- **`focus()`**: what a rotation and a tilt go round: the middle of the house's roof while the whole house is in the
  picture; what stands in the middle of the view when the view is zoomed in; the camera's own place when nothing is
  near.
- **`look(L, da, dp)`**: a rotation and a tilt of the camera round that point. The point does not move on the screen
  (0 px measured). With the whole house in view the tilt ends at level (`L.low`): two drags of two fingers ended at
  17 degrees over the horizon in build 161. Zoomed in, it stops at level with a short buzz, and a longer drag looks up,
  as he asked on 10 Dec. A look goes on from the one before it (`looked`).
- **`need(q)`**: over a building the camera rises on the last metres and comes down behind it, no jump.
- After a pinch the finger that lifts last moves nothing until it has gone 10 px.

**A thing moved from a low view** (`edit.js` `under`, `CAM.lowMove`): the same fault. At 12 degrees the mumty went 65 to
105 m for 15 to 40 px of a finger; now 0.15 to 0.8 m. Below 0.5 rad of tilt a thing goes along the roof as far as the
finger went on the screen: blocks, tables, balconies and chajjas, the arrester, the stretch, corner and rotate
handles. A new object placed from a low view stands no farther than 15 m past the house (`build.js` `target`).

**A finger on a button of the view**: the shading line, the time and the north arrow took a finger away from the view, so
a tilt with two fingers became a slide of one. A finger that comes down on such a button and moves more than 15 px, or is
one of two, is a finger on the view; the button is not pressed. A tap is a tap as before.

### The full view: the bar of the view folds (`app.js` `barTo`, `barDraw`; `A.viewBar`)

"when in full view mode can we have option like the sidebar can be pushed to side into a small bar and we can also extend
it by default it pushes down to side". An arrow at the foot of the bar (3D, Plan, Structure, Irradiance) folds it to
a tab at the right edge; the tab opens it.

| Tray | The bar |
|---|---|
| Lowered (the full view) | Folded each time the tray is lowered. Opened by the tab; a finger that moves the view folds it again |
| Raised (the half view) | Open, until it is folded by hand; this phone keeps that (`localStorage`, `suryax.viewbar`) |

A green line on the tab: a layer (Structure, Irradiance) is on.

### The shading line: a mark in the half view (`app.js` `pillDraw`, `pillOpen`)

"when building and doing solar i wanna see that shadeow free line but when needed coz i want the view more while building
and all in half mode". With the tray raised the line is a round mark at the foot of the view:

| Mark | Meaning | The line it opens |
|---|---|---|
| Green tick | No panel shaded | Shadow-free 9 am to 3 pm, 21 Dec |
| Amber sign with a number | That many panels shaded | 2 panels shaded, 21 Dec |
| Amber, "i" | Nothing entered round the house | Surroundings not entered |
| Red sign | A table that does not fit | The reason, in full |

A tap opens the line for 4 seconds; a tap on the line does what it did (the Sun tab, the table, the surroundings). It
opens by itself for 3.5 seconds when a change turns the result, and for a fault. A finger that moves the view folds it.
While the shade is counted again the mark stays, paler. With the tray lowered the line stands, as before.

### Sending to the customer's chat (`share.js`, `doc.js`, `video.js`, `MainActivity.java`)

"it's not opening the chat of the number put in for the plan". With a mobile number in the plan and WhatsApp on the phone,
everything of the Share tab goes to the WhatsApp chat of that number; no contact is picked.

**The row** over the four outputs, and on both share sheets: "Send to Divesh Gupta / WhatsApp · 98765 43210"
(`H.toRow`). A tap: WhatsApp, WhatsApp Business (when both are on the phone, the last choice kept in
`suryax.chatapp`), Another contact (the share sheet, for this plan until another is opened), Change mobile number.
Without a number: "Mobile number not entered / Required for the WhatsApp chat", and the number is typed there. Without
WhatsApp: "Send from the share sheet". A sample plan has no row and no chat (its number is made up).

**The steps** (`H.chat`, `H.design`, `H.film`): each is one opening of WhatsApp.

| Chosen | 1 | 2 | 3 |
|---|---|---|---|
| Design PDF | the message | the PDF | |
| Design PDF and video | the message | the PDF | the video |
| Video, a number written to before from this phone | the video with its message on it | | |
| Video, a new number | the message | the video | |
| Message | the figures | | |
| Image | as the video | | |
| Send message off | the files alone | | |

The message goes first because it makes the chat: `https://wa.me/<number>?text=...` is WhatsApp's own way to open any
number, one that is not in the contacts too. A file has no such way: it carries the number in an entry WhatsApp does not
document (`jid`), which opens the chat of a number it knows and asks for the contact for one it does not (534).

**The sheet "Send to <name>"** lists the steps: Opened in WhatsApp, Next. Back in the app, the next step starts by itself
after 0.9 seconds; back within 2.5 seconds (nothing was sent: a wrong number) it waits for its button. Closing the
sheet ends the run. A run is kept for 15 minutes across a restart of the app (`share.run`). Another number in the plan
starts the count of designs anew: its first message is not "revised".

**The share sheet** (no WhatsApp, no number, Another contact) works as build 161: the PDF, then the message, or the video
with the message on it.

New functions of the phone app: `chatApps()`, `chatText(pkg, phone, text)`, `chatFile(pkg, phone, name, mime, text)`,
`sharedWrite(name, base64)`; the two WhatsApp packages in `<queries>` of the manifest. `index.html?demo=1&chatprobe=1`
asks them on the emulator, which has no WhatsApp, and says the answers to the log (`ROOFAPP chatprobe`).
**None of it has been tried with a real WhatsApp.**

### The message (`engine/report.js` `shareText`, `message`)

In the form of the messages he pasted: a headline with one emoji at its end, each fact and each file a line with its own
sign, whom to call, the team. As sent with the PDF and the video:

```
Hi Shravan Chaudhary ji,

Your rooftop solar design is ready! 📐

☀️ No shade from buildings or trees, 9 am to 3 pm, all year
📄 Design document attached
🎥 3D video attached

Please review it and share your confirmation.

Questions? Raj (Design Engineer): 9811100001

Team ST Green Energy
www.stgreenenergy.in
```

- Shade: ☀️ none, ⛅ some ("Details in the document."). Kinds: `pdf`, `both`, `video`; a revised design is shorter.
- **The Message tile** (the figures) in the same form: ⚡ System, 🏗️ Structure, 📏 Panel height, the shade,
  💡 Generation with its asterisk and note, 🔌 Inverter, 📏 Cable lengths, 👷 Site survey. No Draft line any more
  (24 Dec, 03:28); the Pre-share check tells the person who sends.
- **The arrester's shadow** is not named while it takes under 5% of the year (`R.thinShare`; 0.5 to 2.5% on the nine
  sample plans): the message and the video's last card then say "No shade from buildings or trees". The app and the
  design PDF still name it.

### The design page's host (steps for him, no code of the app)

Sent on 24 Dec, before the build. Cloudflare, Workers and Pages, a **Pages** project (the small link at the foot of the
create page; the large GitHub button makes a Worker), repository `suryax`, project `suryax-design`, **production branch
`web-static`** (so pull request 1 need not be merged for the setup check), preset Next.js (Static HTML Export), build
`npx next build`, output `out`, root `web`, variables `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY`; then Settings, Builds,
Branch control, Preview branch None. The page must say Set, Set, Yes; its address goes into App settings, Documents,
Design page address. `web/README.md` on that branch has the same.

## 6.19.1, build 163: the opening, the greeting as a scene, work in progress

His messages of 25 Dec (`decisions-3.md`). 01:26: "everything is working great just more work on the opening animation and
greeting text preimum font and should feel like better greeting and smooth buttery animation and all the loading screen
should have loader matching the aesthetics of the app to finish this off do this". 02:19, on the first design of it (one
loader, a white strip under the greeting): "dont put the same loader everywhere see fix like different morphing something
new and the greeting part both part take it as far you can take it should go well with the app aesthetics". What stands
here is the second design. Open points 544 to 555 (`open-5.md`); his test: `next-3.md`. Where `app-home.md` (6.18.1)
describes the greeting, Sun today, the opening or the mark of work in progress, this section wins.

### The opening (`open.js`, `skyline.js`, `motion.js`, `css/motion.css`, the phone app)

One scene from the tap on the icon to the greeting: the view stands before the house with the panels at sunrise, then
draws back until the whole row of roofs stands in the greeting's card.

| When (ms after the page's first picture) | What is seen |
|---|---|
| Before it | The phone's own start screen: the ground of the app and the sun, 84 dp, in the middle of the screen (`drawable/splash_sun.xml`; Android 12 and later by its start screen, Android 7 to 11 as the window's ground `drawable/start.xml`). It stays until the page has painted the same sun at the same place |
| 0 to 1100 | The morning sky comes up, the sun's light spreads over it once, the roofs come up from the foot of the screen, the near ones the furthest; GREEN and ST come up from behind their own lower edge, the sun goes to its place in the logo, 84 to 48 px |
| 960 | Home comes in, when it stands (it is waited for; after 1.7 s three small drops show under the logo) |
| 960 to 1960 | **The view draws back into the greeting's card**: the near house shrinks faster than the Taj behind it, the sky of the morning turns into the sky of the hour (in the dark by way of dusk). The logo goes to its place in the head. The rest of Home comes up one part after the other |
| 1330 to 2900 | The greeting comes up line by line; the card's own roofs take over in the colours of the hour; the times on the ground; the sun comes up over the horizon at the left and goes to where it stands now, its path behind it, last its altitude |

- **A tap ends it at any moment**; the tap also does what it was meant for. Not with the phone's Remove animations on, not
  on a page opened for a check (`demo`, `opening=0`), not when the app comes back from the background.
- **On the login screen** the view draws back into the same card there. **A plan left open** (the phone closed the app): the
  sky gives way to the plan. **The company's own logo** (App settings) comes up in place of the two words, the sun over it.
- **Why it is smooth.** Only `transform` and `opacity` move (and the stroke of the sun's path in the card): the phone's
  graphics run those by themselves, also while the page works. The animations of the first second are CSS, begun by
  `open.js` with the first picture; the scripts of the app (52 files) wait in a `<template id="later">` in `index.html` until
  that picture is on the screen, then run one by one, each a task of its own. One movement throughout: a spring that starts
  from rest and comes to rest without swinging over (`M.SPRING`, as points of `linear()`; an old WebView takes the nearest
  curve).
- **How the view draws back** (`reveal` in `motion.js`): the sky goes by one transform and is stretched on its way, the roofs
  must not be. Each layer is counted against the sky's own movement at 37 steps, so what is seen is a plain drawing back.
  `SURYAX_OPEN.land` says where each layer stands at the start.
- **The hand-over at the end changes nothing on the screen**: the card itself stands on the opening's scene while it flies
  (`.hero.fly`, its own ground off); when its own roofs have taken over it has its ground again and the scene behind it goes
  (`.own`); at the end it goes back into Home, and what moves in it moves on from where it was (`putBack`). While it runs
  Home is not drawn anew under it (`opening.moving()`, `later()`).
- **The bars of the phone go along** (`RoofNative.bars(top, foot, ms)`): the bar at the top takes the sky's colour at the top
  edge of the page, the one at the foot the colour of the ground of the near roofs, so the house stands on the end of the
  screen; its three buttons turn light on it. They begin when the page's own first step is painted, by the same curve, and
  go back to the app's ground in a quarter of a second when the view draws back. (Build 163 had them from the first moment
  and the sky's low colour at the foot: in the film of the emulator a pale band stood under the dark house, and the bars were
  ahead of the page.)

### The greeting (`home.js`, `engine/greet.js`, `skyline.js`)

One card in place of the greeting's two lines and the card Sun today:

- **the sky of the hour**, by the height of the sun over the place of App settings: night with stars, dawn, day, evening;
  clouds, birds near sunrise and sunset; by night **the moon in its real phase, only when it is up**;
- **the rooftops of Agra** in three layers, their colours those of the hour: the Taj far behind, houses with tanks and
  trees, in front the house with two raised tables of panels. Its windows are lit in the dark;
- the date and the place: "Monday, 28 December · Agra";
- **the greeting in Marcellus, 33 px, in two lines**: "Good morning," and the first name of the person logged in. Its own on
  a few days: Happy New Year, Happy Republic Day, Happy Independence Day, Happy Diwali, Merry Christmas; on those days the
  roofs carry something: fireworks, the flag, kites, diyas, lights and a star. A long one is set smaller, never cut;
- **the one thing this day asks for**: "First site visit at 11:30 am", "Next site visit at 2:30 pm", "No more site visits
  today"; without visits "2 designs ready to share", else "1 draft with measurements pending", else "No site visits today".
  While Arka is being asked a light passes over its place;
- the path of the sun, the part it has gone in gold, the sun with its altitude, **today's site visits on it as marks at
  their time**, the next one with a ring; on the ground sunrise, solar noon and sunset.

**A finger on the lower part of the sky, moved sideways, takes the sun through the day**: the hour and the altitude over it,
the sky, the roofs and the windows of that hour; let go, it goes back to now. Up and down still scrolls Home.

The words are white in the dark, ink by day: 4.5 to 1 or more against the sky behind them, the times against the ground,
at every height of the sun (tested). The card is brought up to now every four minutes and when the app comes back; a sync
draws the list under it anew, **the card itself stays**, and so do today's visits (until 6.19.0 both were made new).
**The login** has the same scene with the greeting and what to do there.

**The plans' rows**: the name has the whole line; the status, the day or the measurements pending, and where the plan stands
with Arka are a line of their own under it. At the right they cut "Surya Prakash Gupta" short on a phone of 360 px.

### Logging in (`M.logIn` in `motion.js`)

Log in pressed: the button draws together into a round one with three drops in it, "Logging in" under it. **Refused**: it
opens again, the reason is said. **Let in**: the round button turns into the sun, the sun goes up to its place on the path
(by night into the logo), and the card of the login grows into the greeting of Home: one sky, one row of roofs all the
way. The login that gives way is a picture of itself (`.li-was`); the app is on Home from the first moment.

### Work in progress (`mini.js`, `M.screen`, `M.work`, `M.during`, `M.glyph`, `M.btn`)

No loader stands for all of it. **Where there is room, a small house in 3D** (`RP.mini`), one model with a scene for each kind
of work; from one scene to the next it goes over, it does not start anew:

| Scene | What it does | Where |
|---|---|---|
| `open` | A roof plan with its two measures rises to the house; the stair room, the tank, the table of panels; it turns a little and lies down to the plan again | Opening plan (over the view, the tray's cards in their places, the client's name in the head at once), Loading plan, Rendering the model |
| `sun` | The sun goes over the house, the shadows of house, stair room and panels go round with it: the model's own shadows | Calculating annual shade (before a message or a video, in the design document, in Training) |
| `layout` | The eight panels part, close up in other groups and settle | Calculating layout in the place of a picture |
| `lead` | A pin comes down on the plot, the house stands up there | Loading lead |
| `page` | The house goes into the picture on a sheet, lines are written, a second sheet with the plan drawn on it comes over it, the house comes out again | The design document, Restoring plans |
| `still`, `done` | The house, and a tick at its foot | Design document ready |

The design document goes through them in one house: sun, model, pages, tick. **The 3D video**: the frames as they are made;
under them the small house, the sun going over it with the share done, its shadows with it, the percentage in Marcellus.

**Before a line or in a button, seven small ones** (`M.glyph`), each with a movement of its own: `tiles` four panels close up,
turn a quarter and part (Calculating layout, Layout options, Size comparison); `shade` a shadow over the sun (Calculating
shade, the Sun tab); `seek` a table looks for its place on the roof (Optimising position); `dots` three drops run into one,
draw out into a line and part (the network); `chat` (Opening WhatsApp); `down` (Download all); `eq` (Adding music).

What is not there yet stands in its shape with a light passing over it: the rows of Plans in Arka and Select lead, the
cards of the tray, the pages of the document, the figures of Solar and Size comparison (in place of "..."), the pictures of
the plans on Home. `M.during` shows a scene only when the work takes longer than a quarter of a second. A screen that
takes the place of another comes in with a short way up (`M.enter`).

- **The small house is made of plain page elements in 3D** (`transform-style: preserve-3d`, about 80), no canvas: every
  movement is a transform or an opacity, begun once, so it runs on while the page itself is busy, which is when it is
  needed. The 3D view (WebGL) of the app stands still in those moments. A small house whose place on the screen has gone
  is stopped within four seconds (`RP.mini.live()`).

## 6.19.2, build 165: First Light, the music of the 3D video

His message of 25 Dec, 02:02: "build the music for the video too after you work is finished". Open points 556 to 558; his
test: `next-3.md`. How the piece is made: `design/music/README.md`.

An own composition, written as code, played by recorded instruments that are free for every use (CC0). 120 to the minute,
D major: a bar is 2 seconds, so **every shot of the video is a whole number of bars** now, and every change of shot falls on
the first beat of one.

| Shot | Before | Now | Its part |
|---|---|---|---|
| Round the roof | 6 to 9 s | 6 or 8 s, by how far the camera goes | Piano tune over strings and harp; bar by bar more players come in |
| The structure | 3.2 s | 4 s | No tune: marimba, plucked strings and a light beat |
| The sun of 21 December | 7.5 s | 8 s | The tune climbs through the morning, **its top note is the solar noon**, the evening falls to a minor chord |
| The wiring (when it is on) | 4 s | 4 s | Quick figures of the marimba |
| The last card | 3 s | 4 s | One landing on its first frame, a long ring, two bells |

- **One file, a part for each shot** (`www/audio/first-light.opus`, 743 KB): the parts stand in it one after the other, each
  with its own ringing out; the app lays each under its shot (`musicSound` in `video.js`, `PARTS`), so it fits a video with
  or without the wiring, of three bars or four round the roof. A part begins 0.15 s before its shot: the bows start before
  the beat.
- **App settings, Design PDF and video, Video music**: First Light; First Light · Piano and strings (without percussion);
  Brand New Beginning · Öman; No music. **Each has a button to listen to it** (`V.listen`: as it goes under a video of 24
  seconds). First Light on every phone after the update, except where No music was chosen (`videoTrack` in the settings;
  the older `videoMusic` stood at the song on every phone without anyone having chosen it).
- A video made before is made again when it is shared next (`MAKE` 7).
- Also in this build: in the line of results of the Solar tab each figure has at least the width of its own words ("10 of 11"
  ran over the line into the kWp), and the phone's bars go with the opening (above).
- On the greeting the sun's altitude lay on the ring of a visit within the hour (`beside` in `home.js`): it stands on the
  right before noon, on the left late, over the sun near the roofs, and goes to the next free place where a mark stands in the
  way.

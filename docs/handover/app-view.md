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

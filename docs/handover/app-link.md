# SuryaX handover: section 5, the design link: the customer's 3D page and the approval, from 6.20.0

Part of the handover in `docs/handover/`. `CLAUDE.md` is read first and holds the map of all the files and how to keep
them. Kept in the STG project as `claude/roof-planner-handover-app-link.md`. The process, what is best to send and why:
`docs/design-link-solution.md`. Arka's side: `supabase/SCHEMA.md` of the ark repository, "The design link" (request
R96). Where an older file of section 5 describes the share, Home's filters or the PDF's first and last page as they
were, this file wins.

## 6.20.0, build 167: his message of 25 Dec, 12:37

Open points 559 to 578 (`open-5.md`); his test: `next-3.md`.

### The parts, and where they are

| Part | Files |
|---|---|
| The design as the page gets it | `engine/link.js`: `pack`, `unpack`, `mark`, `planFor`, `steps` |
| The page | `www/design.html`, `css/design.css`, `js/page/stage.js` (the roof and its camera), `story.js` (the parts and their words), `answer.js` (approve, request a change, the record), `page.js` (loading, scroll, full view, tour, what is told to Arka) |
| The app | `js/linkui.js` (`RP.linkui`): the link of a plan, the sheet Design link, Preview, Home |
| The QR code | `engine/qr.js`: no library |
| On the web | Branch `web-static`, folder `web/`, made by `tools/web-sample.cjs` and `tools/web-page.mjs` |
| Arka | Migration `20261225130000_design_links.sql` |

**The page is one, used twice**: on the web at `/d/<code>`, and in the app as Preview (`design.html?app=1` in a frame of the
same origin, which talks to `parent.RP.linkui`). A change to it is seen in Preview at once; for the customers it has to
be put on the web (below). While Preview is open the app's own 3D view under it rests (6.21.0: `app-look.md`, On a phone, 8).

### The design that is sent (`engine/link.js`)

- `LK.pack(plan, S, res, { year, map, poster, company, steps, note, app })`: `{ v: 1, app, at, mark, plan, set, panel, terms,
  tolerance, by, company, steps, todo, sum, shade, year, map, poster, note }`. `plan` is cleaned (`planFor`): only the
  customer's name and city of the site; no phone, address, notes, lead, document code. `set` holds the rules of
  the phone that made it (clearances, floor height, shade hours, units per kW), so nothing is placed or checked by another
  rule on the page. The results that take long are sent worked out (`sum`, `shade`, `year`, `map`).
- `LK.unpack(d)` builds the plan and the roof again with the engine: the same tables, to the millimetre
  (`test/link200.test.js` compares all nine sample plans).
- **`LK.mark(plan, S)`** is the fingerprint of the design as it is drawn. The same mark is the same design: a changed phone
  number or note keeps the link; a moved panel makes Design 2. It is kept in the plan's `summary` too, so Home can say
  "Changed after approval" without opening the plan.
- **Links do not expire, so a design of version 1 must be drawn by every later page.** `test/fixtures/design-v1.json` is a
  design of this build and is never made again: the test says when the engine draws it differently. A change of the
  form gets `v: 2`, and `unpack` keeps reading 1.

### On the Share tab

The first row under the customer is **Design link**, with one line on where it stands and one button. `LU.status()`:

| Key | Line | Button |
|---|---|---|
| setup | Design page address not set | Set up |
| lead | Plan not linked to a lead | Link |
| none | 3D design page with approval | Send |
| made, off | Design 1 created, not sent · Switched off | Send |
| sent | Design 1 sent 4:12 pm, not opened | |
| viewing, opened | Open on the customer's screen now · Opened twice, last 4:12 pm | |
| asked | Change requested: his words | |
| approved | Approved by Ramesh Sharma, 4:12 pm | |
| stale, changed | Plan changed since Design 1 · Plan changed after the approval of Design 1 | Send Design 2 |

- **Send** (`LU.send`): packs the design, syncs the plan (`K.synced`), asks Arka for the link, opens the customer's chat with
  one message (`R.shareText`, kind `link`). For a revised design it first asks what changed (may stay empty; shown on the
  page and in the message). A press at the same design sends the same link.
- The sheet: the state; Preview, Send again, Copy link, QR code; Change requests with **Show the spot** (the pin with his
  words on the model, `E.ask` in `edit.js`) and Mark as done; Activity (created, sent, opened, time by part); Approval with
  **Record approval** (sign on this phone, on paper, on WhatsApp) and Withdraw; Other designs; Open in the browser (not
  counted); Switch the link off.
- The other documents name the link when there is one of the design on the screen.
- App settings, Documents, **Design link** (was Design page address): the address, Open the address (`/setup`), Next steps.
  **The address is typed once**: by whoever may change Arka's Settings it is kept in Arka (`design_host`), and every
  phone has it with its login check (`LU.host`); the others see it and cannot change it. `S.designPageFrom`: 'team',
  'wait' (typed, not in Arka yet), '' (this phone only).

### Home

**Customer responses**, after today's visits: approved (seven days), a change requested (until it is done), opened (a day); a
tap opens the plan at its sheet and takes the row away. A word at the foot of the screen when it has just happened. The
status of a plan comes from its link first (`LU.tagOf`): Approved, Changed after approval, Change requested, Viewing now,
Opened, Shared. The filter Shared holds all of these; Approved is a filter of its own when there is one. Asked at the
start, when the app comes back, and once a minute while Home is on the screen.

### The page: what to know before changing it

- **The camera story** (`stage.js`, `CH`): each part of the page has a direction, the points it shows, a margin, an hour, its
  layers. The distance is worked out for every window (`fit`). Between two parts all of it is mixed (`story(s)`), and the
  picture follows softly (`damp`); a layer (sun map, path, see-through panels) is on only near its part. A finger turns
  the roof; scrolling on takes that back. Nothing is drawn while nothing moves.
- **A neighbour's house in the way goes clear**, its shadow stays (`inTheWay`, `veil`).
- **A slow phone** gets fewer points, then no soft shadow and no slow turn (`pace`). `prefers-reduced-motion`: no flights.
- **Full view**: `ST.free`. The bar at its foot covers part of the picture: `ST.cover` tells the camera which part is free.
  On a phone on its side the page stands beside the view, as on a computer (`beside()`), and the bar too.
- **The tour** (`playTour`) scrolls the page itself; the camera follows as for a finger. Any touch ends it.
- **What Arka hears**: one opening a sitting (a number in the browser's storage, new after 30 minutes away), every 25 seconds
  the part and the seconds. `?staff=1` is not counted, and the browser remembers it.
- **The words**: the page speaks to the customer, so "you" is right there; the rest of the standard holds (the words test
  reads `js/page/` too). A figure and its unit stay together at the end of a line (`whole`).
- **The words of the approval are `LK.TERMS` in `engine/link.js`**, numbered; a design carries the number of its words
  (`terms`). Changed words are a new entry, never an edit: what was approved can always be read as it was approved.
- The record (`ST.picture`, `AN.saveRecord`) is a picture of 1080 px width: the roof, the figures, the name, the
  signature, the code. The customer downloads it; signed at the visit it goes to his chat from the phone of the team: **Send
  to the customer** (`LU.record`), with the design's address (a frame in the app can neither download nor share).

### In the design PDF and the video

Page 1 carries the code and a QR code beside the title when the design has a link (tapped, it opens the page); the last page
carries the approval, with the signature, once there is one. The video is unchanged.

### The true height of a structure (his message of 25 Dec, 12:23)

The sample plan "Roof in daily use" said "ASK 6 × 8 ft" while its columns are extended by 900 mm: "it's fine if you had put
that labeling it like that was wrong". The kit's name is what is bought, the height is what stands: `RP.types.standing`,
`standText`, `extText`. Everywhere a person reads the structure it is now the true height ("structure 9 × 11 ft"), with
the kit and the extension under it where parts are listed ("6 × 8 ft kit, columns +900 mm"). ST Green installs 6 × 8 ft
only, for now; the samples may keep other heights.

### Putting a change of the page on the web

```
NODE_PATH=/opt/node-tools/node_modules node tools/web-sample.cjs <folder>
node tools/web-page.mjs <web folder of a worktree of web-static> <node_modules with three@0.170.0, esbuild, subset-font> <folder>
```

Then commit and push `web-static`: Cloudflare builds and deploys within a minute; the result is a check on the commit
(`gh api repos/shravanships2/suryax/commits/<sha>/check-runs`). `three.js` is cut to the names the page uses (65 of
them): a new name in the scene is found by the tool itself. The letters are cut to Latin: a Hindi page needs a font of
its own. Try it before the push: `npx next build`, `npx wrangler dev`, with a stand-in for Arka.

### Checks

`test/link200.test.js`, `test/qr200.test.js`, the finger flow `build6200` (59 checks: from the empty address to the approval at
the visit, with a fake Arka and the real page in a second browser). Links for a look: `&sheet=link`, `&sheet=design`,
`&sheet=linksteps`; the page alone: `design.html?c=sample`.

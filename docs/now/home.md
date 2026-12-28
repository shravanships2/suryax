# The opening, Home, plans on the phone, Training

One of the current files of `docs/now/` (`CLAUDE.md` has the map). How it works **now**. The story: `docs/archive/handover/app-home.md` (6.18.1), `app-view.md` (the opening), `app-share.md` (the folder), `app-redesign.md` (Training).

## How it works now

### The opening (`www/js/open.js`, `name.js`, `skyline.js`, `motion.js`, `css/motion.css`)

One movement from the tap on the icon to the greeting, about the name SuryaX and its sun (7.0.0). In ms from the page's first picture:

| When | What is seen |
|---|---|
| Before it | The phone's own start screen: the ground of the app and the sun, 84 dp, in the middle (`drawable/splash_sun.xml`). It stays until the page has painted the same sun at the same place |
| 0 to 520 | The sun goes up to the end of the X. The letters come up one after the other, last the dark stroke of the X |
| 440 to 660 | Its light falls: it is the other stroke of the X, and runs on as a line over the whole screen |
| 600 to 900 | Along that line the ground opens to both sides; behind it stands the morning over the roofs. The phone's bars take the colours of that scene (`RoofNative.barsAt`: the phone counts the wait itself) |
| 960 | Home comes in, when it stands (it is waited for; after 1.7 s three drops show under the name). The morning draws together into the greeting's card and turns into the sky of the hour, the name goes to its place in the head |
| to 2,900 | The greeting line by line, the sun to where it stands now |

**2,900 ms in all, as before** (6.21.0: 2,900; the first picture after 192 ms against 228 on a page four times slower than the computer). A tap ends it at any moment and does what it was meant for. Not with the phone's Remove animations, not for a page opened for a
check (`demo=1`, `opening=0`), not when the app comes back from behind. On the login screen it ends in the login's card, on a plan left open the scene gives way to the plan.

It is smooth because only `transform` and `opacity` move, begun by CSS with the first picture, and because the scripts of the app wait in `<template id="later">` until that picture is on the screen. Keep both. `node tools/dev/opening-film.cjs <strip.png>` films it
picture by picture on a clock of its own.

**The name** is a drawing: `www/img/suryax.svg`. The five letters are the outlines of Marcellus, the typeface of the greeting; the X is drawn: one dark stroke, and for the other the light of the sun that stands at its end. `node tools/name.mjs` takes it apart for the
opening (`name.js`). It stands in the head of Home and of the login; in SuryaX Test with "Test" beside it. **ST Green Energy's logo stands on everything the customer gets**, and there alone.

### Home (`www/js/home.js`, `RP.home`)

| Part | What |
|---|---|
| Head | The name SuryaX; the state of the sync as an icon (Synced, Sync pending, Sync failed); the person's initials open the menu (Plans in Arka, Import a plan file, Training, Company settings, Phone settings, Log out) |
| Greeting | One card: the sky of the hour by the true height of the sun over the phone's city (Phone settings, City for new plans), the rooftops, the person's name, the one thing this day asks for ("First site visit at 11:30 am"), the sun's path with today's visits on it. A finger moved sideways on it takes the sun through the day |
| Site visits today | From Arka: the leads visited today and the surveys asked of this person, by time, each with **one button**: Start plan or Open plan. Without a network the last list, with its hour |
| Plans | Search (name, code, address, phone), filters with their counts (All, Draft, Ready, Shared, Not linked), the newest first; a lead with several plans is one row that opens. **Their numbers are given once, as they are made** (`site.no`, `A.numberPlan`; before, Plan 1 became Plan 5 when it was changed). Each row has the picture of its own 3D model |
| Foot | New plan |

**The status of a plan** is worked out, not set by hand: Draft while required measurements are open, Ready, Shared (`plan.shared.of` is the stamp of the plan that went out; any change ends it), Approved, Changed after approval. A plan that was only opened keeps the one it had: while the year and the required measurements are being worked out the word of the last save stands (`D.summary`).

**New plan**: one line says what the numbers will come from, **On site** (as it opens) or **By phone** (`K.pickLead`, `plan.told`; what a plan by phone does differently: `building.md`). Select lead, then the plan opens at its first step. Without a lead: a plan of its own, linked later.

### The folder on the phone (`www/js/backup.js`, `BackupFolder.java`)

**Documents/SuryaX** (SuryaX Test: Documents/SuryaX Test) with Plans, PDF and Videos. Every plan is written there a moment after it is saved, every PDF and video when it is made. It outlives the app: after a new install the plans in it are offered. It needs
Android's "All files access", asked once. A plan deleted in the app takes its files along.

### Training (`www/js/trainui.js`, `engine/training.js`)

Nine sample plans in three levels, each a household of Agra as a finished plan with its brief and two exercises, and six guides of one screen each. **No number on a card is typed**: `node tools/training.mjs` lays every plan out and writes
`engine/training-data.js`; `test/training173.test.js` fails when the file differs. After a change of the engine, the default panel or structure, or a plan: run it again. `node tools/training.mjs md` writes the texts for reading.
A sample plan is never saved; Duplicate as a new plan makes a copy.

### Work in progress (`www/js/mini.js`, `motion.js`)

Where there is room a small house in 3D shows what is being worked on (roof, sun, layout, page); before a line or in a button seven small marks (`M.glyph`), each with its own movement. Shown only when the work takes longer than a quarter of a second. All of it is page
elements with transforms, so it runs while the page itself is busy. Reduce motion switches all of it off (`M.calm()`).

## Why it is so

- "everything is working great just more work on the opening animation and greeting text ... should feel like better greeting and smooth buttery animation" and "dont put the same loader everywhere" (25 Dec 2026).
- "build a new one for SuryaX, not ST Green, around the SuryaX name and its sun. Smooth and premium, no longer than today's, and a tap skips it" (27 Dec 2026). The X is made by the light of its sun, and that light opens the app: one idea from the start screen to Home.
- Home by today's visits: a person opens the app at a customer's door; the plan he needs is one tap away.

## Traps

- **What a list of plans calls** (`A.drawHome`) runs at every sync: the greeting and today's visits stay as they are, only the list is drawn anew, or the search field loses its caret.
- The first 3D drawing is started on Home for the pictures of the plans; a phone without a graphics chip gets the plan's outline.
- A new script goes into the list in `<template id="later">` in `index.html`, and into the tests' lists.
- An animation of `left`, `width` or a filter instead of a transform is what makes a cheap phone stutter.
- **The page cannot say anything in time during the first second**: it is reading seventy files. What has to happen then is begun by CSS with a delay, and what the phone has to do gets the delay with it (`barsAt`).
- Two slanted edges that meet let a hair of what is behind them through: one of the halves of the ground goes a pixel under the other.
- The glow of the sun lies under the letters: over them it took their green away for a tenth of a second.
- For about a second after a login the greeting's card is on its way to its place and lies over whatever opens then: a question asked on Home waits for it (`settings.js`, `T.ask`).

## How to test it

The finger flows `build6175` (visits, statuses), `build6181` (Home), `build6190`, `build6191` (the opening, greeting, logging in), `build6173` (Training); `test/home181.test.js`: the parts of the name are those of its drawing. On a phone: open it cold, by day and by night, with and without a network.

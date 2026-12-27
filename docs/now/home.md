# The opening, Home, plans on the phone, Training

One of the current files of `docs/now/` (`CLAUDE.md` has the map). How it works **now**. The story: `docs/archive/handover/app-home.md` (6.18.1), `app-view.md` (the opening), `app-share.md` (the folder), `app-redesign.md` (Training).

## How it works now

### The opening (`www/js/open.js`, `skyline.js`, `motion.js`, `css/motion.css`)

One movement from the tap on the icon to the greeting, about two seconds: the phone's start screen shows the sun, the page paints the same sun at the same place, a row of roofs comes up, the logo stands, and the view draws back into the
greeting's card on Home. A tap ends it at any moment and does what it was meant for. Not with the phone's Remove animations, not for a page opened for a check (`demo=1`, `opening=0`), not when the app comes back from behind.

It is smooth because only `transform` and `opacity` move, begun by CSS with the first picture, and because the scripts of the app wait in `<template id="later">` until that picture is on the screen. Keep both.

### Home (`www/js/home.js`, `RP.home`)

| Part | What |
|---|---|
| Head | The company's logo; the state of the sync as an icon (Synced, Sync pending, Sync failed); the person's initials open the menu (Plans in Arka, Import a plan file, Training, Company settings, Phone settings, Log out) |
| Greeting | One card: the sky of the hour by the true height of the sun over the phone's city (Phone settings, City for new plans), the rooftops, the person's name, the one thing this day asks for ("First site visit at 11:30 am"), the sun's path with today's visits on it. A finger moved sideways on it takes the sun through the day |
| Site visits today | From Arka: the leads visited today and the surveys asked of this person, by time, each with **one button**: Start plan or Open plan. Without a network the last list, with its hour |
| Plans | Search (name, code, address, phone), filters with their counts (All, Draft, Ready, Shared, Not linked), the newest first; a lead with several plans is one row that opens. Each row has the picture of its own 3D model |
| Foot | New plan |

**The status of a plan** is worked out, not set by hand: Draft while required measurements are open, Ready, Shared (`plan.shared.of` is the stamp of the plan that went out; any change ends it), Approved, Changed after approval.

**New plan**: Select lead, then the plan opens at its first step (`building.md`). Without a lead: a plan of its own, linked later.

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
- Home by today's visits: a person opens the app at a customer's door; the plan he needs is one tap away.

## Traps

- **What a list of plans calls** (`A.drawHome`) runs at every sync: the greeting and today's visits stay as they are, only the list is drawn anew, or the search field loses its caret.
- The first 3D drawing is started on Home for the pictures of the plans; a phone without a graphics chip gets the plan's outline.
- A new script goes into the list in `<template id="later">` in `index.html`, and into the tests' lists.
- An animation of `left`, `width` or a filter instead of a transform is what makes a cheap phone stutter.
- For about a second after a login the greeting's card is on its way to its place and lies over whatever opens then: a question asked on Home waits for it (`settings.js`, `T.ask`).

## How to test it

The finger flows `build6175` (visits, statuses), `build6181` (Home), `build6190`, `build6191` (the opening, greeting, logging in), `build6173` (Training). On a phone: open it cold, by day and by night, with and without a network.

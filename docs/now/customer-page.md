# The customer page: the design link, the roof in 3D, the approval

One of the current files of `docs/now/` (`CLAUDE.md` has the map). It says how the page works **now**; the story of how it came to be is in
`docs/archive/` (`handover/app-link.md`, `design-link-solution.md`).

## What it is

SuryaX sends the customer **one WhatsApp message with one link**. The link opens a page with his roof in 3D: he turns it, scrolls through its parts,
and **approves the design** or **requests a change** with the spot shown on the roof. What he does comes back to the executive's phone.

The page exists once and is used twice: on the web at `/d/<code>`, and in the app as **Preview** (`design.html?app=1` in a frame over the app). It is drawn by
the app's own engine and 3D code, so it shows the same roof and the same numbers as the phone.

## How it works now

| Part of the page | The camera | What it says |
|---|---|---|
| Overview | From the front corner, the whole house | The customer's name, city, date, Design 1; kWp, panels, units a year*; Play tour, 3D view |
| Position on the roof | From above | The distances from the structure to the parapet in mm and feet, **on all four sides** ("At the parapet" where the structure ends there; "150 mm over the parapet", and that the next house adjoins, where it does; "70 mm to the dividing line" on a shared roof, the line itself drawn on the floor). An area of stone or brick slab that carries no column. What the panels take of the **open** roof, without the rooms on it. **Longer to scroll** (`SY.HOLD` in `story.js`): its words and the view stay for 38% of a window more |
| Raised structure | From the side, at eye level, with a person; as much higher as it takes to see the feet of the columns over our own parapet (`VW.feetSeen`), and from the place round the table where nothing of our roof lies large before it (`VW.steelSeen`, `VW.crowd`) | The two heights, the tilt with every direction the tables look, and what 6 × 8 ft are: the columns in front and at the rear. What stands before the structure there goes clear: a neighbour's house, and our own staircase headroom with all that stands on it |
| Sun and shade | From the south | The sun's path, the day moved by a finger, the panels in shade at each moment. In words first what is in shade from 9 am to 3 pm ("Up to 2 of 7 panels partly shaded, 9 am to 3 pm"), then what throws it **over the whole day**, the one that takes the most first ("Left neighbour: after 2:50 pm, late September to late December; otherwise after 3:10 pm": each hour beside its own days, `sun-shade.md`), three with their hours and months, the others by name; under the slider what the whole day takes of the year (`R.clientLine`, `whole`). So the words and the moving sun agree |
| Sunlight on the roof | Over the roof | The share of the year's sun each part of the roof gets |
| Generation | A slow way round | Units by month, the bars in the true proportion of their units, with the estimate note |
| Equipment | Under the panels, near a column, from the side where nothing stands before the steel (`VW.sight`) | Solar panels: quantity, make, wattage. Structure: coating, 6 × 8 ft. **Anchoring: Chemical anchoring**. Lightning arrester. **No sizes in mm** |
| Next steps | | Four steps (`LK.STEPS`): Booking and documents; Portal registration and DISCOM approval; Installation of the structure and panels; **Switch-on**. The line that joins them fills with the scroll and lights each number it reaches; scrolled up, it goes back |
| **Please note** (only where there is something) | | What he has to know before he approves (`R.customerNotes`): the size he asked for where the roof takes less ("For 8 kW 14 panels are needed. 8 fit on this roof with the upper floor kept free: 4.64 kWp."), what a planned floor will take, his solar water heater, his old panels or his dish antenna in the way of ours. The door of the headroom is the team's matter |
| Approve this design | | What is approved, the name, a signature if he likes; Request a change; a question on WhatsApp |

- **Nothing on the page says that something will be measured or verified later**, and there is no Draft mark: "We make the design after measuring." What is not
  measured is the team's own matter (`docs/now/building.md`, Pending measurements) and is not in the link's data either. The last lines say "drawn to scale from the measurements of this site" only when that is so (`d.measured`, `R.surveyed`).
- **A design made from a phone call says so** (`d.told`, `plan.told`; `building.md`): its foot line is "Drawn to scale from the details given by phone.", its distances are rounded to 100 mm and half a foot (`rough` in `story.js`), its surroundings are "as described on the phone", and in place of the approval stands
  **Your wishes for this design** with Request a change and the WhatsApp question (`answer.js`). The sheet in the app says "3D design page, by phone: no approval". Measured on site it is the next design, and that one asks for the approval.
- **No mark of the team is on the page**: the red clearance of a power line, the marks of what is not measured, the numbers of tables (`SC.bare`; until 28 Dec a red frame stood in the air beside the roof of a family with a line).
- **What changed** (Design 2 on; a line typed as the design is sent, optional) stands on the page, in the message and in his Preview.
- **A neighbour's house that hides a twentieth of the panels and the roof or more goes clear**, its shadow stays (`inTheWay`; the picture kept with the link leaves it out, `VW.hiding`).
- **The marks on the picture keep clear of what lies over it** (the keys, the tour's bar, the clock, the compass: `overIt` in `stage.js`).
- **The approval** covers the system size, the position, the height and the structure as drawn, not the price, payment or subsidy. Only the newest design can be
  approved, the first approval stands, and its words are numbered (`LK.TERMS`): changed words are a new entry, never an edit.
- **A changed plan is the next design** (Design 2) with a link of its own; the first link stays and names the new one. The same design keeps its link: `LK.mark` is
  the fingerprint of what is drawn (a changed phone number or note changes nothing, nor does a number that is confirmed as it stood).
- **Links do not expire.** A design of any earlier version must open on every later page.
- **What Arka hears**: an opening a sitting (new after 30 minutes away), the part and the seconds every 25 seconds; nothing of the person or the phone. `?staff=1`
  is not counted and the browser remembers it.
- **What is sent**: the plan without phone, address, notes, lead, document code (`LK.planFor`); the rules of the phone that made it; the results that take long
  (shade, year, map), worked out already; a picture. 35 to 60 KB.
- **At the visit** Preview takes the approval on the executive's phone; the record goes to the customer's chat (`LU.record`).

In the app: the first row of the Share tab (`LU.status()` says where the link stands: not set up, no lead, none, created, sent, opened, viewing, change
requested, approved, changed since), the sheet Design link (Preview, Send again, Copy link, QR code, change requests with Show the spot, activity, approval,
other designs), and Customer responses on Home.

**The address of the page** is typed once, by Shravan, in the company settings; Arka hands it to every phone with the login check.

## The code

| What | Where |
|---|---|
| The design as the page gets it | `www/js/engine/link.js`: `pack`, `unpack`, `mark`, `planFor`, `steps`, `stepsOf` (a link already sent keeps the steps it was sent with; only the two lines of 6.20 and 6.21 that he took out on 27 Dec are put right on the page), `TERMS` |
| The page | `www/design.html`, `www/css/design.css`, `www/js/page/stage.js` (roof and camera), `story.js` (the parts and their words, the sun's control, the steps), `answer.js` (approve, change, share, the record), `page.js` (loading, scroll, full view, tour, the word to Arka) |
| The app's side | `www/js/linkui.js` (`RP.linkui`) |
| The QR code | `www/js/engine/qr.js` |
| Arka | `supabase/migrations/20261225130000_design_links.sql`, `supabase/SCHEMA.md` ("The design link"), in the ark repository |
| On the web | Branch `web-static`, folder `web/` (its README), Cloudflare Workers, Worker `suryax-design`; made by `tools/web-sample.cjs` and `tools/web-page.mjs` |

**The camera's story** (`stage.js`, `CH`): each part has a direction, the points it must show, a margin, an hour and its layers; the distance is worked out for
every window (`fit`). Between two parts all of it is mixed (`story(s)`), and the picture follows softly (`damp`). `page.js` turns a place of the scroll into a
place of the story (`placeOf`: a part holds for the first quarter of its way, and for `SY.HOLD` more where it has one).

## Putting a change on the web

**A push of `web-static` is live at once**: only on Bharat's word. A push to `main` never changes the page.

```
NODE_PATH=/opt/node-tools/node_modules node tools/web-sample.cjs <folder>
node tools/web-page.mjs <the folder web of a worktree of web-static> <node_modules with three@0.170.0, esbuild, subset-font> <folder>
cd <that folder> && npx next build && npx wrangler dev --port 8799      # try it, then commit and push web-static
```

When the engine, the 3D scene or the page changed in a release, the page is made again, else customers see another roof than the app shows. A separate preview
without touching the web: `docs/now/release.md`.

## Why it is so

- "whats best to send to customer" (25 Dec): one link, because it is one press of Send and one tap for him, the family sees the same page, and we know whether it was
  seen. The PDF and the video stay for whoever asks.
- "Remove everything that says something will be measured or verified on site later ... We make the design after measuring." (27 Dec)
- "Equipment: solar panels show quantity, make and wattage only, no dimensions. Structure height is in feet only (6 × 8 ft), no mm. Remove Column bases and show
  Anchoring: Chemical anchoring in its place." (27 Dec)
- "Next steps: remove step 5. Step 4 says only Switch-on." and the line that "fills as the customer scrolls ... and it goes back when they scroll up." (27 Dec)
- The customer's name and city only; links on Arka's test database are for testing only; openings are shown to the team; links never expire (18 Dec).
- The page speaks to the customer, so "you" is right there; the rest of the word standard holds. ST Green Energy is the company on it; SuryaX stands only in the last line of the foot.

**The page on the web is made from the code of the live app** (`main`), never from that of a version on trial: a change on `suryax-next`, be it one heading, waits for his "go live" and is seen until then in the preview (`release.md`). `web-static` is
pushed as the last step only, for the push puts the page live at once; `main` is never pushed for the page: that releases SuryaX.

## Traps

- **Never make `test/fixtures/design-v1.json` again**: it is a design already sent. A test that fails on it says the page draws an old link differently.
- `three.js` for the web is cut to the names written as `T.Name` or `THREE.Name` in the page's files; a name built in another way is missing there.
- The letters are cut to Latin: a page in Hindi needs a font of its own.
- One 3D view at a time: while Preview is open the app's own view rests (`SC.setPaused`).
- A layer (map, path, clear panels) is on or off near its part, never half on the way: a half-coloured roof looks like a fault.
- Without a hidden bar the height of the window changes while a phone scrolls: sizes that must agree with the scroll use `svh`, and `page.js` measures the parts again.
- A check that reads the page a fixed time after a scroll fails on a slow machine: wait for a state, or call `RP.stage.rest()`.

## How to test

- `node --test test/link200.test.js test/qr200.test.js`; finger flows `build6200` (from the empty address to the approval, with a fake Arka), `page700` (what he
  asked for on 27 Dec, with a link sent before) and `corner700` (a design by phone, then the same one measured).
- Look at it: `node tools/dev/page-shots.cjs test/fixtures/design-v1.json <folder>` (every part, the steps, the foot); `hold` as a third word shows the longer stay.
- In the app on a computer: `index.html?demo=1&sheet=design` (Preview), `&sheet=link`, `&sheet=linksteps`; the page alone: `design.html?c=sample`.

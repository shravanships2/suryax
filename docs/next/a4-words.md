# Agent 4: icons, movement, language, the opening (7.0.0), handed back

Branch `next/a4-words`. The standard, the word list, icons and movement as they are now: `docs/now/words.md`; the opening: `docs/now/home.md`. Pictures: `/home/claude/next/a4-shots`, screenshots of the real app (nothing was made in Blender) and the drawings of the name.

## What is built and where

| | What | Where |
|---|---|---|
| Word list | 109 words with what they replace (320 words that are on no screen) and the local words the search takes. One list, read by the search, the test and the document | `engine/words.js`, `tools/dev/words-doc.mjs` writes it into `words.md` |
| Every text | Read and put into the standard: screens, pads, reports, PDF, video, messages, customer's page, training (six guides and the sample plans). The third step of Build is **Surroundings** | `www/js`, `design.html` |
| Walls | By their side everywhere ("From the rear wall"), with the number only where two are on one side ("right wall 4"); the PDF says both ("Wall 3, rear") | `engine/plan.js`: `wallName`, `theWall`, `wallTag`, `wallBoth`, `wallsName`; short: `sideCell`, `wallsCell`; of a distance: `distName`, `farName`, `dirName` |
| Old plans | A name the app gave is read in today's word; a person's own name stays | `PL.nameNow`, settings version 18 |
| Search | Local words of seven Indian languages, also a letter off ("mumti"); the City search finds the start of an older name ("Bomb" is Mumbai) | `RP.words.find`, `RP.cities.find` |
| Supplier | On nothing the customer gets | `RP.types.docText` |
| Icons | 81 symbols and ten trade icons, one for one thing; unclear, doubled and unused ones out | `tools/icons.mjs`, `test/icons700.test.js` |
| Movement | Tab, step, card, tray, a thing that is added: 240 to 280 ms | `motion.js` (`M.content`, `M.tray`), `scene.js` (`SC.rise`, `SC.over`), `app.js` (`renderTray`, `trayTo`) |
| The name | Letters of Marcellus, the X of one dark stroke and the light of its sun | `img/suryax.svg`, `tools/name.mjs`, `js/name.js` |
| The opening | The sun goes to the end of the X, its light falls, along it the ground opens onto the morning, which becomes the greeting's card | `open.js`, `css/motion.css`, `motion.js` |
| Head of Home, login | The name; in SuryaX Test with "Test" beside it, at the foot of login and settings "SuryaX Test" | `index.html`, `arka.js`, `app.js` (`nameTag`, `about`) |
| Android | One call more, `barsAt(top, foot, wait, ms)`: the phone's bars take the colours of the scene when the ground opens. The page is reading the app then and could not say it in time | `MainActivity.java` |

**Objects keep the picture of their own 3D model** in the lists to add, all of them, and the four roof types. An icon stands there only for what has none: parapet, perforated parapet, railing, table, existing panels.

**Why this name.** Five were drawn (`name-first-five.jpg`): the sun in the middle of an X of four rays, in Inter and in Marcellus; the sun in the upper notch of the X, drawn round and in Inter; the sun at the end of a stroke of light. The notch reads as a person with
raised arms, the four rays as an x with a dot. The stroke of light reads at once at 13 px, on light and on dark, goes with the greeting, and gives the opening its idea. Of five versions of it (`name-second-round.jpg`) the last: a wider stroke, a hair of space to the sun.

## Checked

| What | Result |
|---|---|
| Engine tests, on the last state | 324 of 324 |
| Finger tests on GitHub, run 112 (`b0ed9a8`) | Two of six parts whole; four checks of all read words that were changed that hour (the pad of a distance, a cell "From the .. wall" twice, the roof edge in words). Mended in `1d3c78e`, `81367e5`, `96e9c0d`; the lead's run on `next/lead` has them |
| Here since | `motion700`, `build6181`, `build6191`, `rest`, `phone`, `testapp700`: all passed |
| Words | `test/words171` reads about 6,560 texts against the standard and the list; the walk reads what it sees on the screen too |
| Screens at 360 px | 369 screens (steps, Solar, Sun, Share, cards of the sample and of all objects) and 197 of a house with the longest wall names (new place in the walk). What they found is mended: names out of their cells, titles of two lines, two pads up to 26 px over the view |
| PDF | All twelve pages looked at with that house and with one of 24 m: the walls' names lay on the lengths, one was hidden under a headroom, the tables ran over the margin. Mended |
| Opening, its length | 2,900 ms before (build 209), **2,900 now**, by the page's own clock (`tools/dev/opening-film.cjs`). On a page four times slower than this computer 2,486 and 2,477 |
| Opening, its first picture | First paint 228 ms before, 192 now; the movement begins at 262 and 266 (middle of nine) |
| Opening of cards, tabs, pad, settings, with their movement | Fourteen of them together 344 ms before, 336 now (`MOTION=1 tools/dev/open-speed.cjs`, 21 times each) |

What the movement costs, four times slower than this computer, before / now (`tools/dev/motion-speed.cjs`; this computer draws the 3D view without a graphics chip, about 100 ms a picture):

| | Longest frame, ms | Frames in 400 ms | Pages laid out |
|---|---|---|---|
| Tab | 21 / 18 | 25 / 25 | 4 / 5 |
| Tab while the view glides | 98 / 103 | 6 / 6 | 4 / 5 |
| Card | 137 / 154 | 3 / 3 | 45 / 45 |
| Card while the view glides | 150 / 156 | 3 / 3 | 46 / 45 |
| Tray down | 119 / 124 | 4 / 4 | 51 / 53 |
| Tray up | 109 / 125 | 5 / 4 | 58 / 53 |
| A thing added | 136 / 212 | 12 / 3 | 48 / 46 |

## Weak, or not done

- **The whole walk of the screens was not run on the last state**: I stopped mine so that the lead's could begin. `docs/now/words.md` says how.
- **A thing added** draws the 3D view for 280 ms, its shadow with it, as when a finger moves a thing. The tray on its way up draws the view as high as it is with the tray lowered, for 460 ms. Neither was seen on a phone.
- The Android change is not compiled here (a branch of an agent builds nothing).
- In the dark the green name crosses the night sky of the card for about 150 ms on its way to the head.
- A step's movement ends early when the tray is drawn again in that moment (a count that comes in).
- The sheet of icons shows 58 of 91 in their places: those of the screens I opened (no satellite image, no design link, no Electrical layout).

## Assumptions

- The local words are from dictionaries and from my knowledge of the languages, not from the team: to be read by one person each for Hindi, Marathi, Gujarati, Tamil, Telugu, Kannada, Bengali.
- 240 to 280 ms, 28 px of way, the sizes of the name in the opening (264 px) and in the head (44 px high): chosen by eye.

## Seen and left

- **Page 2 of the PDF: the three notes are his words of 7 Dec** and stand as they are. Proposed: "Additional charges are part of the project cost and are payable with the design approval payment." "For each floor above G+2, 16 to 20 m of cable and conduit is added."
  "The shortest cable route is assumed. Extra cable for another route at the customer's request is charged separately, payable with the milestone after design approval." The page keeps its rows and their order.
- The Electrical layout keeps its sentences ("you place every part"): only what the word list changes was changed there.
- The word "blocks" is no longer on the Position cells of a table: the pad says "Civil blocks from the front wall".
- The app's icon on the phone and the start screen's sun are as they were.
- The texts of the login name the person to contact when something is not set; left as they are.

## Wanted in files of others

- `docs/now/building.md`: "Around" is "Surroundings"; the names of walls and distances. `pdf-video.md`: "Design PDF", page "Shading objects", the rows of page 2, "4 right: 300" in the tables. `settings.md`: the company's logo stands on what the customer gets, no longer on Home.
- `docs/now/files.md`: `js/name.js` (made by `tools/name.mjs`) for `js/logo.js`; new `engine/words.js`, `img/suryax.svg`, `tools/dev/texts.cjs`, `words-doc.mjs`, `motion-speed.cjs`, `opening-film.cjs`, `test/names700`, `test/icons700`, the flow `motion700`.
- `docs/open-points.md`: the local words, the three notes of page 2.

## For Bharat to test

1. Open the app cold, by day and by night; tap in the middle of it. Then once with the phone's animations off.
2. On a plan: tabs, the three steps, a card, the tray down and up, quickly one after the other, and turn the view meanwhile.
3. All objects: type the words your team uses on a roof ("mumty", "chajja", "pani ki tanki" and your own). Tell me the ones it does not find.
4. A house with a corner cut out: place a staircase headroom and a tank there and read the names of the walls on the pad.
5. The design PDF, pages 5 and 7, with the person who installs: is "4 right: 300" clear beside the plan?

## New words he will see first

Surroundings (Around), Staircase headroom, Duct opening, Grill cover, Sunshade, Metal sheet roof, Perforated parapet, Stone slab roof, Concrete tank (Masonry tank), Future column (Column stub), Design PDF (Design document), Shading objects (Shadow objects), Change
requested, Required (Pending), Front wall, Right wall 4.

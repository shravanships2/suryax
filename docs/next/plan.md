# The next version (7.0.0): how the work is done, and where it stands

The brief, word for word: `brief.md`. **Read it first; it wins over everything here and over older notes.** This file: who does what, which files belong to whom at
which time, what the parts agree on, how to test. Kept current by Claude, the lead of this run (below: the lead).

## Where it stands

| Stage | Who | State |
|---|---|---|
| 0 | The lead: the branch, SuryaX Test, its release, the joints for new files | done, 27 Dec |
| 1 | Agent 1, the 3D look (`a1-look.md`), and agent 2, the building process, Indian roofs, cities, required measurements (`a2-build.md`, `build-process.md`, `indian-roofs.md`) | **done, 27 Dec**. With it, built ahead by the lead: Full view and the six points of the customer page (so that agents 3 and 4 work on the last layout) |
| 2 | Agent 3: every screen at 360 px, the settings in three places, the Owner account (`a3-ui.md`, `settings.md`). With it, from the lead's own two houses worked by hand (Lucknow, Bengaluru): things stand where they are tapped on a roof of any shape, sides and neighbours by name, a new outline keeps what was said of its walls, a solar water heater and the door of the headroom are kept free by the layout and asked or said where they are not, the objects' pictures rendered with Blender | **done, 28 Dec** |
| 3 | Agent 4: icons, words, motion, the SuryaX opening (`a4-words.md`). With it, from the lead's own houses worked by hand (Dehradun, Lucknow): a layout that is clear on the shortest day is moved a little where another day would shade it; the lightning arrester at the northern end of the highest table; one layout of the keys on every number pad; numbers on the model never under a button; brick slab roofs; the design PDF's tables and side views | **done, 28 Dec** |
| 4 | The lead: the documents finished (old ones to `docs/archive/`, the reader's test and his twelve gaps mended), the first rating (`rounds.md`) | done; the copies in the project STG are made once, after the last round |
| 5 | Improvement rounds, 5 at the most, one fresh reviewer each (`rounds.md`: the houses, the five weakest things of each, what was done) | rounds 1 to 5 **done, 28 Dec** |
| 6 | The lead: what the brief asks for at the end (below), the second rating (`rounds.md`), the copies in the project STG (`claude/suryax/`) | **done, 28 Dec**: build 241 |

**What he got at the end** (Claude artifacts, private to him): the report with the old and the new process, taps and time, pictures before and after, the five rounds, the ratings, what is missing and what is asked of him: https://claude.ai/artifact/5A8ULab8qwfUzrkcmiXsdB; the customer
page preview with six designs: https://claude.ai/artifact/1MdqWSx8eTtPRYiAkDzBHk; the sheet with the Indian roofs table, the word list, the cities and the sources: https://claude.ai/artifact/HS3rrQFMGv3FHYk9JHLBJr. Corrections he or the team make in the sheet's last column of the word list are read there first.

Live only on his words "go live". Until then nothing is pushed to `main` or to `web-static`, and `test-latest` stays.

## The branch and the app beside the present one

- Branch `suryax-next`; version 7.0.0. Its build is an app of its own, **SuryaX Test** (`in.stgreenenergy.roofplanner.test`, flavour `next` in `android/app/build.gradle`), with its own
  folder (Documents/SuryaX Test) and links (`suryaxtest://`). Released as `next-latest` and `next-v7.0.0-build-<n>`; pictures of its screens on the branch `shots-next`.
- `window.SURYAX_ARKA.channel === 'next'` in the test app (`js/testapp.js`, the lead's file; the hooks in `arka.js` and `linkui.js`): its plans go to a table of their own in Arka (`suryax_test_*`, Arka's request R97,
  in the test database since 27 Dec, 14:50); a plan of SuryaX is opened there as a copy, never written; its design links stay on the phone and do not open on the web (the message and the sheet say so); no PDF goes to
  Google Drive. The finger flow `testapp700` holds it: none of SuryaX's own functions is called, its plans are the same to the last letter.
- Company settings in Arka (`suryax_settings_get`, `suryax_settings_set`, `manage` and `settings_version` in `suryax_me`; Arka's request R98, in the test database since 27 Dec): the lock of the Owner account is there, tested with one owner and one employee login; the app's side is `js/company.js`, `js/settings.js` (`docs/now/settings.md`).
- Branches `next/<name>`: work on the way. A push to one runs the engine tests and all finger tests on GitHub (six machines, about 20 minutes), builds nothing.

## Rules for everybody

1. English only, plain and short. **No en dash and no em dash anywhere**: code, comments, texts, docs, commit messages. Code comments say why, with the version (7.0.0).
2. Texts on a screen are professional terms of solar and construction, in the standard of `docs/now/words.md`; `node --test test/words171.test.js` must pass. No filler, no cute
   lines, no sentences where a term and a number do. **New texts use the new words from the start**: Staircase headroom, Duct opening, Grill cover, Sunshade, Metal sheet roof, Perforated parapet, Stone slab roof
   (the old texts are changed by agent 4 in stage 3, all at once).
3. Measurements, sun and shade stay at least as exact as now. Nothing drawn for the eye may be taken for something of the plan. A number that is not measured or not from a source is said to be one, and goes to the open points.
4. What can happen by itself, happens by itself. Never make the 3D view smaller (the finger flow `viewsize700` holds the sizes of build 180: 343 px high at 360 x 740, 553 with the tray lowered). Every button at least 44 px high to a finger, at 360 px width nothing cut off.
5. Performance on his phone is good today: a change that costs frames, start time or seconds of layout is measured before and after (the same script, build 180 against now) and not kept if it is slower by more than a tenth.
6. Old plans, links already sent and the design's fixture (`test/fixtures/design-v1.json`, never made again) keep opening. Unknown keys in a plan are kept.
7. The Electrical layout is not touched. No new structure heights. No password, key, private name, phone number or address in code, docs or tests (test numbers: 9811100001 and up).
8. **Pictures that are rendered are rendered with Blender** (`python3 -c "import bpy"`, 5.3.1 is here, no graphics chip: Cycles on two cores, so small and few). The app's own 3D view stays three.js: a phone cannot run Blender.
   Screenshots of the app are screenshots, not renders, and are said to be that.
9. Nobody but the lead merges, pushes `suryax-next`, talks to Bharat or changes another one's files. Agents do not start agents.

## Who has which files

| Stage | Files | Whose |
|---|---|---|
| 3 | `.github`, `tools/*.sh`, `tools/build.mjs`, `tools/web-*`, `CLAUDE.md`, `docs/` but the report of agent 4, `docs/now/words.md` and `docs/now/home.md`; in `www/js/engine/plan.js`, `solar.js`, `layout.js`, `shade.js`, `report.js` all that is worked out | the lead |
| 3 | The behaviour of the Electrical layout | nobody |
| 3 | all other files of `www`, `test`, `tools/dev`, the words in every file, `docs/next/a4-words.md` | agent 4 |

A change wanted in a file that is not yours: write it in your report with the exact old and new text; the lead sees to it.

**The joints made in stage 0**: `RP.modes` (`app.js`, the comment there: a mode of the 3D view in a file of its own: tap, grab, drag, drop, labels, marks, tray, stop); `RP.appear.cell(w, { cell, lnOf, setBlock })` (one row in a
building's card, `build.js`); `RP.appear.demo(sh, q)`, `RP.adding.demo(sh, q)` (`main.js`: a screen opened by `&sheet=<name>` for pictures); empty files in their place in `index.html`, `design.html`, `selftest.html` and
the tests' lists: `engine/looks.js`, `engine/cities.js`, `models.js`, `appear.js`, `adding.js`, `css/appear.css`, `css/adding.css`; finger flows in files of their own (`test/ui/flows/*.cjs`, how: the comment at the end of `fingers.cjs`).

## What the parts agree on (data in a plan; all optional, absent means as in 6.21)

| Key | Meaning | Who writes it |
|---|---|---|
| `block.look = { wall, edge, floor, cop, ready }` | how a building looks: ids of `RP.looks` (wall colour, border colour, roof floor, parapet top, the ready look it came from). `block.wall` and `block.finish` of older plans are still read | agent 1 |
| `block.open = 'auto'` or `block.openings = [{ id, k, i, s, w, h, sill, f }]` | windows and doors on a building: by rule, or one by one (k: window, door, ...; i the wall, s mm along it from its first corner, f the storey, sill above that floor). Absent: **none**. For the eye only | agent 1 |
| `site.city` (the name printed), `site.cityId`, `site.lat`, `site.lon` | the plan's city. A plan without `cityId` is worked out exactly as before | agent 2 |
| `RP.cities`: `list(S)`, `get(id, S)`, `of(plan, S)`, `nearest(lat, lon, S)`, `match(text, S)`; `S.cities` the company's changes and additions `[{ id, name, state, lat, lon, units or null, months, ... }]` | the cities; the screens that edit `S.cities` are agent 3's | agent 2 |
| `plan.scope = 'roof'` | a plan of the roof only; absent: the full house. Switching loses nothing | agent 2 |
| `site.no` | the number of a plan among those of its lead, given as it is made (Plan 1, 2, 3 on Home) | the lead |
| `block.kind` `slabstone`, `slabbrick`, with `along` (the wall it starts from) | an area of the roof that is stone or brick slab: no column in it | the lead |
| `block.m.fd`, `m.fb`, `m.kv` | on the ground: its distance, its direction and the voltage of a line, each known by itself (`m.pos`: both places) | the lead |
| `plan.told` = 1 | a plan from a phone call: nothing of it counts as measured, its page takes no approval; `PL.untold` ends it on site | the lead |
| `plan.solar.wallGap`, `plan.solar.itemGap` | the clearances typed for this plan, kept by every table; absent under a raised structure: none | the lead |
| `block.clear` of an opening, `block.tank` of a concrete tank with its stand height (`block.lift`) | no panels above it; four columns under it | the lead |
| `plan.made = { t, r, o, a }` | the steps a new plan has gone through; a step On the roof (`o`) that nobody opened is asked | agent 2 |
| the split of the pending measurements: `RP.report.pending(plan, S, res)` gives `{ required: [...], standard: [...] }` | one place decides; every screen, the document and the link read it | agent 2 |

## Working, testing

- Each agent works in its own worktree and branch: agent 3 `/home/claude/next/a3` (`next/a3-ui`), agent 4 `/home/claude/next/a4` (`next/a4-words`). Commit often (small commits, a clear first line, ending with the line
  `Co-Authored-By: Claude <noreply@anthropic.com>`), push your own branch at each milestone.
- **Two cores for everybody.** Heavy things wait for one lock: `tools/dev/tests.sh [file ...]` (engine tests), `tools/dev/fingers.sh <flow ...>` (finger tests of chosen flows on a copy). Pictures and renders of more than 20 seconds: `flock -w 3000 /tmp/suryax-heavy.lock <command>`.
  All finger tests: push your branch and `tools/dev/ci.sh next/<name> 1500` (it waits and prints what failed), never all of them here.
- How each part works now: `docs/now/` (the map is in `CLAUDE.md`), each with its own traps. The full list of old traps: `docs/archive/handover/traps.md` and `traps-2.md`: search them for the thing you are about to touch.
- **Handing back**: a report of at most 120 lines in `docs/next/` (`a3-ui.md`, `a4-words.md`), committed: what is built and where, how it was checked with the numbers, what is weak or not done, what is an assumption, changes wanted
  in other people's files, three to five things for Bharat to test on his phone, the texts and words that are new.

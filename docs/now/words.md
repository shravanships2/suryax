# The words of the screen, the icons

One of the current files of `docs/now/` (`CLAUDE.md` has the map). The standard is agreed with him (`docs/archive/ui-redesign-proposal.md`, sections 2 and 6) and held by a test. The story: `docs/archive/handover/files-words.md`, `files-words-2.md`.

## The standard

1. A label is a noun of the trade. An action is one verb: Add, Remove, Move, Rotate, Duplicate, Apply, Reset, Restore, Select, Measure, Calculate, Optimise, Lock, Share, Export.
2. A status is a fact with its number and unit, not a sentence: "2 panels shaded, 21 Dec", "310 fewer units a year*".
3. A message says what happened and how to reverse it, in two short sentences at most.
4. Never on a screen: the app, we, our, you, idioms, contractions, an exclamation mark, please, sorry. (The message to a customer speaks to him; it is the one exception.)
5. **One word for one thing, the same on every screen, in the document, the video, the message and on the customer's page, and the same in every city.** No local or Hindi word: Staircase headroom (not mumty), Duct opening (not duct with tattar), Grill cover (not
   tattar), Sunshade (not chajja), Metal sheet roof (not tin shed), Perforated parapet (not jaali), Stone slab roof (not patti). **The search understands the local words.**
6. An estimate keeps its asterisk and its note. Lengths in mm with feet beside; a structure's height in feet, 6 × 8 ft.
7. Sentence case. Numbers with unit and separator: 1,000 L, 4.06 kWp, 12 Nov.
8. The customer never reads the supplier's name, a wind class, "verified on site", "draft" or "pending".
9. No filler, no slogan, no invented name. No em dash, no en dash.

`test/words171.test.js` reads every text of `www/js` and fails on a phrase that is not allowed (`WORDS=1` in front prints them with file and line). A text that has to be otherwise stands in its list `OWN` with the reason.

## The icons

One family: Material Symbols Rounded, weight 500, with trade icons drawn on its grid (`tools/icons.mjs`: `SET`, `TRADE`; `node tools/icons.mjs <folder of the package @material-symbols/svg-500>` writes `www/js/icons.js`). An object in a list to add shows the
picture of its own 3D model (`RP.thumbs`), not an icon.

## Why it is so

He has asked for the trade's terms eleven times in three weeks. A pass over the words did not hold; a written standard with a test did. One common word everywhere: "that anyone in India can understand" (27 Dec 2026).

## Traps

- A finger test that finds a button by its text breaks with the text.
- A name the app gave ("Mumty 1") is stored in old plans; a name a person typed is his.
- Local words belong into the search list of `adding.js`, never into a label.

# The improvement rounds of 7.0.0

What the brief asks: up to five rounds; in each one whole plan built by hand at 360 px from New plan to the design link, another house in another city each time; one fresh reviewer who built nothing;
the five weakest things, worst first; fixed; compared before and after from the same angle. The whole app rated out of 10 before the first round and after the last.

## The ratings

| | Before round 1 (28 Dec 2026, Claude, after the Jaipur house) | Why not more |
|---|---|---|
| Building speed | 8 | A usual house takes 27 taps, 48 before. What stands beside an upper floor has no corner to tap, and a person was never timed on a roof |
| Accuracy | 8.5 | Sizes to the millimetre, the shade of every cell over the whole year, 18 cities. It can ask for a distance nobody can measure; the units were never held against a plant of ours |
| Ease of use | 7.5 | The next question comes by itself. Some pads do not say from where to where a number goes; some hints are cut at 360 px |
| Look | 8.5 | The model, the opening and the page look like one product. A few drawings and rows are still tight |
| Language | 8.5 | One word for each thing. The local words of the search were read by nobody who speaks them |
| Customer page | 8.5 | Clear and calm. One distance on it goes through a building |


## Round 1 (28 Dec 2026): a corner house in Jaipur and a row house in Pune

**My own house** (Jaipur, 4 kW: an upper floor over the whole rear, the headroom before it, a perforated parapet, a tree over the road; 360 x 740, from New plan to the design link): 70 taps and 93 digits to the panels. What it found: a thing beside an
upper floor was asked its distance to the wall **behind** that floor, which nobody can measure; the corner between them had no place to tap; hints cut at 360 px; the depth of an upper floor without a word on where it is measured.
**The fresh reviewer** (Pune, 5 kW: headroom, tank, metal sheet roof, solar water heater, a railing in front; he read no document before he had worked the app): building speed 8, accuracy 5, ease of use 6, look 7, language 8, customer page 7.

| | The five weakest, worst first | What was done | Before | Now |
|---|---|---|---|---|
| 1 | **"5 kW does not fit" was said without trying the other walls**, and it was mostly wrong | A size that comes short along the wall nearest the south is laid out along the other walls, then true south; the Layout cell says where the tables look | Pune: 8 of 9 panels, 6,210 units, 93% solar access. 8 of 80 row houses short of 5 kW. Maximum on 20 houses: 314 panels | Pune: 9 of 9, 7,170 units, 98%. 2 of 80. 358 panels. A layout takes half the time |
| 2 | **After a correction the layout stayed as bad as the mistake** ("Auto, optimised" beside it) | It is worked out again behind the plan after every change of the roof and taken when it is better, with one line | A width typed 4,400 and put back to 4,300: 6 panels in place of 8 | The panels come back without a tap |
| 3 | **The size of a heater or tank, chosen after its distances, changed them** without a word | The litres are asked first; a size chosen later grows away from the walls the thing is measured from | 500 and 700 became 300 and 450 | 500 and 700 stay, for the heater, the tank, an AC unit |
| 4 | **A civil block 0 to 10 mm from a wall or a heater was "Fits", "Ready to send"** | Auto shifts a table a little for 50 mm of room where that costs nothing; below 20 mm it is said where the table cannot be shifted | 9 of 59 layouts under 20 mm; 4 undone by a wall 20 mm off | 1 of 60; 1 |
| 5 | **The papers**: "11:60 am", a line cut off, "To be confirmed" four times, five zeros, "up to 4 of 8 panels partly shaded, 26 Oct to 1 Mar and 18 Mar to 15 Sep" for half an hour a day | One clock for all pages, long lines go on, blanks are not printed, the shade with its cause, hours and cost | "Half our panels are in shade for ten months" | "... by the right neighbour, 9 am to 10:40 am, late October to early March. 7% of the year's units, already counted" |

And: distances from what stands in sight, with a corner to tap beside a room and an upper floor; a railing on one side from the parapet's pad; the tour of the customer page no longer stopped by a picture that comes late; "Table sizes that fit" on the empty roof
first; a palm's distance to its trunk in the PDF, as typed; one number for the shading loss; no direction named before the facing is known. Held by `test/ways700.test.js` (8), `test/sight700.test.js` (7) and the finger flow `round700`.
Left from this round: the roof's Front and Side are Inside length and Inside width on its card (both are right, two pairs of words); a card that is scrolled down has its X out of sight (the grip and Back close it).
Pictures from the same angle: `r1-before`, `r1-after` (sent at the end).

## Round 2 (28 Dec 2026): a two-family house in Chennai and an old row house in Shahganj, Agra

**My own house** (Chennai, 6 kW, G+2: headroom with a lift room beside it, two tanks, four outdoor units, a coconut palm and a mobile tower; 360 x 740): 59 taps and 77 digits to 11 panels, shadow-free all year. What it found, mended at once: the front of the house was
not marked while a place was asked; an outdoor unit stood with its back to the wrong wall and its duplicate went away from the wall; the height of a palm was asked without saying from where; after the distance of a tower only its foot was in sight.
**The fresh reviewer** (Agra, 3 kW: 6,100 by 15,240 between two neighbours of the same height, a taller one behind, the front 6,000 mm stone slab, headroom, tank on a stand, an 11 kV line; first run 73 taps, 65 digits; the same house without tank, area and line 21 taps,
34 digits, 71 seconds): building speed 8, accuracy 6, ease of use 7, look 8, language 8, customer page 7.

| | The five weakest, worst first | What was done | Before | Now |
|---|---|---|---|---|
| 1 | **The green key Next turned a number nobody measured into a measured one** | Next goes on and leaves it "not measured"; Confirm takes it as it stands. "From the measurements of this site" stands on the page and in the document only when it is so. A step that nobody opened is asked | A plan with three digits typed: "Ready to send" | The same plan: "3 measurements required": front, side, and what stands on the roof |
| 2 | **A roof that is part stone slab could not be entered**, and the table was put on the stone | Stone slab and Brick slab ask: the whole roof or a part of it. An area by its wall and its depth, without columns, told on the plan, in the document and on the page | Six panels anchored in an old stone slab, "Fits" | The columns stand on the concrete; the panels may lie over the edge of the stone |
| 3 | **Auto used up all the side room**: steel at a headroom, or over the wall shared with the neighbour, and "Fits" | Room beside the steel as beside the blocks; a shared parapet is the last place, and past its middle it is told with the mm as a point to review, on the card, in the document and on the page | 60 row houses, 5 kW: 21 with steel over the shared parapet, not told | None, for 0.1% of the units. At 3 kW 10 before, none now, and 0.2% more units |
| 4 | **A neighbour's height meant two things, 900 mm apart** (the slab, or the top one sees) | One meaning everywhere: the top of its parapet above our roof, with the parapet beside it to change | His house with the tops typed: 3,860 units in place of 4,090, shading loss 15.0% in place of 9.9% | The top that is typed is the top |
| 5 | **The shade said wrongly to the team, not completely to the customer** | "Up to 5 of 6 panels shaded, shading loss 10%"; the days in two levels. The page lists what takes the most first and names every cause | "5 panels shaded, all year". The neighbour that took ten times as much as the tank was not on the page | "5 of 6, 28 Oct to 4 Mar; 2 of 6, 5 Mar to 19 Apr and 10 Aug to 27 Oct". The neighbour first |

**And the ten smaller things of his list**: the plans of a lead keep their numbers; a plan that was only opened keeps "Ready"; labels in the document that were cut or lay under a number; "Length" says which way it runs; 4000 on a pad in metres, the voltage of a line asked;
the mark Purlin on the purlin; "1 of 6 panels in shade"; Back in Training; the last page of the document carries what is approved instead of two boxes on an empty page; Re-enter is the green key where a number is outside the usual range. Found beside it: the neighbour's wall
before two panels in the first picture the customer sees goes clear; the fourth side of the roof, where the structure ends at the parapet, stands on the page.
Taps and digits of the three counted houses are as before (27, 42, 24; 42, 54, 9). Held by `test/second700.test.js` (8) and the finger flow `second700`. Pictures from the same angle: `r2-before`, `r2-after` (sent at the end).
Left from this round: whether steel may stand over a shared parapet is Bharat's to say (`open-points.md`).

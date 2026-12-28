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

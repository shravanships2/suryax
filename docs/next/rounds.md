# The improvement rounds of 7.0.0

What the brief asks: up to five rounds; in each one whole plan built by hand at 360 px from New plan to the design link, another house in another city each time; one fresh reviewer who built nothing;
the five weakest things, worst first; fixed; compared before and after from the same angle. The whole app rated out of 10 before the first round and after the last.

## The ratings

Out of 10. First and last column: Claude's own. Between them the five fresh reviewers, each before his five were fixed. **Claude's first accuracy of 8.5 was wrong**: the first reviewer gave 5 and was right. Nobody fresh has rated the app since the last fixes.

| | Before round 1 | Round 1 | Round 2 | Round 3 | Round 4 | Round 5 | After round 5 | Why not more |
|---|---|---|---|---|---|---|---|---|
| Building speed | 8 | 8 | 8 | 8 | 8 | 8 | **8** | Half the taps, a third of the time by the model. No person was timed on a roof |
| Accuracy | 8.5 | 5 | 6 | 5 | 5 | 6 | **7.5** | Every fault that was found is mended, but each round found a serious one, so more are to be expected; the units were never held against a plant of ours |
| Ease of use | 7.5 | 6 | 7 | 7 | 7 | 7 | **8** | The next question comes by itself and nothing typed is lost. Layout options and the card of a table still carry much |
| Look | 8.5 | 7 | 8 | 8 | 8 | 8 | **8.5** | The model, the opening and the page look like one product. The joints of the floor and the plaster were judged on a computer screen only |
| Language | 8.5 | 8 | 8 | 8 | 8 | 8 | **8.5** | One word for each thing. The local words of the search were read by nobody who speaks them; "Duct opening" is no word for a courtyard |
| Customer page | 8.5 | 7 | 7 | 6 | 6 | 7 | **8** | True and calm. English only, and no money on it: the saving and the payback are the first question of a family |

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
Taps and digits of the three counted houses are as before (27, 42, 24; 42, 54, 9). Held by `test/second700.test.js` (9) and the finger flow `second700`. Pictures from the same angle: `r2-before`, `r2-after` (sent at the end).
Left from this round: whether steel may stand over a shared parapet is Bharat's to say (`open-points.md`).

## Round 3 (28 Dec 2026): a raised lane house in Kolkata, a part of a society's roof in Mumbai, half of a twin house in Ahmedabad

**My own houses** (Kolkata: 6 panels, shadow-free, 44 taps and 69 digits; Mumbai: 9,000 by 7,000 mm of a society's roof beside its lift room, 9 panels, 45 taps and 74 digits; 360 x 740). What they found, mended at once: a roof mapped in part was framed as if all of it were in
use; the first pad did not say that it asks for the area in use; the lift room was counted at the tile Room; the raised structure stood hidden behind the parapet; a number confirmed as it stood made a new design; 4000 on a pad in metres.
**The fresh reviewer** (Ahmedabad, 4 kW: his 5,800 by 13,000 of a roof of 11,600, a headroom on the line with two tanks, four old panels, a perforated parapet in front, a taller neighbour on the left): building speed 8, accuracy 5, ease of use 7, look 8, language 8, customer page 6.

| | The five weakest, worst first | What was done | Before (build 226) | Now |
|---|---|---|---|---|
| 1 | **Auto put two tables in the same place** at 8 kW, 10 kW and Max; Compare listed it, Share sent it. Two shapes flush on both long sides were "not overlapping" for the geometry: a weakness as old as the app (also in 6.21), met by Auto since round 1 | The shared area itself is cut out and measured; a layout is checked once more, table by table, before it is handed out. **While a table does not fit nothing goes to the customer**: no link, preview, document, video or message; the one key says Resolve | 8 kW: "14 panels, 9,770 units", four of them inside another table; approved and sent in two taps. 5 of 39 random houses | 14 panels that stand, 10,300 units. None in 2,300 pairs of shapes, 24 random houses at three sizes and the twin house at eight |
| 2 | **The line to the brother's half was not held**: civil blocks 40 mm past it, "Fits"; not drawn, not told; and Shared roof went on without its side | The blocks count as the steel does; 50 mm of room before the line as before a wall; the line is drawn on the roof, in the marking plan with its mm, on the customer's page ("Right 70 mm to the dividing line"); Next waits until the side is marked | 48 of 48 shared roofs with a taller neighbour had blocks past the line at 4 and 5 kW | None; "Fits, 66 mm to the dividing line" |
| 3 | **What the customer read about shade was not true**: "7% of the year's units" beside "2:50 pm to 3 pm"; those ten minutes take 0.1% | Each cause over the whole day, by what it takes; the two parts apart: what is in shade from 9 to 3, and what the whole day takes, with when. For the team the loss in its parts. Minutes are the last moment less the first | "Left neighbour: 2:50 pm to 3 pm", 7% | "Left neighbour: after 2:50 pm, all year. Over the whole day shade takes 7% of the year's units, most of it before 9 am and after 3 pm" |
| 4 | **Existing panels had no size of their own**, and a typed distance moved | The run asks the size of one panel (three usual ones, or length and width); it is kept on them whatever model is chosen for the new system; what is typed later keeps the distances; tapped near a wall they stand inside it and are measured from it | 1,000 typed from the rear wall became 988, 1,102, 1,242; four old 330 W panels drawn as 580 W | 1,000 stays 1,000 |
| 5 | **Numbers for the customer that did not agree**: bars of 560 and 630 units of one height, one direction named for two, 4,562 for 4,577, a dimension under a civil block | The bars in true proportion; every direction named; parts that add up; the marking plan with its dimensions on the free side, tables back to back included | see `r3-before` | `r3-after` |

**And the smaller ones**: "2/7" on the mark in place of a 2 beside a warning; the card says what a distance is measured to ("Civil blocks from the walls") and keeps the two in their places; the badge on Share is the number its line says; the door of a headroom nobody
looked at stands grey; "Water tank 1", "Water tank 2" in place of "Water tank 1,000 L 1"; the marks on the page's picture keep clear of its keys and the clock; "columns of 6 ft in front and 8 ft at the rear" under 6 x 8 ft; the scale of the top view on a plate of its length.
**Panels past the outer wall**: Auto lays none (his word, 5 Dec). Where one such layout makes 3% more or a panel more, it stands in Layout options with its mm and its clearance: here one table of 7 panels, 265 mm past the front wall, 5,900 units in place of 5,460. A person takes it.
**The shade is asked at every half cell**: until now 15 points of a panel said whether it is in shade; where a shadow can reach it and none of them is in it, all 144 are asked. The second program (`tools/dev/check`) agreed on 41 of 46 days in two Bengaluru sites, now on 45; its limit is
strict since. **The time of a layout**: the two reasons most places are refused for are asked first, the layouts are the same: Mumbai 8 kW 15.9 s before, 4.1 s now (build 180: 12.0); Pune 5 kW 4.1 and 3.0; the twin house 3.7 and 2.3 (build 180: 2.0, with 13% fewer units).
Held by `test/third700.test.js` (15), the finger flow `third700` (14 checks), and `tools/dev/monkey.cjs`: random taps on the 24 old plans, looking for a fault, "NaN", a cut text, work without end.
Left from this round: whether Auto may go past the outer wall over a road is Bharat's to say (`open-points.md`).

## Round 4 (28 Dec 2026): a slanted roof in Bhopal, an L-shaped one in Indore, a house with a penthouse in Hyderabad

**My own houses** (Bhopal, 5 kW: four walls and a diagonal, 57 taps and 86 digits to the panels, 60 taps to the link, 9 panels, 7,300 units, 99%; Indore, 4 kW: an L, 26 taps to 7 panels, 5,640 units, 98%; 360 x 740). What they found, mended at once: the numbers a slanted or an L-shaped
roof was measured by could not be seen again, so a wrong one meant all over again (they stand on the Roof step and on the card now, the diagonal too, and each can be corrected by itself); a dish antenna in the way of a table was not told (geometry decides: five satellites, the sun is
not asked); a card scrolled lost its head; the bar of a new object lay on the object; on the customer's page Equipment showed a table from its closed side; the diagonal is printed in the marking plan.
**The fresh reviewer** (Hyderabad, 8 kW: 7,700 by 13,100, a penthouse of 7,700 by 5,200 above which the family will build, a headroom with its door to the front, a tin shed, a solar water heater, neighbours of three heights): building speed 8, accuracy 5, ease of use 7, look 8, language 8,
customer page 6.

| | The five weakest, worst first | What was done | Before (build 232) | Now |
|---|---|---|---|---|
| 1 | **"Panels on top: No" was not obeyed**: a layout that stood stayed on that roof, up to the page the family approves | A roof set to No takes no table: "Does not fit", with the reason; Auto lays out again at once and says it in a line; the table sizes and Add table leave it out | 14 panels, 8 of them on the forbidden roof, "Auto, optimised" | "Does not fit" at once, then "8 of 14 panels, upper floor kept free" |
| 2 | **The length of a neighbour was taken and thrown away** | A building at a side has its own length and its own beginning, From the front corner; nobody typed them: as long as our wall. A second building at the same side takes the stretch that is left. What stands on the ground is put down clear of the house | 8,000 typed, 13,400 shown again. 85% solar access where the true house has 93% | 8,000 stays; "From the front corner" beside the gap |
| 3 | **A floor the family will build could not be told** | On the card of an upper floor: Planned floor, None or 1 floor. No panels on it, the layout is chosen for the time after it, and the Sun tab, the document and the customer's page say both numbers | 93% on the page, 83% a year later, and nobody knew | "92% of the sunlight, 83% with the planned floor" |
| 4 | **Auto shut the door to the roof**, hidden behind "1 more" | The choice between the layouts weighs a shut door and a water heater in the shade as the search does; the door is the first point to review; each row of Layout options carries its points; Share names every one | 6 + 6 panels, door blocked, heater in the shade | 6 + 4 panels, neither; the other two options say what is wrong with them |
| 5 | **The approval page against the document**: "before 9:40 am, all year" on one, "early August to mid April" in the other; the heater, the smaller size and the open part of the roof not said | One maker for both sentences, each hour beside its own days. **Please note**, before the approval: the size asked for and what fits, the planned floor, a water heater or old panels in the shade. The area is the roof without its upper floor | "21 m² of the 101 m² inside the parapet" | "before 9:40 am, early January to early April; otherwise before 9 am"; "21 m² of the 61 m² of open roof" |

**And the smaller ones**: "3 measurements entered, 2 confirmed" in place of "5 entered"; the water heater is taken by its whole body, not between its tubes; a whole word wins in the search ("penthouse" gives Upper floor, "ladder" Keep-out area); rows cut at 360 px; "11 h 5 min"; who sets the units per kW;
a copy of a plan is "Plan 2", not "Option 2"; the size of an upper floor inside its parapet in the document; "railing" where a railing stands; a shadow-free alternative is only offered under Auto when it brings no fault of its own.
**Nothing else moved**: of 40 random houses 38 are laid out as in build 232, the two others lose a clearance of 0 mm; 439,592 units a year in place of 439,581, in the same time.
**Found on the way by a run on GitHub that stopped twice**: a layout looked at again behind the plan was given up when the next number came in, and the plan stayed "being optimised" for good: it begins again now.
Held by `test/fourth700.test.js` (12) and the finger flow `fourth700` (16 checks).
Left from this round: a design is "sent" as soon as its message is opened (Android does not say whether it was); the floors of our own house are taken as G+1 without a question (they decide the cable's length, not the shade); the door stays out of the document (his word of 10 Dec) though the
reviewer asks for it.

## Round 5, the last one (28 Dec 2026): a sector plot in Noida, a corner house in Lucknow

**My own house** (Noida, 10 kW, G+2 on a sector plot: headroom with a lift room, six outdoor units in a row, two tanks, a tree and a tall neighbour; 360 x 740, from New plan to the design link): 111 taps and 151 digits, 18 panels, 13,080 units, 97% solar access. What it found, mended at once: **a tree typed 1,500 above
the roof over a grey number below zero became 1,500 below it, and its shadow was gone** (the minus stayed; it comes from its key now); ten numbers called required where five decide (six units in a row are asked once); things missing in the document where there are many; the warning of a door that nobody had placed; the structure's
pictures from behind the headroom; dimensions under civil blocks in the marking plan; a single point to review that led to a list.
**The fresh reviewer** (Lucknow, Gomti Nagar, facing 40°, in three sittings as it goes in life: a phone call, 23 taps and 4 digits to 11 panels; the visit with the tape, 11 panels, 7,980 units; the family wants 5 kW, 9 panels): building speed 8, accuracy 6, ease of use 7, look 8, language 8, customer page 7.

| | The five weakest, worst first | What was done | Before (build 235) | Now |
|---|---|---|---|---|
| 1 | **A typed number was thrown away by every way out but the green key**: another cell, the X, Back, a tap on the model, a link of the pad; the old one stayed "measured" | Every way out keeps it and says so in one line with the number Undo restores; one that cannot be is not taken, an unusual one is asked once | 9,250 typed, a tap on Side: Front is 9,144 again, and nobody asks for it | "Front: 9,250 mm saved. Undo restores 9,144 mm." |
| 2 | **What a customer says on the phone counted as measured**, and the page vouched for it | New plan: On site or By phone. A plan by phone counts nothing as measured, asks every number again on site, rounds its distances on the page and takes no approval | Two Confirms in the office: "Drawn to scale from the measurements of this site by ...", Approve design | "Drawn to scale from the details given by phone.", Request a change; after Start measuring a plan like any other |
| 3 | **Parapet clearance stood in its cell and no table kept it**; Clearance around objects the same | What is typed is kept by glass, steel and civil blocks, Auto lays out for it, and the Layout cell names it where it costs panels. Nothing typed: None | 600 typed, the tables stay at 0; 80 of 90 random houses nearer than the 300 that was shown | Nearest 600; 6,330 units in place of 6,550, said before it is promised |
| 4 | **Two small tables at a right angle on a house that faces a diagonal**, their units added, nobody told | One way first; two ways only where one leaves panels out, and then told: "SW 6 panels, SE 3 panels: one MPPT input each" on the Layout cell and in the document | 26 of 320 random houses near a diagonal | None of them, all with all their panels, for 0.7% of the units |
| 5 | **A red frame over the road on the customer's page**: the clearance of a power line, a mark for the team | The page hides what is the team's; pole and wires stay | In its first picture, in the tour and behind the panels | Gone |

**And his smaller ones**: a concrete tank on four columns with its stand height; Panels above, Yes or No, on a duct opening, so that a courtyard stays under the sky without a second object; a tap on a tank that stands there takes it instead of putting another into it; What changed in Preview; no "Table 2" on the page;
in the document the neighbour's own height before that of its tank, a headline inside its margin, short distances readable beside their wall, open roof counted without the courtyard; "Now" on the sheet of a tree's direction; the line of a table that does not fit clear of the compass; "barsati" finds Room; 2450 on a pad in
feet.
**Found when the three houses were counted once more**: on a part of a large roof the far headroom could not be tapped any more, because since the morning only the part was framed (24 taps became none); all of the drawn roof is in sight while a place is asked for, and the count is 24 again.
**Nothing else moved**: of 120 random houses of any facing 118 are laid out as in build 235, 871 panels both, 549,481 units in place of 549,512, in the same time. (On a house that faces a diagonal 8 to 10 kW takes a fifth longer, because both ways are worked out: the other one wins on every third of them, by up to 16%.)
Held by `test/fifth700.test.js` (9) and the finger flows `fifth700` (14 checks) and `corner700` (13 checks).
Left from this round: "Duct opening" is no word for a courtyard; a design by phone goes out though nobody measured, and what it may do is Bharat's to say (`open-points.md`); two ways are counted as if each had its own input at the inverter.

## After the rounds: one more house, once through every screen (28 Dec 2026, late)

A row house in Agra, 5 kW, from New plan to the design page and the document, in the build made after round 5, and the emulator's 85 pictures of it. Five small things, mended:

| What was seen | Now |
|---|---|
| The units of the two tables, 4,340 and 2,070, stood under a total of 6,400 | They add up |
| The mark Optimised position +1.6%, which is tapped to move the table, lay half under Rotate, Move, Duplicate, Delete at 360 px | It stands right above the bar |
| Shading objects in the document: the front corner of the model's base was cut off | The whole base |
| Lines of the document that ended inside a term: "6-panel table (2" and "× 3)", "2,400" and "mm (rear)" | A number stays with its unit |
| A white strip under the foot of the customer's page | The foot goes down to the edge |

Held by one check more in each of `page700`, `build6160` and two in `corner700`.

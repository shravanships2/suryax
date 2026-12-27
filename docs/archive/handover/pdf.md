# SuryaX handover: section 7, the design document

Part of the handover in `docs/handover/`. `CLAUDE.md` is read first and holds the map of all the files and how
to keep them. Kept in the STG project as `claude/roof-planner-handover-pdf.md`.

## 7. The design document (`www/js/doc.js`)

Modelled on SolarSquare's 3D design document in what it shows, in our own design. A4 upright, 11 pages
(10 when the approval page is left out or made a separate PDF); 6.6.1: 12 (11) with the annual shade
analysis on a page of its own after the shade page (6.6.0 had it on the shade page and a Generation page
after it); 6.8: 13 (12) with the Electrical layout:

1. **Design summary**: 3D picture, customer, address, the ST Green ID (6.0: the lead code; else as typed), date, Prepared by
   (the plan's executive), six tiles (system size, panels, tilt and facing, solar access, "Generation*, units a year",
   panel height; 6.3.1: the asterisk on the label only; 6.14.2: the trade's terms),
   structure (6.6: wrapped, with its column heights), the shade over the year in one line with a dot (6.6:
   "Shade between 9 am and 3 pm for about 3 months a year: early November to early February", green "No
   shade between 9 am and 3 pm on any day of the year"; 6.6.1: only when the analysis is printed), the
   estimate note. Above the footer rule the **one credit line** of the document: on the
   left the app's icon (36 px), "SuryaX" and "Solar Roof Planner"; on the right "Developed by Shravan
   Chaudhary".
2. **Project details**, as SolarSquare's page (5.5: "the table like them exactly"): tables boxed in black
   with the names in bold. Client Name, ST Green Id, Project Capacity (kWp only: the panels are on page
   1), Structure Type, Inverter Location, Payment Type, Excess Cable Consumption, Overhang Possibility
   ("Not Overhang", or the mm past which wall), Offering Type; then Additional Charges with "In Rupees/-"
   (Extra Cable Cost, Inverter Location Charge, Convenience fees, Total Additional Charges in bold), plain
   numbers, zeros too; **Additional Note**, the company's standing points of App settings, numbered (by
   default SolarSquare's points 1, 3 and 5 word for word); the cable table DC, AC, LA, Earthing, Conduit.
   A detail nobody typed prints "To be confirmed" in grey; 6.6: a long value (the structure with its
   column heights) takes a second line in its box (`linesOf`), not an ellipsis. With the approval page left out or separate,
   the plan's Notes and "Before installation, the customer will arrange" print here, so they are never lost.
3. **Top view**: a **true plan** (`SC.shot(w, h, setup, plan)` with an orthographic camera looking straight
   down, the front of the house at the foot), north, a scale bar; no worker (6.3.1: from above he was a dot
   with a long shadow). The list of tables only with more than one
   table. Why: the perspective picture of 5.3.0 drew high things further out, so the panels looked as if
   they reached over the wall.
4. **3D views** from two more sides (the other side; from behind the panels), not the picture of page 1.
5. **Roof dimensions** (every wall, parapet, each item numbered with size and distance from walls). 6.3.1:
   only what stands on the roof (a balcony or chajja on a wall is below it); a duct has no "× 0 h"; each
   number goes where it is clear of the others and of what stands on its item (`placeTags`: inside the
   item, else beside it with a short line), so the tank no longer hides the mumty's number. 6.3.2: under
   the roof area line, **"All dimensions are from the site survey (tolerance ±300 mm) and are verified on
   site before installation."** (Bharat, 8 Dec: "say that these measurements can have error margin upto
   300 or 400mm"; the number is App settings, Design PDF, Measurement tolerance; Not printed leaves the
   line out; `marks.tolerance`). Existing panels on our roof are drawn dashed and listed ("Existing panels",
   their size and high edge, their walls). 6.11: the roof edge in words (`edgeText`): "Parapet 900 high on walls 1, 3,
   4; railing 1,000 high on wall 2 (mm). Parts of another height: wall 1, 1,500 high for 2,300 from 300 along it."
6. **Shadow objects** (3D, plan, table: height above our roof, gap, side). 6.3.1: only what rises above our
   roof is lettered and listed; anything lower is drawn plain and named in one line under the table.
7. **Structure layout plan** (SolarSquare's "TSM view": columns named, column spacing, distance to two
   walls, the diagonal). 6.3.1: when the tables take a small part of the roof (shown larger by at least
   1.35 times), the plan shows only that part (the tables, their columns and the walls they are measured
   from, 900 round them) cut at a frame, the walls in it named, and a **Key plan** (the whole roof, the
   tables in green, the part shown in a dashed box) in a corner where it covers no column or dimension.
   Column names have a white edge. The two walls are ones the table stands in front of (section 6).
8. **Side view** (two 3D views and one frame to scale with every height, a worker 1,727 mm (5 ft 8 in) tall
   under the panels). 6.4: each column stands on its plate on the roof, its own length along it in white
   ("Column 1,800", "Column 2,400"; with a column height adjustment the adjusted length), and the civil
   block is drawn over its foot with its height in it (300). The caption: "The base plates are anchored on
   the roof and a civil block of 300 is cast round the foot of each column" (and, with a column height
   adjustment, "The columns are 150 shorter than the kit's (column height adjustment)", or longer). The
   panel edges from the roof: 1,687 and 2,725 with the 580 W panel. 6.3.3 had dimensioned the column tops at 2,105 and 2,705 (block under the plate): gone.
   `marks.tops` (1,805 and 2,405) and `marks.block` for the tests. 6.13.0: a new plan's block is 240 × 200 × 130 (his
   22:40), so the sample plan's side view shows 130 (`marks.block` 130) and the caption "a civil block of 130".
9. **Structure colour coding** (steel by colour, sections and lengths; 6.7: the lightning arrester in copper, a
   row with its rod, its height and where it stands, "Copper, 25 mm rod, clamped on the purlin", "1,000, Table 1,
   top purlin, west end"; 6.4: the columns' lengths with the
   column height adjustment; 6.5: each table's when they differ, "Table 1: 1,800 front, 2,400 back; Table 2:
   2,100 front, 2,700 back"). Page 1 and 2's Structure line gives the column heights as a specification
   (6.6; Bharat, 9 Dec: "use proper terms", of 6.5's "columns 300 mm longer than standard"): "Prefab kit, hot
   dip · 3 kW set · Column height 1,800 mm (front) and 2,400 mm (back)", always, or per table when they
   differ ("Column height: Table 1 1,800 mm (front) and 2,400 mm (back); Table 2 2,100 mm (front) and 2,700
   mm (back)", `columnsText`, `colHeights`). Page 8's caption gives "Column height ... (front) and ...
   (back)" when the columns are adjusted, and the other tables' column heights and panel heights when they
   differ from the table drawn.
   6.13.0: page 1 and 2's line names the **structure type**: "Prefab kit, ASK 150 Hot dip · 3 kW set · Column height
   ..." (`TY.ofPlan`; a plan made before by its steel), "... on civil pedestals" when its foot is a pedestal. Page 8's
   caption on a pedestal: "The base plates are anchored on top of civil pedestals 130 high: the columns stand on them"
   (and the drawing has no side bracing for a type without it). Page 9: its 3D picture is the true sections in the
   colours by part; the rows from the type (Side bracing and Rear bracing left out when the type has none, "a cross in
   each bay"; Base plates "4 chemical anchors each", ", on the pedestal"; "Civil pedestals" for "Civil blocks"); the
   caption "Structure type ASK 150 Hot dip. Fasteners: M10 × 20 and M8 × 20, SS 304 nuts and bolts. Structure for Table
   1: 3 kW + 3 kW joined." The WhatsApp message names the coating of the type ("prefabricated, hot dip galvanised
   steel", "ZAM coated steel", "galvalume steel", ...).
10. **Sun and shade** (true plans of 21 December at 9, 12 and 3, 420 tall, no worker; sun score; units* with
    the full note; design checks, without the shade line already in the table above them). 6.6: the caption
    "21 December has the longest shadows of the year: the shade of this day is checked on every plan." in
    place of "If the panels are clear on this day they are clear all year" (not true: the worked example's
    tower shades in spring and autumn and not in December). The table Sun and shade: Sun score, Panels with
    shade on 21 December, 6.6: Days with shade in a year (when the analysis is printed), Generation lost to
    shade in a year*. 6.6.1 (Bharat, 9 Dec 10:26: "lets not squeeze the shade photo page"): the plans are
    always full size (6.6.0 made them 300 tall to fit the analysis under them). **Design checks**
    (`checksOf`, six at most, `checksBlock`): the heading and as many as fit above the foot; the rest go
    to the Notes and approval page before the approval, "Design checks, continued" when some were printed
    here (`x.carry`, the context the pages of one build share), else to the end of the analysis page when
    the approval page is not in this PDF, else the heading counts them ("Design checks, 1 of 4"). With the
    months and four rows, no check fits on this page: they are on page 12. **6.14.2**: the rows are
    Solar access, whole year; Panels with shade on 21 December; Days with shade in a year; Shading loss, whole year (no
    asterisk: a share worked out from the geometry); under the months Generation* (units a year), Generation a day*,
    Specific yield* (units per kW a year), Best months · lowest months; the note ends with what Solar access is (one line, as
    the Sun score's before: a longer note ran past the frame on the worked example with the tower). 6.3.2: **Generation,
    month by month*** (App settings, Design PDF, Generation month by month: shown by default; Bharat, 8 Dec:
    "keep it optional"): the twelve months as bars with their units, then Units a year*, Units a day*
    (lowest month to best month), Best months · lowest months (`generation()`, `marks.months`); not shown,
    the table keeps one row, Estimated generation*. The note: "*Indicative estimate: 1,310 units per kW a
    year, spread over the months, then corrected for the tilt and facing of the panels and the shade found
    on this roof. ..." (`D.estimate`; the short form on page 1 and the video, the months form without the
    sun score in the app's Generation sheet).
11. **Annual shade analysis** (6.6.1, a page of its own, `yearPage`, `yearBlock`; App settings, Design PDF and
    video, Annual shade analysis, shown by default; `marks.year`): the statement with its dot and its periods
    as early, mid or late in a month, the chart (`yearChart`, the same drawing as the app's sheet, larger
    here), "Shade between 9 am and 3 pm, by object" (`yearTable`: Object, Period of the year with one period
    a line, Time of day, Panels, Longest a day; the rows that fit, then "And N more, each with less
    shade."), "Possible shade: Neighbour 1, if it is 500 mm taller than set, ... Its height is to be
    measured.", and the note (every day, every 10 minutes; half the direct sun on any part; 300 mm of height
    moves a period by a few days). The page's title names it: no heading of its own. Not shown: no page.
    6.7: the lightning arrester is the last of the objects ("Lightning arrester", "Thin shadow line" on the app's
    row), and its line is said in a sentence of its own under the statement, "The lightning arrester's thin
    shadow line crosses one panel, 12:50 pm to 2:50 pm, every day."; the statement, the periods and the chart
    are of the things round the panels only. When it is the only one, the statement reads, in green, "Only the
    thin shadow line of the lightning arrester between 9 am and 3 pm, every day" with "Nothing else shades the
    panels on any day of the year." (also page 1's line and the Sun tab), and the video's last card and the
    message "Only the lightning arrester's thin shadow line, 12:50 pm to 2:50 pm". Page 10's row Panels with
    shade on 21 December: "None; the lightning arrester's thin line crosses one panel".
12. **Electrical layout** (6.8, `elecPage`; 6.9: the picture from `RP.elecui.pose`, with the length tags; the closing
    line says the rule of App settings; the layout's checks print in the design checks only when this page is in the
    PDF; only when the plan's Electrical layout is on and Included): the house as
    glass with every part and cable (a picture of its own, seen from outside the inverter's wall and framing the
    house from the ground up with every part and run), the key (DC, AC, Earthing, LA; dashed: behind a wall, or a
    run measured by tape), **Cables** (each with its route and the cable to order, or Not laid, and its way in
    words), **Parts** (the inverter's make, model and size and where it hangs, with the DCDB and the ACDB; the
    meter board; the pits), and "Positions and routes as decided at the site survey with the client. They are
    confirmed on site before installation. Cable to order: the route plus 10% and 1 m at each end, for each run."
    (`marks.elec`). With it in the PDF, page 2's Inverter Location ("G+1, wall 1 of the house, outside") and its
    cable table (DC, AC, LA, Earthing, Conduit, the lengths to order) come from the layout unless typed in Project
    details (a typed length comes first).
13. **Notes and approval**: the plan's notes, what the customer will arrange, (6.6.1) the design checks
    that did not fit on page 10, and two plain boxes to sign with the name in bold under each, "Design done
    by" and "Client signature" (as on SolarSquare's site form). No names or credit printed in them.

6.7: every 3D picture of the document (and of the video) has the sky, the panels in their model's look, the steel
in its coating's colour, the lightning arrester and its shadow line (drawn at the hour of the picture); pages 5
and 6 do not list the LA (open point 120).

Every page: the company's logo (the S7 ST Green logo, or the one of App settings, Company) at the head left, the page title at the right, a green rule. At the
foot: page 1 the website and the phones, the other pages the customer's name; "Page n of N" on the right.
The tag line "Solar Done Right" is printed nowhere. The separate approval sheet has the customer, the
project ID and the date at its foot. The PDF names "SuryaX Solar Roof Planner" as its producer.

How: each page is drawn on one canvas (1,240 × 1,754), 3D pictures by `scene.shot()` at a size of their
own, drawings in 2D. Each page is kept as a JPEG. The preview (`RP.doc.open()`) shows them all; **Share
PDF** joins them with a writer of our own (`RP.doc.pdf`, one JPEG a page) and hands the file to Android's
share sheet. No library. About 1.6 MB. Capacity, structure and overhang are taken from the design; the rest
from Project details and Settings. Each page object carries `marks` (logo drawn, credit drawn) for the tests.

**3D pictures never follow the screen (5.3).** While the document is built the scene is drawn clean (no
sun colours, no see-through panels, no zone, nothing picked), every 3D picture is lit by the sun of
21 December at noon (the sun page: 9 am, 12 noon, 3 pm) and seen from an angle `views.js` works out:
`VW.best` tries angles from the front of the panels and keeps the first that sees them all, else the one
that sees most; `CAM.frame` places the camera so the house and panels fill the picture with a 5% margin.
The second 3D view is from the other side (`avoid` the first angle). The side views look at one table
(named From the front, From the side, or From the front, at an angle when taller neighbours block the
side). The whole-site picture fits the corners of every block (`VW.sitePoints`), not an empty box. Pictures
are drawn at twice their size and made smaller (smooth edges); the shadow map is 4,096 while the document
is built. A finger test builds the document twice with the camera, the time and the Steel view changed in
between and checks the pictures are the same.

**The worker (5.3; 6.3.1: 1,676 mm; 6.4: 1,727 mm).** A site worker 1,727 mm (5 ft 8 in; Bharat, 8 Dec: "put
the person height to 5.8 feet (convert it into mm)"; 6.3.1 had 1,676 for "5.6 feet") to the top of the helmet, modelled 1,700 and drawn smaller (`SC.PERSON_H`) (yellow helmet, blue jacket with two
light bands, dark trousers, boots): in 3D (`scene.js`, `SC.setPerson`) on the roof beside the first table
in the 3D views (or under the low edge of the panels when the table fills the roof), under the panels
between two frames in the side views, the colour coding and the app's Steel view (`VW.personSpot`); and
drawn to scale under the panels in the side drawing, behind the frame, with its 1,727 dimension. Not in
the plans straight down (pages 3 and 10).

**6.14.0.** The roof page (and the paper sketch of the guide's examples) dimension a roof typed inside its parapet
**inside the parapet**, the dimension lines kept outside the walls; its caption: "Roof area inside the parapet 90.1 m²
(96.0 m² to the outside of the walls). ... Lengths in mm, inside the parapet." Where a parapet stands on the chajja
edge, the walls below are **dashed** on the roof page,
with the line "Dashed: the walls below, where the parapet stands on the chajja edge. The chajja past them is a
cantilever: no column or civil block on it."; the roof edge text says "on the chajja edge on wall 1" and that parts of
another height are from the inside corner. Tables are named by panels ("6-panel table (2 × 3)"). The steel table's
Purlins row says how the pieces meet: "one piece a line", "lapped 150 over a frame", "spliced end to end", or for sets
joined "sets lapped 150 at the joint". The steel pictures are the plain shapes of 6.14 (`kitSteel`), in the colours of
the key.

**6.14.1.** A mumty or a room whose parapet stands on its chajja edge has its walls **dashed** on the roof page too
(`drawBlock`), and the list of what stands on the roof gives a building by its walls (`sizeText` on `w.body || w.poly`).
The side drawing's civil block and its caption follow the plan as before (`marks.block`: 140 on a new plan). The steel
pictures are the true sections again (`kitSteel` of 6.14.1), in the colours of the key; the hat purlin shows as a hat.
The design checks name a thing that stands past a wall ("The AC stands 425 mm past wall 2 of the house. Move it
inside."). The pages are otherwise those of 6.14.0: the rework of the document (a customer design and a site sheet) is
6.16.1 (`docs/build-notes.md`).

### 6.15.0: the pictures with their light gathered

`SC.shot` (`scene.js`) draws a picture of the document over many frames where the phone can draw into half floats
(`canGather`: WebGL 2 with `EXT_color_buffer_float` or `EXT_color_buffer_half_float`): each frame the sun from another
point of its disc (0.27° of radius), the sky's light from another point of the sky as a light with shadows of its own (512
map; the hemisphere keeps 40%), the picture moved by a part of a pixel; the frames added in a half float picture
(`quads`: an adding pass and a showing pass with the tone mapping) and averaged. The points follow Roberts' R sequence
(`rq`), so any count of frames covers them evenly and the same picture comes out every time. The shadow boxes are fitted
to what the picture shows (`seen`: a grid over the site, from the ground to the top of the highest thing, the points
inside the picture, their box at seven heights) and deep enough for all that can shade them (`fitLight`); the sun's map is
2,048 while it draws. **Frames**: 20 (Normal), 32 (Sharp), 1 (Fast); a slow phone draws fewer: the second frame is timed
(one pixel read back) and the frames kept to about 1.2 s a picture, at least 4 (open point 330). With many frames the
picture is drawn at its own size (the jitter smooths the edges); with one frame at twice the size and made smaller, as
before. `SC.gathered` (ms) and `SC.gatheredN` (frames) say what the last picture took. `root.SURYAX_GATHER` (a number)
stands for all: the finger tests draw one frame except where they check this.

### 6.15.1: Draft on page 1

While a number of the plan is not measured (`R.toMeasure`), page 1 carries a pale gold box beside its title, the words
in dark brown (`roundRect`): "Draft: 23 numbers not measured, surroundings not entered, house facing not set" (`R.draftText`);
under the title when the title leaves no room. Nothing else on the page moves. A plan with every number measured has no
box. The message carries the same line (`R.message`), the PDF's summary for Home and Arka the state and the count
(`D.summary`: `state`, `to_measure`). Words changed on the pages: Project roof, Surroundings, Height above the roof
(mm), Gap to the house (mm), "Not calculated for this design."

### 6.16.0: every civil block, the long tables, the words

- **Structure layout plan**: the list under the plan has a frame a row (front and rear column, each with its length and its
  block's distance from two walls: `FRAMES`, `blockRows`). Until 6.15.1 it stopped after 16 columns and left the rest out: a
  plan of two tables could be missing blocks. With more than 13 frames the list goes to pages of its own after it, **Civil
  block positions** (44 rows a page, `blockPages`, put in by `pagesFor`), and the plan takes the room (`box.h` 1,280).
- Its dimensions: the distance to a wall stands on the side away from the table; a bay too short for its number (650 or
  1,300 where two sets join) has the number a row further out (`dim`, `o.step`). Frame span on the right, bays along the front.
- **Top view**: every table in the list (it was the first five), with a short size: "20-panel (10 + 10)", "8-panel (2 x 4)"
  (`setShort`); with more than nine, the last line says how many more.
- **Sun and shade**: Solar access is explained as the share of the year's units kept with this shade; "None (the arrester's thin
  line only)". The units by the formula of 6.16.0 (`engine-3.md`).
- Words: rear columns, R1; "2,470, 3,630, lapped 150 at the joint". The Sun map and the sun's path are never on a page.

## 6.18.0

- **The Structure line** (page 1, Project details' Structure Type, the design page's data): `RP.types.docText`,
  then as before the pedestals, the tables and the column heights in mm: "ASK prefabricated kit, elevated, 6 × 8 ft,
  hot-dip galvanised · 8-panel table (2 × 4) · Column height 1,800 mm (front) and 2,400 mm (rear)". A site-cut
  plan: "Site-cut structure, elevated, 6 × 8 ft, GI". A type with a name of its own: "Prefabricated kit, <name>".
- **The roof page**: an existing table's row reads "Existing · 6 panels" (it read "Existing panels").
- **The pictures**: existing panels on the customer's own house are drawn as panels with their outline; the tag of
  the Plan view is never in a picture (`SC.shot` hides it).

## 6.20.0

- **Page 1: the design's code and its QR code**, at the right of the title, when the design on the screen has a link that is
  switched on (`linkui.current`): the code (K7M2-P9QX-4T) under the square, beside it "See it in 3D. Scan or tap to open and
  approve". Tapped in the PDF it opens the page. Without a link nothing of it is there.
- **The last page: the approval.** Once the design is approved, the box of the client's signature carries the signature drawn on
  the page or at the visit, else the name typed; the line under it says by whom, how (on the design page, at the visit, on
  paper, on WhatsApp), when, and which design. The words above it are those of the design page (`LK.TERMS`).
- `docKey` holds `linkui.docMark` (address, number of the design, approval): a design that was approved since makes the
  document anew. `summary.mark` goes to Arka with the plan, so Home knows of a changed design without opening it.
- **The structure is named by the height it has**: "elevated, 9 × 11 ft" for the 6 × 8 ft kit with columns 900 mm longer; the
  parts list says "6 × 8 ft kit, columns +900 mm".

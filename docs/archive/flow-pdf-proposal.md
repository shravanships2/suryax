# SuryaX: the flow of the app, the design PDF and the approval, the structure form, the look, accuracy

16 Dec 2026, 00:28. The sixth paper. **Proposed and noted, not built** ("propose and find solution or note it, do that
here, don't code yet"). It answers his message of that hour, which answers the questions of the fifth paper
(`docs/fixes-plan-proposal.md`) and asks for five new things. The build notes of every version, written so that the
coding is quick and exact, are in **`docs/build-notes.md`**. Pictures, in `docs/flow-pdf/`: board 1 the guided plan,
board 2 the PDF now and proposed, board 3 the approval, board 4 the architect's look with the plant real.
Kept in the STG project as `claude/suryax-flow-pdf-proposal.md`.

## 1. His message, as read

| His words | Read as | Where |
|---|---|---|
| "first thing i found the bugs in 6.14 version so they are in it now" | The faults of 15 Dec are in the released 6.14.0. Nothing is fixed yet: 6.14.1 fixes them on his word | Build notes, 6.14.1 |
| "where is the rework of the the wholr worlflow ui/ux do we need that ?? do wwe have better smart version for that?" | Does the app's flow need a rework, and is there a smarter way | Section 3 |
| "where is the thing where we put dimensions of the structure parts ... robust accurate parts list ... best in class to add structure. do we have that in this or not" | Where the part forms and the parts list are in 6.14, and whether they are still there | Section 2 |
| "the new dimensions of our civil is l and b = 250mm and height will be 140mm" | **Decided: the civil block is 250 × 250 × 140** (was 240 × 200 × 130) | 2.4 |
| "again check the accuracy and shadows accuracy" | Checked again on 16 Dec | Section 7 |
| "1. the acrhitect ure one i mean that 3d look name you gave" | **Decided: the 3D look is the architect's** (look A of 13 Dec), not look C | Section 6 |
| "2 side view we had before you proposed the acrhitect look side view that old side view colored man" | **Decided: the PDF's side view stays as 6.14 draws it**, with the worker in colour. The section picture of the third and fourth paper is dropped | 4.3 |
| "roof mumty my guy measure the roof without the parapet then he add the parapet thickness" | **Decided: a mumty and a room are typed inside the parapet**, like the house. The "by the walls" proposal of the fifth paper is not taken | Section 8 |
| "4. yes right" | The house with its parapet on the chajja edge: the roof typed inside the parapet stays, the walls below stand in. Confirmed | Build notes, 6.14.1 |
| "5 okay sounds good" | The terms of the fifth paper, section 4: accepted, everywhere | Build notes, 6.14.2 |
| "6 not it's not but just saying" | Back to back is never different from front to front | Build notes, 6.14.2 |
| "propose a rework on the pdf pages coz i think it's getting cluttered with the info that is too basic or not good ... what pages to show and what are the best analytics to show" | The design PDF reworked | Section 4 |
| "that feature to esign and agreement we can take through app or site pdf ... make it smooth that e-sign process, like they shouldn't feel like hactic" | Approval and signing | Section 5 |
| "proper version notes to build and their solution so you can code it quickly and accurately" | `docs/build-notes.md` | Section 9 |
| "the best realistic structure , panles and the whole parts that actually we can see" | Every part of the plant drawn as it is made | Section 6 |

Still open from the fifth paper: the sun's path in the video, on or off (its question 6); his new column distances.

## 2. The structure form: where it is, and what comes back

### 2.1 What 6.14 has (opened and read on 16 Dec)

Nothing of the numbers was lost. They are deep: App settings opens only from Home, so from a plan it is Home, Menu,
App settings, Structures, the type, then the part under Steel: six taps and a scroll.

| What | Where in 6.14 | Holds |
|---|---|---|
| A part's form | The type's page, Steel, a tap on Column, Rafter, Purlin, Side bracing, Rear bracing | The section code as on the invoice, the profile, every size by its letter (the hat purlin: H 70, A 40, B 56, F 20, L 6, t 0.9, lips, bend radius), the coating, the weight worked out (purlin 1.59 kg/m, column 4.48 kg/m), where the numbers come from |
| The base plate | The type's page, Steel, Base plate | 200 × 200 × 5, four chemical anchors (the count is assumed) |
| Parts list and weight | The type's page, Other, last row | For each table. The 8-panel: columns 3 × 1,800 and 3 × 2,400, rafters 3 × 4,000, purlins 8 × 2,470, side bracing 3 × 858, rear bracing 2 × 2,575, base plates 6, anchors 24, bolts M10 × 20: 46 and M8 × 20: 48, steel about 144 kg |
| A table's page | The type's page, Tables | Frames, bays, purlin pieces, where they meet, rear bracing |

### 2.2 What 6.14 took out, on his word of 11 Dec ("too much complicated")

The seven steps of a new type, the drawing beside each part's sizes, the frame and the set as drawings, the holes
typed as measured, the Checks page. The steps and the holes were the complication. **The drawings were not**: a
form of letters without the picture of what the letters mean is what makes it feel gone. The drawing code is still
in the repository (`structart.js`: `section`, `plate`, `frame`, `set`, `pieces`); only the column picture of the
cards uses it today.

### 2.3 Proposed: Parts and sizes, on one page

1. **The Steel block of the type's page becomes a table of parts**: a small drawing of the section, the code, the
   sizes in one line, the coating, kg/m. Six rows, readable without opening anything.
2. **A part's form gets its drawing back**: the section to scale with its letters on it, the cells beside it. A
   number typed redraws it at once; a size that cannot be (a lip longer than the foot) turns its letter red.
3. **Parts list at the top of the type's page**, one row a table: "8-panel table: 22 steel parts, 144 kg, 6 base
   plates, 24 anchors, 94 bolts". A tap opens the list; Share sends it as a message or a page.
4. **Where each number comes from**, a mark on every cell: Measured, Supplier's drawing, Invoice, Read from a
   photo, Assumed. One line under the type's name: "Complete. To measure: purlin B (read from a photo), anchors a
   plate (assumed)." This replaces the Checks page with one line, and it is what makes the list robust.
5. **The same parts list on the plan**: Solar, the table's card, Parts list: this plan's tables with their counts,
   lengths, weight, base plates, anchors, bolts, civil blocks and the concrete for them. It prints on the team's
   sheet (4.2).
6. **A blank type and the Column distances block**, as the fifth paper (3.8).

Not coming back: the steps, the holes, a Checks page of its own.

### 2.4 The civil block, 250 × 250 × 140

- The base plate is 200 × 200: the block now covers it by 25 on every side (the 240 × 200 block had none on two).
- It is square: which way it lies no longer matters.
- One block is 0.00875 m³ of concrete. A 6-panel table has 4 columns: 0.035 m³; an 8-panel table has 6: 0.0525 m³.
- Today he can set it in App settings, Structures, For new plans, Civil block. The default changes in 6.14.1; a plan
  already made keeps its own block; a size someone typed stays.
- The side view's caption and its mark become 140.

## 3. Does the app's flow need a rework?

### 3.1 The verdict

**Yes for the flow. No for the look, the tabs and the 3D working window.** He likes the look (his note for Arka).
The four tabs are right: Build, Solar, Sun, Share is the order of the work. What is missing is the line that leads
a semi-trained person through them and says when the plan is done.

| What was seen | What it shows |
|---|---|
| He, the owner, could not find the part forms and the parts list | The app is built as a set of tools; a person must know where things are |
| The Check list ("3 of 5 done") is in the plan's menu and in Share | The one thing that says whether a plan is done is inside a menu |
| Every thing has its own card, each a little different | The fifth paper's 3.7; nothing says what is still not measured |
| The accuracy check (section 7): the math is exact to the mm, the typed numbers are not | The flow that gets the right numbers typed is the accuracy feature |
| A fault is said in three ways: red on the view, a line in the checks, a message that flashes | Suggestion S4 |

### 3.2 The work in four moments

| Moment | Today | Proposed |
|---|---|---|
| **Before the visit**, in the office | Nothing | A **draft** on the lead: the roof from a picture from above with one known length, floors counted. Marked "Draft, not measured". Sent with the visit confirmation (B9 of 13 Dec) |
| **On the roof** | Build, thing by thing, in any order | The **Next line** and **To measure** lead: every number still to tape, in walking order, typed in one run |
| **With the customer** | The phone turned round; the PDF later | **Presentation** (6.17.0), then **Approve the design** by a finger (section 5) |
| **After** | Share, by hand | The signed design opens in WhatsApp for the customer; Arka shows Approved; the **site sheet** goes to the fitting team (4.2) |

### 3.3 The guided plan: eight parts

| # | Part | How it works | Cost |
|---|---|---|---|
| G1 | **The Next line** | The line under the customer's name in the top bar (the size and the address today): "Next: height of Neighbour 2 · 4 to measure" in gold, "Fix: the AC is past wall 3" in red, "Ready to share" in green. A tap goes to that cell. No height is taken from the 3D view | Small |
| G2 | **Six steps** | Roof, On the roof, Around, Panels, Check, Share: a thin line of six segments at the foot of the top bar (green done, gold to do, red a fault). A tap opens the Check list as these steps, each with what is missing. S1 | Small |
| G3 | **To measure** | One list of every number that is a default, counted or traced, each with a tap to its pad. Ordered by what it can change: a counted height that can move the shade on the panels comes first, with what it can move. S2 | Small; the order needs the engine to try each margin |
| G4 | **Type in a run** | The pad gets Next: a new thing asks Length, Width, Height, From wall a, From wall b one after the other; To measure runs the same way round the roof. S3 | Medium |
| G5 | **Quick start** | New plan by questions, each answer drawn at once in the 3D above: the roof's two sizes, floors and facing; the roof edge ("Parapet 900 all round?"); what is on the roof (Mumty, Tank, Duct, AC, Nothing else); what stands on each side (Open, Road, Building: floors and gap); then "Largest that fits: 5.22 kWp. Also fits: 3.48 kWp." Each question is one tap or one number. "Start with one block" stays for those who want it. S6 widened | Medium |
| G6 | **Unusual numbers** | The pad asks before it keeps a number far from usual: a floor of 320, a parapet of 9,000, 12 typed where 12 ft was meant. "Unusual for a parapet height. Keep, or Change" | Small |
| G7 | **A fault said one way** | Red in the card, red on the view, a line in the Check list, first on the Next line. No message that only flashes. S4 | Small; starts in 6.14.1 |
| G8 | **The plan's state** | Draft, Measured (To measure is empty), Approved (section 5), Changed after approval. A tag on Home, on the plan and in Arka's summary | Small |

What the app does by itself, with nobody asked: picks the largest size that fits and names the others; fills the
customer from the lead; orders To measure; syncs; makes the signed PDF; names what changed after an approval.

### 3.4 What does not change, and the limits

- The 3D view keeps its size. The tabs and their names stay. No screen gets a second row of buttons.
- Every step can be skipped: an experienced executive loses nothing.
- Quick start makes the same plan as today's tools: nothing new in the plan's data.
- The Roof outline editor and the Electrical layout stay on hold. Quick start does not need them.
- A checked plan in the office before the customer sees it (S7) stays with Arka's side.

## 4. The design PDF, reworked

### 4.1 What is wrong with the twelve pages

The document was built to show everything SolarSquare's shows. It now speaks to two readers at once.

| Page today | For the family | Proposed |
|---|---|---|
| 1 Design summary | Yes | Kept, with four numbers in place of six tiles |
| 2 Project details | Mostly "To be confirmed" and zeros | Only the rows that are filled, on the last page. The full table: an option |
| 3 Top view, 4 3D views | Yes | One page, Your roof |
| 5 Roof dimensions | No: every wall and distance | Site sheet |
| 6 Shadow objects | No: a table of heights and gaps | Site sheet. The family gets "what shades, and when" in three rows |
| 7 Structure layout plan | No: column names and the diagonal | Site sheet, as the marking page |
| 8 Side view | Yes: the heights, the worker | Kept as it is |
| 9 Structure colour coding | No: sections and lengths | Site sheet, with the parts list. The family gets the structure in five lines |
| 10 Sun and shade | Yes, but three plans, a table and the checks crowd it | The sun map, the day's hours free of shade, four numbers |
| 11 Annual shade analysis | The chart is hard to read | Site sheet. An option for the customer |
| 12 Notes and approval | Yes | Kept, with what happens next |

### 4.2 Two documents from one plan

Share offers three: **Customer design** (6 pages, the default), **Site sheet** (5 pages, for the fitting team and
the office), **Full document** (both in one, for a customer who asks for everything). Nothing is lost.

**Customer design**

| Page | Shows |
|---|---|
| 1 Your solar design | The best picture in the architect's look. Customer, address, ST Green ID, date, prepared by. Four numbers: system size and panels, generation* a year, solar access, the hours free of shade on the shortest day. One sentence on shade. The estimate note. The credit line |
| 2 Your roof | The true plan with the tables and the few distances that matter (from two walls, the free strips). A picture standing on the roof. "Roof used about 16.5 of 90 m². The panels stand 1.69 to 2.73 m above the roof." |
| 3 Sun and shade | **The roof's sun map** with the panels on it, and the sun's path. The shortest day at 9, 12 and 3, small. Solar access, shading loss, hours free of shade on 21 December, days with shade between 9 and 3. What shades, and when: three rows at most. What was measured |
| 4 Generation* | Month by month. A year, a day (lowest month to best). Specific yield beside a roof with no shade. The estimate note in full. Later: the bill (4.4) |
| 5 Structure and equipment | **The side view as today, the worker in colour.** The structure in five lines: type and coating, column heights, civil blocks 250 × 250 × 140, anchors, fasteners. Panels and inverter by make and model. The warranty lines, his text |
| 6 Next steps and approval | What happens next, with the expected days (his text, from the backend app's plan). What the customer will arrange. Notes. The filled rows of Project details. The tolerance line. The approval: signed on the phone, or two boxes to sign on paper |

Options in App settings, Design PDF: the full Project details table, the Electrical layout, the annual chart.

**Site sheet**

| Page | Shows |
|---|---|
| 1 Roof dimensions | Today's page 5 |
| 2 Marking | Today's page 7 with the four column distances and the diagonal of each table, each column from two walls (S5) |
| 3 Structure and parts | Today's page 9 and the plan's parts list: counts, lengths, weight, base plates, anchors, bolts, blocks, concrete |
| 4 Shade objects and heights | Today's page 6, each height marked measured or counted, and the annual chart |
| 5 Checks and details | Every design check, what is still to measure, the full Project details and the cable table. The Electrical layout when it is on |

### 4.3 The side view

Page 5 of the customer design is today's Side view page: two 3D views and the frame to scale with every height and
the worker in colour. Only the 3D pictures on it change with the look (section 6) and the block reads 140.

### 4.4 The numbers that matter to a family

| Number | What it tells them | The sample plan | In the engine |
|---|---|---|---|
| System size, panels | What they buy | 3.48 kWp, 6 panels of 580 W | Yes |
| Generation*, units a year and a day | What it makes | 4,160 a year, 7.6 to 14.7 a day | Yes |
| Month by month* | Winter against summer | January 237, May 452 | Yes |
| Specific yield*, units per kW a year | How good this roof is, beside a roof with no shade | 1,195 of 1,310 | Yes |
| Solar access | The share of the year's sun that reaches the panels | 92% (lowest panel 86%) | Yes |
| Shading loss | The same, as a loss | 8.2% | Yes |
| Hours free of shade on the shortest day | The plainest proof | 10:00 am to 2:40 pm | Yes |
| What shades, and when | Trust: nothing is hidden | Neighbour 2: 9:00 to 10:20 am, all year, 3 panels | Yes |
| The roof's sun map | Why the panels stand where they stand | A picture | Tried; 6.16.0 |
| Roof used, roof left free | The roof stays theirs | m² and a share | To add: plain geometry |
| Height of the panels above the roof | They can walk under it | 1,687 to 2,725 mm to the glass; the steel is lower | Yes |
| What was measured | Honesty | "Every height measured", or "2 heights counted, not measured: the shade can differ" | Yes |

Later, on his word: the share of the bill covered, the saving a month and the payback, by the Quote Maker's method,
once both apps count the same units (13 Dec, section 7) and the customer's bill is on the lead. Carbon saved needs
the grid's official factor; none is assumed here.

Not for the family's pages: column names, bay lengths, section codes, the cable table, the design checks, a row
that says "To be confirmed".

What others advise, read on 16 Dec: a proposal should say the yearly units and the share of the home's use it
covers (Solar United Neighbors); it should offer more than one design and show proof from other customers
(Aurora). The first needs the bill; the second is B4 and his own plants (B11).

## 5. Approval and signing

### 5.1 Two things, not one

| | The design approval | The order agreement |
|---|---|---|
| Says | "This layout on my roof is what I want" | The price, the payment steps, the warranty, the terms |
| Belongs to | SuryaX: it owns the design | The quotation and the token: the Quote Maker and Arka's lead |
| Proposed | **6.16.1: signed on the executive's phone** | The same signing sheet in Arka, when its Roof design section is reworked: one signature under design, quotation and terms |

### 5.2 At the visit: about thirty seconds for the customer

1. Share, **Approve the design** (or the last step of Presentation). One screen: the picture, the size and the
   panels, three lines in plain words (the layout as shown; sizes can differ on site by the tolerance; what the
   customer will arrange).
2. **The customer signs with a finger** in one box. The name is there from the lead. Clear, Approve.
3. The app makes the signed PDF: the signature in the approval box with the name, the date and time, the design's
   version and a short code of the plan, "Signed on the phone of" the executive.
4. **WhatsApp opens to the customer's number with the signed design and one line.** The copy is on their phone
   before the executive leaves the roof.
5. The plan shows **Approved · version 3** in green; Arka's lead shows it when the plan syncs.

Nothing to type, no code by SMS, no app, no login, no website. It works with no network: the sync and the message
wait.

### 5.3 Not at the visit

- **Now**: the design goes on WhatsApp with "Reply YES to approve design version 3". The executive taps Approved on
  WhatsApp; the plan keeps who recorded it and when.
- **With the design link** (7.0, needs his website): the customer taps Approve this design on the page and types
  the name. Arka gets it with the time (B7 of 13 Dec).

### 5.4 What is kept, and what a change does

- On the plan and in Arka: the name, the phone number of the lead, the time, the executive, how it was given (at
  the visit, on WhatsApp, on the link), the version, the code, the signature as a small picture, the signed PDF.
- **A change to the design after the approval is named**: the tag turns gold, "Changed after approval", with Ask
  again and Back to version 3. What was approved stays in the folder as it was signed. What is built is what was
  approved.

### 5.5 What the law says, as read on 16 Dec (I am not a lawyer)

- Adobe's and DocuSign's pages on India say that an electronic signature is recognised under the IT Act when it
  uses a technique listed in the Act's Second Schedule (Aadhaar eSign is one) or is a digital signature under a
  certificate.
- Adobe's paper on India adds that a document signed by other electronic means is not invalid for that reason:
  section 10A keeps a contract made by electronic means enforceable. Such a signature does not carry the
  presumption of validity, and it can be disputed.
- So a finger on the screen is **proof that the customer agreed**, as strong as the record round it: the name, the
  time, the copy sent to their own WhatsApp number, and above all the advance paid.

| Way | For the customer | Strength | Proposed for |
|---|---|---|---|
| A finger on the executive's phone, the record, the copy on WhatsApp | 30 seconds | Good evidence; no presumption | The design approval. The agreement, if his lawyer or CA agrees |
| The same, with a code sent to the customer's phone | One more step | Ties it to their number | Later, if asked: it needs an SMS or WhatsApp service |
| Aadhaar eSign through a provider | Aadhaar number, a code, a few minutes, network | Recognised by the Act | Only if his lawyer or CA asks for it: it costs a fee a signature and is the hectic one |

For his lawyer or CA: whether the finger signature with the advance is enough for the agreement, and the stamp
duty on it.

## 6. The 3D look: the architect's, with the plant real

### 6.1 The decision, as read

Look A of 13 Dec (picture 20 of `docs/look-accuracy/`, the second image): **our house and everything of ours in
colour and as it is made; everything round it white and plain, on a studio floor; edge lines; the worker in
colour.** In the app's 3D view and in every picture. This replaces look C, decided on my reading on 13 Dec.
Board 4 is this look rendered again on 16 Dec with the true sections, the hat purlin and the new block.

### 6.2 What is real: every part one can see

| Part | Drawn as | From |
|---|---|---|
| Civil block | 250 × 250 × 140, concrete, round the foot of each column | His word, 16 Dec |
| Base plate, anchors | 200 × 200 × 5 with four anchors: inside the block, so not seen. Drawn where a type's foot is a pedestal | The type (the count is assumed) |
| Columns, rafters, bracing | Their true sections, in the colour of their coating | The type's part forms; the code of 6.13.1 |
| Purlins | The hat: 70 high, 40 across the top, feet of 20, lips of 6, the open side dark, a line on each fold, the lap of 150 on joined sets | Fifth paper, 3.6 |
| Bolts | Two on the purlin feet at each rafter (the type's M10), the panel bolts on the top | The type |
| Modules | The frame, the cells with their true gaps, the glass, the junction box under each | The panel model; third paper |
| Lightning arrester | Copper, on its purlin, with its thin shadow | As today |
| Our house, the things on our roof | Their colours, tiles on the roof, the parapet with its thickness | As today |
| Shadows | They touch what throws them | The shadow box fitted to the picture (third paper) |

### 6.3 What is white, and one weak point

- The neighbours, their parapets and what stands on them: white, plain, no windows, edge lines. Their panels grey.
  Trees a quiet grey green.
- The ground: a studio floor.
- **The weak point of A, said on 13 Dec**: at eye level the roof stood in a white room. Proposed: the floor fades
  into a pale sky, so a picture standing on the roof has a horizon. Board 4 shows it.

### 6.4 Where each look is used

| Where | Look |
|---|---|
| The 3D view on the phone | The architect's, in one frame |
| Pictures of the PDF, Presentation, the video | The same, with the light gathered over many frames |
| The side view page | As 6.14, the worker in colour |
| Plans and drawings | Lines on white, as today |

The true sections make more triangles (a purlin line about 60 in place of 12). The 3D quality setting keeps a
plain form for a slow phone. To be tried on his phone with 6.14.1, which brings the sections.

## 7. Accuracy, checked again (16 Dec)

### 7.1 What was run

| Check | How | Result |
|---|---|---|
| The sun's place | The engine against the Astronomical Almanac's formulas, written apart from it: 24,603 times of 2026 at Agra with the sun 5° up or more | At most 0.011° apart, 0.003° on average |
| A shadow's edge | The engine's shade test against height over the tangent of the sun's elevation: walls of 900, 3,200 and 6,400, the sun 15° to 60° | 0.00 mm apart |
| The engine's own tests | 110 | All pass |

`docs/prototypes/fixes-plan/accuracy2.js`. PVGIS was asked for Agra's units a kW; its site refused the request, so
the number of open point 65 is still unchecked.

### 7.2 Where accuracy is lost

At 9:30 am on 21 December the sun is 25.5° up. A building 3,200 above the roof throws 6,720 mm.

| A typed number wrong by | Moves the shadow's edge by |
|---|---|
| A height, 100 mm | 210 mm |
| A floor counted as 3,200 that is 2,900 or 3,500 | 630 mm |
| The facing, 1° | 117 mm sideways |
| The facing, 5° (a phone's compass near steel) | 586 mm sideways |
| A taped distance, 10 mm | 10 mm |
| A distance from a picture from above, 500 mm | 500 mm |
| The sun's place in the engine | 3 mm |

**The math is not the weak part. The typed numbers are**, then the model's gaps found on 11 Dec: six points a panel
miss shade on an edge, the panel's wiring and the sky's light are not counted (the sample's shading loss was 7.6%
by the app, 9.4% to 10.8% with the wiring), the weather is one number a year.

### 7.3 What makes it the most accurate, in order of effect

1. **Measure what matters** (G3): To measure ranks every unmeasured number by how far it can move the result.
   Guided plan, 6.15.1.
2. **The facing from the picture from above or from the sun, not from the compass**: 5° turned the 21 December
   result on three of four example sites. 6.16.0.
3. **Say the margin**: a result with an unmeasured number behind it prints the range that number allows, beside
   the result ("Shade free 10:00 am to 2:40 pm", then the earliest and latest it can be while a height is only
   counted). The Sun tab and the PDF. 6.16.0.
4. **The model**: shade by half cell with the panel's wiring, the sky's light, the units from an hourly year.
   6.16.0.
5. **Against real plants**: three of his plants drawn in SuryaX, their inverter's monthly units beside the
   estimate. This sets the units a kW for both apps. Needs his data.
6. **As built**: the fitting team types the two diagonals of each table on the marking page. Later.

## 8. The mumty and the room, typed inside the parapet

- The typed size is the roof inside the parapet. The app adds the parapet's thickness outward: a mumty typed
  3,000 × 2,900 with a parapet 150 thick has walls of 3,300 × 3,200.
- A plan made before is taken over without anything moving (`toInside`, as 6.14 did for the house).
- **With the parapet on the chajja edge the walls stand in**, by the projection less the thickness: with a chajja of
  600 and a parapet of 150, 450 a side. The mumty typed 3,000 × 2,900 then has walls of 2,100 × 2,000. This is
  the rule he confirmed for the house. On 15 Dec it looked squeezed because the door, the bands and the gate
  stayed on the old line: 6.14.1 moves them with the walls.
- **Proposed, so nothing is hidden**: the card shows both sizes, "Roof inside the parapet 3,000 × 2,900" and
  "Walls 2,100 × 2,000". Either can be typed; the app works out the other. A man who taped the walls from the
  house's roof types the walls.
- A neighbour stays typed by its walls.

## 9. The versions

`docs/build-notes.md` holds, for each: the scope, the data, the functions, the numbers, the tests and what counts
as done.

| Version | Holds | New on 16 Dec |
|---|---|---|
| **6.14.1 Things stay on the roof** | The faults of 15 Dec (fifth paper, 3.1 to 3.6) | The mumty and a room inside the parapet with both sizes on the card; the civil block 250 × 250 × 140 |
| **6.14.2 Cards, structures, settings** | Fifth paper, 3.7 to 3.9; the 4-panel table; galvalume without a note | Parts and sizes with the drawings (2.3); the terms everywhere |
| **6.15.0 The architect's look** | The 3D model | Look A in place of C; every part real (6.2) |
| **6.15.1 The guided plan** | S1 to S4, S6 | G1 to G8 |
| **6.16.0 The Sun tab and accuracy** | Fifth paper, 3.10; the list of 11 Dec | The margin said (7.3) |
| **6.16.1 The design PDF and the approval** | New | Customer design, site sheet, signed on the phone |
| **6.17.0 Presentation** | B1, B3, B4 | Ends with the approval |
| Later | The design link, approve on the link, the agreement in Arka, Hindi, money | |

Each build is released only while the repository is public or GitHub's billing is put right.

## 10. Questions for him

1. **The look.** Picture 20, the second image, and board 4: is this the look? At eye level, a pale sky in place of
   the white room?
2. **The mumty's card** with both sizes, either typed: agreed?
3. **The PDF.** Customer design in 6 pages and a site sheet for the team: agreed? Which of the options does a
   customer get by default: the full Project details table, the annual chart?
4. **The agreement.** Where is it signed today, on paper at the booking? Proposed: the design approval in SuryaX
   now, the agreement in Arka with the same signing sheet. His lawyer or CA on the finger signature and the stamp
   duty.
5. **The guided plan**, G1 to G8: all, or which? Quick start (G5) is the largest.
6. **His text**: the warranty lines and What happens next with its days.
7. **The order**: 6.15.1 (the guided plan) before or after 6.16.0 (the Sun tab)?
8. **"Build the app"** for 6.14.1, with the repository's state as it is?

## 11. Trials and sources

- 6.14.0 opened in a phone-size Chrome on 16 Dec: `part-purlin`, `part-column`, `sx-partsList`, `sx-set-2x4`.
- `docs/prototypes/fixes-plan/accuracy2.js`: the three checks of 7.1 and the table of 7.2.
- The design PDF of 6.14.0, its 12 pages read on 15 Dec.
- `docs/prototypes/flow-pdf/`: `run-look.cjs` with `specs-look.json` (the four renders of board 4 and the sun map of
  board 2: 6.13.1's true sections served on 8771, the hat of `hat-page.js`, the block set to 250 × 250 × 140; the
  flags `massing`, `edges`, and `studio` or `air`), `screens.cjs` (two screens of 6.14), `boards/` (`g1.html` to
  `g4.html`, `make-g2.py`, `shot.cjs`). The boards themselves: `docs/flow-pdf/`.
- Read on 16 Dec: Adobe, "Electronic Signature Laws and Regulations, India"
  (helpx.adobe.com/legal/esignatures/regulations/india.html); Adobe, "Electronic signatures in India" (white paper,
  June 2020); DocuSign, eSignature legality, India; Solar United Neighbors, "How to read your solar proposal";
  Aurora Solar, "How to write great solar sales proposals". The PVGIS service refused the request.

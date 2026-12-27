# SuryaX: the app walked through as a critic, his points of 16 Dec 01:42, samples and guides

16 Dec 2026, 01:42. The seventh paper. He asked for it before the first build: "before building the first version
from the list propose another proposal of workflow or anything in the app as a critic or like expert ... then build
the first version from the list". Everything here is **proposed or noted, not built**, except 6.14.1, which is built
after it on that word (`docs/build-notes.md`, section 1). It changes parts of the sixth paper
(`docs/flow-pdf-proposal.md`): the guide, the PDF's pages, the signing.
Kept in the STG project as `claude/suryax-critic-proposal.md`.

## 1. His message, as read

| His words | Read as | Where |
|---|---|---|
| "the good things like annual shade analysis is missing which was pretty good in the pdf" | **Decided: the annual shade analysis stays in the customer's PDF**, a page of its own as today | 4 |
| "the client sometimes wants the measuremetns page" | **Decided: the Roof dimensions page can be added for a customer**, by a tick when sharing | 4 |
| "also the project details put it on pdf so that the client signs it" | **Decided: the Project details table stays in the customer's PDF**, on the page before the signature, so the signature covers it | 4 |
| "just that one thing around flow rework the guide thing only??" | No: the guide was one of eight parts. This paper adds what a walk through found | 2, 3 |
| "that ui that this is done and what is don'e will be there always?? that kinda annoying" | **Taken: nothing about what is done or missing stays on the working screen.** The Next line and the six segments of the sixth paper are dropped as a default | 3.1 |
| "where does the team pdf goes?? like how do we manage 2 pdfs also we don't have arka right now" | Who gets which file, when, and where both are kept without Arka | 5 |
| "so we send the pdf before signing or afte rsign ... or both??" | Both: a copy for approval, then the signed copy | 6 |
| "should we just have the signing thing on that site assement form?? ... how does we make this e-signing process more authentic ... keep both site assesment form (on paper) and the e-sign option too as optional??" | Proposed: keep both, the paper form as the signature of the visit, the signing on the phone optional, and five things that make it authentic | 6 |
| "making an web page too that customer can use and see their design make that page i will deploy on next.js for now for testing so yeah put that somewhere in some version" | **Noted: the design page, in a version of its own** | 7 |
| "please have some good examples and the good guides and samples plans like really that pushes the apps limits ... great samples and guides list" | The list | 8 |
| "then build the first version from the list" | **His word to build 6.14.1** | 9 |

## 2. The walk through

A plan of a usual house was made in 6.14.0 from New plan, in a phone-size Chrome, as a person would, with every tap
counted (`docs/prototypes/critic/walk.cjs`).

| Step | Taps | Numbers typed |
|---|---|---|
| New plan: the roof's two sizes, floors, facing, Start | 17 | 2 |
| A mumty: Add, Mumty, its five numbers, Done | 33 | 5 |
| A duct, an AC: added, nothing typed | 3 each | 0 |
| A neighbour: Add, its two sizes, its height sheet, Done | 17 | 2 |
| Solar, Sun, Share, Design PDF | 4 | 0 |
| The PDF's 12 pages made (in this cloud Chrome, not a phone) | 15 s | |

A number of four digits costs 6 taps: the cell, the digits, Done. The whole sample site (a mumty, a duct, an AC, a
tank, three neighbours) comes to about 30 numbers and about 215 taps, worked out from these costs; it was not walked
in full.

**What the walk found**

| # | Found | Why it matters |
|---|---|---|
| F1 | After 17 taps the top bar says "3.48 kW · 6 panels", Solar says "4,480 units a year*, 99% sun score", the view says "No shade 9 to 3, 21 Dec". Nothing round the house is in yet. Share's Check list says "3 of 5 done", sixth row of nine | The app shows a promise before it can know it. An executive in a hurry can share that PDF |
| F2 | New plan asks the facing by eight chips and says "Approximate is fine. Set exact degrees later on the house card." The Check list then counts the facing as set | A chip is 45° wide. The accuracy check of 16 Dec: 5° moves a morning shadow 586 mm |
| F3 | A neighbour lands against the wall the view looks at ("Gap to wall 2: 10"). Its card has no cell for the side. To put it west one holds it and slides it round the house | The slowest step of a plan, on a small screen, for the thing that decides the shade |
| F4 | A new thing stands where the view's middle was: "From wall 2: 552, From wall 1: 679". These numbers look like any typed number | Nobody can tell a measured distance from a landed one |
| F5 | The mumty's card opens with Outline and Roof edge; the sizes come third | The fifth paper's 3.7; seen again |
| F6 | With a thing picked, Add gives way to Done: one more tap before each next thing | Small; it adds up |
| F7 | Every number opens and closes the pad: no Next | The sixth paper's G4 |
| F8 | Share lists nine rows of the same weight: Design PDF, Video, Picture, Message, Plan file, Check list, Project details, Customer, Report a problem | What one does there every time is one of nine |
| F9 | The Add sheet is called "Add a block"; the tray says "Hold a block to move it" | "Block" is our word, not the roof's |
| F10 | App settings open only from Home: the structure type, the panel and the defaults cannot be reached from a plan | He did not find the part forms |
| F11 | The neighbour's height sheet is good: floors as chips, the floor height, Measure with the phone, or typed | Keep; the pattern for other cells |
| F12 | The door of the mumty turned to the open roof by itself when the mumty moved | Keep: the app doing its own work |

## 3. Proposals, as a critic

### 3.1 The guide, made quiet (it replaces G1 and G2 of the sixth paper)

Nothing about done and missing stays on the working screen. The app speaks **when one is about to send**:

1. **Before you share.** The Share tab opens with the state of the plan in one card: green "Ready", or gold "4
   numbers are not measured", with the list a tap away. Nothing is blocked.
2. **The document says it too.** A plan with unmeasured numbers prints "Draft: 4 numbers not measured" under the
   title of page 1 and in the message, until they are typed. This is what protects the customer, and the company.
3. **A small count on the Share tab's icon** while something is missing. It goes when nothing is.
4. **Guide mode**, a switch in App settings, This phone, off by default: for a new executive's first plans it shows
   the Next line of the sixth paper. He turns it on for a new person, and off again.

### 3.2 Must: what makes a plan true

| # | Proposal | Answers |
|---|---|---|
| P1 | Before you share, and "Draft" on the document (3.1) | F1 |
| P2 | **The facing is a measured number.** The chip is a start and stays in To measure. Measured means: degrees typed from a compass held away from steel, or taken from the picture from above, or by the sun (6.16.0). "Approximate is fine" goes | F2 |
| P3 | **"Nothing taller around" is an answer the app asks for once.** Until a neighbour is added or that is said, the units and the shade line carry "Nothing round the house yet" in gold | F1 |
| P4 | **A landed number looks different from a typed one**: grey with "not measured" until typed, on every card | F4 |

### 3.3 Should: what makes a plan quick

| # | Proposal | Answers | Saves |
|---|---|---|---|
| P5 | **A neighbour by its side**: Add, Neighbour asks "Against which wall: 1, 2, 3, 4, or apart", then floors. No slide | F3 | The slowest step |
| P6 | **Numbers in a run**: Next on the pad; a new thing asks its sizes, then its two distances | F7 | About 2 taps a number: 60 on the sample site |
| P7 | **Sizes first on every card** (6.14.2), and Add stays beside Done | F5, F6 | A tap a thing |
| P8 | **Usual sizes as chips**: a tank by its litres (it has them), an AC outdoor unit, a water heater: one tap in place of three numbers; a number can still be typed | | 12 to 18 taps a thing |
| P9 | **Quick start** of the sixth paper (G5), as a choice | F1, F3 | |

### 3.4 Could: what makes it clear

| # | Proposal | Answers |
|---|---|---|
| P10 | Share in three groups: **Send** (Design PDF, Video, Message, Picture), **This plan** (Customer, Project details, Check list), **Other** (Plan file, Report a problem) | F8 |
| P11 | "Add" for "Add a block"; "Hold a thing to move it" | F9 |
| P12 | From Solar, Structure: a row "Structure types" that opens the type's page, to read. Changes stay in App settings | F10 |

### 3.5 What I would not do

- A wizard that covers the 3D view, or steps that must be done in order. The view is the app.
- A fifth tab. A second row of buttons.
- A message that flashes for a fault (the sixth paper's G7 stands).
- Asking the customer for more than one signature for the same thing (section 6).

## 4. The PDF's pages, after his three points

**Customer design, 8 pages** (12 today)

| Page | Shows | Changed from the sixth paper |
|---|---|---|
| 1 Your solar design | The picture, four numbers, one sentence on shade | |
| 2 Your roof | The plan with the few distances that matter, a picture standing on the roof | |
| 3 Sun and shade | The roof's sun map, the shortest day, four numbers, what shades and when | |
| 4 Annual shade analysis | **As today's page 11**: the statement, the chart, by object | Back, by his word |
| 5 Generation* | Month by month, a year, a day, specific yield | |
| 6 Structure and equipment | The side view with the worker in colour, the structure in five lines, panels, inverter, warranty | |
| 7 Project details | **The table as today**, with the Additional notes | Back, by his word; before the signature |
| 8 Next steps and approval | What happens next, what the customer will arrange, the notes, the approval | The signature covers page 7 |

**Added for a customer who asks**, by a tick in the Share sheet, remembered on the plan: Roof dimensions (the
measurements page), Structure layout plan, Electrical layout.

**Site sheet, 5 pages**, as the sixth paper: Roof dimensions, Marking, Structure and parts, Shade objects and
heights, Checks and details.

Before a customer signs, Share says what of Project details is still empty ("5 to fill") and offers Fill now.

## 5. Two documents, without Arka

They are made at two moments, for two readers. Nobody manages both at once.

| | Customer design | Site sheet |
|---|---|---|
| For | The family | The fitting team, the Project Coordinator |
| When | At the visit, or after it | **After the booking**, from the approved version. Before a booking nobody needs it |
| Sent | Share, To the customer: WhatsApp to the customer's number | Share, To the team: WhatsApp to the team's group or the coordinator |
| Kept, today | Documents/SuryaX on the executive's phone (since 6.2): every plan by itself, every PDF when it is shared, every video; the file's name carries the customer and the lead code | The same folder |
| Kept, with Arka live | On the lead, by itself | On the lead |

- The file's name says which it is and its version: "Ramesh Kumar, solar design v3.pdf", "Ramesh Kumar, site sheet
  v3.pdf".
- A coordinator who needs the plan itself gets the plan file (Share, Plan file; Home, Import a plan file): this
  exists.
- The backup folder must be On (App settings, This phone, Backup folder).

## 6. Signing: before, after, on paper, on the phone

### 6.1 Before and after: both

| Copy | Is | Sent |
|---|---|---|
| **For approval** | The same pages, the approval box empty, "For approval, version 3" on page 8 | At the visit or after it, when the family wants to think |
| **Signed** | The same version with the approval filled | Once approved; it replaces the copy for approval |

One version is for approval at a time. A new version says "replaces version 2".

### 6.2 Paper or phone: keep both, each with its own job

| | The site assessment form, on paper | Approve the design, on the phone |
|---|---|---|
| Is | The signature of the visit, in ink, as today | Optional: a finger, or "Approved on WhatsApp" |
| Good for | Every visit. Everybody trusts it | A change after the visit, a customer in another city, the final design before material is ordered |
| Setting | | App settings, Documents, Approval: On the phone, On paper, Both offered (the default) |

**One line joins them**: the app shows the design's version and code large on the Share screen ("v3 · 7F3A91C2"),
and the executive writes them on the form: "SuryaX design: version, code". The ink signature then covers that exact
design, with no second signature. It needs one row in the form's next print.

### 6.3 What makes the signing on the phone authentic, at no cost to the customer

1. **Their own number confirms.** The signed design goes to their WhatsApp at once; they reply "OK". Their number,
   their phone, WhatsApp's time.
2. **The approval box says everything**: name, mobile number, date, time, the place (the phone's location, if he
   allows the app to ask for it), version, code, the executive.
3. **The same code on the paper form** (6.2).
4. **What was signed cannot change**: a change makes a new version and says so; the signed copy stays in the folder.
5. **The token's receipt names the version and code** (the Quote Maker's side, later).

Not proposed: a photo of the customer; Aadhaar eSign as the usual way (it is the recognised one and the slow one:
only if his lawyer or CA asks).

Open, and it decides where the signing sits: **is the design approved at the first visit, or after the booking?** At
a first visit a signature can feel like pressure. Proposed: at the visit the family gets the copy for approval; the
approval is taken with the booking.

## 7. The design page for the customer (a test on his Next.js)

| | |
|---|---|
| What | A page the family opens from a link: their roof in 3D to turn and zoom, the day by a slider, four numbers, the PDF, What happens next. To look only |
| Made from | The app's own 3D code, so the page and the phone show the same picture |
| Delivered as | A folder `web/` in the repository: a route `/d/[id]` for a Next.js project and the viewer's files. He deploys it |
| The plan | For the test: the plan file copied into the web project, under an id nobody can guess. Later: sent by the app |
| Shown | The customer's name and city. Not the mobile number, not the full address. The page is kept out of search |
| Later | Approve this design on the page; the executive sees it was opened (they need a place to keep it: Arka, or the site's own store) |
| Version | **6.15.2**, after the look (6.15.0): the page is worth sending once the picture is |

## 8. Samples and guides

Today: nine worked examples that teach the steps (a simple roof, 6 kW on one table, a 12-panel table, a roof that
is not a rectangle, a tight roof, over the mumty, neighbours with a tree and a tower, 10 kW on two roofs, the
electrical layout) and two guides.

Proposed: **samples that each answer a question a tape and a guess cannot**. Each opens as a plan, with a card that
says the question, the answer and where to look. No number is given here: each is worked out by the engine when
the sample is built.

| # | Sample | The question | Shows | Needs |
|---|---|---|---|---|
| S1 | Clear in December, shaded in March | "The shortest day is clear. Is the year?" | A mobile tower to the south: no shade on 21 December, shade around noon in spring and autumn. The annual analysis finds it | Today |
| S2 | One metre | "Does it matter where on the roof?" | The same table at two places beside a taller neighbour: solar access and units of each | Today |
| S3 | Raise it or move it | "The parapet shades the front row. What now?" | Standard columns against longer ones: the loss before and after, and the new heights | Today |
| S4 | Six or eight panels | "Will 8 fit?" | The tight roof: what fits, what does not, by how many mm, and the way out | Today (it exists) |
| S5 | Over the mumty | "There is no free roof" | The table over the stair room, the column lengths it needs | Today (it exists) |
| S6 | Square to the walls or turned to the south | "My house does not face south" | Both layouts on a house turned 30°: the units and the panels that fit, each way | Today |
| S7 | Beside an old plant | "I have 2 kW. Add 3" | Existing panels on the roof, the new table clear of them and of their shade | Today |
| S8 | 10 kW on two roofs | "How large can it be?" | Two tables on two levels, one system, with its parts list | Today (it exists); the list with 6.14.2 |
| S9 | The roof on the chajja edge | "My parapet stands on the chajja" | The roof measured inside the parapet, no column on the cantilever | 6.14.1 |
| S10 | If the neighbour builds a floor | "What if they build?" | The same plan with the neighbour a floor taller | 6.16.0 |
| S11 | Winter sun, summer sun | "Where is the sun?" | The sun's path over the roof, the three seasons | 6.16.0 |
| S12 | The plan as the family sees it | | Presentation, and the design page | 6.17.0, 6.15.2 |

**Guides**, each one screen with a picture:

| # | Guide | For |
|---|---|---|
| H1 | Your first plan in ten minutes | A new executive |
| H2 | Measure once: the order of the tape on a roof | Walls, the roof edge, what stands on it, heights, around |
| H3 | Heights without a ladder | Floors counted, Measure with the phone, and how far each can be off |
| H4 | The facing: why five degrees matter | The compass away from steel; the picture from above |
| H5 | Reading the shade result | Solar access, the shortest day, the annual chart: what to tell a customer |
| H6 | When it does not fit | A smaller size, another place, longer columns, another roof |
| H7 | Showing the plan to the customer | What to show, in what order, at the visit |
| H8 | The site sheet: marking the columns | The fitting team |
| H9 | Your own structure type | An installer with another kit |
| H10 | Common mistakes | The parapet's thickness, floors counted, a thing left outside the wall |

Built: S1 to S8 and H1 to H6 with 6.14.2; the rest with the version that brings what they show.

## 9. The versions

| Version | Holds | Changed here |
|---|---|---|
| **6.14.1 Things stay on the roof** | As the build notes | **Being built now, on his word** |
| 6.14.2 Cards, structures, settings | As before | With it: sizes first and Add beside Done (P7), words (P11), samples S1 to S8, guides H1 to H6 |
| 6.15.0 The architect's look | As before | |
| 6.15.1 The quiet guide | Before you share, Draft on the document, the facing measured, "Nothing taller around", landed numbers in grey, a neighbour by its side, numbers in a run, usual sizes, Share in three groups, Quick start, Guide mode | In place of "the guided plan" |
| **6.15.2 The design page (test)** | Section 7 | New |
| 6.16.0 The Sun tab and accuracy | As before | |
| 6.16.1 The design PDF and the approval | 8 pages, pages on request, the site sheet; a copy for approval and a signed copy; on the phone or on paper; the version and code shown for the paper form | Sections 4 to 6 |
| 6.17.0 Presentation | As before | |

## 10. Questions for him

1. **When is a design approved**: at the first visit, or with the booking?
2. **The paper form**: can its next print carry one row, "SuryaX design: version, code"?
3. **The measurements page**: off unless ticked when sharing. Right?
4. **The design page**: for the test, a plan file copied into the web project by hand. Enough to start?
5. **Samples**: are S1 to S8 the right first eight?

## 11. Trials

- `docs/prototypes/critic/walk.cjs`: the walk through of section 2 (6.14.0 served on 8770; a stage as its argument
  prints what a screen offers). `probe.cjs`: the Home screen and New plan as text.

# The best of four tools, the 3D look decided, and the versions (13 Dec 2026)

His message of 13 Dec, 18:02: "i like the colored guy that stands btw, make a mix of best of aurora opensolar arka and
reslink or everything they have and propose the the list and the working if we implement that how will it look that and
the 3d look again i want the 3d look of this the best suitable for this kind of app. architect or non architect and i
want it to look better from all these apps so propose these things again and also the version numbers in which we'll do
what till now".

**Proposed only. Nothing is built.** It stands on the three look papers (`docs/look-accuracy-proposal.md`,
`docs/look-design-proposal.md`, `docs/look-real-proposal.md`); what it changes in them is in section 5.5.

Pictures: `docs/look-accuracy/` 20 to 27. Trials: `docs/prototypes/look-accuracy/look3-page.js` (extended),
`look4-proposed.json`, `look4-now.json`, `look4-optb.json`, `look4-boards.py`, and the mock-up pages in `mock/`. The
project's copy of this paper is `claude/suryax-best-of-proposal.md`.

## 1. Decided: the worker stays in colour

"i like the colored guy that stands": the worker (blue shirt, yellow helmet) stands in colour in every picture that
shows a height or the room under a table, the drawings too. Picture 27 is the section of the third paper drawn again
with him in colour, facing us. The grey figure is dropped.

## 2. The four tools, as their own pages describe them

Read on 13 Dec 2026 on each maker's own pages and help articles (section 9). No trial account was used, and their 3D
was not seen in this session: this compares what each says it does, not how well it does it. "Not read" means not
found on the pages read, not that the tool lacks it.

| | Aurora Solar | OpenSolar | ARKA 360 | Reslink | SuryaX 6.14 |
|---|---|---|---|---|---|
| Where the roof comes from | Aurora AI: a 3D roof model from HD imagery and LIDAR in under 15 seconds, where both exist at the address | Drawn in its studio on imagery | Design Studio, 3D modelling; how the roof is taken in was not read | Drawn on satellite imagery in the phone app; its headline is "Design the first proposal without ever going on-site." | Measured on the roof in mm; a map picture can be traced |
| Made for | iPad and web, the sales rep with the homeowner | Web | Web; its web proposal for phones too | The phone | The phone, with no network |
| Sun and shade shown | Sun path animation; irradiance on each roof face for every daylight hour of the year | Months and a time of day slider with Play; panels coloured by their sunlight | Irradiance map by roof plane; generation animated for sunny, cloudy and night | Shadow simulation; a roof heat map; usable area and sun exposure | Sun tab: day and time slider with Play, panels coloured by their Sun score; Annual shade analysis |
| At the table | Sales Mode: the design made and changed live, price and financing adjusted on the spot | Swipe: a slide proposal for side by side selling | The web proposal | The proposal sent on WhatsApp before leaving the roof | The 3D view, the PDF, the video |
| A link the customer opens | Web proposal on any device with a site model to turn | Interactive 3D proposal: turn, zoom, move, switch options (India); "View in 3D" on the PDF | Web proposal with a 3D model, for phones too | Not read | None |
| Sizes compared | The design changed on the spot; side by side not read | Up to six designs a project; the customer switches, price and savings follow | Not read | Not read | Fit check lists what fits; nothing side by side |
| Money | Savings over time, bills compared; cash, loan and third party ownership side by side | Pricing, savings, payment options; deposits taken | Bills over 25 years, loan or cash, cash flow | CAPEX, OPEX and time based tariff proposals, ROI | None: the Quote Maker holds it |
| Yes from the customer | E-signatures | Acceptance inside the proposal | Digital signature | Not read | None |
| Did they open it | Web proposal activity | Sections viewed and time spent; view notifications | Not read | Not read | None |
| WhatsApp | Not read | One tap, a message from a template the rep can edit (India) | Not read | The proposal delivered on it | The phone's share sheet |
| Structure and materials | Not read | A bill of materials is named on its site (not checked again) | PV layout CAD export, SLD export | Structural list (purlins, rafters, mounting), electrical list (cables, connectors), SLD, layouts | The kit modelled part by part and fitted with reasons; no material list page |
| CRM | Not read | Named on its site (not checked again) | An add-on | Its own | Arka |

What this says:

1. **Aurora, OpenSolar and Reslink start from a picture taken from above** (ARKA 360's way in was not read). They are
   quick before a visit and strong from the air. SuryaX starts from the tape on the roof: it is true at the visit and
   at eye level.
2. **Aurora, OpenSolar and ARKA 360 end in a link** with a 3D to turn, the money and a yes; Reslink sends its proposal
   on WhatsApp. SuryaX ends in a PDF and a video. This is the widest gap.
3. **None of the pages read shows the raised structure itself**: the steel, the height under the panels, the roof
   that stays usable (Reslink lists purlins and rafters as materials). That is what a family in Agra asks first, and it
   is SuryaX's own ground.

## 3. The best of them, for SuryaX

Twelve things worth taking. Each says how it would work here and what it needs.

| | What | Seen in | How it works in SuryaX | Needs |
|---|---|---|---|---|
| B1 | **Presentation** at the visit | Aurora Sales Mode, OpenSolar Swipe, Reslink | Six steps on the executive's phone, with no network: before and after, the sun map, the day by a slider, standing on the roof, two sizes, the money. Steps switched on or off in App settings. Share at the end. Picture 24 | The pictures of 6.15, the numbers of 6.16 |
| B2 | **The roof's sun map** | ARKA 360, Reslink, Aurora | The year's direct sun on every spot at panel height, on a 200 mm grid, the shade of everything round it counted (tried: picture 23). A layer in the Sun tab, a step of B1, a picture in the PDF | The 6.16 shade engine |
| B3 | **The day and the season by a finger, with Play** | OpenSolar, Aurora | SuryaX has it: the Sun tab's day and time slider with Play, the panels coloured by their Sun score. New: the same control in B1 and B5, where the customer holds it | Nothing new |
| B4 | **Two or three sizes side by side** | OpenSolar, Aurora | A plan keeps up to three sizes, each fitted and counted by the app as today. One table: panels, kWp, units*, units a day*, Sun score, shade loss, roof covered. The sample: 6 panels (3.48 kWp, 4,160 units*, 92%) beside 9 panels (5.22 kWp, 6,135 units*, 90%) | The plan holds more than one layout |
| B5 | **The design link** | OpenSolar, ARKA 360, Aurora | A page on `stgreenenergy.in` drawn by the app's own 3D code, to look only: turn, zoom, the slider, the numbers, the PDF. Made when the plan syncs to Arka. No app, no login, an address that cannot be guessed. Picture 25 | Arka live (today `arka-test`), a page hosted on his domain, his word on what a customer may see |
| B6 | **One tap to WhatsApp; the PDF opens the 3D** | OpenSolar | Share opens WhatsApp with a line from a template in App settings (name, kWp, units*), which the executive can change. Page 1 of the PDF carries a code and a link: "See it in 3D" | B5 |
| B7 | **Opened, and approved** | OpenSolar, Aurora, ARKA 360 | The page tells Arka when it is opened and which part is on the screen; the lead in Arka shows it and the executive is notified. "Approve this design": the name typed and the phone number, kept in Arka with the time. A recorded yes, not a legal e-signature | B5, a change in Arka's database by Arka's rules |
| B8 | **Money beside the design** | All four, each in its proposal | SuryaX gives its units by month to the Quote Maker's bill method (slab by slab, net metering). One card in B1 and B5. First both apps must count units the same way: section 7 | His word; 6.16 |
| B9 | **A draft before the visit** | Reslink, Aurora | A plan marked Draft: the roof traced on the executive's own map screenshot with one known length, heights from counted floors (both exist today), "Draft, not measured" on every picture. Sent with the visit confirmation. At the visit the same plan is measured. Picture 26 | Small. A check on three of his own roofs first |
| B10 | **Material list** | Reslink | Every part of the plan's tables with its section, length and count, as a page of the PDF and a sheet in the app. The structure type already holds it all. Picture 26 | Nothing new |
| B11 | **What happens next, and his own plants** | ARKA 360 | On the link: the steps and the expected days of the backend app's plan (switch-on about day 45 to 60, the subsidy about day 80 to 90), and photos of plants he has built | His photos; with B5 |
| B12 | **Hindi for the family** | Ours (third paper) | Presentation, the link and the PDF's customer pages in Hindi by one switch; the working screens stay in English. Picture 26 | The wording read by him; a Hindi typeface in the app (about 53 KB a weight) |

## 4. Not worth taking

| What | Why not |
|---|---|
| A roof made by AI from imagery | Aurora's needs HD imagery and LIDAR at the address, and its coverage maps are for the US, Europe and a few other places. I know no such data for Agra. Our roofs carry a parapet, a mumty and a tank that must be measured anyway |
| Tracing on a live map inside the app | Google's terms forbid it (decided earlier). The screenshot with one known length stays |
| Stringing, SLD and cable lists by the app | Electrical is on hold by his word ("don't focus on the electrical section or wiring section"). They belong to it when it resumes |
| Loans, EMI and taking a payment in the link | The Quote Maker and the backend app hold the money. A payment needs a payment company and care |
| A CRM and DISCOM steps | Arka and the backend app do this |
| "Everything they have" | It would make SuryaX a CRM, a quotation tool and a finance tool. He has those. SuryaX should stay the app that makes a true plan in ten minutes |

## 5. The 3D look, decided

### 5.1 Architect or not

**Not an architect's model. A real one.** The rule in one line:

> What we build and what the customer owns is real. What belongs to others is quiet. The light, the sky and the ground
> are real. Drawings stay an architect's.

Three looks were drawn on one view of the sample site (pictures 20 and 21), each with the true steel, the real
modules and the gathered light of the third paper:

| Look | Good | Bad |
|---|---|---|
| A. The architect's white model (second and third paper) | Calm; our house stands out | A studio with no sky: at eye level the roof stands in a white room. A family sees a model, not its home |
| B. Everything in colour | Lively | The app invents the neighbours' colours (olive, grey), so the picture claims what nobody measured. Big dark walls pull the eye off our roof. The horizon is a hard line |
| **C. Our house real, the rest quiet (proposed)** | True where we know, silent where we do not. The eye lands on our roof. A real sky. The worker gives the scale | From high above it is close to A: the neighbours are pale in both. It differs at eye level and from far away |

### 5.2 What C is made of

| Part | How | Tried |
|---|---|---|
| Our house, the steel, the modules | As the third paper: true sections, the module as it is made, shadows that touch, light gathered over 48 to 64 frames for pictures | Yes |
| The neighbours | Their true size and every part that throws shade. Pale and plain: no windows, no plaster clouds. Their own panels a quiet blue grey | Yes |
| The ground | One pale tone, no pattern, running into the sky without a line | Yes |
| The sky | Soft blue to near white at the horizon, the sun where it is on the day and hour | Yes |
| Light off the floor | Walls in shade and the undersides of the panels are lifted by the light the sunlit floor throws up | Yes, as an even light: open point 211 |
| The worker | In colour, where a height matters | Yes |
| The day and hour | Named under every picture | Yes: 21 March, noon |

### 5.3 Why this can be better than the four

Not by more polish on a view from the sky: they have had years on that. **By the pictures a tool that starts from a
satellite cannot make:**

1. **Standing on the roof** (pictures 21 and 22): what the family will see when they come up the stairs.
2. **Under the panels**, with the worker: the roof stays theirs.
3. **The section and the parts named** (third paper): every height, every part, in plain words.

These need the roof as measured and the structure as it is made. SuryaX has both. I have not seen the four tools'
pictures in this session; he has. The pictures here are to be set beside theirs by him.

### 5.4 Where each look is used

| Where | Look |
|---|---|
| The working view on the phone | C in one frame (the materials cost nothing) |
| The PDF's pictures, Presentation, the link's cover | C with the gathered light |
| The measured drawing, the section, the parts | The architect's: parallel views, dimension lines, on white |

### 5.5 What changes in the three look papers

- The white studio model as page 1's picture (second paper; third paper, A1) is replaced by C. The slab and the studio
  backdrop are dropped. Edge lines stay on the drawings only.
- Everything else of the third paper stays: the steel, the modules, the shadow box, the gathered light, the measured
  drawing, the section, the parts, Presentation.
- The grey figure is dropped (section 1).

## 6. The versions

Everything noted and proposed until today. **6.14.0** (build 134) is the released version; his test of it waits.

| Version | Holds | From |
|---|---|---|
| **6.15.0** The real look in the app | The noted items: the mumty and a room typed inside the parapet, the 4-panel table in both ASK types, galvalume without the note, wall numbers as small marks only while a wall is set, a structure type from scratch or from a copy. No windows on neighbours. Look C in the working view. True steel sections. The module as it is made, with true cell gaps. The shadow box fitted (the shadow that starts a tile away). Leafy trees. The two faults found in the 3D code (first paper, 3.9) | 11 Dec 18:53 and 21:40; 12 Dec; this paper |
| **6.15.1** Pictures and drawings | The gathered light for the PDF's pictures. Page 1 in look C. Standing on the roof and under the panels as PDF pictures. The measured drawing, the section with the worker, the parts named, callouts. Material list (B10). A draft before the visit (B9) | Second and third paper; this paper |
| **6.16** Accuracy | Shade by half cell with the panel's wiring. The sky's light. Units a kW from the weather, checked against PVGIS and his own plants. The truer Sun score. North by the sun. What if a neighbour builds. A check of the measuring. The sun map (B2), the sun's path. The Quote Maker takes the same units | First paper; his word of 21:40; this paper |
| **6.17** Presentation | Presentation (B1) with "Your roof stays yours" and the day slider in the customer's hand (B3). Two or three sizes side by side (B4). Sizes drawn on the working view. The view that settles into real light, if a phone can | Third paper; this paper |
| **7.0** The design link | The link (B5). WhatsApp in one tap and "See it in 3D" on the PDF (B6). What happens next and his own plants (B11) | This paper. Needs Arka live |
| **7.1** Opened and approved | Opened, which part, the notification, the approval (B7) | This paper |
| **7.2** Hindi and money | Hindi for the family (B12). The money card by the Quote Maker's method (B8) | Third paper; this paper |
| On his word, no number yet | The Roof outline editor. The rest of Electrical. The Order (PO). Site-cut structures in the form. The front wall's photo. A laser meter. SuryaX on Windows. Organisations. The Home screen, a splash and About in his design | Earlier papers and `docs/handover/next.md` |

Three things stand before any of it:

1. **The repository is still public** (since 11 Dec). Make it private.
2. **GitHub's billing is held.** Once private, a push builds nothing until the billing is put right.
3. **His test of 6.14.0**: the defaults of open points 183 to 190 are built on.

Where I would change the order: his first aim for ST Green now is the lead, from the form to the visit. The look does
not move a lead. **B9, the draft before the visit, does**: it is small and it is in 6.15.1 for that reason. The link
(7.0) is the next thing that does.

## 7. One number before any rupee

The Quote Maker counts **4.2 units a kW a day, 1,533 a year**. SuryaX counts **1,310 a kW a year less this roof's
losses**: the sample plan gives 4,160 units from 3.48 kWp, 1,195 a kWp. A customer who gets both papers today sees two
numbers about a fifth apart. 6.16 sets the number from the weather and real plants; both apps then take it (open
point 65). Until then no rupee stands beside the design. The rupees on picture 24 are the Quote Maker's own example
(400 units a month, 3 kW: bill ₹2,840, with solar ₹470, saving ₹2,390 a month), marked as an example.

## 8. Questions for him

1. **The look**: C (pictures 20 to 22), with the architect's look kept for the drawings?
2. **The order** of section 6? One point is still open from the third paper: Presentation after the accuracy (as
   here), or before it?
3. **The design link (7.0)**: wanted? It is the first time SuryaX serves a page to customers: Arka must be live and the
   page must sit on `stgreenenergy.in`.
4. **A draft before the visit (B9)**: wanted, who makes it (the telecaller or the Project Coordinator), and for which
   leads (all, or those who agreed to a visit)?
5. **Money**: may SuryaX show rupees by the Quote Maker's method once both count the units the same way?
6. Still open from the third paper: the datasheet of the modules in use.

## 9. Sources

The makers' own pages, read on 13 Dec 2026:

- Aurora Solar: `aurorasolar.com/sales-mode`, `aurorasolar.com/eu/en/sales-mode/`, and the help articles Sales Mode
  Overview (4406006770067), Web Proposal (14883209518995), the shading tools (15453305274643), Creating a Site Model
  Using Aurora AI in Sales Mode (12290612935699), LIDAR coverage (115012796388); `resources.aurorasolar.com/ai-whitepaper/methodology`.
- OpenSolar: `opensolar.com/sales-machine`, and the support articles 3D Interactive Proposals Installer Guide
  (17311904509711) and WhatsApp Proposal Sharing (17311980886287).
- ARKA 360: `arka360.com/ros/arka60-new-web-proposal`, `arka360.com`, `arka360.com/design`.
- Reslink: `reslink.org/product/`, `reslink.org/llms.txt`, and the blog posts "Design first, visit once" and "How
  Reslink's 3D solar design works".

Ours: the sample site's numbers are the app's own in 6.14 (read from the page: 4,160 units, the months 237 to 452, Sun
score 92%, shade loss 8.2%; with `&kw=5`: 9 panels, 5.22 kWp, 6,135 units, 90%, 9.7%, 26.4 m² of panels). The Quote
Maker's figures are from `claude/quote-maker-app.md` in the STG project; the backend app's days from
`backend-app-notes.md`.

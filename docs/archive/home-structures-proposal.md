# SuryaX: structure names, Home, roles, objects, tab icons, motion (the eleventh paper)

23 Dec 2026, on his message of 14:03 (word for word in `docs/handover/decisions-3.md`). **Proposed, not built.** He
asked for a proposal ("now first propose it", "only propose these 3", "propse these things for now"); nothing of it is
coded. The screens and the animations are a page that runs: `docs/home-structures/prototype.html` (made by
`docs/prototypes/home-structures/build.cjs` from `template.html`), kept as the Claude artifacts named in section 10.
The numbers in brackets are open points (`docs/handover/open-4.md`).

## 1. What was asked, and what was found in the app

| He said | Found in build 151 |
|---|---|
| "the ask structure is already raised we only have 6x8 height ... why isn't the ask 6x8??" | A structure type's name is made from the supplier, **the depth of its column section** and the coating: "ASK 150 Hot dip", "ASK 160 ZAM" (`types.js`, `madeName`). Both have columns of 1,800 and 2,400 mm: the trade's 6 x 8 ft. The words "6 x 8" stand only on a structure he does not stock: the site-cut list "Raised 4 x 6, Raised 6 x 8, Raised 6 x 10, Raised 8 x 10, Low 1 x 3" (`solar.js`, `STRUCTURES`). And the kit's own columns are called "standard", a taller column "raised" (Training: "columns raised 900 mm"). |
| "smartly organize the plans ... tabs or better solution if we wanna filter" | Home lists Site visits today, then Plans by lead and Plans not linked to a lead. No search, no filter. |
| "existing panels on our roof already don't make them just white" | Since 6.15.0 every table that is not ours is one quiet grey: a neighbour's panels and the customer's own existing plant alike (`scene.js`: `quiet = LOOK.arch && !g.ours`). |
| "go through the list of objects ... commonly on indian roofs" | 26 kinds in four groups. Section 6 sets them against what site survey lists for India name. |
| "bottom 4 icons ... solar sun and home icons change these 3" | The tabs use three symbols of the family (a house, a panel, a sun); every icon he likes elsewhere is one drawn for the trade (`icons.js`, `tr`). |
| "only the ceo can ... change logo and all ... employee account like rajkumar" | The app knows the person's id, name and phone (`suryax_me`), not a role. Every phone keeps its own App settings and anyone can change them. |
| "later we'll connect the arka account directly" | **This is already so, since 6.0.** SuryaX has no accounts of its own: the login is the Arka login, Arka's right Use SuryaX lets a person in, and Shravan makes people in Arka's People. |
| "don't directly open the app ... smooth morphing animation" | The app opens straight on Home. A long job shows a pill with words: "Preparing the pages", "Rendering video". |

## 2. Structure names and groups

**The rule.** A structure is named the way the trade asks for it: **its height first**, front column by rear column
in feet, then who makes it and the coating. The column section moves to the line below.

| Now | Proposed | Line below |
|---|---|---|
| ASK 150 Hot dip | **ASK 6 x 8 ft · HDG** | Columns 1,800 / 2,400 mm · C 150 x 60 x 15 x 2 · In stock |
| ASK 160 ZAM | **ASK 6 x 8 ft · ZAM** | Columns 1,800 / 2,400 mm · C 160 section · In stock |
| Raised 6 x 8 (site-cut) | Site-cut 6 x 8 ft | Columns 1,829 / 2,438 mm · cut on site · Not offered |
| "standard" column, "raised 900 mm" | **Elevated structure**; **Column extension +900 mm** | Columns 2,700 / 3,300 mm · To order |

1. **One product, two coatings.** "ASK 6 x 8 ft" is one row; HDG and ZAM are a two-way choice on it, not two
   unrelated types. In a plan: Structure, "ASK 6 x 8 ft · HDG".
2. **Three groups, in this order**: Elevated (front column 1.5 m and more), Low, Site-cut. Inside a group by height.
3. **Availability**, set by the Owner on each type and each height: **In stock**, **To order**, **Not offered**. A
   plan offers what is in stock; To order stands under it with its tag; Not offered is not shown. Today: ASK 6 x 8 ft
   in HDG and ZAM in stock; every site-cut size Not offered ("we only have 6x8 height for now in our inventory").
4. **The kit is an elevated structure.** "Raised" and "standard" go from every screen and from Training. A taller
   column on one table is a column extension, offered only if the Owner allows it.
5. **Documents keep the mm** (his rule): "Structure: ASK prefabricated kit, elevated, 6 x 8 ft (columns 1,800 / 2,400
   mm), hot-dip galvanised."
6. **Data**: nothing in a plan changes. A type gets `stock` and the name is made from its columns; a type he named
   himself keeps its name. The next settings version.

To know: 6 x 8 is the trade's round number: 1,800 and 2,400 mm are 5 ft 11 in and 7 ft 10 in (475). HDG is the
trade's short form of hot-dip galvanised; he wrote "hdgi" (476).

## 3. Home

One screen, top to bottom (the prototype's first phone):

| Part | What | Why |
|---|---|---|
| Head | The logo; at the right the sync state and the person's initials (the menu: the person and the role, App settings, Training, Log out). | The role is seen where the person is. |
| Greeting | "Good afternoon, Rajkumar" and under it the day and the count: "Wed, 23 Dec · 2 site visits today". | Small, one line each. |
| **Sun today** | The sun's path over Agra today as an arc, sunrise and sunset at its ends, the sun where it stands now, solar noon marked; on opening it moves from sunrise to now in 0.7 s. | The one animation of Home, and it is data: a shadow is measured best between 10 and 2, and the facing by the sun needs the sun 5 to 80 degrees high. The engine already has the sun's position. |
| **Today** | The site visits of 6.17.5 as cards: time, name, code and area, Start plan or Open plan. | As built. |
| **Plans** | A search field (name, lead code, address, phone), then one row of filters with counts: **All 12 · Draft 4 · Ready 5 · Shared 3 · Not linked 2**. One list, the newest change first. | Filters, not tabs: a tab hides the rest; a filter narrows one list. Not linked is something to put right, so it is a filter with a count, not a place of its own. |
| A plan's row | The picture of the plan's own 3D model (as Training's cards), the name, "AG1042 · Kamla Nagar · 5.22 kWp", the status and its day. A lead with several plans is one row, "3 plans", that opens. | The house symbol repeated on every row says nothing; the picture tells the plans apart. |
| Foot | New plan. | As now. |

Words: Today, Plans, All, Draft, Ready, Shared, Not linked, Search plans. No "My", no "Your", no "Welcome back".

## 4. Roles: Owner and Staff

1. **Two levels, from Arka.** **Owner**: a new right in Arka, Manage SuryaX settings, given to the Owner role
   (Shravan). **Staff**: everyone with Use SuryaX (Rajkumar): every function of the app, no company setting.
2. **App settings in two parts.** **Company** (Company profile and logo, Design PDF and video, Design page address,
   Structure types with availability, Column spacing, Panel models, Inverters, Clearances, Sun and generation,
   Defaults for new plans): the Owner edits; Staff reads, each row with a lock and "Set by the company". **This
   phone** (3D quality, the SuryaX folder, Log out): everyone.
3. **The settings must then be the same on every phone**: kept in Arka, saved by the Owner's phone, read by every
   phone at login and when online, the last copy used without a network. This is the part the run left out (373,
   473). It needs one migration in Arka (the right, `suryax_me` saying it, a table and two functions), planned in
   the Arka thread by Arka's rules, on his word (477).
4. **A person who should use only SuryaX**: an Arka login whose role has Use SuryaX and nothing else. Whether Arka
   has such a role today was not looked up in this session (478).
5. **Not proposed: accounts made inside SuryaX.** Two places where a person is made are two places to close when a
   person leaves, and one is forgotten.

## 5. Existing panels on the customer's own roof

The customer's existing plant is part of the design: our tables are placed round it and the shade our tables cast on
it is counted (6.16.0). Proposed: on the customer's own house an existing table is drawn **as panels**, in the look
of an older module (blue cells on a white backsheet, silver frame, grey steel), so it reads as a plant and not as
ours. In the Plan view and on the PDF's layout plan it carries an outline and "Existing · 6 panels". A neighbour's
panels stay quiet. The two pictures of the prototype's last section are the app itself, now and with the change (479).

## 6. Objects

**Kept, all 26.** What the survey lists for Indian roofs name, and the app lacks (sources in section 11):

| Proposed | Group | Why it matters | Shape |
|---|---|---|---|
| **Vent pipe or chimney** | Rooftop services | Plumbing vents and kitchen exhausts stand 0.6 to 3 m high beside the best places; a thin shadow line on a panel costs a third of it (6.16.0). | A pipe: diameter, height. |
| **Antenna mast** | Rooftop services | Named in every list; today only a Pole on the ground. | A mast: height; on the roof or on the mumty. |
| **Pipe run** | Rooftop services | The tank's pipes cross the roof on blocks: no shade, but no column and no civil block can stand on them. | A line by its points, 150 mm high; the fit keeps blocks off it. |
| **Rainwater outlet** | Rooftop services | A civil block over the outlet floods the roof. | A point; blocks keep 300 mm clear (480). |
| **Column stub** | Rooftop structures | Columns left standing with their bars for a future floor: a table's column cannot stand there, and a floor may come (the Scenario of 6.16.0). From site knowledge, not from a source (481). | A block 230 to 450 mm, 0.6 to 1.2 m high. |
| **Overhead power line** | Surroundings | A matter of safety before shade: nothing may be built into its clearance. | A line by height and distance, with its clearance zone; a table inside it is flagged (482). |
| **Desert cooler** | Rooftop services | On many North Indian roofs and walls, as large as two AC units. His call (399). | A size preset. |
| **Walkway** | Use of the roof | The lists ask for a path to the tank and round the plant. | A Keep-out area with a width. |
| Lift room, Masonry tank | (names only) | A Room and an Other object with these names and usual sizes; no new model. | Presets. |

**Mounting: "on a wall or anywhere".** My reading of his words of 23 Dec, 03:23 and 14:03 (483): an AC unit, a dish
and a cooler mostly do not stand on the roof floor. Today a thing is Mounted on a roof with a Height above base.
Proposed, one row on the card, **Mounting**: On the roof · On the parapet · On a wall face (the wall, the height,
inside or outside).

**Orientation.** A shed has its slope and the side it slopes toward already. Proposed: a tank lying (horizontal
tanks); the water heater's tubes by a rotation (they face south by assumption today, 437).

**Pots.** He is right: they change no layout and no shade. Kept, as Planters, last in Use of the roof: the customer
sees his own terrace in the design, and that sells.

**The groups**, five in place of four: House · Rooftop structures (mumty, room, shed, duct, column stub) · Rooftop
services (tank, tank on a stand, water heater, AC, cooler, dish, vent pipe, antenna mast, pipe run, rainwater
outlet) · Use of the roof (keep-out area, walkway, planters, other object) · Surroundings · Solar.

## 7. The three tab icons

Build, Solar and Sun are the family's general symbols; the icons he likes are the eight drawn for the trade. So the
three are drawn the same way: a 24 px grid, a 2 px round line, the selected tab filled. Two options each, in the
prototype's tab bars, beside the present ones:

| Tab | Now | A | B |
|---|---|---|---|
| Build | A pitched-roof house | **A flat-roofed house with its mumty**: the house the team builds, not a foreign one | A block: the unit of Build |
| Solar | A panel under a sun | **A module at its tilt, with its cells** (the tilted line on two columns is the Structure tool's icon already) | A module and a small sun, in the trade's line |
| Sun | A disc with rays | **The sun and the shadow of a block**: what the tab counts (the sun on its arc is the Sun path's icon already) | A sun of eight equal rays, in the trade's line |

My pick: A for all three; they say what each tab does, and no other solar app has them (484).

**Second round, 23 Dec, 14:28.** He turned A and B down ("im still not liking those 3"). The same three subjects (a
flat-roofed house with its mumty, a module at its tilt, the sun) in three styles, in the prototype's section 2 and on
the canvas board 2 (`docs/home-structures/boards/icons-round2.png`):

| Style | What it is | For and against |
|---|---|---|
| **C · Solid** | Filled shapes in one colour, grey when off and green when on; Share in its filled form | The strongest at a glance; the least detail |
| **D · Two-tone** | An outline with a light fill of the same colour | Keeps one colour system and has more body than a line; Claude's pick (486) |
| **E · Sunlit, in colour** | Small pictures with depth: the logo's own sun, a blue module, a cream house block; faded when off | The most its own, and his liking for depth; colour at the foot of every screen, beside the 3D view and the status colours |

The subject of a tab can still be changed once the style is chosen (a block for Build, the sun with a shadow for Sun).

## 8. Motion

One set of rules: 150 to 300 ms for a change on a screen, one easing, nothing loops unless work is running, a tap
interrupts everything, and the phone's Reduce motion setting switches all of it off.

1. **Opening.** Only on a cold start, while the app loads anyway (0.9 s; a warm start shows Home at once): the sun of
   the ST Green logo rises into its place while the letters come up; the logo then moves to Home's head and the
   screen comes in under it. No bounce, no glow, no particles. **Against a longer one**: the app is opened on a
   roof many times a day; a second of show each time becomes a second of waiting (485).
2. **Work in progress** (design PDF, video, Layout options, Size comparison). One mark that **morphs between the
   outlines of what is being made**, with the stage in words and a count: roof (views), sun (shade), page (document),
   film (video): "Rendering views · 4 of 11", "Encoding video · 62%". It holds the shape of the stage that runs; it
   does not loop for show. A thin bar under it where the share done is known.
3. **Home.** The sun's arc of section 3, once on opening. Filters change the list with a 150 ms fade.

## 9. Order of building, each on his word

| Version | What | Needs |
|---|---|---|
| 6.18.0 | Structure names, groups and availability (2); existing panels (5); the three tab icons (7) | His answers 1 to 3 and 5 |
| 6.18.1 | Home (3) and motion (8) | His word on the prototype |
| 6.18.2 | Objects and mounting (6) | His answer 4; the clearances from the current regulation |
| 6.18.3 | Roles and company settings (4) | The Arka thread first |

Before or between them, as he said: Cloudflare, then 6.15.2 (the design link).

## 10. Questions for him

1. Is 6 x 8 the front column 6 ft and the rear 8 ft (1,800 / 2,400 mm)? And HDG or HDGI on the screens?
2. Does the team ever fit columns longer than 6 x 8, to clear a mumty? If never, Column extension is hidden.
3. Site-cut structures: all Not offered for now?
4. "On a wall or anywhere": is Mounting (roof, parapet, wall face) what he meant?
5. The tab icons: A or B for each of the three.
6. Roles: may the change in Arka (one right, the company settings) be planned in the Arka thread?
7. The opening animation on a cold start only, 0.9 s: agreed?

The prototype, live: Claude artifact "SuryaX proposal 11: live prototype", https://claude.ai/artifact/7mZ6kB9XYJCP1iZ274vmfV.
Its screens as boards, with the prototype beside them: the canvas "SuryaX proposal 11: Home, structures, icons,
motion", https://claude.ai/artifact/H5JTRtuV2JApjXvsqPKh9f (the pictures: `docs/home-structures/boards/`).

## 11. Sources and what is not from a source

- Survey lists for Indian roofs naming water tanks, staircase rooms, parapet walls, AC units, antennas and antenna
  masts, lift rooms, chimneys, telecom towers, trees, neighbouring buildings, water pipelines, walkways:
  SolarSquare's rooftop checklist (solarsquare.in/blog/checklist-for-solar-rooftops), QuickEstimate's survey
  checklist (quickestimate.co/blog/solar-site-survey-checklist), Freyr Energy's survey checklist
  (freyrenergy.com/?p=14467), Gensol's execution steps (slideshare.net, "gensol rooftop epc steps"), Eastman
  (eastmansolar.in), pv magazine India (pv-magazine-india.com/?p=9940).
- OpenSolar's objects for Indian RCC roofs (water tank, AC unit, water heater, vents, chimneys, dishes, walkways):
  support.opensolar.com, "Rooftop Obstructions".
- Roof penetrations and drain outlets, future floors: studiomatrx.org/guides/roof-planning-new-homes-india.
- Overhead lines: the Indian Electricity Rules as published by Puducherry's Electricity Department
  (electricity.py.gov.in/chapter-viii-indian-electricity-rules): for a low or medium voltage line a flat roof needs
  2.5 m above and 1.2 m beside. The numbers in force today, and those for higher voltages, are to be read from the
  current CEA safety regulations before any goes into the app (482).
- **Not from a source**: column stubs, the desert cooler, pipes on blocks, the 300 mm round an outlet: site knowledge
  and Claude's numbers, his to confirm.

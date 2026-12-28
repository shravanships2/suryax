# The words, the icons, the motion

One of the current files of `docs/now/` (`CLAUDE.md` has the map). The standard is agreed with him (`docs/archive/ui-redesign-proposal.md`, sections 2 and 6), the word list is his order of 27 Dec 2026; both are held by a test. The story:
`docs/archive/handover/files-words.md`, `files-words-2.md`.

## The standard

1. A label is a noun of the trade. An action is one verb: Add, Remove, Move, Rotate, Duplicate, Apply, Reset, Restore, Select, Measure, Calculate, Optimise, Lock, Share, Export.
2. A status is a fact with its number and unit, not a sentence: "2 panels shaded, 21 Dec", "310 fewer units a year*".
3. A message says what happened and how to reverse it, in two short sentences at most.
4. Never on a screen: the app, we, our, you, idioms, contractions, an exclamation mark, please, sorry. (The message to a customer and the customer's page speak to him: "you" and "please" are right there.)
5. **One word for one thing, the same on every screen, in the document, the video, the message and on the customer's page, and the same in every city**: the list below. No local or Hindi word anywhere. **The search understands the local words.**
6. **A wall is named by its side**: front, right, rear, left, as the house is seen from the road ("From the rear wall"); with its number only where two walls are on one side ("right wall 2"). The numbers stand on the 3D view, and the design PDF says both ("Wall 3, rear").
7. An estimate keeps its asterisk and its note. Lengths in mm with feet beside; a structure's height in feet, 6 × 8 ft.
8. Sentence case. Numbers with unit and separator: 1,000 L, 4.06 kWp, 12 Nov.
9. The customer never reads the supplier's name, a wind class, "verified on site", "draft" or "pending".
10. No filler, no slogan, no invented name. No em dash, no en dash.

## The word list

**Word**: what every screen and paper says. **Not**: what it replaces; upright words are tested and fail the build, words *in italics* are right for something else, so nobody but a reader can hold them. **The search understands**: what a person of the team may type in All
objects; a spelling that is one letter off is found by itself. The local words are from dictionaries and from Claude's knowledge of the languages, not from the team: a missing or wrong one is one word in `www/js/engine/words.js`.

<!-- the list: written by tools/dev/words-doc.mjs from www/js/engine/words.js, not by hand -->

### House and rooms

| Word | What it is | Not | The search understands |
|---|---|---|---|
| **House** | The customer's building |  |  |
| **Floor** | A full floor of the house: ground floor, first floor | storey | Hindi manzil, chaubara; Marathi majla; Gujarati maal, majlo; Bengali tola; Tamil maadi; Telugu antastu; Kannada mahadi; English full floor, storey, level |
| **Upper floor** | A floor that covers only a part of the roof below it | part floor | Hindi manzil, chaubara, barsati, upar ki manzil; Marathi majla; Gujarati majlo; Tamil maadi; Telugu meda; Kannada mahadi; English part floor, half floor, second floor, first floor, penthouse, terrace room |
| **Room** | A room on the roof: store, toilet, bathroom |  | Hindi kamra, kothri, barsati; Marathi kholi; Gujarati ordo, oradi; Bengali ghor; Tamil arai; Telugu gadi; Kannada kone, kothadi; English store, toilet, bathroom, servant room, kitchen |
| **Staircase headroom** | The room over the stairs, with the door to the roof | mumty, stair room, stair cover, stair cabin | Hindi mamti, mumti, mumpty, jeena, zeena, seedhi, barsati; Marathi jina; Gujarati dadar, sidi; Bengali chilekotha, sirir ghor, siri; Tamil padikattu; Telugu metlu; Kannada mettilu; English stairs, stair room, stair cover, stair cabin |
| **Lift room** | The machine room of a lift | lift machine room | English elevator, machine room, lift machine room, lmr |
| **Sloping roof** | A part of the house under a roof of its own that slopes: clay tile or metal sheet |  | Hindi khaprail, khapra, kavelu; Marathi kaul, kaularu; Gujarati naliya; Bengali khola, tali; Tamil oodu, ottu; Telugu penku, penkulu; Kannada henchu, hanchu; English tiles, mangalore, gable, pitched roof, tile roof |
| **Wall** | A wall that stands free on the roof |  | Hindi deewar, diwar; Marathi bhint; Gujarati diwal; Bengali deyal; Tamil suvar, chuvar; Telugu goda; Kannada gode; English partition |
| **Sunshade** | The concrete slab that projects from an outside wall, over a window or along the roof | chajja, weather shade | Hindi chhajja, chajji; Marathi sajja; Gujarati chhajju; Bengali karnish; Kannada sajje; English shade, cornice, weather shade |
| **Balcony** | A floor with a railing, outside of a wall |  | Hindi chhajja, baramda; Gujarati jharukho; Bengali baranda; English gallery, verandah |
| **Double gate** | The main gate, two leaves, for a car |  | Hindi phatak, darwaza; Gujarati jhampo; Bengali darja; Telugu talupu; Kannada baagilu; English main gate, car gate |
| **Single door gate** | The small gate, one leaf, for people |  | Hindi phatak, darwaza; Gujarati jhampo; Bengali darja; Telugu talupu; Kannada baagilu; English small gate, side gate, door |

### The roof and its edge

| Word | What it is | Not | The search understands |
|---|---|---|---|
| **Roof** | The open roof the panels stand on, also a shared one | terrace, *top floor* |  |
| **Front, right, rear, left** | The sides of the house as seen from the road. A wall is named by its side: rear wall; with its number where two walls are on one side: right wall 2 | *back, wall 3* |  |
| **House facing** | The direction the front of the house looks to |  | Hindi disha; Bengali dik; Tamil thisai; Telugu dikku; English direction, compass, north, vastu, orientation |
| **Concrete slab roof** | The usual flat roof. The only roof type panels are placed on |  | Hindi lantar, chhat; Marathi gachchi; Gujarati dhabu, agashi; Bengali chhad; Tamil mottai maadi, thalam; Telugu daba, midde; Kannada taarasi; English rcc, slab, concrete, cement roof, flat roof, terrace |
| **Brick slab roof** | Bricks laid on steel joists or with steel between them, in houses built before concrete slabs were usual |  | Hindi eent ki chhat, ladav, laad; English jack arch, rb slab, rbc, reinforced brick, girder roof, brick roof |
| **Stone slab roof** | Stone slabs on beams or walls | patti | Hindi patti, patiya, patthar; Marathi farshi; Telugu banda; Kannada chappadi; English kota stone, red stone, sandstone, kadapa |
| **Stone slab area** | A part of a concrete roof that is of stone slabs. No column stands on it; the panels may reach over it |  | Hindi patti, patiya, patthar; Marathi farshi; Telugu banda; Kannada chappadi; English stone, part stone, old roof, kota stone, red stone, sandstone, kadapa |
| **Brick slab area** | A part of a concrete roof that is of brick slab. No column stands on it; the panels may reach over it |  | Hindi eent ki chhat, ladav, laad; English brick, part brick, old roof, jack arch, rb slab, girder roof |
| **Metal sheet roof** | Metal or polycarbonate sheet on posts over a part of the roof, or the roof of the house itself | tin shed, tin, shed | Hindi teen, chaddar, tin; Marathi patra, patre; Gujarati patru; Bengali tiner chal; Tamil thagaram, thagara; Telugu rekulu, rekula; Kannada tagadu; English tin shed, shed, gi sheet, polycarbonate, fibre sheet, asbestos, cement sheet, canopy |
| **Clay tile roof** | A sloping roof of clay tiles |  | Hindi khaprail, khapra, kavelu; Marathi kaul, kaularu; Gujarati naliya; Bengali khola, tali; Tamil oodu, ottu; Telugu penku, penkulu; Kannada henchu, hanchu; English tiles, mangalore, terracotta, tile roof |
| **Roof edge** | What stands along the edge of a roof, wall by wall: parapet, perforated parapet, railing or nothing |  |  |
| **Parapet** | The solid wall along the edge of a roof |  | Hindi mundair, munder, mundera; Marathi kathada; Gujarati pali; Bengali alse, pachil; Tamil kaipidi suvar; Telugu pitta goda, pittagoda; English boundary wall, roof wall, parafit |
| **Perforated parapet** | A parapet with openings that let light through | jaali | Hindi jaali, jali, jafri; English screen wall, brick screen, lattice wall |
| **Railing** | Steel pipes or bars along the edge of a roof, on a low wall or alone |  | Hindi reling, jangla; Gujarati kathero; Tamil kaipidi; English grill, handrail, steel pipe |
| **Shared roof** | The roof of a building with several owners | shared terrace |  |
| **Area in use** | The part of a large roof that is mapped, where the roof goes on past it | *part, zone* |  |
| **Dividing line** | The line between the two owners of a shared roof. No panel, steel or civil block of ours stands past it | *shared line, boundary* |  |

### On the roof

| Word | What it is | Not | The search understands |
|---|---|---|---|
| **Water tank** | A plastic or steel tank that stands on the roof or on the staircase headroom |  | Hindi tanki, pani ki tanki; Marathi taki, panyachi taki; Gujarati pani ni tanki; Bengali jaler tank; Tamil thanni thotti, thotti; Telugu neella tanki, neeti tanki; Kannada neerina tanki; English overhead tank, sintex, plastic tank, pvc, loft tank |
| **Tank on stand** | A tank on a steel or concrete stand | tank on a stand | Hindi tanki; Marathi taki; Tamil thotti; English high tank, steel stand, overhead tank |
| **Concrete tank** | A tank of concrete or brick, built on the roof | masonry tank, square tank, cement tank | Hindi hauz, haud; Gujarati hoj; Bengali choubachcha; Tamil thotti; English masonry, brick tank, rcc tank, cement tank, square tank |
| **Solar water heater** | Tubes or a flat plate with a tank for hot water |  | English geyser, giser, solar geyser, hot water, water heater |
| **Duct opening** | An opening in the roof for light and air | tattar, shaft, open area | Hindi jaal, tatter, aangan, chowk, roshandan; Gujarati chok; Bengali uthon; Tamil muttram; English shaft, ots, open to sky, skylight, light well, courtyard, grill cover, duct cover |
| **Grill cover** | The steel grill over a duct opening. Columns may be placed on it | tattar, *net, grating* |  |
| **Roof over the duct** | A sheet on four posts above a duct opening | shade over the duct |  |
| **AC unit** | The outdoor unit of an air conditioner | *AC* | English outdoor unit, split, condenser, compressor, air conditioner |
| **Desert cooler** | An air cooler with water |  | Hindi kooler; English air cooler, water cooler |
| **Dish antenna** | A satellite dish | *dish* | Hindi chhatri; English dth, tata sky, tata play, satellite, antenna |
| **Antenna mast** | A thin pole with an antenna |  | English tv antenna, wifi, internet, radio |
| **Vent pipe** | The air pipe of a toilet or a kitchen, a chimney |  | Hindi chimni; English chimney, exhaust, soil pipe, toilet pipe |
| **Air vent pipe** | The air pipe of a water tank, drawn with its tank |  |  |
| **Pipeline** | Pipes that run along the roof | pipe run | Hindi nal; Bengali nol; Tamil kuzhai; Telugu gottam; Kannada kolave; English pipe, water pipe, pipe line, pipe run, conduit |
| **Rainwater outlet** | The hole or spout the rain leaves the roof by |  | Hindi nali, khurra, parnala; Marathi mori; Tamil vadikal; Telugu kaluva; Kannada charandi; English drain, rain water pipe, spout, roof drain |
| **Future column** | A column left on the roof for a later floor | column stub | Hindi sariya; Marathi salai; Gujarati saliya; Bengali tham; Tamil thoon; English pillar, column, future floor, rebar, column rod, stub |
| **Bamboo shade** | A mat or thatch roof on posts |  | Hindi chappar, chhappar; Marathi mandav; Gujarati chhapru; Bengali chala; Tamil pandhal, moongil; Telugu pandiri, veduru; Kannada chappara, bidiru; English thatch, mat, pergola, gazebo |
| **Plant pots** | Pots or a bed of plants | planters, flower pots | Hindi gamla, gamle, kyari, paudhe; Marathi kundi; Gujarati kunda; Bengali tob; Tamil poo thotti, chedi; Telugu mokkalu; Kannada gida; English plants, planter, flower pots, garden |
| **Walkway** | A strip kept clear to walk on, usually to the tank |  | Hindi rasta; English path, passage |
| **Drying area** | Where clothes are dried |  | Hindi kapde, kapda, rassi; Gujarati valgani; Bengali kapor; Tamil thuni; Telugu battalu; Kannada batte; English clothes, washing line, clothes line, laundry, rope |
| **Sitting area** | Chairs, a swing |  | Hindi jhoola, jhula, baithak; Marathi jhopala; Gujarati hinchko; Bengali dolna; Tamil oonjal; Telugu ooyala; Kannada uyyale; English swing, chairs, seating |
| **Prayer area** | A small temple, a tulsi plant, a place to pray |  | Hindi mandir, pooja, puja, tulsi; Marathi devghar; Bengali thakur ghor; Tamil kovil, thulasi; Telugu gudi, tulasi; Kannada devara mane; English temple, namaz, worship |
| **Keep-out area** | A part of the roof without panels and without columns | keep free | Hindi khaali, khali; English open space, no panels, reserved, blocked, ladder, walkway, access |
| **Other object** | A block of any size, for what is not in the list | other thing | English generator, genset, battery, box |
| **Existing panels** | Solar panels that are already on the roof | *existing plant* | Hindi purana, purane; English old panels, old system, solar plant |
| **Proposed table** | One more table of the new system |  | English new table, new panels, solar panels, structure |

### Surroundings

| Word | What it is | Not | The search understands |
|---|---|---|---|
| **Surroundings** | All that is around the house: neighbours, trees, towers, lines, roads. The third step of the Build tab | *around, around the house* |  |
| **Neighbour** | A building beside or near the house, named by its side: Left neighbour, Rear neighbour 2 |  | Hindi padosi; Marathi shejari; Gujarati padoshi; Bengali pasher bari; Tamil pakkathu veedu; Telugu pakka illu; Kannada pakkada mane; English building, next house |
| **Tree** | Any tree but a palm |  | Hindi ped, peepal; Marathi jhaad, zaad; Bengali gachh; Tamil maram; Telugu chettu; Kannada mara; English neem, ashoka, mango, banyan |
| **Coconut palm** | A palm with a thin trunk and a crown at its top |  | Hindi nariyal, khajoor; Marathi naral, maad; Gujarati nariyeli, naliyer; Bengali narkel; Tamil thennai, thennai maram, thengu; Telugu kobbari, kobbari chettu; Kannada tengina mara, thengina; English palm tree, date palm, areca |
| **Mobile tower** | A telecom tower, on the ground or on a roof |  | English jio, airtel, bsnl, bts, cell tower, network tower, telecom |
| **Overhead power line** | Electric lines beside or over the house |  | Hindi bijli, taar; Marathi veej, vij; Gujarati vijli; Bengali bidyut; Tamil min kambi; Telugu teega, vidyut; Kannada tanti; English wires, electric line, electric wire, high tension, ht line, lt line, cable |
| **Pole** | An electric pole, a street light |  | Hindi khamba; Marathi khamb; Gujarati thambhlo; Bengali khuti; Tamil kambam; Telugu stambham; Kannada kamba; English electric pole, street light, lamp post, flag pole |
| **Water tower** | The large tank of a colony on its own high stand | overhead tank | Hindi paani ki tanki, jal tanki; English overhead tank, colony tank, municipal tank |
| **Hoarding** | A board for advertisements |  | English advertisement, billboard, banner, sign board |
| **Road, Open plot, Lower building, Same height** | What is beside a side of the house |  |  |

### The solar system

| Word | What it is | Not |
|---|---|---|
| **Panel** | One solar panel | solar plate, *module, plate* |
| **System size** | What is asked for, in kW. What the placed panels make together is the capacity, in kWp | *plant size, load* |
| **Table** | Panels on one structure: 4 to 20 | *set, array* |
| **Slot** | The place of one panel on a table; an empty slot has none | empty place |
| **Structure** | The steel that carries the panels. Prefabricated kit, or site-cut | *stand, mounting* |
| **Coating and height** | How the customer reads the structure: hot-dip galvanised, elevated, 6 × 8 ft. The supplier's name is never on anything he sees |  |
| **Column** | The upright steel: front column (low), rear column (high) | *leg, pillar, post* |
| **Rafter** | The steel on two columns, up the slope |  |
| **Purlin** | The steel across the rafters. The panels are fixed on it |  |
| **Side bracing, rear bracing** | The slanted steel in a frame, and between the rear columns | *support, cross* |
| **Base plate** | The steel plate under a column, held by chemical anchors | *foot, base* |
| **Civil block** | The concrete cast around the base of a column | *civil, footing, foundation* |
| **Civil pedestal** | A concrete block under the base plate |  |
| **Column extension** | Columns longer than the kit's | column height adjustment, extra column height |
| **Low edge, high edge** | The two edges of the panels, by their height above the roof | *front height, back height* |
| **Orientation, azimuth, tilt** | Parallel to walls or true south; the direction in degrees; the slope in degrees | *facing, angle* |
| **Parapet clearance** | Inside face of the parapet to the panels | wall gap |
| **Optimise, optimised position** | Move a table to where it generates most | best position |
| **Layout options** | The other ways to place the same system size | *sets* |
| **Table sizes that fit** | Each size of table on this roof, with its margin | fit check |
| **Lightning arrester** | The copper rod that takes the lightning, on a purlin end or on a pillar | lightning rod, lightning conductor, *LA (only as the name of its cable)* |
| **Inverter, DCDB, ACDB, meter board, earthing pit** | The electrical parts | *earth pit* |
| **Parts list** | Every steel part and bolt with its count | bill of material, *BOM* |

### Sun, shade and units

| Word | What it is | Not |
|---|---|---|
| **Panels shaded** | How many panels have a shadow on them | panels that get shade |
| **Shadow-free** | No shadow on any panel in the hours checked | shade free, shade-free |
| **Solar access** | The share of a year's sun that stays with the shade of this roof, in % |  |
| **Shading loss** | The share that is lost to shade, in % |  |
| **Irradiance map** | The roof coloured by its sun in a year | sun map |
| **Shadow area** | Where a taller building would shade the roof | shade zone |
| **Sun path** | The arc of the sun over the roof on a day |  |
| **Elevation of the sun** | Its height above the horizon, in degrees | *altitude* |
| **Annual shade analysis** | Every day of the year, every 10 minutes |  |
| **Shading by obstruction** | Which object shades, when, and how many panels | shade by object |
| **Thin shadow line** | The shadow of a thin thing, such as the lightning arrester |  |
| **Generation*, units a year*** | An estimate, always with its asterisk | *kWh, production* |
| **Specific yield*** | Units per kW a year |  |

### The work and its papers

| Word | What it is | Not |
|---|---|---|
| **Plan** | One roof with one design. Sample plan: one of Training | *project, file* |
| **Lead** | A customer in Arka. A plan belongs to a lead | *client, party* |
| **Site visit, survey** | As Arka has them |  |
| **Measurement required** | A measurement whose error can change the shade or the fit | measurements pending, measurement pending |
| **Standard value used** | The usual size is taken and changes neither the shade nor the fit | *default, assumed* |
| **Design PDF** | The document for the customer | design document, *report, file* |
| **Design link, design page** | The link that opens the design in 3D, and the page behind it | *web link* |
| **Approved, Change requested** | What the customer answered on the design page | *accepted, rejected* |
| **Full view** | The 3D view alone on the screen | full screen |
| **Company settings, Plan settings, Phone settings** | For every plan; for this plan; for this phone | app settings |
| **Add, enter, select, move, rotate, duplicate, undo** | One verb for one action | *put, type, pick, shift, turn, copy* |
| **Delete, remove** | Delete: an object, a table, a plan. Remove: a part of one (a corner, a panel, a parapet) | *clear, take off* |

<!-- end of the list -->

## The icons

One family: Material Symbols Rounded, weight 500, with ten trade icons drawn on its grid of 24 by 24 (plan, structure, irradiance, table, keepout, arrester, wall, openwall, railing, inverter) and the five two-tone icons of the tabs. `tools/icons.mjs` holds all of
them by name (`SET`, `TRADE`, `TABS`) and writes `www/js/icons.js`: `npm install --prefix /tmp/icons @material-symbols/svg-500@0.51.0`, then `node tools/icons.mjs /tmp/icons/node_modules`.

- **One icon stands for one thing, and one thing has one icon**; no second names, no wand, no sparkle, nothing without a use. `test/icons700.test.js` holds it.
- Used at 14 to 26 px: an icon that is not clear at that size is another icon (the cloud with an arrow in it was none at 18 px).
- **An object to add shows the picture of its own 3D model**, not an icon (`RP.thumbs.el`, `www/img/kinds`): all kinds of object, and the four roof types. Icons stand there only for what has no model of its own: parapet, perforated parapet, railing, table, existing panels.
- A sheet of every icon where it stands, at its real size: `ICONS=1` in front of `tools/dev/screens360.cjs` (`icons.png`).

## The movement

Only where it shows what happened (`www/js/motion.js`: `M.content`, `M.tray`; `scene.js`: `SC.rise`, `SC.over`):

| What | How | ms |
|---|---|---|
| A tab, a step of the Build tab | The content comes in from the side of the tab; the mark of the steps goes over to the new one | 240 |
| A card opened | Out of the row or tile that was tapped; asked for on the model, up from the foot of the view | 260 |
| A card closed | What is under it is there again | 240 |
| The tray down and up | The tray itself goes; the line of the results comes over it | 280 |
| An object or a table added | It rises from its footprint to its height in the 3D view, its shadow with it | 280 |

- **Nothing waits for it.** What is new stands in its place from the first moment and takes a tap there; the view has its new window and the camera begins with the tap. The next movement ends the one before; `M.end()` ends all of it.
- `transform` and `opacity` alone. The one place the tray goes through is `trayTo` in `app.js`, the one place its content changes is `renderTray`.
- Off with the phone's animations off (`M.calm()`). The controls over the 3D view have no movement of their own here.

## Why it is so

He has asked for the trade's terms eleven times in three weeks. A pass over the words did not hold; a written standard with a test did. One common word everywhere: "that anyone in India can understand" (27 Dec 2026). The search takes the local words so that nobody has to
learn a new one before he can work. A wall by its side: a person on a roof knows front, right, rear and left, not a number. "Smooth morphing ... where it helps ... Nothing should make the user wait" (27 Dec 2026).

## Traps

- A finger test that finds a button by its text breaks with the text: `grep` for the old words in `test/ui` with every change of a word.
- **A name the app gave is stored in old plans** ("Mumty 1"): `PL.nameNow` turns it into today's word when a plan is read. A name a person typed is his. A new word for a kind of object goes there too, or old plans keep the old one.
- Local words belong into `www/js/engine/words.js` alone, never into a label; after a change of that file `node tools/dev/words-doc.mjs` writes the list above.
- **A name of a wall is as long as "right wall 4"** (an L, a T, a U). Where there is little room: `PL.sideCell` and `PL.wallsCell` in a cell, `PL.distName` for a distance on the pad and on Next. The walk has a house for it ("longest wall names").
- **Something opaque and square over the foot of the 3D view takes as much of the picture away at its head** (Chromium 158, seen in the first film of the tray): what moves over the canvas has a ground of .996.
- A movement on the child of the tray ends when the tray is drawn again (a count that comes in): it stands at its place then, nothing worse.

## How to test it

`node --test test/words171.test.js test/names700.test.js test/icons700.test.js`: every text of `www` against the standard and the list (`WORDS=1` in front prints the faults with file and line; a text that has to be otherwise stands in its list `OWN` with the reason), the
names in old plans, the icons. The finger flow `motion700`: what moves, for how long, a tap during a movement, all of it off. `tools/dev/screens360.cjs` reads each text it sees on a screen against the list and measures whether it fits. What movement costs, old build
against new: `tools/dev/motion-speed.cjs`.

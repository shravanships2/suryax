/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* 7.0.0: the word list (Bharat, 27 Dec 2026: "One common word for each thing, the same in every city, that anyone in India can understand. No local or Hindi names in the app,
   customer page, PDF, video or messages ... Search must still understand the local words. If someone types "mumty", it finds Staircase headroom").
   One list, three readers, so they cannot differ:
     the search of All objects            RP.words.find (js/adding.js)
     the test                             test/words171.test.js: no text of the app, the page, the document, the video, the messages or Training may hold a word of `not` or a local word
     the table for people to read         docs/now/words.md, written from here by  node tools/dev/words-doc.mjs
   This file is the only one that may hold those words. A word changes here first.

   w     the word on every screen and paper          k   what it opens in All objects: a kind of plan.js, or an entry of adding.js ('@': a number or a sheet of the roof)
   what  the thing itself, in plain English          not words it replaces, never on a screen (tested); a phrase stands between commas
   was   words it replaces that are right for something else, so no test can hold them; for the reader
   hi mr gu bn ta te kn   what people call it in Hindi, Marathi, Gujarati, Bengali, Tamil, Telugu, Kannada, in Latin letters: for the search only, never on a screen (tested)
   en    other English words for it, brands and common misspellings: for the search. A spelling that is one letter off is found by itself (find) */
(function (root) {
  const RP = root.RP || (root.RP = {});
  const AREAS = [
    { name: 'House and rooms', list: [
      { w: 'House', what: 'The customer\'s building' },
      { w: 'Floor', k: 'floor', what: 'A full floor of the house: ground floor, first floor', not: 'storey', hi: 'manzil, chaubara', mr: 'majla', gu: 'maal, majlo', bn: 'tola', ta: 'maadi', te: 'antastu', kn: 'mahadi', en: 'full floor, storey, level' },
      { w: 'Upper floor', k: 'part', what: 'A floor that covers only a part of the roof below it', not: 'part floor', hi: 'manzil, chaubara, barsati, upar ki manzil', mr: 'majla', gu: 'majlo', ta: 'maadi', te: 'meda', kn: 'mahadi', en: 'part floor, half floor, second floor, first floor, penthouse, terrace room' },
      { w: 'Room', k: 'room', what: 'A room on the roof: store, toilet, bathroom', hi: 'kamra, kothri, barsati', mr: 'kholi', gu: 'ordo, oradi', bn: 'ghor', ta: 'arai', te: 'gadi', kn: 'kone, kothadi', en: 'store, toilet, bathroom, servant room, kitchen' },
      { w: 'Staircase headroom', k: 'mumty', what: 'The room over the stairs, with the door to the roof', not: 'mumty, stair room, stair cover, stair cabin', hi: 'mamti, mumti, mumpty, jeena, zeena, seedhi, barsati', mr: 'jina', gu: 'dadar, sidi', bn: 'chilekotha, sirir ghor, siri', ta: 'padikattu', te: 'metlu', kn: 'mettilu', en: 'stairs, stair room, stair cover, stair cabin' },
      { w: 'Lift room', k: 'liftroom', what: 'The machine room of a lift', not: 'lift machine room', en: 'elevator, machine room, lift machine room, lmr' },
      { w: 'Sloping roof', k: 'slope', what: 'A part of the house under a roof of its own that slopes: clay tile or metal sheet', hi: 'khaprail, khapra, kavelu', mr: 'kaul, kaularu', gu: 'naliya', bn: 'khola, tali', ta: 'oodu, ottu', te: 'penku, penkulu', kn: 'henchu, hanchu', en: 'tiles, mangalore, gable, pitched roof, tile roof' },
      { w: 'Wall', k: 'wall', what: 'A wall that stands free on the roof', hi: 'deewar, diwar', mr: 'bhint', gu: 'diwal', bn: 'deyal', ta: 'suvar, chuvar', te: 'goda', kn: 'gode', en: 'partition' },
      { w: 'Sunshade', k: 'chajja', what: 'The concrete slab that projects from an outside wall, over a window or along the roof', not: 'chajja, weather shade', hi: 'chhajja, chajji', mr: 'sajja', gu: 'chhajju', bn: 'karnish', ta: 'sajja', te: 'sajja', kn: 'sajje', en: 'shade, cornice, weather shade' },
      { w: 'Balcony', k: 'balcony', what: 'A floor with a railing, outside of a wall', hi: 'chhajja, baramda', gu: 'jharukho', bn: 'baranda', en: 'gallery, verandah' },
      { w: 'Double gate', k: 'gate2', what: 'The main gate, two leaves, for a car', hi: 'phatak, darwaza', gu: 'jhampo', bn: 'darja', te: 'talupu', kn: 'baagilu', en: 'main gate, car gate' },
      { w: 'Single door gate', k: 'gate1', what: 'The small gate, one leaf, for people', hi: 'phatak, darwaza', gu: 'jhampo', bn: 'darja', te: 'talupu', kn: 'baagilu', en: 'small gate, side gate, door' },
    ] },
    { name: 'The roof and its edge', list: [
      { w: 'Roof', what: 'The open roof the panels stand on, also a shared one', not: 'terrace', was: 'top floor' },
      { w: 'Front, right, rear, left', what: 'The sides of the house as seen from the road. A wall is named by its side: rear wall; with its number where two walls are on one side: right wall 2', was: 'back, wall 3' },
      { w: 'House facing', k: '@faces', what: 'The direction the front of the house looks to', hi: 'disha', bn: 'dik', ta: 'thisai', te: 'dikku', kn: 'dikku', en: 'direction, compass, north, vastu, orientation' },
      { w: 'Concrete slab roof', k: '@concrete', what: 'The usual flat roof. The only roof type panels are placed on', hi: 'lantar, chhat', mr: 'gachchi', gu: 'dhabu, agashi', bn: 'chhad', ta: 'mottai maadi, thalam', te: 'daba, midde', kn: 'taarasi', en: 'rcc, slab, concrete, cement roof, flat roof, terrace' },
      { w: 'Brick slab roof', k: '@brick', what: 'Bricks laid on steel joists or with steel between them, in houses built before concrete slabs were usual', hi: 'eent ki chhat, ladav, laad', en: 'jack arch, rb slab, rbc, reinforced brick, girder roof, brick roof' },
      { w: 'Stone slab roof', k: '@stone', what: 'Stone slabs on beams or walls', not: 'patti', hi: 'patti, patiya, patthar', mr: 'farshi', gu: 'patthar', te: 'banda', kn: 'chappadi', en: 'kota stone, red stone, sandstone, kadapa' },
      { w: 'Stone slab area', k: 'slabstone', what: 'A part of a concrete roof that is of stone slabs. No column stands on it; the panels may reach over it', hi: 'patti, patiya, patthar', mr: 'farshi', gu: 'patthar', te: 'banda', kn: 'chappadi', en: 'stone, part stone, old roof, kota stone, red stone, sandstone, kadapa' },
      { w: 'Brick slab area', k: 'slabbrick', what: 'A part of a concrete roof that is of brick slab. No column stands on it; the panels may reach over it', hi: 'eent ki chhat, ladav, laad', en: 'brick, part brick, old roof, jack arch, rb slab, girder roof' },
      { w: 'Metal sheet roof', k: ['shed', '@sheet'], what: 'Metal or polycarbonate sheet on posts over a part of the roof, or the roof of the house itself', not: 'tin shed, tin, shed', hi: 'teen, chaddar, tin', mr: 'patra, patre', gu: 'patra, patru', bn: 'tiner chal', ta: 'thagaram, thagara', te: 'rekulu, rekula', kn: 'tagadu', en: 'tin shed, shed, gi sheet, polycarbonate, fibre sheet, asbestos, cement sheet, canopy' },
      { w: 'Clay tile roof', k: '@tile', what: 'A sloping roof of clay tiles', hi: 'khaprail, khapra, kavelu', mr: 'kaul, kaularu', gu: 'naliya', bn: 'khola, tali', ta: 'oodu, ottu', te: 'penku, penkulu', kn: 'henchu, hanchu', en: 'tiles, mangalore, terracotta, tile roof' },
      { w: 'Roof edge', what: 'What stands along the edge of a roof, wall by wall: parapet, perforated parapet, railing or nothing' },
      { w: 'Parapet', k: '@par', what: 'The solid wall along the edge of a roof', hi: 'mundair, munder, mundera', mr: 'kathada', gu: 'pali', bn: 'alse, pachil', ta: 'kaipidi suvar', te: 'pitta goda, pittagoda', en: 'boundary wall, roof wall, parafit' },
      { w: 'Perforated parapet', k: '@open', what: 'A parapet with openings that let light through', not: 'jaali', hi: 'jaali, jali, jafri', mr: 'jali', gu: 'jali', bn: 'jafri', te: 'jaali', kn: 'jaali', en: 'screen wall, brick screen, lattice wall' },
      { w: 'Railing', k: '@rail', what: 'Steel pipes or bars along the edge of a roof, on a low wall or alone', hi: 'reling, jangla', gu: 'kathero', ta: 'kaipidi', en: 'grill, handrail, steel pipe' },
      { w: 'Shared roof', what: 'The roof of a building with several owners', not: 'shared terrace' },
      { w: 'Area in use', what: 'The part of a large roof that is mapped, where the roof goes on past it', was: 'part, zone' },
      { w: 'Dividing line', what: 'The line between the two owners of a shared roof. No panel, steel or civil block of ours stands past it', was: 'shared line, boundary' },
    ] },
    { name: 'On the roof', list: [
      { w: 'Water tank', k: 'tank', what: 'A plastic or steel tank that stands on the roof or on the staircase headroom', hi: 'tanki, pani ki tanki', mr: 'taki, panyachi taki', gu: 'tanki, pani ni tanki', bn: 'jaler tank', ta: 'thanni thotti, thotti', te: 'neella tanki, neeti tanki', kn: 'neerina tanki', en: 'overhead tank, sintex, plastic tank, pvc, loft tank' },
      { w: 'Tank on stand', k: 'stand', what: 'A tank on a steel or concrete stand', not: 'tank on a stand', hi: 'tanki', mr: 'taki', gu: 'tanki', ta: 'thotti', en: 'high tank, steel stand, overhead tank' },
      { w: 'Concrete tank', k: 'mtank', what: 'A tank of concrete or brick, built on the roof', not: 'masonry tank, square tank, cement tank', hi: 'hauz, haud', mr: 'haud', gu: 'hoj', bn: 'choubachcha', ta: 'thotti', te: 'thotti', kn: 'thotti', en: 'masonry, brick tank, rcc tank, cement tank, square tank' },
      { w: 'Solar water heater', k: 'heater', what: 'Tubes or a flat plate with a tank for hot water', en: 'geyser, giser, solar geyser, hot water, water heater' },
      { w: 'Duct opening', k: 'duct', what: 'An opening in the roof for light and air', not: 'tattar, shaft, open area', hi: 'jaal, tatter, aangan, chowk, roshandan', mr: 'chowk', gu: 'chok', bn: 'uthon', ta: 'muttram', en: 'shaft, ots, open to sky, skylight, light well, courtyard, grill cover, duct cover' },
      { w: 'Grill cover', what: 'The steel grill over a duct opening. Columns may be placed on it', not: 'tattar', hi: 'jaal', was: 'net, grating' },
      { w: 'Roof over the duct', what: 'A sheet on four posts above a duct opening', not: 'shade over the duct' },
      { w: 'AC unit', k: 'ac', what: 'The outdoor unit of an air conditioner', was: 'AC', en: 'outdoor unit, split, condenser, compressor, air conditioner' },
      { w: 'Desert cooler', k: 'cooler', what: 'An air cooler with water', hi: 'kooler', en: 'air cooler, water cooler' },
      { w: 'Dish antenna', k: 'dish', what: 'A satellite dish', hi: 'chhatri', was: 'dish', en: 'dth, tata sky, tata play, satellite, antenna' },
      { w: 'Antenna mast', k: 'mast', what: 'A thin pole with an antenna', en: 'tv antenna, wifi, internet, radio' },
      { w: 'Vent pipe', k: 'vent', what: 'The air pipe of a toilet or a kitchen, a chimney', hi: 'chimni', en: 'chimney, exhaust, soil pipe, toilet pipe' },
      { w: 'Air vent pipe', what: 'The air pipe of a water tank, drawn with its tank' },
      { w: 'Pipeline', k: 'piperun', what: 'Pipes that run along the roof', not: 'pipe run', hi: 'nal', bn: 'nol', ta: 'kuzhai', te: 'gottam', kn: 'kolave', en: 'pipe, water pipe, pipe line, pipe run, conduit' },
      { w: 'Rainwater outlet', k: 'outlet', what: 'The hole or spout the rain leaves the roof by', hi: 'nali, khurra, parnala', mr: 'mori', gu: 'mori', ta: 'vadikal', te: 'kaluva', kn: 'charandi', en: 'drain, rain water pipe, spout, roof drain' },
      { w: 'Future column', k: 'stub', what: 'A column left on the roof for a later floor', not: 'column stub', hi: 'sariya', mr: 'salai', gu: 'saliya', bn: 'tham', ta: 'thoon', en: 'pillar, column, future floor, rebar, column rod, stub' },
      { w: 'Bamboo shade', k: 'tattar', what: 'A mat or thatch roof on posts', hi: 'chappar, chhappar', mr: 'mandav', gu: 'chhapru', bn: 'chala', ta: 'pandhal, moongil', te: 'pandiri, veduru', kn: 'chappara, bidiru', en: 'thatch, mat, pergola, gazebo' },
      { w: 'Plant pots', k: 'pots', what: 'Pots or a bed of plants', not: 'planters, flower pots', hi: 'gamla, gamle, kyari, paudhe', mr: 'kundi', gu: 'kunda', bn: 'tob', ta: 'poo thotti, chedi', te: 'kundi, mokkalu', kn: 'kunda, gida', en: 'plants, planter, flower pots, garden' },
      { w: 'Walkway', k: 'walk', what: 'A strip kept clear to walk on, usually to the tank', hi: 'rasta', en: 'path, passage' },
      { w: 'Drying area', k: 'dry', what: 'Where clothes are dried', hi: 'kapde, kapda, rassi', mr: 'kapde', gu: 'kapda, valgani', bn: 'kapor', ta: 'thuni', te: 'battalu', kn: 'batte', en: 'clothes, washing line, clothes line, laundry, rope' },
      { w: 'Sitting area', k: 'sit', what: 'Chairs, a swing', hi: 'jhoola, jhula, baithak', mr: 'jhopala', gu: 'hinchko', bn: 'dolna', ta: 'oonjal', te: 'ooyala', kn: 'uyyale', en: 'swing, chairs, seating' },
      { w: 'Prayer area', k: 'pray', what: 'A small temple, a tulsi plant, a place to pray', hi: 'mandir, pooja, puja, tulsi', mr: 'devghar', bn: 'thakur ghor', ta: 'kovil, thulasi', te: 'gudi, tulasi', kn: 'gudi, devara mane', en: 'temple, namaz, worship' },
      { w: 'Keep-out area', k: 'free', what: 'A part of the roof without panels and without columns', not: 'keep free', hi: 'khaali, khali', en: 'open space, no panels, reserved, blocked, ladder, walkway, access' },
      { w: 'Other object', k: 'box', what: 'A block of any size, for what is not in the list', not: 'other thing', en: 'generator, genset, battery, box' },
      { w: 'Existing panels', k: 'theirs', what: 'Solar panels that are already on the roof', hi: 'purana, purane', was: 'existing plant', en: 'old panels, old system, solar plant' },
      { w: 'Proposed table', k: 'table', what: 'One more table of the new system', en: 'new table, new panels, solar panels, structure' },
    ] },
    { name: 'Surroundings', list: [
      { w: 'Surroundings', what: 'All that is around the house: neighbours, trees, towers, lines, roads. The third step of the Build tab', was: 'around, around the house' },
      { w: 'Neighbour', k: 'neighbour', what: 'A building beside or near the house, named by its side: Left neighbour, Rear neighbour 2', hi: 'padosi', mr: 'shejari', gu: 'padoshi', bn: 'pasher bari', ta: 'pakkathu veedu', te: 'pakka illu', kn: 'pakkada mane', en: 'building, next house' },
      { w: 'Tree', k: 'tree', what: 'Any tree but a palm', hi: 'ped, peepal', mr: 'jhaad, zaad', gu: 'jhaad', bn: 'gachh', ta: 'maram', te: 'chettu', kn: 'mara', en: 'neem, ashoka, mango, banyan' },
      { w: 'Coconut palm', k: 'palm', what: 'A palm with a thin trunk and a crown at its top', hi: 'nariyal, khajoor', mr: 'naral, maad', gu: 'nariyeli, naliyer', bn: 'narkel', ta: 'thennai, thennai maram, thengu', te: 'kobbari, kobbari chettu', kn: 'tengina mara, thengina', en: 'palm tree, date palm, areca' },
      { w: 'Mobile tower', k: 'tower', what: 'A telecom tower, on the ground or on a roof', en: 'jio, airtel, bsnl, bts, cell tower, network tower, telecom' },
      { w: 'Overhead power line', k: 'powerline', what: 'Electric lines beside or over the house', hi: 'bijli, taar', mr: 'veej, vij', gu: 'vijli', bn: 'bidyut', ta: 'min kambi', te: 'teega, vidyut', kn: 'tanti', en: 'wires, electric line, electric wire, high tension, ht line, lt line, cable' },
      { w: 'Pole', k: 'pole', what: 'An electric pole, a street light', hi: 'khamba', mr: 'khamb', gu: 'thambhlo', bn: 'khuti', ta: 'kambam', te: 'stambham', kn: 'kamba', en: 'electric pole, street light, lamp post, flag pole' },
      { w: 'Water tower', k: 'ohtank', what: 'The large tank of a colony on its own high stand', not: 'overhead tank', hi: 'paani ki tanki, jal tanki', en: 'overhead tank, colony tank, municipal tank' },
      { w: 'Hoarding', k: 'hoarding', what: 'A board for advertisements', en: 'advertisement, billboard, banner, sign board' },
      { w: 'Road, Open plot, Lower building, Same height', what: 'What is beside a side of the house' },
    ] },
    { name: 'The solar system', list: [
      { w: 'Panel', what: 'One solar panel', not: 'solar plate', was: 'module, plate' },
      { w: 'System size', what: 'What is asked for, in kW. What the placed panels make together is the capacity, in kWp', was: 'plant size, load' },
      { w: 'Table', what: 'Panels on one structure: 4 to 20', was: 'set, array' },
      { w: 'Slot', what: 'The place of one panel on a table; an empty slot has none', not: 'empty place' },
      { w: 'Structure', what: 'The steel that carries the panels. Prefabricated kit, or site-cut', was: 'stand, mounting' },
      { w: 'Coating and height', what: 'How the customer reads the structure: hot-dip galvanised, elevated, 6 × 8 ft. The supplier\'s name is never on anything he sees' },
      { w: 'Column', what: 'The upright steel: front column (low), rear column (high)', was: 'leg, pillar, post' },
      { w: 'Rafter', what: 'The steel on two columns, up the slope' },
      { w: 'Purlin', what: 'The steel across the rafters. The panels are fixed on it' },
      { w: 'Side bracing, rear bracing', what: 'The slanted steel in a frame, and between the rear columns', was: 'support, cross' },
      { w: 'Base plate', what: 'The steel plate under a column, held by chemical anchors', was: 'foot, base' },
      { w: 'Civil block', what: 'The concrete cast around the base of a column', was: 'civil, footing, foundation' },
      { w: 'Civil pedestal', what: 'A concrete block under the base plate' },
      { w: 'Column extension', what: 'Columns longer than the kit\'s', not: 'column height adjustment, extra column height' },
      { w: 'Low edge, high edge', what: 'The two edges of the panels, by their height above the roof', was: 'front height, back height' },
      { w: 'Orientation, azimuth, tilt', what: 'Parallel to walls or true south; the direction in degrees; the slope in degrees', was: 'facing, angle' },
      { w: 'Parapet clearance', what: 'Inside face of the parapet to the panels', not: 'wall gap' },
      { w: 'Optimise, optimised position', what: 'Move a table to where it generates most', not: 'best position' },
      { w: 'Layout options', what: 'The other ways to place the same system size', was: 'sets' },
      { w: 'Table sizes that fit', what: 'Each size of table on this roof, with its margin', not: 'fit check' },
      { w: 'Lightning arrester', what: 'The copper rod that takes the lightning, on a purlin end or on a pillar', not: 'lightning rod, lightning conductor', was: 'LA (only as the name of its cable)' },
      { w: 'Inverter, DCDB, ACDB, meter board, earthing pit', what: 'The electrical parts', was: 'earth pit' },
      { w: 'Parts list', what: 'Every steel part and bolt with its count', not: 'bill of material', was: 'BOM' },
    ] },
    { name: 'Sun, shade and units', list: [
      { w: 'Panels shaded', what: 'How many panels have a shadow on them', not: 'panels that get shade' },
      { w: 'Shadow-free', what: 'No shadow on any panel in the hours checked', not: 'shade free, shade-free' },
      { w: 'Solar access', what: 'The share of a year\'s sun that stays with the shade of this roof, in %' },
      { w: 'Shading loss', what: 'The share that is lost to shade, in %' },
      { w: 'Irradiance map', what: 'The roof coloured by its sun in a year', not: 'sun map' },
      { w: 'Shadow area', what: 'Where a taller building would shade the roof', not: 'shade zone' },
      { w: 'Sun path', what: 'The arc of the sun over the roof on a day' },
      { w: 'Elevation of the sun', what: 'Its height above the horizon, in degrees', was: 'altitude' },
      { w: 'Annual shade analysis', what: 'Every day of the year, every 10 minutes' },
      { w: 'Shading by obstruction', what: 'Which object shades, when, and how many panels', not: 'shade by object' },
      { w: 'Thin shadow line', what: 'The shadow of a thin thing, such as the lightning arrester' },
      { w: 'Generation*, units a year*', what: 'An estimate, always with its asterisk', was: 'kWh, production' },
      { w: 'Specific yield*', what: 'Units per kW a year' },
    ] },
    { name: 'The work and its papers', list: [
      { w: 'Plan', what: 'One roof with one design. Sample plan: one of Training', was: 'project, file' },
      { w: 'Lead', what: 'A customer in Arka. A plan belongs to a lead', was: 'client, party' },
      { w: 'Site visit, survey', what: 'As Arka has them' },
      { w: 'Measurement required', what: 'A measurement whose error can change the shade or the fit', not: 'measurements pending, measurement pending' },
      { w: 'Standard value used', what: 'The usual size is taken and changes neither the shade nor the fit', was: 'default, assumed' },
      { w: 'Design PDF', what: 'The document for the customer', not: 'design document', was: 'report, file' },
      { w: 'Design link, design page', what: 'The link that opens the design in 3D, and the page behind it', was: 'web link' },
      { w: 'Approved, Change requested', what: 'What the customer answered on the design page', was: 'accepted, rejected' },
      { w: 'Full view', what: 'The 3D view alone on the screen', not: 'full screen' },
      { w: 'Company settings, Plan settings, Phone settings', what: 'For every plan; for this plan; for this phone', not: 'app settings' },
      { w: 'Add, enter, select, move, rotate, duplicate, undo', what: 'One verb for one action', was: 'put, type, pick, shift, turn, copy' },
      { w: 'Delete, remove', what: 'Delete: an object, a table, a plan. Remove: a part of one (a corner, a panel, a parapet)', was: 'clear, take off' },
    ] },
  ];
  const LANGS = { hi: 'Hindi', mr: 'Marathi', gu: 'Gujarati', bn: 'Bengali', ta: 'Tamil', te: 'Telugu', kn: 'Kannada' };
  const cut = (t) => String(t || '').split(',').map((x) => x.trim()).filter(Boolean);
  const LIST = []; for (const a of AREAS) for (const e of a.list) LIST.push(Object.assign(e, { area: a.name, keys: [].concat(e.k || []) }));
  const localOf = (e) => Object.keys(LANGS).reduce((out, l) => out.concat(cut(e[l])), []).filter((x, i, all) => all.indexOf(x) === i);

  /* every word and phrase that is on no screen: [{ t, w (the word instead) }], the longest first */
  const NOT = []; for (const e of LIST) for (const t of cut(e.not).concat(localOf(e))) if (!NOT.some((x) => x.t === t)) NOT.push({ t, w: e.w });
  NOT.sort((a, b) => b.t.length - a.t.length);
  const NOT_RE = new RegExp('(?:^|[^a-z])(' + NOT.map((x) => x.t.replace(/[-\s]+/g, '[-\\s]+')).join('|') + ')(?:s|es)?(?![a-z])', 'i');
  /* the first word of a text that is on no screen: { t, w } or null */
  function wrong(text) {
    const m = NOT_RE.exec(String(text)); if (!m) return null;
    const t = m[1].toLowerCase().replace(/[-\s]+/g, ' ');
    return NOT.find((x) => x.t.replace(/-/g, ' ') === t) || { t, w: '' };
  }

  /* ---------- the search ---------- */
  /* how a word sounds, whoever writes it: chhajja and chajja, jeena and zeena, jhoola and jhula, khaprail and khaprel, kooler and cooler */
  const plain = (t) => String(t).toLowerCase().replace(/[^a-z0-9]+/g, ' ').replace(/ph/g, 'f').replace(/ee/g, 'i').replace(/oo/g, 'u').replace(/a[iy](?=[a-z])/g, 'e').replace(/(.)\1+/g, '$1').replace(/c(?=[eiy])/g, 's').replace(/ch+/g, '\u0001').replace(/[cq]/g, 'k').replace(/\u0001/g, 'c')
    .replace(/z/g, 'j').replace(/w/g, 'v').replace(/([bdgjkpts])h/g, '$1').replace(/y\b/g, 'i').replace(/(.)\1+/g, '$1').trim();
  const SMALL = new Set(['ki', 'ka', 'ke', 'ko', 'ni', 'no', 'na', 'ci', 'ca', 'ce', 'er', 'of', 'the', 'on', 'in', 'for', 'a', 'an', 'vala', 'vali', 'pe', 'par', 'my', 'and'].map(plain));
  // how many letters two words are apart, 9 for more than two
  function apart(a, b) {
    if (Math.abs(a.length - b.length) > 2) return 9;
    let row = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) { const now = [i]; for (let j = 1; j <= b.length; j++) now[j] = Math.min(row[j] + 1, now[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); row = now; }
    return row[b.length] > 2 ? 9 : row[b.length];
  }
  let INDEX = null;
  const index = () => INDEX || (INDEX = LIST.filter((e) => e.keys.length).map((e) => ({ e, name: ' ' + plain(e.w) + ' ', more: cut(e.not).concat(localOf(e), cut(e.en), cut(e.was)).map((x) => ' ' + plain(x) + ' ') })));
  /* the keys a typed word means, the likeliest first; [] for a word nobody knows. A whole word goes before the beginning of one, the name of a thing before what else it is called: "jaal" is the
     grill over a duct before it is the first letters of a perforated parapet. Only a word that is nothing at all is tried as a misspelling */
  function find(q, only) {
    const want = plain(q), out = [], put = (e, s) => { for (const k of e.keys) if (!only || only.has(k)) { const had = out.find((x) => x.k === k); if (had) had.s = Math.min(had.s, s); else out.push({ k, s }); } };
    if (!want) return null;
    const one = (x, w) => { const at = x.name.indexOf(' ' + w); if (x.name === ' ' + w + ' ') return 0; if (x.more.includes(' ' + w + ' ')) return 0.2; if (at >= 0) return x.name.includes(' ' + w + ' ') ? 0.3 : at ? 1.5 : 1; let s = 9; for (const m of x.more) if (m.includes(' ' + w + ' ')) s = Math.min(s, 1.2); else if (m.includes(' ' + w)) s = Math.min(s, 2.5); return s; };
    for (const x of index()) { const s = one(x, want); if (s < 9) put(x.e, s); }
    // (the fourth improvement round: "dish" gave the facing of the house as well, by the first letters of disha: where a thing has the whole word, the first letters of what others are called too count no more)
    if (out.some((x) => x.s < 1 || x.s === 1.2)) for (let i = out.length - 1; i >= 0; i--) if (out[i].s >= 2.5) out.splice(i, 1);
    const parts = want.split(' ').filter((w) => !SMALL.has(w));
    if (!out.length && parts.length > 1) for (const all of [true, false]) { if (out.length) break; for (const x of index()) { const s = parts.map((w) => one(x, w)); if (all ? s.every((v) => v < 9) : s.some((v) => v < 1.3)) put(x.e, Math.min(...s) + (all ? 0 : 3)); } }
    if (!out.length) for (const x of index()) for (const m of [x.name].concat(x.more)) for (const v of m.trim().split(' ')) for (const w of parts) { const d = w.length < 4 || v.length < 4 ? 9 : apart(w, v); if (d <= (w.length > 6 ? 2 : 1)) put(x.e, 4 + d); }
    return out.sort((a, b) => a.s - b.s).map((x) => x.k);
  }

  RP.words = { AREAS, LIST, LANGS, NOT, NOT_RE, wrong, find, plain, localOf, cut, of: (key) => LIST.find((e) => e.keys.includes(key)) || null };
  if (typeof module !== 'undefined' && module.exports) module.exports = RP.words;
})(typeof globalThis !== 'undefined' ? globalThis : this);

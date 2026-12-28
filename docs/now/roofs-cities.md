# Roofs of India, and the cities

One of the current files of `docs/now/` (`CLAUDE.md` has the map). How it works **now** (7.0.0). The table of every situation with its sources: `docs/next/indian-roofs.md`.

## What it is

The app was made for flat concrete roofs in Agra. Since 7.0.0 a plan can stand in any of 18 cities and on any roof the team meets there: it is drawn as it is and its shade is counted. **Where our structure
does not go, the app says so at the first step, in one line, and places nothing.** The city changes the sun, the units and which objects are shown first; **it never changes a word on the screen**.

## The cities (`engine/cities.js`, `RP.cities`)

Agra, Noida, Lucknow, Kanpur, Delhi, Dehradun, Jaipur, Mumbai, Pune, Nagpur, Ahmedabad, Surat, Indore, Bhopal, Bengaluru, Hyderabad, Chennai, Kolkata.

- **Units per kW a year**, as SolarSquare publishes them by state (the page the 1,310 comes from): Uttar Pradesh 1,310, Delhi 1,330, Rajasthan 1,560, Gujarat 1,514, Maharashtra 1,440, Karnataka 1,430, Tamil Nadu 1,410,
  Madhya Pradesh 1,430. **None for Telangana, West Bengal and Uttarakhand**: a plan in Hyderabad, Kolkata or Dehradun shows no units a year anywhere until the CEO enters the number. Never a guessed one.
- **The months**: the nearest of the six month tables of that page (Delhi, Mumbai, Jodhpur, Gandhinagar, Bengaluru, Chennai), only their shares.
- **A plan's city** is `site.cityId` (with `site.city`, the name printed, `lat`, `lon`). It comes from the lead: `match` reads the city, the area and the address, also old names (Bangalore, Bombay), and takes the name that stands last. It is asked
  only when the lead names none. A plan without `cityId`, every plan before 7.0.0, is worked out exactly as before.
- **Agra stays to the last digit**: `settings(plan, S)` gives back the same settings for the company's own place.
- The company's changes: Company settings, Cities (`S.cities`): a city's units changed, a city added with its place on the map and its units.
- **South of the tropic** (Mumbai, Pune, Hyderabad, Bengaluru, Chennai, Surat, Nagpur, Indore, Bhopal, Kolkata, Ahmedabad) the noon sun stands in the north for some weeks of the summer: the layout then looks at 21 June as well as 21 December.
  `RP.cities.south` (`cities.js`: a latitude under 23.44) says which; `layout.js`, `shade.js` and `solar.js` ask it.

**A new city of the app** is one row at the end of `LIST` (`engine/cities.js`): id, name, state, `lat`, `lon`, `units` (or null, never a guess), `also` for older names people type. Its months (the nearest table), its sun and its second check day come
by themselves. `BY_CITY` (`adding.js`), the first pictures, only where its roofs are known. `test/cities700.test.js` lists every city and reads the addresses of leads, the flow `adding700` searches one. How many there are stands in `CLAUDE.md`, here and in
`docs/versions.md`. A design link carries the sun and the units of its city itself, so a page made before the city shows the same.

## The roofs (`engine/plan.js`)

| Roof | `block.roof` | Our panels | How it is drawn |
|---|---|---|---|
| Concrete slab | none | Yes | Flat, its floor in tiles |
| Stone slab | `stone` | **No**: "Stone slab roof: no structure available, no panels placed." | Flat |
| Metal sheet | `sheet` | No, the same line | Sloping: one or two slopes, 10°, 300 past the wall (assumed, can be typed) |
| Clay tile | `tile` | No, the same line | Sloping: two or four slopes, 26°, 450 past the wall (assumed, can be typed) |

- **A roof that is part stone or brick slab, part concrete** (7.0.0, an old house with a new part): Stone slab and Brick slab ask "Whole roof" or "A part of the roof". Of a part the roof is concrete and an **area** lies on it (`slabstone`,
  `slabbrick`): the wall it starts from is tapped, its depth typed. It is drawn in its material; **no column stands in it, the panels may lie over it** (`passOver` in `solar.js`). It is told on its card, in the document ("no columns") and on the
  customer's page ("At the front of the roof 6,000 mm (19 ft 8 in) are stone slab: no column stands there."). The search for "stone" leads to it.
- A house with a flat concrete part keeps its panels on that part; a **sloping roof** beside it (`slope`) is an object of its own.
- The solid of a sloping roof is what lies under its planes (`pitchOf`): the shade counts it exactly, and the outside check does too (`tools/dev/check`).
- **Brick slab** is a type of its own (7.0.0) that takes no panels until he says whether our civil blocks may stand on it (`open-points.md`): then `panels: true` in its row of `PL.ROOFS` is all it needs.

### Roof only (`plan.scope = 'roof'`)

"Map only the area we will use, plus everything that can shade it." The outline of the house is then **the part we use**; a side where the roof goes on is no wall but a line (`house.cont[i]`), and the roof is drawn on past it. **Our tables stay
inside the part, civil blocks included** (`w.use`, `outsideUse`), and what stands near its end says by how much (`solar-structure.md`); on a **shared roof** (`plan.used === 'shared'`) that end is called the dividing line. For panels on a part of a large roof, beside old panels, on a shared terrace, or from three floors up.

- The app suggests it by itself: from the answer to Roof used, from the floors, or when the roof is over four times what the system needs (`scopeFor`).
- **Same result as the full house**: 200 sites in 18 cities, each as both, the same tables: shade, year and units equal to the last digit.
- It can be switched at any time without losing anything (`toRoofOnly`, `toFullHouse`); only the distances to the edges that went on are asked then.

### Heights from our roof

A building beside ours has its height **above our roof**: floors above it (`b.above`), or mm (`b.over`, its slab). A person enters and reads the **top of its parapet** (`PL.topOver`), the edge he sees from below; the app takes the parapet off. So a change of our own floors no longer changes its shade, and a person on the roof says what he sees. `b.floors` stays written beside it for
readers that do not know `above` (`syncAbove`).

### Edges, areas and other objects

Perforated parapet: 40% open (assumed, can be typed), that share of the sun comes through. Drying, sitting and prayer area: no civil block in them; a table may pass above when its glass is 1,600 or more over the roof (assumed). Column stubs as a
grid (`stubGrid`). Metal sheet, polycarbonate and bamboo roofs over a part of the terrace; duct openings with a grill cover; a mobile tower on a neighbour's roof; the headroom and the tank of a neighbour.

## Why it is so

- His brief of 27 Dec 2026, parts B, C and D. "Every Indian roof situation must work, or the app must say early that it doesn't support it. The app never gives a wrong design silently."
- Stone slab first: in Agra 48% of the urban households had one in 2011, concrete 27% (Socio Economic and Caste Census). Before 7.0.0 the app took it for concrete and said nothing.
- "None for now" for structures on sloping roofs: his answer. A fixing on tile or sheet is the supplier's and an engineer's to give, never guessed.

## Traps

- **A function that takes `(plan, S)` asks `RP.cities.settings(plan, S)` first**, or it counts a Chennai plan by Agra's sun.
- `w.poly` of a roof-only house is the drawn roof (it runs on past the part); **the part that was measured is `w.part`**, what things around it are measured from is `W.home`.
- What is printed of a roof that was mapped in part is asked of `PL.measured(w)` (`building.md`), never of `w.poly`.
- Units can be `null`. Every place that prints them must leave the whole line out, not print 0 or a dash.
- An id of a city or of a roof type is never changed: plans carry it.
- What a city shows first (`BY_CITY` in `adding.js`) is the order of pictures only. No word may depend on a city.

## How to test it

`tools/dev/tests.sh test/cities700.test.js test/roof700.test.js test/plans180.test.js` (`LONG=1` in front: 200 sites, both ways); the outside check of the shade (`sun-shade.md`). In the app: a lead in Chennai with Shared terrace and a house three
floors higher on its north side: "3 of 7 panels, 6 Jun to 7 Jul"; a lead in Jaipur with Stone slab: the line, no panels; a lead in Kolkata: no units anywhere.

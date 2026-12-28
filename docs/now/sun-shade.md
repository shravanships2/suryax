# Sun and shade: how it is counted

One of the current files of `docs/now/` (`CLAUDE.md` has the map). How it works **now**. The story: `docs/archive/handover/engine-1.md` to `engine-3.md`, `app-guide.md` (the Sun tab).

## What it is

The app does not guess shade: it builds every thing of the site as a solid, asks for the true place of the sun, and sees whether a ray from the panel to the sun is stopped. The same engine serves
the 3D view, the layout, the document, the video and the customer's page. **Measurements, sun and shade never become less exact; Agra's numbers stay to the last digit** (27 Dec 2026).

## How it works now

| Step | What | Where |
|---|---|---|
| The sun | NREL's Solar Position Algorithm in short form: 0.0005° at the most against `pvlib` over 2020 to 2055. Its height is the one that is seen, with the air's refraction (`pvlib`: `apparent_elevation`) | `www/js/engine/sun.js` |
| The place | The plan's **city** (`roofs-cities.md`); a plan without one takes the company's place, Agra | `engine/cities.js` (`settings`) |
| The solids | Every block, each wall of a parapet in its own height, sunshades, railings (22% of the light stopped, pipes 12%), trees and towers (a share), sheets, tables of panels; the arrester's rod by its thin line | `engine/shade.js` (`casters`) |
| A panel in shade | When the middle of any of its 144 half cells is: 15 points first (corners, edges, middle), and where a shadow can reach the panel and none of them is in it, all the others (28 Dec 2026). **In Agra the 15 alone, as in build 180**: "The shade calculation for Agra must not change" | `edgePoints`, `inShade`, `shader`, `everyCell` |
| What shade costs | 144 half cells a panel as they are wired: three strings, two halves, a bypass diode each; all panels on one tracker. A shadow on one cell costs a third of the panel | `panelsShade`, `cellGroups` |
| The light of the sky | What stands round the roof takes a part of it too (192 patches of the sky) | `skyLost` |

### The numbers a person reads

- **The main result covers the whole year** (7.0.0): every day, every 10 minutes from 9 am to 3 pm (`S.checkFrom`, `checkTo`). **"Shadow-free all year, 9 am to 3 pm"** or **"Up to 5 of 6 panels shaded, shading loss 10%"**: the most panels on any one day and what it takes of the
  year. The days stand where they are read (the Sun tab, the document, the checks), **in two levels**: "5 of 6, 27 Aug to 14 Apr; 1 of 6, the rest of the year" (the days with more than half of the most, then the others with the most of theirs: `parts` of
  `yearRun`). Before 28 Dec 2026 the largest number stood beside the longest period: "5 panels shaded, all year". One place makes it: `RP.report.mainLine` (`text`, `when`); `SH.yearCheck` counts it in 1 to 23 ms a plan (each table is asked first whether
  anything can reach it at that sun).
- **21 December** stays where it is named: the check day of the layout north of the tropic. South of it (Mumbai, Hyderabad, Bengaluru, Chennai, Pune, Surat, Nagpur, Indore, Kolkata, Ahmedabad, Bhopal) the layout looks at **21 June too**: the noon
  sun then stands in the north, and a taller house on the north shades what 21 December leaves clear.
- **Solar access**: the share of the year's units kept with this shade. **Shading loss**: the share of the units lost to it (`R.lossOf`: one number on every screen and page). What the customer reads: `R.clientLine` (`pdf-video.md`).
- **Units a year\***: kWp × the city's units per kW × the share of each month × tilt and facing × (1 − shading loss), month by month. Always with the asterisk and the estimate note. **A city without a number has none anywhere** (`res.units` null).
- **When of the day the loss falls** (`R.cutOf`, `lossParts`): from 9 to 3, earlier and later, the light of the sky that the houses hide; on the Sun tab and the Generation sheet: "9 am to 3 pm 0.3%, earlier and later 3.9%, sky hidden by surroundings 2.7%". The customer reads
  "most of it after 3 pm" where more than 55% falls there.
- **Annual shade analysis** (`yearShade`): the months by the hours, and which thing shades when, twice: **in the check hours** (`objects`: periods, hours, panels, the longest a day; the minutes are the last moment less the first, `lasts`), the one that takes the most first
  (panels × minutes × days), for the team and the document; and **over the whole day**, 7 am to 5 pm (`whole`: each cause by its share of the direct sun it takes, its days, its hours), for the customer's page and the Sun tab. Hours read "after 2:50 pm", "before 9:20 am" where they reach the
  end of the check hours (`spanText`). **Each hour stands beside the days it is true of** (`whole[].spans`, `wholeText`): "Upper floor: before 9:40 am, early January to early April; otherwise before 9 am". The first part is what reaches into the
  check hours, on the same days as the analysis in the document. (Until 28 Dec the latest hour of any day stood beside every day with any shade, "before 9:40 am, all year", and the page itself showed no shade at 9:25 am in June.)
- **A floor planned on an upper floor of ours** (`b.next`, `building.md`): `R.plannedOf` counts the same tables with that floor standing: on the Sun tab ("With the planned floor: solar access 83%"), in the document and among the notes of the customer's page. The scenario
  **One floor higher** (`R.whatIf`) has our own upper floor before the neighbours.
- **Irradiance map** (`roofMap`): the year's light on every spot of the roof at the height of the panels.
- **Range**: units and access when every height not measured is at its worst and at its best (`rangeOf`). **What if**: each neighbour one floor higher (`whatIf`).

### Pending measurements (`RP.report.pending`)

Each number that was not measured is put on the site at its worst: as much taller, larger and nearer as it can be off. If then any sun of the year reaches a panel it did not reach, or a table loses its fit, it is **Required**, else **Standard value
used**. Errors of things that stand on each other add up. The facing, the walls of the roof, the surroundings and, on a new plan, the step On the roof that nobody opened are always required; the voltage of a power line and the wall of the headroom's door
where they decide a fit (`linesToAsk`, `doorsToAsk`). The screens show the count of the required ones only (`building.md`).
**One number for several copies of a thing is asked once** (`together` in `report.js`): the size and the height of all that were duplicated from one and still have one outline (`x.all`, `PL.likesOf`, `sameAs`), and of a row in one line at one step, measured at one end, the place of its
far end (`x.row`, `PL.rowOf`, `spread`). A tree or a palm nobody measured can be 5,000 mm higher than the usual height it is drawn with (`MARGIN.tree`): near the sun's side its height is asked although it shades nothing as it stands.

## The code

`www/js/engine/sun.js`, `shade.js`, `cities.js`, `report.js` (numbers and their words), `la.js` (the rod). Screens: `www/js/sunui.js` (the Sun tab), `sunmap.js` (the map and the sun's path), the mark on the view in `app.js`. The 3D view's own light
(`www/js/look/light.js`, `bake.js`) uses the same sun, but **nothing is ever counted from the picture**.

## Why it is so

- The whole year in the main line: his brief of 27 Dec: "Our main check uses 21 December only, so it can miss shade from a taller building on the north."
- The units by the trade's formula and not from weather data: "measure the yearly units by the calculation of solar square bro" (8 Dec), "the units by SolarSquare's formula" (22 Dec).
- The half cells and their wiring: the edge of a shadow counts for more than its area; six points a panel missed it (6.16.0).

## Known limits (open points)

- In Agra 15 points miss a corner of a shadow under about half a metre for a step or two: against a count of all cells up to 6 of 73 days a year were found only by the finer count, never the other way round (on 24 random houses not one number differed). Left so there: his word.
- The share of direct sun by month is the app's own for Agra's table; for the five other month tables it is derived from their months. It changes what a shadow costs a little, never where it falls.
- No weather: haze, dust and fog are in the units per kW only.

## Traps

- **A function that takes `(plan, S)` asks `RP.cities.settings(plan, S)` first**; one that takes the world reads `W.S`. Reading `S.location` directly counts a plan by the sun of another city.
- `res.year` and `res.pending` are kept on the result: a new result starts without them (`undefined`: not worked out yet; `null`: no panels).
- The clock is not the sun's time: in mid January the sun at 9 am is lower than on 21 December.
- A layout is a tie more often than one thinks; a finer sun moved one sample table by 325 mm.
- The sun behind the glass is not shade (`p.n · s <= 0.02`).

## How to test it

- `tools/dev/tests.sh test/engine160.test.js test/year700.test.js test/cities700.test.js test/plans180.test.js test/pending700.test.js test/third700.test.js` (`LONG=1` in front for the long proof).
- **Outside the engine**: `node tools/dev/check/export.js` and `python3 tools/dev/check/shade.py`: 15 sites in seven cities counted a second time with NREL's sun, every half cell and `shapely`. After any change of `shade.js` or `plan.js`. It says "nothing differs"; outside Agra a single day at the edge is all it allows.
- In the app: the sample site, Sun tab, the three days; a taller house on the north in Chennai must show days round June.

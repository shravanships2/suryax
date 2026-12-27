# SuryaX handover: Training as built in 6.17.3, for reading

Part of the handover in `docs/handover/`. Made by `node tools/training.mjs md` from the app's own files
(`www/js/engine/training.js`, `www/js/engine/training-data.js`, `www/js/trainui.js`), not edited by hand: every
word below is on a screen of Training as it stands here. A word in **bold** is the name the screen carries.
Kept in the STG project as `claude/roof-planner-handover-training-6.17.3.md`.

## Sample plans

The numbers are what the engine gives with the default settings (1,310 units per kW a year*);
`test/training173.test.js` fails when they differ. *Estimate.

| Level | Sample plan | Plot | Site | Design | Shows | Exercises |
|---|---|---|---|---|---|---|
| Basic | **Independent house**, 3 kW | 100 sq yd · G+1 | Open roof, staircase headroom with tank at the rear | 6 panels, 3.48 kWp, 4,470 units a year*, solar access 98%, shadow-free on 21 Dec | Complete workflow; Auto layout; Design PDF | Size comparison: 2, 3 and 4 kW; Design PDF: review every page |
| Basic | **Row house**, 2 kW | 55 sq yd · G+1 | Narrow roof, wall to wall on both sides | 4 panels, 2.32 kWp, 2,950 units a year*, solar access 98%, shadow-free on 21 Dec | Table sizes that fit; Maximum capacity | Table sizes that fit: the 6-panel table; Maximum capacity of this roof |
| Basic | **Corner house**, 5 kW | 200 sq yd · G+1 | Azimuth 205°, two tanks, trees along the side road | 9 panels, 5.22 kWp, 6,730 units a year*, solar access 99%, shadow-free on 21 Dec | Orientation; Layout options | Orientation: true south; Layout options: compare the alternatives |
| Intermediate | **Obstructed roof**, 4 kW | 150 sq yd · G+1 | Two tanks, water heater, AC units, dish, shaft | 7 panels, 4.06 kWp, 5,120 units a year*, solar access 97%, shadow-free on 21 Dec | Obstructions and clearances; Shading by obstruction; Required measurements | Delete the water heater: panels gained; Measurements required and standard values used |
| Intermediate | **Roof in daily use**, 5 kW | 150 sq yd · G+2 | Front third kept clear, structure 9 × 11 ft: column extension +900 mm | 9 panels, 5.22 kWp, 6,740 units a year*, solar access 99%, shadow-free on 21 Dec | Keep-out area; Column extension; Parts list | Column extension: none (6 × 8 ft) and +900 mm (9 × 11 ft); Parts list of the table |
| Intermediate | **Taller neighbour**, 3 kW | 100 sq yd · G+1 | G+3 building adjoining the east wall | 6 panels, 3.48 kWp, 3,830 units a year*, solar access 85%, 3 panels shaded on 21 Dec | Shadow analysis; Irradiance map; Scenario | Irradiance map; Scenario: neighbouring building one floor higher |
| Advanced | **Seasonal shade**, 6 kW | 250 sq yd · G+2 | Mobile tower at 18 m, neem across the road | 11 panels, 6.38 kWp, 8,110 units a year*, solar access 97%, shadow-free on 21 Dec | Annual shade analysis; Shading by obstruction | 21 December and 21 March, 9 to 11 am; Column extension: +900 mm (9 × 11 ft) |
| Advanced | **Extension of an existing plant**, 3 + 2 kW | 150 sq yd · G+1 | 6 existing panels on the front of the roof | 4 panels, 2.32 kWp, 2,950 units a year*, solar access 98%, shadow-free on 21 Dec | Existing panels; Clearance; Shading of the existing plant | Shading of the existing panels by the new table; Move the new table 1 m to the rear |
| Advanced | **Two roof levels**, 10 kW | 300 sq yd · G+1, part G+2 | Second floor on the rear half, neighbour with panels | 18 panels (10 + 8), 10.44 kWp, 13,500 units a year*, solar access 99%, shadow-free on 21 Dec | Tables on two roofs; Civil block positions; Parts list | Maximum capacity of both roofs; Parts list for both roofs |

## Guides

### First design, step by step

The workflow from site measurement to the design PDF.

**On site**

1. **Site sketch** on paper, in the sequence of the guide Site measurement: walls inside the parapet, roof edge, rooftop objects, heights, surroundings.
2. **House facing**: measured at the centre of the roof, phone held flat, away from steel. In sunshine, **By the sun, from a shadow** is more accurate.

**New plan**

1. Home, **Site visits today**: **Start plan** on the visit. For any other lead: **New plan**, **Select lead**. City as entered in Arka, or selected here.
2. **Roof**: the roof used and its type, then front, side, parapet and facing in one sequence. **Next** records the value shown.
3. **On the roof**: select the object, then tap its position. A room or a duct: the dot in its corner. The size and the unknown distances follow in one sequence.
4. **Around**: each side in turn: **Road**, **Open plot**, or the building next to it by its floors above this roof. Then trees, towers and lines.

**Corrections**

1. An object selected in the 3D view shows its distances from the two nearest walls. Tap a distance to enter it.
2. **Rotate**, **Move**, **Duplicate** and **Delete** are beside the object, all other settings on its card.
3. **All objects**: every object in groups, with a search that includes local names. **Roof edge** on the house card: parapet, perforated parapet, railing or no edge, per wall.

**Solar and Sun**

1. **Solar**, **System size**: Auto layout places the tables for maximum annual generation, and again after every change.
2. **Options** lists the alternative layouts. **Compare** lists every system size on this roof.
3. **Sun**: the panels shaded, maximum on one day, with the period of the year, and the **Annual shade analysis**.

**Share**

1. The first line: measurements required, with **Measure now** and **Send anyway**. All other sizes use their standard values. None of this is shown to the customer.
2. **Design PDF**, **Video**, **Message**, **Image**: sent to the WhatsApp chat of the customer's mobile number, the message first, then each file. Home then lists the plan as **Shared**.

### Site measurement

Roof, heights and surroundings in survey order, with the tolerance of each.

**Sequence**

1. **Walls, inside the parapet**: from the front left corner, each wall in turn, parapet face to parapet face. **L-shaped**: front, side and the missing corner. **Slanted**: four sides and one diagonal. Any other outline: each wall.
2. **Roof edge**: per wall, the height and thickness of the parapet, a railing, a section of different height.
3. **Rooftop objects**: the size of each, then its distance from the two nearest walls (**From wall**). An object in a corner requires no distance.
4. **Heights**: by tape where reachable, otherwise **Measure with the phone**.
5. **Surroundings**: distance from the wall of the house, direction from the centre of the roof.

**A part of a large roof**

1. **Roof used**, **A part**: the area for the system, its sides where the roof continues, the objects in it, and every taller object around it. The shading result is the same as for the full house.
2. **Existing panels** and **Shared terrace** are mapped the same way. **Whole roof** later adds the remainder; no entry is lost.

**Height tolerances**

1. **Laser meter**: ±10 mm. **Tape**: ±20 mm. **Entered from a drawing**: ±50 mm.
2. **Measure with the phone**: about 1 part in 20, calculated with ±400 mm.
3. **Counted floors**: ±500 mm. Floor and parapet heights vary.
4. A height off by 300 mm shifts a period of shading by a few days. A measurement is **required** when its possible error changes the shading or the fit of this plan. All others use a standard value.

**Surroundings: distance and direction**

1. **Distance**: the shortest gap from the outer wall of the house to the nearest side of the object: square to the facing wall, or from the corner when the object is beyond a corner.
2. **Near objects**: tape at ground level, or a laser meter held level at the roof edge. **Far objects**: Google Maps, satellite view, Measure distance.
3. **Direction**: at the centre of the roof, phone held flat at chest height, at arm's length from steel. On the card: **Direction from the house**, **Use the phone's compass**, the top edge of the phone towards the centre of the object.
4. **Height** of the object on its card: the height determines the shading more than the position.

**Entering the measurements**

1. **Measure now**, or the count beside the three steps: each required measurement opens in survey order, with its position in the sequence and its present source.
2. **Next** records the value shown and opens the following measurement. **Skip** leaves it as it is. **Done** records it and ends the sequence.
3. The dimension being entered is drawn on the 3D view, with the wall a distance is taken from.

**Check**

1. **Plan** view: the layout matches the satellite image. An object on the wrong side indicates a wrong direction.
2. **Design PDF**, page **Roof dimensions**: every entered dimension on one drawing, for comparison with the site sketch.

### Building orientation

Compass, satellite image, or the shadow of the sun.

**Effect on the shadow analysis**

1. The sun position is calculated from the house facing. The sun moves about 15° an hour: an error of 5° shifts every shadow by about 20 minutes.
2. Generation changes little with the azimuth at the tilt of the kit.

**By compass**

1. At the **centre of the roof**, not at its edge.
2. Phone held **flat** at chest height, at arm's length from steel: tank stand, railing, staircase headroom door, AC unit. Steel deflects a phone compass.
3. **Facing**, **Compass**: the top edge of the phone in the direction wall 1 (front) faces. **Use this direction** once the reading is steady.

**By the sun, from a shadow**

1. In sunshine this is more accurate than a compass and unaffected by steel: **Facing**, **Other ways**, **By the sun, from a shadow**.
2. Phone held with wall 1 nearest, as shown on the screen. Rotate the shadow on the screen to match the shadow of a pole or an upright edge on the roof.

**Check against the satellite image**

1. **Plan** view: the layout matches the satellite image. A front on the wrong side indicates a wrong house facing.

### Layout and fit

Auto layout, layout options, sizes that fit, and the steps when a size does not fit.

Under its drawing: Sample plan Taller neighbour, 3 kW: annual solar access at panel height, and the table at its optimised position.

**Auto layout**

1. **Solar**, **System size**: tables are placed on each roof at the positions of maximum annual generation with the shading of this site, and again after every change.
2. Of two positions with about the same generation, the one without shading on 21 December is selected, in cities south of the tropic also on 21 June.
3. **Irradiance** in the view bar colours each roof by annual solar access at panel height: green the highest, red the lowest. Buildings, trees and rooftop objects count; the tables of the plan do not.
4. **Add table** adds a table at its optimised position.
5. Tables are placed on concrete slabs. Stone slab, metal sheet and clay tile roofs: no structure available, no panels placed; their shading is calculated.

**Locked tables**

1. A table moved or rotated manually is **locked** at that position. Auto layout continues to place the other tables.
2. **Optimise** is shown when a locked table would generate more elsewhere, with the units a year*. It moves the table and releases the lock.

**Options and sizes**

1. **Options**: the alternative layouts of the size, each with its plan, shading on 21 December, columns, steel and units a year*.
2. **Compare**: every system size on this roof. A size that does not fit states the space available. **Max** is the largest that fits.
3. **Sizes that fit**: every table size per azimuth, with its margin or the reason, for example "civil blocks need 4,890 across, roof has 4,380".

**When a size does not fit, in this order**

1. **Two tables** in place of one: two 4-panel tables fit where one 8-panel table does not.
2. **Increase column height** above the staircase headroom or another object: the table card offers the minimum that clears it. Taller columns take more wind load: to be stated to the customer.
3. **Another roof**: an upper floor or the roof of the staircase headroom: its card, **Panels on top**.
4. **A smaller size**: Max, or one size down.

**Not considered by the layout**

1. The use of the roof by the family: clothes lines, a sitting area, access to the tank. To be marked first: **All objects**, **Drying area**, **Sitting area**, **Prayer area** or **Keep-out area**. A raised structure may span a drying area, with no column in it.
2. Heights not measured: a neighbour taller than entered changes the optimised position.
3. Panel overhang beyond the house is always shown in mm and is never placed automatically.

### Shadow analysis

The main result, solar access and the annual chart, and how to explain them.

Under its drawing: Sample plan Seasonal shade, 6 kW: a mobile tower shades the panels on spring and autumn mornings.

**The results**

1. **Panels shaded, maximum on one day**: the main result, calculated over the whole year for the city of the plan, 9 am to 3 pm, with its period. The same line is on the design PDF, in the message, the video and the design link.
2. **Solar access**: the share of annual generation retained with the shading on this roof, 100% without shading. Shade on one cell blocks a third of its panel, so the edge of a shadow counts for more than its area. The Sun tab colours each panel: green from 95%.
3. **21 December**, the day of the longest shadows: panels shaded between 9 am and 3 pm. Shadow-free on 21 December is not shadow-free all year: the sample plan **Seasonal shade**.
4. **Annual shade analysis**: every day of the year, every 10 minutes. In the chart the months run down and the hours across; the hours checked, 9 to 3, are framed. Below it: each obstruction with its periods, its hours and the maximum panels shaded.

**More on the Sun tab**

1. **Range** beside a value: its minimum and maximum while heights are not measured. The range closes once they are measured.
2. **Scenario: neighbouring building one floor higher**: generation and shading with an added floor on each neighbour. The plan is not changed.
3. **Sun path**: the arc of the day over the roof with its hour marks. **Irradiance map**: annual solar access across the roof at panel height.

**Explanation to the customer**

1. Solar access and units a year* as calculated, with the asterisk: an estimate.
2. The shading in plain terms, with its time: "A tower shades the panels on spring and autumn mornings for about an hour."
3. A required height is measured before the design is sent.
4. Never "no shading at all" on the basis of 21 December alone.

### 3D view

Gestures, views and view layers.

**Gestures**

1. **One-finger drag**: pan, at every tilt. A quick flick continues, a touch stops it.
2. **Two-finger drag**: up to tilt to a side view, down to tilt back, left or right to rotate. The house keeps its position on the screen.
3. **Two-finger pinch**: zoom at that point. **Two-finger twist**: rotate at that point.
4. **Rotate view**, the round control at the foot of the view, for one hand: tap to rotate by a quarter, drag on it to rotate and tilt.
5. **Double tap**: closer.

**Views and view layers**

1. **3D**: returns to the standard view of the roof. **Plan**: straight down.
2. **Structure**: the panels transparent, the steel visible.
3. **Irradiance**: the Irradiance map with the optimised position. Tap the mark to move the table there. Tap Irradiance again to hide the map.
4. The arrow at the foot of the view bar collapses it to a tab at the edge of the screen. Tap the tab to expand it.

**Objects and tables**

1. **Tap** selects an object or a table. **Press and hold** moves it. A small object has a move handle beside it.
2. Handles on a selected object: move, rotate, height, and a dot on each side to resize. The distances from the two nearest walls are entered on the model.

**View size**

1. **Full view**, the control at the top right: the 3D view alone, in every tab. Objects are selected and moved in it. The same control exits.
2. The handle above the tray: tap, or drag down, to collapse the tray to the results line. The 3D view uses the space. Tap again to expand it.
3. With the tray collapsed a table selected on the 3D view is moved and rotated with the whole roof in view. The results update on release.
4. With the tray expanded the shading result is a round mark at the foot of the view: green shadow-free, amber with the number of panels shaded, maximum on one day. Tap it for the result in words.

# SuryaX: Training as it stands in the app, for reading

Made by `node tools/training.mjs md` from the app's own files
(`www/js/engine/training.js`, `www/js/engine/training-data.js`, `www/js/trainui.js`), not edited by hand: every
word below is on a screen of Training as it stands here. A word in **bold** is the name the screen carries.

## Sample plans

The numbers are what the engine gives with the default settings (1,310 units per kW a year*);
`test/training173.test.js` fails when they differ. *Estimate.

| Level | Sample plan | Plot | Site | Design | Shows | Exercises |
|---|---|---|---|---|---|---|
| Basic | **Independent house**, 3 kW | 100 sq yd · G+1 | Open roof, staircase headroom with tank at the rear | 6 panels, 3.48 kWp, 4,470 units a year*, solar access 98%, shadow-free on 21 Dec | Complete workflow; Auto layout; Design PDF | Size comparison: 2, 3 and 4 kW; Design PDF: review every page |
| Basic | **Row house**, 2 kW | 55 sq yd · G+1 | Narrow roof, neighbours adjoining on both sides | 4 panels, 2.32 kWp, 2,950 units a year*, solar access 98%, shadow-free on 21 Dec | Table sizes that fit; Maximum capacity | Table sizes that fit: the 6-panel table; Maximum capacity of this roof |
| Basic | **Corner house**, 5 kW | 200 sq yd · G+1 | House facing 205°, two tanks, trees along the side road | 9 panels, 5.22 kWp, 6,730 units a year*, solar access 99%, shadow-free on 21 Dec | Orientation; Layout options | Orientation: true south; Layout options: compare the alternatives |
| Intermediate | **Obstructed roof**, 4 kW | 150 sq yd · G+1 | Two tanks, solar water heater, AC units, dish antenna, duct opening | 7 panels, 4.06 kWp, 5,130 units a year*, solar access 97%, shadow-free on 21 Dec | Obstructions and clearances; Shading by obstruction; Measurements required | Delete the solar water heater: panels gained; Measurements required and standard values used |
| Intermediate | **Roof in daily use**, 5 kW | 150 sq yd · G+2 | Keep-out area on the front third, structure 9 × 11 ft: column extension +900 mm | 9 panels, 5.22 kWp, 6,740 units a year*, solar access 99%, shadow-free on 21 Dec | Keep-out area; Column extension; Parts list | Column extension: none (6 × 8 ft) and +900 mm (9 × 11 ft); Parts list of the table |
| Intermediate | **Taller neighbour**, 3 kW | 100 sq yd · G+1 | G+3 neighbour adjoining on the right, east | 6 panels, 3.48 kWp, 3,830 units a year*, solar access 85%, 3 panels shaded on 21 Dec | Shadow analysis; Irradiance map; Neighbours one floor higher | Irradiance map; Neighbours one floor higher |
| Advanced | **Seasonal shade**, 6 kW | 250 sq yd · G+2 | Mobile tower at 18 m, tree across the road | 11 panels, 6.38 kWp, 8,110 units a year*, solar access 97%, shadow-free on 21 Dec | Annual shade analysis; Shading by obstruction | 21 December and 21 March, 9 to 11 am; Column extension: +900 mm (9 × 11 ft) |
| Advanced | **Extension of an existing system**, 3 + 2 kW | 150 sq yd · G+1 | 6 existing panels on the front of the roof | 4 panels, 2.32 kWp, 2,950 units a year*, solar access 98%, shadow-free on 21 Dec | Existing panels; Clearance; Existing panels shaded | Existing panels shaded by the new table; Move the new table 1 m to the rear |
| Advanced | **Two roof levels**, 10 kW | 300 sq yd · G+1, part G+2 | Upper floor on the rear half, neighbour with panels | 18 panels (10 + 8), 10.44 kWp, 13,500 units a year*, solar access 99%, shadow-free on 21 Dec | Tables on two roofs; Civil block positions; Parts list | Maximum capacity of both roofs; Parts list for both roofs |

## Guides

### First design, step by step

From the site measurement to the design PDF.

**On site**

1. **Site sketch** on paper, in the sequence of the guide Site measurement.
2. **House facing** at the centre of the roof, phone flat, away from steel. In sunshine **By the sun, from a shadow** is more accurate.

**New plan**

1. Home, **Today**: **Start plan** on the site visit. Any other lead: **New plan**, **Select lead**. City as in Arka, or selected.
2. **Roof**: roof used and roof type, then front, side, parapet and facing, one after the other. A grey value is a standard value: enter the measured one, or **Confirm** where it is the same. **Next** leaves it as not measured.
3. **On the roof**: select the object, tap its position. A room or a duct: the dot in its corner. Its size and its distances follow.
4. **Surroundings**: each side of the house: **Road**, **Open plot**, or the building beside it by its floors above this roof. Then trees, towers and lines.

**Corrections**

1. A selected object shows its distances from the two nearest walls on the 3D view. Tap a distance to enter it.
2. **Rotate**, **Move**, **Duplicate** and **Delete** are beside the object, all other values on its card.
3. **All objects**: every object in groups. The search understands local names.
4. **Roof edge** on the card of the house: parapet, perforated parapet, railing or none, per wall.

**Solar and Sun**

1. **Solar**, **System size**: Auto layout places the tables for the highest generation, again after every change.
2. **Options**: other layouts of the same size. **Compare**: every system size on this roof.
3. **Sun**: panels shaded, maximum on one day, with the period of the year, and the **Annual shade analysis**.

**Share**

1. First line: the measurements required. **Measure now** or **Send anyway**. All other sizes keep their standard value. The customer sees none of this.
2. **Design link**: the design in 3D with its approval, in one message to the WhatsApp number of the customer. **Design PDF**, **Video** and **Image**: on request.
3. Home shows the plan as **Shared**, later as **Approved**.

### Site measurement

Roof, heights and surroundings in survey order, with the tolerance of each.

**Sequence**

1. **Walls, inside the parapet**: from the front left corner, wall by wall, face to face. **L-shaped**: front, side and the missing corner. **Slanted**: four sides and one diagonal. Any other outline: every wall.
2. **Roof edge**, per wall: height and thickness of the parapet, a railing, a section of another height.
3. **Rooftop objects**: the size, then the distance from the two nearest walls (**From the left wall**). In a corner no distance is required.
4. **Heights**: by tape where reachable, otherwise **Measure with the phone**.
5. **Surroundings**: distance from the wall of the house, direction from the centre of the roof.

**A part of a large roof**

1. **Roof used**, **A part**: the area for the system, the sides where the roof continues, the objects in it, and every taller object around it. The shading result is that of the full house.
2. **Existing panels** and **Shared roof** are mapped the same way. **Whole roof** adds the remainder later. No entry is lost.

**Height tolerances**

1. **Laser meter**: ±10 mm. **Tape**: ±20 mm. **Drawing**: ±50 mm.
2. **Measure with the phone**: about 5%, calculated as ±400 mm.
3. **Counted floors**: ±500 mm. Floor heights and parapets vary.
4. An error of 300 mm moves a period of shade by a few days. A measurement is **required** when its possible error changes the shade or the fit of this plan. Otherwise the standard value is used.

**Surroundings: distance and direction**

1. **Distance**: the shortest gap from the outer wall of the house to the nearest side of the object: square to the wall, or from the corner of the house.
2. **Near objects**: tape on the ground, or a laser meter held level at the roof edge. **Far objects**: Google Maps, satellite view, Measure distance.
3. **Direction**: at the centre of the roof, phone flat at chest height, away from steel, its top edge toward the centre of the object.
4. **Height**: it changes the shade more than the position.

**Entering the measurements**

1. **Measure now**, or the count beside the three steps: every required measurement in survey order, with its present source.
2. A value counts as measured once it is entered, or taken as shown with **Confirm**. **Next** opens the following measurement and leaves a grey value as not measured. **Done** ends the sequence.
3. The dimension is drawn on the 3D view while it is entered.

**Check**

1. **Plan** view beside the satellite image: an object on the wrong side means a wrong direction.
2. **Design PDF**, page **Roof dimensions**, beside the site sketch: every dimension on one drawing.

### House facing

By the compass, the satellite image or the sun.

**Effect on the shadow analysis**

1. The position of the sun is calculated from the house facing. The sun moves about 15° an hour: an error of 5° shifts every shadow by about 20 minutes.
2. Generation changes little with the azimuth at the tilt of the kit.

**By compass**

1. At the **centre of the roof**, not at its edge.
2. Phone **flat** at chest height, away from steel: tank stand, railing, door of the staircase headroom, AC unit. Steel deflects a phone compass.
3. **Facing**, **Compass**: the top edge of the phone toward the front of the house. **Use this direction** once the reading is steady.

**By the sun, from a shadow**

1. In sunshine more accurate than a compass, and steel has no effect: **Facing**, **Other ways**, **By the sun, from a shadow**.
2. Phone with the front of the house nearest, as drawn. Rotate the shadow on the screen to match that of a pole or an upright edge on the roof.

**Check**

1. **Plan** view beside the satellite image: a front on the wrong side means a wrong house facing.

### Layout and fit

Auto layout, layout options, table sizes that fit, and what to do when a size does not fit.

Under its drawing: Sample plan Taller neighbour, 3 kW: annual solar access at panel height, the table at its optimised position.

**Auto layout**

1. **Solar**, **System size**: the tables are placed where they generate most with the shade of this site, again after every change.
2. Of two positions with about the same generation, the one without shade on 21 December is taken, in cities south of the tropic also on 21 June.
3. **Irradiance** in the view bar colours each roof by its annual solar access at panel height: green the highest, red the lowest. The tables of the plan are not counted in it.
4. **Add table** adds a table at its optimised position.
5. Panels are placed on concrete slab roofs only. On stone slab, metal sheet and clay tile roofs the shade is calculated and no panel is placed.

**Locked tables**

1. A table moved or rotated manually is **locked** at that position. Auto layout places the other tables around it.
2. **Optimise** appears when a locked table would generate more elsewhere, with the difference in units a year*. It moves the table and releases the lock.

**Options and sizes**

1. **Options**: the other layouts of the size, each with its plan, its shade on 21 December, columns, steel and units a year*.
2. **Compare**: every system size on this roof. A size that does not fit shows the number of panels that do. **Max**: the largest that fits.
3. **Sizes that fit**: every table size, with its margin or the reason, for example "Civil blocks need 4,890 across, roof has 4,380".

**When a size does not fit, in this order**

1. **Two tables** in place of one: two 4-panel tables fit where one 8-panel table does not.
2. **Column extension** over the staircase headroom or another object: the card of the table offers the least that clears it. Longer columns take more wind load. The customer is to be told.
3. **Another roof**: an upper floor or the staircase headroom: on its card, **Panels on top**.
4. **A smaller size**: Max, or one size down.

**Not known to the layout**

1. How the roof is used: drying clothes, sitting, access to the tank. Mark it first: **All objects**, **Drying area**, **Sitting area**, **Prayer area** or **Keep-out area**. A raised structure may span a drying area, with no column in it.
2. Heights that are not measured: a neighbour taller than entered changes the optimised position.
3. Panels that overhang the house: shown in mm, never placed automatically.

### Shadow analysis

The main result, solar access and the annual chart, and how to explain them.

Under its drawing: Sample plan Seasonal shade, 6 kW: a mobile tower shades the panels on spring and autumn mornings.

**The results**

1. **Panels shaded, maximum on one day**: the main result, over the whole year, 9 am to 3 pm, with its period. The same line is in the design PDF, the message, the video and the design link.
2. **Solar access**: the share of a year's generation that remains with the shade on this roof, 100% without shade. Shade on one cell blocks a third of its panel. The Sun tab colours each panel: green from 95%.
3. **21 December**: the longest shadows. Shadow-free on that day is not shadow-free all year: see the sample plan **Seasonal shade**.
4. **Annual shade analysis**: every day of the year, every 10 minutes. The months run down, the hours across, the hours checked are framed. Below: each obstruction with its periods, its hours and its panels.

**More on the Sun tab**

1. **Range**: the lowest and the highest value while a height is not measured.
2. **Neighbours one floor higher**: generation and shade with one floor more on each neighbour. The plan is not changed.
3. **Sun path**: the arc of the day over the roof, with its hours. **Irradiance map**: annual solar access across the roof at panel height.

**To the customer**

1. Solar access and units a year* as calculated, with the asterisk: an estimate.
2. The shade in plain words, with its time: "A tower shades the panels on spring and autumn mornings for about an hour."
3. A required height is measured before the design is sent.
4. Never "no shade at all" from 21 December alone.

### 3D view

Gestures, views and view layers.

**Gestures**

1. **One-finger drag**: moves the view.
2. **Two-finger drag**: up to a side view, down to the view from above, left or right to rotate.
3. **Two-finger pinch**: zoom at that point. **Two-finger twist**: rotate at that point.
4. **Rotate view**, the round control at the foot of the view, for one hand: tap for a quarter turn, drag to rotate and tilt.
5. **Double tap**: closer.

**Views and view layers**

1. **3D**: the standard view of the roof. **Plan**: straight from above.
2. **Structure**: transparent panels, the steel visible.
3. **Irradiance**: the irradiance map with the optimised position. Tap the mark to move the table there.
4. The arrow at the foot of the view bar folds the bar to the edge of the screen.

**Objects and tables**

1. **Tap** selects. **Press and hold** moves. A small object has a move handle beside it.
2. Handles of a selected object: move, rotate, height, and a dot on each side for its size. The two distances are entered on the 3D view.

**View size**

1. **Full view**, top right: the 3D view alone, in every tab. Objects are selected and moved in it.
2. The handle above the tray lowers it to the line of results, and raises it again.
3. The round mark at the foot of the view is the result: green shadow-free, amber with the number of panels shaded, maximum on one day. Tap it for the words.

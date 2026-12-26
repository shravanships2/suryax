# The texts changed in 6.17.1, part 2 of 2

Every text of the app that 6.17.1 changed, as it was and as it is now: 494 texts in 19 groups, for his reading
(the eighth paper, `docs/ui-redesign-proposal.md`, sections 2 and 6: the standard for words and the table of terms).
Made by `node docs/prototypes/words/apply.cjs md` from `docs/prototypes/words/changes-6.17.1.txt`, the list the
changes were applied from, so this table and the code cannot differ. Not edited by hand. Where a text is put
together from parts in the code, each part is a row. This part: Video; Panel models and inverters; Satellite image; Solar and Sun, after 6.17.0; Structure types; The design PDF; Messages of the checks and the layout; Short texts, read in a second pass; Actions on an object or a table; The draft line and small counts; Read again on the screens of the emulator's list.
Part 1: `words-6.17.1.md`.
Not in this pass: the Electrical layout (not to start without his word), How to use, the worked examples and the
sample designs (replaced by Training in 6.17.3), and his own standing points on page 2 of the design PDF.

### Video

| Was | Now |
|---|---|
| panels get some shade on 21 December, | panels partly shaded on 21 December, |
| The video is made in the phone app. | Video export is available in the Android app only. |
| Keep the app open. It takes about a minute. | Keep this screen open. About one minute. |
| Making the video | Rendering video |
| The phone closed the 3D view. Open the plan and make the video again. | 3D view closed by the system. Open the plan and render the video again. |
| The video could not be made. Try again. | Video rendering failed. Try again. |
| The video could not be shared. Make it again. | The video could not be shared. Render it again. |
| Make again | Render again |
| Tilt and facing | Tilt and azimuth |
| Adding the music | Adding music |

### Panel models and inverters

| Was | Now |
|---|---|
| Models you added or changed will be removed. | Added and edited models will be removed. |
| Sizes from the makers' datasheets and sellers' pages, read on 9 Dec 2026: width × height × depth as it hangs on a wall. Tap a make to use it by default. | Sizes from manufacturer datasheets and seller listings, as of 9 Dec 2026: width × height × depth as mounted on a wall. Tap a make to set it as the default. |
| A size not found is measured on site. The defaults follow the Quote Maker's order until you choose. | A size not found is measured on site. Defaults follow the Quote Maker's order until one is selected. |
| For shorter columns, tap +/− and then the number. | For shorter columns, tap +/− and then the value. |

### Satellite image

| Was | Now |
|---|---|
| That outline crosses itself or is too small. Tap the corners again. | Outline not valid: it crosses itself or is too small. Tap the corners again. |
| Its outline becomes this; then tap its front wall | Replaces its outline; then tap its front wall |
| What did you trace? | Traced object |
| Traced. Trace the next one, or tap Done. | Traced. Trace the next object, or tap Done. |
| How many floors? | Number of floors |
| Count them from the road. Type the height later if you measure it. | Counted from the road. A measured height can be entered later on its card. |
| Its length from the tape, outside to outside. The picture and everything traced take this scale. Skip to keep the picture's own. | Taped length, outside to outside. The image and all traced outlines are scaled to it. Skip to keep the image scale. |
| Tap the two ends of a length you know. | Tap both ends of a known length. |
| Tap the two ends of a length you know ( | Tap both ends of a known length ( |
| Tap each corner of a building, going round it. | Tap each corner of a building, in order. |
| One finger slides the picture, two fingers zoom. Walls within 6° of square are made square. | Drag to move the image, pinch to zoom. Walls within 6° of square are squared. |
| House traced and the picture scaled. Trace the neighbours next. | House traced and image scaled. Trace the neighbouring buildings next. |
| House traced. Trace the neighbours next. | House traced. Trace the neighbouring buildings next. |
| Scale the picture | Scale the image |

### Solar and Sun, after 6.17.0

| Was | Now |
|---|---|
| &lt;b>Hold&lt;/b> the LA and slide to move the pillar on the roof. A copper LA on a GI pipe on a base plate. | &lt;b>Press and hold&lt;/b> the LA to move the pillar on the roof. A copper LA on a GI pipe on a base plate. |
| &lt;b>Hold&lt;/b> the LA and slide it to the end of any purlin, or tap Position. A copper LA clamped at the end of the purlin. | &lt;b>Press and hold&lt;/b> the LA to move it to the end of any purlin, or tap Position. A copper LA clamped at the end of the purlin. |
| return 'On our roof'; | return 'On the house roof'; |
| Our roof | House roof |
| : parts, frame, tables. Changes are made in App settings. | : parts, frame, tables. Edited in App settings. |
| was changed in App settings after this plan was made. This plan keeps its copy until it is applied. | was changed in App settings after this plan was created. This plan keeps its copy until the type is applied. |
| Civil block round the foot of each column | Civil block around the foot of each column |
| Its slot stays empty with a +. Every slot has a panel now. | Its slot is left empty with a +. All slots have a panel. |
| Worked out from the sizes, with the base plates | Calculated from the sizes, with the base plates |
| The block is cast round the foot of each column and does not raise it. | The block is cast around the foot of each column and does not raise it. |
| Faces | Azimuth |
| Tilt and facing | Tilt and azimuth |
| where a building 3 m taller than our roof would shade it, | where a building 3 m taller than the house roof would shade it, |
| None yet | None |
| Nothing in the plan changes. For the customer: today's units hold while the buildings round the roof stay as they are. | The plan is not changed. For the customer: the stated generation holds while the buildings around the roof remain as they are. |
| Not a length yet. Inches go up to 11. | Not a valid length. Inches: 0 to 11. |
| Not a number yet. | Not a valid number. |

### Structure types

| Was | Now |
|---|---|
| A number typed here is marked Measured. Change says where else it comes from. | A value entered here is marked Measured. Change sets another source. |
| Where this number comes from | Source of this value |
| The structures we fit, part by part. A plan keeps a copy of the type it was made with. | Structure types and their parts. Each plan keeps a copy of its structure type. |
| Site-cut structures (raised, low) are cut on site to the roof: set them in a plan, Solar, Structure. | Site-cut structures (raised, low) are cut on site to suit the roof. Set per plan: Solar, Structure. |
| Site-cut structures (raised, low) are cut on site to the roof and are set in a plan: Solar, Structure. | Site-cut structures (raised, low) are cut on site to suit the roof. Set per plan: Solar, Structure. |
| Structure, civil block, column height adjustment and the rest | Structure, civil block, column height adjustment and other defaults |
| To put right | Issues to resolve |
| (hot dip galvanised, ZAM, aluminium). For information.' | (hot dip galvanised, ZAM, aluminium). For information only.' |
| · a size to measure | · size to be measured |
| · a number to measure | · value to be measured |
| This type has no table yet. | This type has no table. |
| , as measured on a built table. Worked out: | , as measured on a built table. Calculated: |
| frames. Tap a number to change it. | frames. Tap a value to edit it. |
| The purlins now pass the end columns by | The purlins now extend past the end columns by |
| pass only | extend only |
| . Worked out: shows that the marking is square | . Calculated: confirms that the marking is square |
| Each bay on its own | Individual bay spacing |
| Every bay has the same spacing now | All bays have the same spacing |
| One number a bay | One value per bay |
| The bays have different numbers. Make them equal first. | The bays have different spacings. Set them equal first. |
| A change here goes into | A change here applies to |
| A change here stays in | A change here applies only to |
| The columns of each table, centre to centre, seen from above. | Columns of each table, centre to centre, in plan view. |
| seen from above | plan view |
| Back to | Restore |
| 's numbers | 's values |
| 's numbers? | 's values? |
| The frame span, and the bays, the purlins and the rear bracing of the | Frame span, bay spacing, purlins and rear bracing of the |
| , in every type with the same numbers | , in every type with the same values |
| Yes, put them back | Restore defaults |
| Its frame, steel, tables and parts lists | Frame, steel, tables and parts lists |
| New plans take these numbers. A plan already made keeps its own copy: Solar, Structure, Apply the type as it is now. | New plans use these values. Existing plans keep their settings: Solar, Structure, Apply the current type. |
| Its length, standing on its plate | Length, from its base plate |
| Its low end to the front column, along the rafter | Low end to the front column, along the rafter |
| Make it the default for new plans | Set as default for new plans |
| New plans start with | Default for new plans: |
| Copied. Change what differs. | Copied. Edit the values that differ. |
| Plans made with it keep their copy of it. It is no longer offered for new plans. | Existing plans keep their copy of it. It is no longer available for new plans. |
| . Plans made before keep their own copy of the type. | . Existing plans keep their copy of the type. |
| Two rows of panels in portrait. Its numbers start as the nearest table's: change what differs. | Two rows of panels in portrait. Starts with the values of the nearest table: edit those that differ. |
| Typed | Entered |
| Made from the supplier, the column depth and the coating | Generated from the supplier, the column depth and the coating |
| As you and the supplier call it. Made by the app: | As used with the supplier. Generated name: |
| Use the made name: | Use the generated name: |
| Where the numbers come from | Source of the values |
| Numbers taken from | Values taken from |
| or A-32x32x3mm. The sizes fill in.' | or A-32x32x3mm. The sizes are filled in from it.' |
| That code does not read. Type the sizes one by one below. | Code not recognised. Enter the sizes individually below. |
| Type the code or the sizes | Enter the code or the sizes |
| Clear gives back 1.5 times the thickness. | Clear restores 1.5 times the thickness. |
| Worked out from the sizes: the centre line times the thickness, 7,850 kg a cubic metre. Check it against the invoice | Calculated from the sizes: centre line length times thickness, at 7,850 kg per cubic metre. Verify against the invoice |
| , not yet checked against the supplier's drawing. Type the sizes or the code, or confirm them.' | , not verified against the supplier's drawing. Enter the sizes or the code, or confirm them.' |
| These sizes are right | Confirm these sizes |
| Its lengths are in the frame: | Column lengths are set in the frame: |
| Picked here, the number is marked Measured. | A value selected here is marked Measured. |
| Another size | Other size |
| These counts make the parts list of a plan. Bolts and nuts are drawn in the 3D at each joint. | These counts form the parts list of a plan. Bolts and nuts are shown in the 3D view at each joint. |
| Its length | Length |
| Its length, one a bay | Length, one per bay |
| Where two pieces meet | Purlin joint |
| A splice plate bolted over the joint; the pieces meet end to end | Splice plate bolted over the joint; pieces butted end to end |
| Offered in plans | Available in plans |
| Auto layout and the table cards use it | Used by the automatic layout and the table cards |
| Plans made with it keep it. | Existing plans keep it. |
| Worked out from the sizes, without bolts and anchors | Calculated from the sizes, without bolts and anchors |
| . A plan keeps its own | . Set per plan |
| Every size and length empty, for another kit. Offered in plans once its frame, column spacing, steel and a table are filled | All sizes and lengths empty, for another kit. Available in plans once its frame, column spacing, steel and a table are filled |
| That file is not a structure type the app can read. | Not a valid structure type file. |
| No structure type has a table yet. | No structure type has a table. |
| This type is no longer in App settings. | This type has been removed from App settings. |
| >Type the frame span and the bay spacing to see the columns&lt;/text> | >Enter the frame span and the bay spacing to show the columns&lt;/text> |

### The design PDF

| Was | Now |
|---|---|
| , spread over the months, then corrected for the tilt and facing of the panels and the shade found on this roof. | , distributed over the months, then adjusted for the tilt and azimuth of the panels and the shading on this roof. |
| , corrected for the tilt, the facing and the shade on this roof. | , adjusted for the tilt, azimuth and shading on this roof. |
| Solar access: the share of the year's units kept with this shade. | Solar access: the share of annual generation retained after shading. |
| Tilt and facing | Tilt and azimuth |
| Facing | Azimuth |
| No panels are placed yet. | No panels placed. |
| The roof from two more sides, with the shadows of 21 December at noon. | Two further views of the roof, with the shadows at noon on 21 December. |
| Parts of another height (from the inside corner): | Sections at a different height (from the inside corner): |
| Dashed: the walls below, where the parapet stands on the chajja edge. The chajja past them is a cantilever: no column or civil block on it. | Dashed: the walls below, where the parapet is on the chajja edge. The chajja beyond them is a cantilever: no column or civil block on it. |
| Nothing taller than the roof is entered around it. | No structure taller than the roof is recorded around it. |
| 'Every column by the centre of its civil block, from the inside face of two walls. | 'Each column is located by the centre of its civil block, measured from the inside face of two walls. |
| The position of every civil block: the next page. | Civil block positions: next page. |
| From the front | Front view |
| From the front, at an angle | Front view, oblique |
| From the side | Side view |
| From the back | Rear view |
| , one frame from the side, to scale. Heights are above the roof the table stands on. | , one frame in side view, to scale. Heights are above the roof surface below the table. |
| high: the columns stand on them' | high: the columns are fixed on them' |
| is cast round the foot of each column' | is cast around the foot of each column' |
| 21 December has the longest shadows of the year: the shade of this day is checked on every plan. | 21 December has the longest shadows of the year: shading on that date is checked on every plan. |
| ['Panels with shade on 21 December, | ['Panels shaded on 21 December, |
| [['Days with shade in a year, | [['Days with shading per year, |
| [0.3, 'Part of the panels in shade'], [1, 'All panels in shade'] | [0.3, 'Some panels shaded'], [1, 'All panels shaded'] |
| Worked out from the site model for every day of the year, every 10 minutes. A panel is counted in shade when half or more of the direct sun is stopped on any part of it. A height 300 mm more or less moves a period by a few days. | Calculated from the site model for every day of the year, at 10-minute intervals. A panel is counted as shaded when half or more of the direct sunlight is blocked on any part of it. A height difference of 300 mm shifts a period by a few days. |
| Longest a day | Longest per day |
| Generation, month by month* | Monthly generation* |
| Generation a day*, lowest month to best month | Daily generation*, minimum to maximum month |
| Best months · lowest months | Peak months · minimum months |
| Nothing listed. | None listed. |
| I have seen this design: the place of the panels, their height and the structure. Work will be done as shown here. | I have reviewed this design: the position of the panels, their height and the structure. The work will be carried out as shown here. |
| Working out the shade for every day of the year… | Calculating shading for every day of the year… |
| Notes and approval, its own PDF to print and sign. | Notes and approval, as a separate PDF for printing and signature. |
| . Check them, then share. | . Review, then share. |
| Both in one message. The video is made first when the plan has changed. | Both in one message. The video is rendered first when the plan has changed. |
| This customer only, printed on page 2 of the design PDF. Capacity, structure and overhang come from the design. | For this customer only, printed on page 2 of the design PDF. Capacity, structure and overhang are taken from the design. |
| Left empty, page 2 takes them from the Electrical layout: | When left empty, page 2 uses the values of the Electrical layout: |
| . Inverter location too, when empty. | . The same applies to the inverter location. |
| A PNG or JPG of the logo, wider than it is tall, on white. | PNG or JPG, landscape format, on a white background. |

### Messages of the checks and the layout

| Was | Now |
|---|---|
| Set which way the house faces: Build, Direction. The sun and the shade use it. | House facing not set: Build, House facing. Required for the sun position and the shading analysis. |
| ) or what is in the way.' | ) or the obstructing object.' |
| No panels on the roof yet: Solar, pick the size. | No panels on the roof: Solar, select the system size. |
| panel gets | panel |
| panels get | panels |
| shade on 21 December between | shaded on 21 December between |
| panel may get | panel |
| panels may get | panels |
| shade if a neighbour is taller than set. Measure that height. | may be shaded if a neighbouring building is taller than entered. Measure that height. |
| Walls of the house not measured yet: | Walls of the house not measured: |
| No customer name yet. | Customer name not entered. |
| Nothing else shades the panels on any day of the year. | No other shading on the panels on any day of the year. |
| Worked out for every day of the year, every 10 minutes. | Calculated for every day of the year, at 10-minute intervals. |
| panels get some shade on 21 December' | panels partly shaded on 21 December' |
| units per kW a year, corrected for the tilt, the facing and the shade on this roof.' | units per kW a year, adjusted for the tilt, azimuth and shading on this roof.' |
| No table to stand on | No table for mounting |
| No roof of the house takes panels. Pick a roof and turn on Panels on it. | No roof of the house is set for panels. Select a roof and enable Panels on top. |
| The tables do not all fit on the roofs. See Fit check, or choose smaller sets. | Not all tables fit on the roofs. See Sizes that fit, or select smaller tables. |
| No free space for this table. See Fit check, or choose a smaller set or longer columns. | No free space for this table. See Sizes that fit, or select a smaller table or longer columns. |
| Panels go on a flat roof | Panels are placed on flat roofs only |
| Keep free | Keep-out area |
| The walls do not enclose an area yet. | The walls do not enclose an area. |
| The outline does not come back to corner 1: off by | The outline does not close at corner 1: off by |
| mm, so the outline does not come back to corner 1. Check the lengths. | mm, so the outline does not close at corner 1. Check the lengths. |
| Plate anchored to the roof, the civil block cast round it | Plate anchored to the roof, the civil block cast around it |
| from the invoice; the bay worked out from them. | from the invoice; the bay calculated from them. |

### Short texts, read in a second pass

| Was | Now |
|---|---|
| , placed for the best solar access. | , placed for maximum solar access. |
| kept to cast it | clearance for casting |
| needed, as for anything under it | required, as for any object below it |
| on the roof, round the tank | on the roof, around the tank |
| stands on its own | free-standing |
| lets light in | translucent |
| : its low side stays | : its low side remains |
| past the duct | beyond the duct |
| each, or the height typed by hand. | each, or the height entered manually. |
| : square to the wall it faces, or from the corner when it stands off a corner.' | : perpendicular to the facing wall, or from the corner when it is beyond a corner.' |
| type a wall, move a corner | wall lengths and corners |
| type a side, move a corner | side lengths and corners |
| The house starts as one block. Shape it and add the rest on the site. | The house starts as a single block. Edit its shape and add the other objects on site. |
| . The house starts as one block. | . The house starts as a single block. |
| That plan is not on this phone. | Plan not found on this phone. |
| Saved as a new plan. It is in the list of plans. | Saved as a new plan in the plan list. |
| This old plan could not be read. | The plan file could not be read. |
| The house is locked in place. To move it: App settings, Defaults for new plans, House position. | House position is locked. To unlock: App settings, Defaults for new plans, House position. |
| Turned | Rotated |
| Not turned | Not rotated |
| A shape needs three corners at least. | A shape requires at least three corners. |
| From the tape, inside the parapet. | Taped length, inside the parapet. |
| From the tape. | Taped length. |
| The wall at its end moves to match. | The adjoining wall is adjusted to match. |
| : pick a direction, then enter the length' | : select a direction, then enter the length' |
| Could not open the shared picture. | The shared image could not be opened. |
| It is placed under the site as a base to trace the buildings. | Placed under the site as a base for tracing the buildings. |
| No roof of the house takes panels. | No roof of the house is set for panels. |
| our house | the house |
| units a year*, as before | units a year*, unchanged |
| only with the panels past the house | only with the panels overhanging the house |
| : one more | : increase |
| mm and bolted: they stand as one table. | mm and bolted: they form one table. |
| until this is put right. | until this is resolved. |
| one frame from the side | one frame, side view |
| is not offered for the | is not available for the |
| places for panels | slots for panels |
| : its page says what to put right. | : see its page for the issues to resolve. |
| mm taller than set: | mm taller than entered: |
| mm taller than set. | mm taller than entered. |
| mm taller than set, | mm taller than entered, |
| more cables, in the app. | more cables: see the plan. |
| your roof | Rooftop solar design |
| Notes and approval sheet for  ... your roof ... , to sign. | Notes and approval sheet ...  for  ...  ... , for signature. |
| , one piece a line | , one piece per line |
| Only  ...  panels fit with the kit tables. | panels placed with the kit tables. |
| would no longer stand on it | would no longer be on it |
| , past the wall below | , beyond the wall below |
| past the edge of | beyond the edge of |
| in the place of | overlapping |
| mm is kept to cast it. | mm clearance is required for casting. |
| , past the wall below it | , beyond the wall below it |
| stands in its swing | is in its swing area |
| the pillar of the lightning arrester stands in its swing | the lightning arrester pillar is in its swing area |
| placed by hand | placed manually |
| edge of something | edge of an object |
| is in the way: it is | obstructs the structure: it is |
| is in the way of the rear bracing | obstructs the rear bracing |
| is in the way of a side bracing | obstructs a side bracing |
| stands | extends |
| mm on the chajja of wall | mm onto the chajja of wall |
| mm past wall | mm beyond wall |
| mm past the wall below it: a cantilever | mm beyond the wall below it: a cantilever |
| past wall | beyond wall |

### Actions on an object or a table

| Was | Now |
|---|---|
| Turned | Rotation |
| Turn | Rotate |
| Copy | Duplicate |
| No free place on | No free space on |
| for a copy of | for a duplicate of |
| places | slots |

### The draft line and small counts

| Was | Now |
|---|---|
| number | measurement |
| numbers | measurements |
| not measured | pending |
| Faces | Azimuth |
| to fill | empty |
| Filled | Complete |

### Read again on the screens of the emulator's list

| Was | Now |
|---|---|
| can put | may shade |
| in shade on 21 December | on 21 December |
| buildings, trees and towers nearby cast the shade | nearby buildings, trees and towers determine the shading |
| in shade on 21 December | shaded on 21 December |
| °, facing | °, azimuth |
| Panel facing | Azimuth |
| Compass bearing in degrees. 180 is south. The round handle on the view does the same. | Compass bearing in degrees: 180 is south. The rotation handle in the view sets the same value. |
| Wall, and the way it faces | Wall and orientation |
| Phone app only | Android app only |
| No set of the kit carries this panel. Choose another panel. | No table of the kit carries this panel. Select another panel. |
| This phone could not start its video encoder. Close other apps and try again. | Video encoder failed to start. Close other applications and try again. |
| No app on this phone plays the video. | No video player available on this device. |
| This panel does not fit the kit. Choose another panel or structure. | This panel does not fit the kit. Select another panel or structure. |
| The chosen layout option does not fit on this roof. Another option is used. | The selected layout option does not fit on this roof. Another option is used. |
| Choose the profile | Select the profile |

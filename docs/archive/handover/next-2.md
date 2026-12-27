# SuryaX handover: section 12 (2 of 2), his tests waiting, of the versions before 6.17.0

Part of the handover in `docs/handover/`. `CLAUDE.md` is read first and holds the map of all the files and how
to keep them. Kept in the STG project as `claude/roof-planner-handover-next-2.md`. Started with 6.17.0 because
`next.md` had reached its 50 KB limit: the test lists of 6.16.0, 6.15.1 and 6.15.0, which he had not gone through when
the redesign was built, are here as they were written. Where a list names a screen that 6.17.x changed, the screen as
it is now is in `app-redesign.md`. The tests of 6.17.x are in `next-3.md`.

## 6.16.0: his test (build 143)

Not tested by him when 6.17.0 was built. What 6.17.0 replaced in this list: Best position, Auto layout, Fit check
and the Sun map's name (now the Layout cell, Optimise, Sizes that fit, Irradiance map).

| Where | What to look for |
|---|---|
| Any plan of his, Solar | Under the tables one row: **Best position**, Auto layout, Fit check. The units may differ from 6.15.1: the shade is counted by the cells of the panel now, and the sky's light with it. |
| Hold a table, slide it beside a taller neighbour, then **Best position** | "Table 1 moved ... mm. Generation from ... to ... units a year*." Undo puts it back. How long it takes on his phone (open point 352). |
| The last round button on the view (**Sun map**), under Steel | The roof in colours, green the most sun, red the least; the panels see-through; the mark **Best position** with what the move brings; a tap on it puts the table there. The button again: all gone. |
| Sun map on, then Build: a neighbour one floor taller | The colours follow a moment later. |
| **Add table** | It asks nothing: the table stands in the best free place. |
| A table's card, **Table size** | 4, 6, 8, 10 panels; Sets joined: 12, 14, 16, 18, 20. A size that does not fit where the table stands moves it to its best position. |
| Solar, Structure, ASK 160 ZAM | The same sizes, the 8-panel (2 x 4) too. |
| 8 kW with the 620 W panel on a wide roof | One 14-panel table with one place empty (two 8-panel tables before). |
| **Fit check** | Empty roof: every table of 4 to 20 panels, its margin or the mm missing. Beside the table placed: what still fits. |
| App settings, Equipment, **Column spacing** | ASK 150 Hot dip or ASK 160 ZAM; 4, 6, 8, 10 panels; the columns from above. Tap a number on the drawing and type his own: frame span, bay spacing. The diagonal follows. Gold notes for the purlins and the rear bracing, each set with one tap. Back to ASK's numbers. |
| A plan made before, Solar, Structure | "Apply the type as it is now" takes the new spacing; without it the plan keeps its own. |
| Solar, the units, tap | **Calculation**: 3.48 kW x 1,310 units, tilt and facing, shading loss, Generation*. |
| The **Sun** tab | Sunrise, solar noon, sunset, daylight; **Sun path** (the arc with its hours); Date; this day from 9 to 3; the year with a range while heights are not measured; What if a neighbour builds a floor. |
| Build, the house, House facing, **By the sun, from a shadow** | In sunshine, on a real roof: turn the shadow on the screen until it lies as a pole's shadow lies; compare with the compass and the map (open point 358). |
| Share, Video | The day of 21 December with the sun's path over the roof; App settings, Design PDF and video, Sun path in the video, Not shown: as before. |
| Share, Design PDF, a plan of 15 kW or more | Structure layout plan, then **Civil block positions** with every block. |
| How to use, Guides, **Best position for the panels** | The seventh guide with its picture. |
| How to use, 25 kW on a school roof | Three long tables: 20, 16 and 8 panels. |

Released 22 Dec, 19:52 (IST) as `SuryaX-6.16.0-build-143.apk` with `SuryaX-design-page-6.16.0.zip` (141 at 17:47 and 142 at 18:54
before it): 616 finger checks passed on the first try. Every emulator picture of build 140 was looked at one by one (branch
`shots`, the new ones `48-sun-map` to `55-school-tables`), then every changed screen at full size; what was wrong on them is
corrected in 142 and 143 (`versions-2.md`).

**Told him: the units against 6.15.1**, the same plans laid out by each version: open roofs 0 to 3% less (standard house 4,466 and
4,425; 6 kW 8,270 and 8,252; the school roof 33,240 and 33,078), between taller buildings more (Divesh Gupta's sample 4,172 and
3,682, 12% less): a shadow on a few cells takes its whole string, and taller buildings take part of the sky's light.

To hear from him: his own column spacing; whether the mark and the colours read at a glance; the sun's path in the video, on
or off by default (359); ASK's word on two sets that share a frame (345).

## 6.15.1: his test (build 139)

| Where | What to look for |
|---|---|
| Home, New plan, a name, the chip S, **Quick start: by questions** | A low sheet with the 3D view clear above it, "Step 1 of 7". Parapet height 900: the parapet appears. Rooftop objects, Mumty and Tank: the mumty at a back corner, the tank on it. Each wall in turn: Road, Building G+2 (drawn adjoining that wall), Open plot. System size 5 kW: the tables laid out, and a line with the panels and kW placed ("... placed for the best solar access."). Done. Count the taps. |
| The Share tab | **Before you share** first, gold: "N numbers not measured"; the same count on the tab's icon. |
| Before you share, tap | **To measure**: what can shade the panels first ("can put 2 panels in shade on 21 December"), each line with how it was found and its tolerance. A tap opens the thing and its pad. |
| Type the numbers of the list | Each leaves the list. When none is left: green, Ready to share; no Draft in the PDF or the message; Home tags it Measured. |
| Share, Design PDF, page 1 | While numbers are open, the Draft box beside the title. |
| Share, Message | Under the first line: "Draft: N numbers not measured (to be verified on site before installation)". |
| Share, Checklist | Six steps: Roof, On the roof, Surroundings, Panels, Check, Share; done, to do or a fault; a tap goes to what a step needs. |
| App settings, Device, Guide mode, On | Under the customer's name "Next: ..." in gold (a fault in red, Ready to share in green); six thin segments under the top bar; a tap on the name opens the Checklist. Off again: nothing of it on the working screen. |
| Home | Each plan tagged Draft or Measured. |
| Build, Add, Neighbouring building | Which wall of the house does it adjoin? Its floors, its gap: drawn along that wall. |
| Build, Add, AC | Length, Width, Height, then the two gaps, one pad after another, each saying "Next: ...". |
| A parapet typed as 2500 | "Outside the usual range for a parapet height: 300 mm to 1,500 mm." Keep 2,500 mm or Re-enter. |
| The AC's card, Standard size, 1.5 ton | 780 × 290 × 545, no longer in To measure. |
| A plan with nothing round the house | The pill "Surroundings not entered" in gold; in Solar a gold line under the numbers; No taller structures nearby clears both. |
| Under a table (turn to eye height) | The backs of the cells with the light through the glass between them, the frame, three junction boxes with their leads and connectors, the label: a bifacial module, not a plain backsheet. Sun tab, 7 pm: no light through the gaps. |
| App settings, Documents, Design page address | Type the address your host gave; Save; Open the address shows the setup check. |
| The words | The trade's words everywhere (`files-words.md`, 6.15.1). Any that still read wrong: tell me. |
| Releases | Beside the APK, `SuryaX-design-page-6.15.1.zip`: the web folder alone. |

Released 18 Dec, 00:37 (IST) as `SuryaX-6.15.1-build-139.apk` with `SuryaX-design-page-6.15.1.zip`: every finger check
passed on its first try (576), and the emulator took every picture, 58 (branch `shots`, the new ones `42-share` to
`47-design-page`; on Android the panels' backs show the cells with the light between them, as in the session).

## 6.15.0: his test (build 138)

| Where | What to look for |
|---|---|
| Any plan, the 3D view | Our house in its colours; the neighbours, their mumties and tanks, a tower, a pole in one white with grey edge lines; no windows on them; their panels grey; trees green; a pale sky and a pale floor with no horizon line. Turning the view as smooth as before (if not: App settings, 3D quality, Fast). |
| Under a table (turn to eye height) | Under each panel its three junction boxes; under a glass-backed panel the backs of the cells with the sky between them. |
| Share, Design PDF | The 3D pictures softer: shadows with soft edges, darker where things meet the roof. How long the PDF takes now against 6.14.3 (open point 330). |
| How to use, Worked examples | Nine new ones; each opens with What the app does here. Open each: Keep the roof usable (the worker under the raised table), A roof full of things, the crowded colony (Sun, Annual shade analysis), 25 kW on a school roof (Parts list). |
| Home's menu, Sample site | The G+2 house of Sanjay Mittal with its roof full and the street round it; the guide Your first plan opens Divesh Gupta's. |
| App settings, 3D quality, Fast | The steel as plain bars; Normal brings back the sections. |
| A plan of 20 kW or more | No table put in the shade of another on 21 December. |

Released 17 Dec, 22:27 (IST) as `SuryaX-6.15.0-build-138.apk`: every finger check passed on its first try, and the emulator
took every picture, 52 (branch `shots`, the new ones `03b` to `03e`, `24-sixkw`, `25-colony`), its log without a fault.

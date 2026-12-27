# The rounds: reference against app, from the same angles

After each round: pictures side by side (`docs/look/rounds/`), the five ugliest differences, a judge who built nothing, what was changed.

## Round 1 (26 Dec 2026): the eight files joined, the reference house

What Claude saw, the worst first:

1. The steel of the columns and braces is brown and dark; in the references it is a middle grey with a light side.
2. The tank is one even dark grey; in the references it is nearly black on one side and catches the light on the other.
3. The front door in the sun is a bright caramel, the loudest colour on the house.
4. The ledge of the roof slab is thinner and shorter than the references' (110 mm against 220): the shadow line under it is weaker. It stays: 220 would be a chajja that the plan does not have.
5. Small things of the app that the references do not have stand out against the green: the arrester's copper rod is orange.

The judge (who built nothing): shape 8, material 7, colour 8, lighting 7, overall feel 8. His five, the worst first: the steel turns black in the shade; stains
on plaster in the shade; the panels look like graph paper with beige frames; the joints of the floor read as a drawn grid; the tank is too light and its ribs too thin.

Changed after it: steel mirrors what lies open beside it, by how much of the sky it sees (`surface.js`, `onRoof`); the light thrown back is evened twice as wide
(`bake.js`, `FS_EVEN`); the smaller copies of the panel and floor pictures are made by us, with their thin lines at 55 to 60 % (`surface.js`, `smaller`); the frames are a
cool light grey; the tank a step darker, its ribs with slanted edges (`shapes.js`). Trees: leaves lit as the outside of the crown from both sides, spread
evenly, a smaller core (`scene.js`, `leafy`); clumps of clay were tried first and looked like a game.

## Round 2 (26 Dec 2026): the reference house again

What Claude saw, the worst first:

1. The warm glow in the corner where a sunlit wall meets a wall in the shade (reference under, left of the middle) is missing.
2. The braces under the panels are darker than the references'.
3. A concrete foot in the shade is a flat dark grey; the references' is blue from the sky.
4. The panels from close by lean a little to violet; the references are blue black.
5. The floor under the ledge line and the walls near the ground are a little darker than the references'.

The judge: shape 8, material 7, colour 8, lighting 7, overall feel 8. His five, the worst first: steel and footings in the shade nearly black; the seams between
panels wide and the cell lines faint from afar; the shaded parapet under the table a flat grey with a hard line at its foot; the glass violet and even from near; the
tank a brown grey with bright rib lines. Also light dashes along the slab band.

Changed after it: `SF.STEEL` and the frames mirror the lit floor by the baked light's own two numbers (steel in the shade 62 to 104 of 255 against the
references' 44 to 104); the cells' colours again (glass within 1 to 4 of 255); the tank (58 54 52 in the sun against 51 47 43); the tolerance of the shadow's reads
(`light.js`): it was too wide for a ledge, the sun came through under it.

**Then his second brief came** (26 Dec, 11:13; `brief.md`): not the website's picture any more, but a real house in real surroundings. The rounds
go on from here with other scores: realism, materials, lighting, sky, surroundings, overall harmony.

## Round 3 (26 Dec 2026): a real ground, a real sky, wear, doors

What was found out before it, by drawing the app's own scene in Blender (`tools/look/`: the same shapes, finishes, sun and cameras, light by Cycles):

- On the house itself app and Blender are the same picture: walls, floor, panels, tank, steel. The one difference was the ground: on sunlit earth a wall in the shade
  is a warm middle grey, not a dark blue one. The light from the land follows its colour now (`light.js`, `LT.land`).
- The coping stood 10 mm over the parapet and 25 mm in over the roof, the slab of the stair room 130 mm out: nice shadows that the plan does not have. They are
  exact now: 0 mm at the top, 8 mm at the stair room, 45 mm on the facade below the roof.
- The sun was 1.6 degrees wide, as in the website's render. It is 0.53 now, the true one.

The judge: realism 6, materials 6, lighting 7, sky 8, surroundings 5, overall harmony 6. His five, the worst first: the field and the neighbours' roofs are louder than the home; a low sun flattens
the corner of the house and night is too dark; car and scooter are grey; the window glass is a painted card; the shade side and the greens are milky and khaki. To keep: the midday light, the modules.

Changed after it: the land further back in tone, rooms behind the windows with curtains and lamps after sunset (`details.js`), a wall that looks to the glow of the sky gets more of it than one that looks
away (`light.js`, `LT.round`), the sun by VSOP87 (`engine/sun.js`). **Then his word of 12:42 came** and the land, the plants and the vehicles went out again.

## Round 4 (26 Dec 2026): the clean base again, a colour grade, the view at rest

New: `palette.js` `P.next` (the paints next door), the wear cut to a trace, calmer wood, the colour grade, and `still.js`: a view that stands still is drawn as the mean of 24 frames, in each of them
the sun at another point of its true disc. What Claude saw first: a zigzag in the shade under the stair room's slab where the sun only grazes the wall (now nine points a read and the points of
each frame's shadow picture laid a part of a point aside); stripes on a wall the sun grazes (the roughness of the plaster to the light: taken out).

The judge: realism 7, materials 6, lighting 7, sky 6, surroundings 5, overall harmony 7. His five, the worst first:

1. The neighbours: a slab of dark slate on their shaded side, khaki in the sun, a blank charcoal sheet for their panels.
2. The shade on floors far too dark and blue. (Held against the website's own frames at the same points: stair room shade 54 63 75 there, 46 57 71 here; under the table 39 44 51 there, 38 42 48 here. So
   it was a little too dark, not far, and too blue by 3 to 6.)
3. The glass from a flat angle a painted lavender sheet (website 122 133 139, here 104 116 131; right about the hue).
4. Dawn and dusk sink into one dark grey, the road in the shade is navy like water.
5. The trees: pale olive speckle without a dark inside. And: the road ends short of the base's edge; upper windows royal blue, lower ones black; steel and floor one colour; the cable ends in nothing.

Changed after it: the walls next door from 0.34 to 0.45 and all of one family; the shade SOFT 15 % lighter and less blue in the grade; by day the glass mirrors the sky of the website's picture
(`sky.js`, `mirror`); the light holds for three degrees after sunset; leaves in clumps, dark inside (`scene.js`, `leafy`); the road goes over the edge of the base (`ground.js`, `PAST`); one look for the
windows of a front; zinc cooler and darker, civil blocks darker; a sleeve where the conduit goes through the slab.

## Round 5 (26 Dec 2026): one family of plaster, softer shade, clear glass

The judge: realism 7, materials 6, lighting 7, sky 6, surroundings 6, overall harmony 7. His five, the worst first:

1. The trees: leaves of 300 mm like paper cut-outs, hard edges, yellow green lights: the busiest thing in the picture.
2. Dusk and dawn a grey mud, one dim window of four lit, the panes at 7:18 flat salmon.
3. Three kinds of shade in one scene (charcoal, blue, brown), and clouds on the parapet behind the table that look like damp.
4. Posts the colour of the floor, the cable pure black, the arrester a straw broom.
5. Walls meet the base without contact, its rim as light as its top; base, neighbours and roofs within twelve levels of each other. And: sunlit walls yellower than the website's, the door the loudest colour.

To keep: the glass of the table; the sun's drawing, sharp at a post's foot and softer with distance.

Changed after it: leaves of 50 to 90 mm in calmer clumps; the clouds came from too few directions of the sky's light (128; with 512 the wall is even): the rest of them is counted while the view stands still
(`pace.js`, GOOD and EXTRA); points of 170 mm on the base in place of 310 (`bake.js`, ground); the sky's light on walls and floors a quarter less blue (`light.js`, CALM), the glass mirrors it as it is; zinc cooler,
a grey conduit, bare copper; the rim of the base 0.62 of its top; the paints next door between the two judges' wishes (0.38); the grade a little less warm; more rooms lit after sunset.

A fault the finger test of the resting view found: `camera.setViewOffset` of three.js sets the shape of the camera by the size it is given; with whole points in place of the window's own shape the view stopped itself after
one frame, on some window sizes only.

## Round 6 (26 Dec 2026): contact at the foot of walls, small leaves, one cool grey shade

The judge: realism 7, materials 6, lighting 7, sky 6, surroundings 6, overall harmony 7. His five, the worst first:

1. First and last light a murk: the front wall mauve at 7:18, pink brown at 17:06, brown grey at 17:42, one window of four lit.
2. The trees: whole cards of leaves seen as plates of 300 to 600 mm, yellow olive against near black.
3. Post, foot and floor one beige; the shade under the table one flat charcoal; the feet in a brown smudge.
4. The upper windows a flat strong blue, those of the ground floor olive grey.
5. The neighbours mustard at 16:24, one plane with our house; the table on a neighbour's roof bare grey plates on grey cubes.

To keep: the sun through the gaps between the panels; the main picture from above.

**What was found out before the next round**, by holding every flat place of six pictures against Blender's (`tools/look/bench`, `vs.py`): the shade was 15, 8 and 1 of 255 too light and so too brown. Whatever stands in the way
of the sky counted as if a fifth of it lay in the sun; a floor in the shade sends back a sixth of the sky's own blue light and nothing else (`bake.js`, `dim`). And the two judges before had asked for a shade less blue: the
website's is blue (stair room shade 56 65 77 there, 55 68 82 here now). The website's picture won.

Changed after it: the light sent back by what lies in the shade is the sky's (`bake.js`); CALM from 0.27 to 0.18; the grade cut to what is needed (what the sun lights 3 % brighter, the shade 10 %, no tint of the shade), so that a wall in the sun has the
website's numbers to 1 to 5 of 255; steel mirrors less of the floor's colour, more of the sun, and goes dark towards its foot (`surface.js`, FOOT; long narrow faces have a light chart of their own); floors a little more neutral, civil blocks lighter; crowns
of leaves lit by where each corner of a card is, not card by card, soft at their edge, leaf or air by how much of a point leaves cover (`scene.js`, `inAir`, `leafy`); one glass for all windows of a front, dark at its foot and soft at its head
(`details.js`); the walls next door keep two thirds of the light's colour (`palette.js`, `dull`); real modules with dark lines and a dull frame on a neighbour's roof; the low sun gold and not salmon, the camera opened half a stop
more for it, the sky's light blue once the sun is gone (`light.js`); the green behind the site holds a breath of the low sun, on its side of the horizon (`ground.js`, GLOW).

## Round 7 (26 Dec 2026): the website's shade, steel that is steel, crowns of fine leaves

The judge: realism 7, materials 6, lighting 6, sky 6, surroundings 6, overall harmony 7. His five, the worst first:

1. The shade under the table one flat navy (38 47 59; the website's there 43 49 53, less blue than its shade in the open).
2. The trees pale felt with a see-through rim.
3. Steel in the sun the colour of plaster, in the shade bars without form.
4. Lit windows after sunset no brighter than the wall; the table the same navy at every hour; the glow in the green of the morning; the rim of the base orange in the evening.
5. No joint where walls meet the base, none between our wall and the one next door; the head of every window a black strip.

To keep: the module from above; the edges of the sun's shadows.

Changed after it: a floor that sees little of the sky sees the lowest of it, and that is paler (`bake.js`); crowns a third darker, closed, their lumps deeper; zinc cooler and less rough, never without form in the shade; lamps two and a half times as
bright; the glass of the table follows the open camera of the low sun; the plain green stays plain (the breath of the sun in it is out again); the base keeps 60 % of the light's colour; window frames twice as light;
a joint of 13 mm and a breath of dark of 380 mm where walls meet the ground, and the upright joint on the wall next door (`details.js`, `contact`).

**Held against the two truths** (26 Dec, 17:30): against the website's own pictures at the same places the floors in the sun, the floors in the shade and the walls in the sun are 1 to 7 of 255 off, most 1 to 4. Against Blender's picture of the very same
scene, over every flat place of the two near views: 2.9 and 3.9 of 255 in the mean (it was 7.6 and 8.1 in round 6).

## Round 8 (26 Dec 2026): paler shade under the table, closed crowns, cool zinc

The judge: realism 7, materials 7, lighting 7, sky 6, surroundings 6, overall harmony 7. His five, the worst first:

1. The shaded side of a tall neighbour: a cold, even, dark sheet, the heaviest shape in the picture; next door and ours one building in two paints.
2. The cypress trees: bottle brushes with a smoky edge; at 9:00 their lower third a ragged black.
3. Dusk: an even grey lavender, two panes like paper that light nothing.
4. The base a mauve card beside a cream wall and a khaki step, hardly any shade where the wall meets it.
5. The shade under the table from near still too dark beside the lit tiles, dark smudges round the blocks.

To keep: the cast shadows with the strips of light between the modules; the smooth cream house before the plain green with the navy table as the most finely drawn thing.

Changed after it: the light that the base and the road throw on the walls next door (`palette.js`, `dull`, `fill`), most of it low on the wall; the joint between two houses and the breath of dark at the foot of every house, not only of ours (`details.js`, `contact`; it had left out
the neighbours by mistake); crisper crowns, the shade of a house soft on leaves and never black (`scene.js`, `inAir`); the picture darker once the sun is gone, and the lamps light their reveal, their sill and a patch of ground (`details.js`, `spill`); the base the
colour of the house's floor again, only its rim keeps less of the evening's gold; deep corners a little lighter (`bake.js`, `hid`); the tank a little glossier.

## Round 9 (26 Dec 2026): lamps that light, joints between houses

The judge: realism 7 ("the noon views from above alone would be 8"), materials 7, lighting 7, sky 6, surroundings 6, overall harmony 7. His five, the worst first:

1. Walls even from top to bottom; at 16:24 and 17:06 both lit faces of the house in one tone, its corner gone. (He asks for the west face 15 to 20 % brighter. The house of that board faces 205 degrees: at 16:24 the sun gives its front 0.84 and its side 0.50. It stays as the sun has it; only the opening is less wide.)
2. Morning and dusk: the shade lilac and steel blue, a patch of light before the house at 7:18 with no lamp on, dead modules at 17:42.
3. The shade under the table too dark, near steel like plastic, a black bar over doors and windows (named by four judges).
4. A blank neighbour stands in front in the site pictures (the pictures are taken from one fixed side; the app's own first view looks from the side where our house stands free).
5. Trees like smoke, lighter than the backdrop.

To keep: the noon shadows; the noon view from above.

Changed after it: the sky's light on walls 42 % less blue under a sun lower than 20 degrees (`light.js`, CALM), the camera opened a sixth less between 4 and 25 degrees; lamps only from the sun one degree high, their patch on the ground smaller; wood and window frames
take the light that sill and ground throw into the opening (`palette.js`, `lift`); crowns a fifth darker; steel a little less rough.

## Round 10 (26 Dec 2026): the last judge, and the steel worked out as a mirror

The judge: realism 7, materials 7, lighting 7, sky 6, surroundings 6, overall harmony 7. His five, the worst first:

1. The neighbours: large plain bodies before our house in the pictures taken from one fixed side; their shaded side the heaviest thing (106 105 102).
2. 17:42: the light of the lamps on the ground reads as a spilt stain, and the lit panes are flat beige.
3. The steel: light as plastic in the shade. Where the table's shadow ends the floor goes from 48 to 170, the column only from 133 to 157; its dark side 103 to 110, the reference 50 to 62.
4. a) the dark line behind the parapet in sample i1 in steps (it is a row of planters of that plan); b) a dark fold under the band at the stair room's corner, which nothing throws; c) the tree's shadow on the road a black hole.
5. 17:06 flat, less warm than 16:24.

To keep: the table from above, very near the reference; the plaster in the sun and the true shadows on it.

Changed after it, all of it measured:

- **Steel** (`surface.js`, `SF.table`, `onRoof`): every point of a table's steel works out what its mirrored ray meets: the backs of the modules, the floor in their shade or the floor in the sun, and the baked
  light says what the lips of the section hide. The numbers by a search against Blender's picture of the same steel: on the steel alone the mean difference went from 19.3 to 13.7 of 255 (foot of the table 22 to 14, floor view 21 to 15,
  from below 19 to 16, from the street 15 to 11), and the course of light and dark over the columns is Blender's now (correlation 0.97 and 0.87 in the two near views; it was 0.93 and 0.69).
- **The fold** was a fault: the breath of dark at the foot of a stair room at the edge of a roof hung in the air before the front. It is cut at the roof's edge now (`contact` in `details.js`).
- The patch of lamp light on the ground is gone; the rooms are brighter and have a middle and corners.
- The road takes a sixth of the light of the lit fronts beside it; the dark side next door is lighter (`P.dull`, fill 0.8).
- A low sun keeps its own colour (`LT.LOW`): gold at 16:48 (213 196 167 on the front, 201 183 157 on the side).

**The rounds end here.** One fresh judge a round, none of whom built anything: 7 6 7 6 5 7 in round 4 (the clean base again), 7 7 7 6 6 7 in rounds 8, 9 and 10. The 8 he set was not given. What keeps "sky" and
"surroundings" at 6 is what he asked for himself on 26 Dec, 12:42 (one plain green, plain neighbours without windows, no land); what was named as wrong and could be measured was mended.

## At the end (26 Dec 2026, evening), measured on the code that was released

- Sizes: 13 plans, 11,730 numbers, 0 different. The sun: at most 0.0005 degrees from NREL's algorithm. The shadow of a 3 m post as drawn: 1 to 9 mm off up to 3.8 m, 12 to 31 mm on 10.5 m.
- Colour against Blender: 3.4 to 6.9 of 255 in the mean. Against the website: sun 0 to 9, open shade 1 to 6, under the table 17 lighter.
- After the judge of round 10: the steel, the fold, the lamps, the low sun, the road (above); then the shade a little less blue at noon (`LT.CALM` 0.27) and the light that things in the shade send back at 0.15 again (0.18 in rounds 9 and 10 was away from both truths).
- The page with before, now and the website beside each other, and the accuracy report: Claude artifact "SuryaX 3D look, build 180", https://claude.ai/artifact/5rXfBedzwXAsZ38n98CKgz.

## After it: Android, and the crowded place (26 Dec 2026, night)

- Build 170 took Android's emulator down with the first house it drew. Two shaders were written another way (`app-look.md`, On a phone; `traps-2.md`): the picture is the same to the last point. On the emulator it is the picture of the bench, 1 of 255 lighter in the mean.
- Its pictures showed two things the bench had not: bright blocks in deep shade while few directions are counted, and an open duct that shone in the shade (the neighbours' extra light inside our hollow house). Both are gone.
- **The sample site and the colony held against Blender from above** (`top.py` of the bench): the reference house stands alone, and there the shade was right; between tall houses it was one dark slate where the true one is warm and light beside the sunlit wall and fades across the roof.
  With the light of that wall (`BK.sunny`) the mean difference at sixteen places in the shade went from 22.5 to 8.3 of 255 (at the most 53 to 24). The whole pictures from above are nearer too: sample site at 10 am 13.3 to 10.6, at 2 pm 10.1 to 9.3, the colony at 10 am 10.8 to 8.4. Reference house: 0.4 of 255. Cost: 2 to 4 % of the count.
- A trap on the way: Blender's pictures come without the app's colour grade, which lifts the shade by a tenth. Held against them as they are, the light of the wall came out a quarter too weak (0.9 in place of 1.15).

## 7.0.0 (27 Dec 2026): seen from where a plan opens

His words are in `docs/next/brief.md`: the joints of the floor "almost disappear at the normal zoomed-out distance", "our house looks too soft from a distance", neighbours "slightly different from ours",
no windows and doors by themselves, House appearance. Everything was judged first in the view a plan opens with, on a phone 360 px wide (a point of the screen is 27 mm of floor across and 45 up), at 9, 12 and 16:45
on 21 December and in June, then close by, then in the Plan view.

**What was wrong, found by measuring:**

- **The picture of unevenness never reached the graphics chip.** Since 26 Dec, 12:48 (commit 51b4c65) the line that sends it (`needsUpdate`) stood behind a comment: every wall, floor and steel of builds 178 to
  180 had one dead colour. That is a good part of "too soft". Asked in the page: version 0, not on the chip. The paints had been tuned without it, so what is uneven now goes from there down and the mean of every material is the one it had.
- **A duct had no walls in a house with windows** (since 6.21.0, `wallsCut` in `scene.js`): one looked down the opening into the hollow house, dark at noon. It has them now, with windows and without.
- **The joints were a drawn picture**, and its smaller copies took nearly all of a joint away: from the first view it was 1.1 of 255 darker than the tile. They are worked out in the shader now (`surface.js`,
  `SF.TILE`): how much of a point a joint covers, seen through a window 2.6 points wide, never fainter than if it covered half of the point it lies on (0.26, 0.36, 0.48, 0.60 and 0.75 held beside each other at the size of the phone: below 0.48 still nearly gone, from 0.75 a grid), fading only where a tile is fewer than nine points wide.

**The numbers of the joints** (`flicker.cjs`: the view turned, tilted and moved closer in small steps; of 255, after a blur of one point):

| | Build 180 | 7.0.0 |
|---|---|---|
| A joint darker than its tiles | 1.1 | 5.4 (clay tiles 0.8, stone 1.9) |
| A point changes about its mean, on a joint / between joints: turning | 0.67 / 0.70 | 0.68 / 0.71 |
| ... tilting | 0.09 / 0.10 | 0.18 / 0.10 |
| ... coming closer | 0.12 / 0.14 | 0.19 / 0.14 |
| From frame to frame, one point in a hundred more than: turning | 0.42 / 0.45 | 0.53 / 0.45 |
| ... tilting | 0.46 / 0.69 | 0.82 / 0.69 |

A joint changes hardly more than the plain floor beside it, and never by a whole step of 255: it does not flicker.

**Held against Blender** (one render of the first view, 720 x 734, `scene2.py` with the joints 8 mm wide and the same marks of the trowel, `CALM=1`): the wall in the sun 208 199 185 here, 205 196 184 there, its
unevenness 1.5 against 1.6 of 255; the floor 170 160 147 against 171 164 155. The joints are about twice as dark as a camera would see them from there: that is what he asked for, and it is where they stop.

**Taken back on the way**: marks of the trowel at full strength close by (a wall of crumpled paper from four steps off: half of it there now); red oxide, maroon and clay as strong as on the makers' cards (they were
seen before the panels); a tile coping of flat wedges (shards from near: now half round tiles with a soft light, `TILE` in `shapes.js`); brown window frames next door (grey now, their doors in the quiet paints of their stair rooms).

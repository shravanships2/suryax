# Style guide: the look of the website's house, for every model of SuryaX

**In force since 26 Dec 2026, 12:42 (his correction, `brief.md`).** This guide holds again, sections 5 to 8 included: the clean plaster model on its base before the deep green. Four things
changed on the way and stay: (1) section 7's soft sun of 1.6 degrees is the true sun of 0.53 (`look/still.js`, `light.js`); (2) section 1's slabs that stand out are only as wide as the plan has them
(45 mm on the facade, 8 mm at the stair room): a ledge is a measurement; (3) section 11's one cool grey for what is not ours is quiet plaster of one family with ours, a step darker, still without
windows; (4) a trace of unevenness on plaster and floors (`surface.js`, WEAR: 2 to 3 %), no stains, no grain that can be seen. After the tone curve comes a light colour grade (`light.js`, GRADE).

**Since 7.0.0 (his words of 27 Dec, `docs/next/brief.md`)**: (5) seen from where a plan opens, a floor shows its joints and our walls their plaster: section 3's "no grain" holds for stains, dirt and
cracks, not for the marks of a trowel; from close by they are half as strong; (6) section 11's grey next door is cooler and without any texture, so that the warm house is ours; (7) **no window and no door is
drawn unless the plan has one** (the door of a stair room and the gates stay); (8) walls, borders, roof floors and parapet tops have more paints and finishes (`looks.md`), all kept duller than the panels:
one step louder and they are the first thing seen, which is wrong.

Written from his three pictures of 25 Dec 2026 (`ref/his-1.jpg` to `his-3.jpg`), the 60 pictures round the same house on the website and
the Blender scene they were made with. Colours below are measured in the pictures (what the eye sees) or taken from the scene (what the
material is, linear 0 to 1). In one sentence: **a clean plaster model of a real house, photographed at noon in winter sun against a deep
green wall: warm where the sun is, cool blue grey where it is not, one dark jewel on it, the panels.**

## 1. Shapes and proportions

- Few, large, plain volumes: a body, a slab that sticks out, a parapet with a coping, a stair room with its own slab, a tank, a table of
  panels. Everything reads from 20 m away. Nothing is there that would not be missed.
- **The horizontal lines make the house**: the roof slab stands out past the wall (220 mm in the reference, 140 thick), the coping past the
  parapet (25 mm, 45 thick), the stair room's slab past its walls (120 to 150 mm, 120 thick). Each throws a thin shadow. That is the
  difference between a box and a house.
- True sizes. Parapet 900 high and 230 thick, door 950 × 2,100, windows 1,400 × 1,300, tank 1,120 across.
- A round thing is truly round (48 to 64 sides). A straight thing is straight: no wobble, no waves.

## 2. Edge softness

- Edges are **crisp and unlined**. No dark lines round anything, anywhere. What softens them is the light: each edge has a lit side and a
  shaded side, and the picture is smooth (anti-aliased).
- No visible bevels. A bevel only where it catches light at close range (tank rim, lid).

## 3. Level of detail

- Three levels: volumes; one line of detail on each (coping, frame, rib, joint); nothing below that. No grain, stains, scratches, cracks,
  grilles, handles you could count from the street.
- Detail sits where the eye goes: the panels (cells, frames, the middle gap) and the steel under them. Walls are empty on purpose.
- Floor: large slabs with one thin joint every 1,125 to 1,200 mm, 8 mm wide, barely darker than the floor. Not small tiles.

## 4. Colours

| Part | Material (linear) | In the sun | In the shade |
|---|---|---|---|
| Wall, parapet | 0.60 0.58 0.535 | `#C7BFB6` | `#61676A`, under the slab `#4A545A` |
| Slab edge, coping, frames, stair room's roof | 0.68 0.665 0.62 | `#C8C0B5` | `#676A6D` |
| Floor | 0.47 0.455 0.425 | `#B0A9A0` | `#43484E` |
| Floor joint | 0.30 0.29 0.275 | a shade darker than the floor | nearly gone |
| Door | 0.23 0.15 0.10 (brown wood) | `#8A6447` | `#4B3A2E` |
| Window glass | 0.07 0.10 0.12 | `#4D5859` | `#1B2125` |
| Tank | 0.025 0.025 0.028 | `#312E29` | `#262422` |
| Panel, cells | sRGB 9 16 34 | `#111A27`, against the sky `#172535` | |
| Panel, lines between cells | sRGB 78 92 116 | thin, quiet | |
| Frame of a panel | aluminium 0.80 0.81 0.82 | a thin light line | |
| Columns, rafters (ZAM) | 0.50 0.52 0.545 | warm grey | |
| Purlins (galvalume) | 0.74 0.75 0.76 | | |
| Civil block, tank stand | 0.40 0.41 0.41 | light grey | |
| Background | | `#0F3514` | the same everywhere |

- The palette is **one warm grey, one cool grey, one navy, one near-black, one brown, one green**. Nothing else is saturated.
- Warmth comes from the sun, not from the paint: the walls themselves are nearly neutral.

## 5. Materials

- **Matte** almost everywhere: plaster 0.9 rough, coping 0.85, floor 0.92 with the faintest unevenness.
- **Satin**: tank 0.42, door 0.6. A soft highlight along the tank, never a sharp one.
- **Glass**: panels 0.2 rough under a clear coat, windows 0.15. A panel is dark navy from in front and turns to the pale blue of the sky
  when looked at flat (frames 015 to 035). Windows are dark and quiet.
- **Metal**: grey, brushed, 0.3 to 0.47 rough. It must not look blue or like chrome.

## 6. Light

- One sun, from the south south east at noon of 21 December, 39 degrees high, warm (1.44 1.21 0.90 against the sky's 0.14 0.19 0.28).
- The sky fills the shade with **cool blue grey**; the ground sends a little warm light up. Sun to shade is about 8 to 1 on a roof.
- **Every inner corner is darker**: where wall meets floor, under the slab, under the table, inside the parapet. Soft, wide, never a black
  line. This is what makes it look expensive.

## 7. Shadows

- Clear shapes with a slightly soft edge (the sun is 1.6 degrees wide): sharp at the foot of a column, about 80 mm soft after 3 m.
- In the shade the floor still shows (`#43484E`), blue, not black.

## 8. Background and ground

- Deep green `#0F3514` behind everything, even, no horizon, no fog.
- The house stands free, or on a plinth with rounded corners in the floor's grey (the website's phone picture). Its own shadow lies on the plinth.

## 9. Camera

- From the front right and above: 43 degrees off the front, 31 degrees up. A long lens (55 mm on 36, 36 degrees wide): upright lines lean
  only a little, nothing bulges.
- The house fills the frame; a corner may touch the edge. The panels are right of the middle, the tank left: the eye goes from one to the other.

## 10. Mood

Calm, precise, premium: a design object, not a game and not a drawing. If a change makes it louder, it is wrong.

## 11. Ours and theirs

He wrote: "our main house and according to that the surrounding houses too but yeah like our should be different".

- **Ours**: warm walls, slab edges and coping lighter than the wall, floor joints, a wooden door, windows, the panels in navy.
- **Theirs**: the same light, the same edges, the same slab lines and coping, but one plain cool grey plaster a step darker, no windows, no
  joints, no colour. Their tanks, doors and panels in greys. A tree, a pole, a road: the same quiet materials.

## 12. Where the app stood (build 167), model by model

Pictures: `before/`. The same angles as the references: `before/side.jpg`.

| Model | How it differs from the references |
|---|---|
| Our house | Yellow tan walls (`#EBDDC2`) that turn muddy brown in the shade; no slab edge, only a thin band; dark lines round every edge; a dark brown plinth; no windows; blotches in the plaster |
| Roof floor | 300 mm tiles in two tones with dark joints: the busiest thing in the picture, louder than the panels |
| Stair room (mumty) | A tan box with a stained roof; a blue grey steel door with a black frame |
| Tank | Pure black with thin white rings, like a drawing; the lid too light; no softness in its light |
| Panels | Bright royal blue with wide pale lines, like graph paper; frames white and thick; the glass does not turn to the sky |
| Steel | Blue and white, speckled zinc that reads as noise |
| Neighbours | Flat white paper with grey lines at every floor; one side flat grey; louder than our house |
| Ground and sky | An endless beige plain and a pale sky: no frame, no focus; shadows on it flat grey |
| Trees | Saturated green, hard noisy leaves, orange brown trunk |
| AC, cooler | Good shapes; pure white with black grilles, too much contrast |
| Water heater | Good shape; white glare, tubes nearly black |
| Dish, mast, pipes, vent | Blue plastic grey instead of dull galvanised steel |
| Tin shed, bamboo shade | A loud stripe pattern; a flat orange sheet; blue black legs |
| Planters | Orange pots and toy green balls |
| Column stub, civil block, other object | Fine shapes, flat brown grey |
| Duct, outlet | Black grill, blue ring: too much contrast |
| Overhead tank, hoarding, poles, tower, power line | Flat white, no material, no weight |
| Light everywhere | One even fill: shade is grey brown, corners are not darker, a smudge is painted at the foot of walls instead |

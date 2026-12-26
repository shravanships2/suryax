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

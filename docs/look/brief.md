# The look, his brief of 25 Dec 2026, 19:23

With three pictures (`ref/his-1.jpg`, `his-2.jpg`, `his-3.jpg`): the house of the website's 3D design (made in Blender: repository
`st_green_website`, branch `experience`, `tools/media/3d`: `house.py`, `roof7.py`, `lib.py`).

His words, whole:

> no actually approval can come before booking right coz they can approve design before booking too. Make the 3D models  look as good
> as the reference pictures in look like in ss like it's on our website on this render like in ss go for the aesthetics mainly its
> just i like the feel of it
>
> This is an art direction task. A higher polygon count alone is not an improvement.
>
> First, study every reference and write style-guide.md: shapes and proportions, edge softness, level of detail, color palette,
> materials (matte, gloss, metal, glass), light direction and warmth, shadows, background, camera angle and overall mood. Then
> screenshot every current model and list how each differs from the references.
>
> Use up to 8 helper agents, each with one small job in its own file: shapes and proportions, fine details, materials and textures,
> color, lighting and shadows, background and ground, camera and composition, performance. Only you join the files.
>
> Finish one hero model first and get it matching the references. Then apply the same style to the rest, so they look like one family.
>
> After each round, take screenshots from the same angles as the references and place them side by side. Write the five ugliest
> differences, fix them, repeat. At least 4 rounds.
>
> A fresh helper who did not build anything judges each round, scoring 1-10 on shape, material, color, lighting and overall feel, with
> a reason for each score.
>
> Done when: every score is 8 or higher and the app still runs smoothly on [target phone]. Keep real dimensions, names and
> interactions unchanged. Don't touch UI screens. Show before, after and reference side by side. just keep in mind that this will work
> on phone main part is the aesthetics like that our main house and according to that the surrounding houses too but yeah like our
> should be different

What follows from it:

- **Decided (560)**: the approval is free before the booking too. The page does so already.
- "[target phone]" was left open by him. Taken: a mid-range Android phone of 2023 or 2024 (about 12,000 to 15,000 rupees), until he
  names one.
- The surrounding houses: the same family (light, edges, finish), ours the one that stands out. His older words still hold: no
  windows on the neighbours (12 Dec), ours in colour and as it is made, the rest quiet (look A), the worker in colour.

# The second brief (Bharat, 26 Dec 2026, 11:13), in his words

"Continue improving the 3D models in my app. Don't work on the app UI yet.

GOAL: The home and its solar setup should look like a high-end, real-life architectural render, with one consistent aesthetic across the whole scene.

LOCKED RULES
- Keep all measurements exact: home, structure, panels, spacing, tilt, orientation, gates and doors.
- Sun position and shadows must be physically accurate for the site's latitude, longitude, date, time and north direction. Never move the sun or fake a shadow to look better.
- No grey placeholder objects anywhere. Everything gets believable color and texture.

Use up to 8 helper agents, each with its own file. Only you join the files.
1. Blender render and structure: build the best possible renders. Real thickness, bevels, joints, clamps, bolts, legs, base plates and wiring on the mounting structure. Realistic walls, roof, parapet and windows.
2. Panels and materials: real cell grid, busbars, aluminium frame, glass reflections. PBR textures for metal, concrete, paint, wood, tile and glass, with slight natural variation and wear.
3. Gates and doors: real frames, panels, hinges, handles, locks and depth. Smooth, believable open and close motion.
4. Lighting, bloom and reflections: soft indirect light, ambient occlusion, environment reflections, correct exposure. Subtle bloom on bright glints only, never a hazy glow.
5. Surroundings: ground, road, compound wall, neighbouring buildings, trees, plants and vehicles, in natural colors and correct scale. They must not steal focus from the home or add shadows that don't exist on site unless marked as decorative.
6. Sky and sun: realistic sky, clouds and sun that change from sunrise to sunset, matched to the scene's colors and mood.
7. Accuracy checker: compare measurements before and after. Check sun angle and shadow length against a trusted solar position calculator at morning, noon and evening, in summer and winter.
8. Performance and export: make materials, baked lighting and textures look in the app as they do in Blender. Keep it smooth on [target device].

LOOK AT YOUR OWN WORK: After each round, take screenshots from the same camera angles, in the app and in Blender, and place them beside the references. Write the five ugliest things, fix them, repeat. At least 4 rounds.
A fresh helper who built nothing judges each round, scoring 1-10 on realism, materials, lighting, sky, surroundings and overall harmony.

DONE WHEN: Every score is 8 or higher, measurements are unchanged, sun angle is within 1 degree of the calculator, shadows match, and the app runs smoothly. Show before, after and reference side by side, plus the accuracy report."

An hour before (10:50): "contine where you left off and use less worker if there aren't use of them." (eight helpers had used up the week's limit the night before). So: three helpers for what can be done apart (gates and doors, surroundings, sky), the rest by Claude, one fresh judge a round.

What follows from it, against the first brief: the deep green and the plinth give way to a real ground and a real sky; what is not ours gets its own quiet natural colours in place of one grey
(no windows on neighbours stays: his word of 12 Dec); the sun gets its true width (0.53 degrees, it was 1.6 as in the website's render), and nothing drawn for the eye throws a shadow
on the roof that the plan does not have. "[target device]" is still not filled in: a mid-range Android of 12,000 to 15,000 rupees is assumed.

# His correction (Bharat, 26 Dec 2026, 12:42), in his words

"don't focus on the small grass and all it's distracting we wanna make it look aesthetic and cozy but we dn't wanna distract the eye from the main thing that is solar and it's system so yeah and dont make the barren land and vehicles and our land kinda thing before was fine and also for our house make textures a bit less and bit more like the website photo aesthetics of it. our house and don't go for too much texture where it isn't needed coz it has to be aesthetic like solar wise so yeah. and you've worked on the bloom also wokr on color grade and only what is needed also see how much more accurate you can get the sun thing accuracy and also work on the soft shadows and shadow mapping"

What follows from it: the house stands on the plain base in front of the deep green again (`look/ground.js`); no land, no garden, no plants, no vehicles (the land of round 3 is in the
history of the branch `look`, `look/around.js`); what is next door keeps quiet plaster of one family with ours, a step quieter, without stains; the wear goes down to a trace; the panels and the
steel are the most detailed thing in the picture; a light colour grade (`light.js`, `LT.GRADE`); a sun as near to the NREL algorithm as it goes (`engine/sun.js`); soft shadows as the true disc of
the sun makes them, drawn while the view stands still (`look/still.js`), and the shadow's own errors measured (`tools/look/shadow.js`).

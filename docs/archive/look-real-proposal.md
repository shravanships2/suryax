# The look, third proposal: the structure and the modules as they are made, real light, the architect's drawings (12 Dec 2026)

His message of 12 Dec, 22:38: "focus more on an more on looking even better like beatify and looking more real and focus
more on the architect side on top of that like more real shadwos and measurements plus the 3 look beatify and looking
even real and better focus on the struture and panel modules looking real like the hat purling does look like hat purlin
in the 3d model. and don't put the windows on neigbours for no reason now propose the 3d models again keep the idea of
the sun path for now. and also propose if anything else this app is missing the most important thing that we can show or
put that impress and people understand it now just nerdy thing or just first focus on making it look better the best in
the class this app polish the 3d thing to the best".

**Proposed only. Nothing is built.** It stands on `docs/look-accuracy-proposal.md` (section 3) and
`docs/look-design-proposal.md`; what it changes in them is in section 9.

Pictures: `docs/look-accuracy/` 11 to 19. Trials: `docs/prototypes/look-accuracy/look3-page.js`, `run-look3.cjs`,
`look3-proposed.json`, `look3-now.json`, `look3-boards.py`, run on the app's own page from outside the app. The true
steel sections in the pictures are drawn by 6.13.1's own code (that commit served beside 6.14). The project's copy of
this paper is `claude/suryax-look-real-proposal.md`.

## 1. The rule

**Detail where it is true, nothing where it is not.** What we measure or choose is drawn as it is made: the steel, the
modules, the heights, the light. What we do not know is drawn plain: a neighbour is a volume of its true size, with no
windows (his word: "don't put the windows on neigbours for no reason"). This is how an architect's model works, and it
is why it looks expensive: the eye goes to our house and our plant.

## 2. What looks wrong today, found in this round

| What | Why |
|---|---|
| A shadow starts away from the thing that throws it; a civil block throws none (picture 19) | One shadow box for the whole site, 400 m deep, with a bias of 0.0004 of that depth: 160 mm along the sun's ray |
| The steel is plain bars; a hat purlin is a box | 6.14 went back to plain shapes with the setup |
| The underside of a module is one flat dark sheet | A panel is two flat faces and four sides |
| The cell gaps are 2 to 3 times too wide | 3 px of a 512 px picture (second paper) |
| Shade is one flat grey; nothing is darker under a table or beside a wall | The sky's light has no shadow |
| Neighbours carry windows, grills and chajjas nobody measured | Drawn "for the eye" since 6.11 |

## 3. The structure and the modules, real

| # | Proposal | Picture | Tried |
|---|---|---|---|
| S1 | **True steel sections again in the 3D**: the hat purlin with its lips, lipped C columns and rafters, the angle bracing, the bolts, each in its coating. 6.14 still holds every size in the structure type, so the setup stays as simple as he asked: nothing more to type. In pictures always; in the working view when the camera is near (about 8 m, to try), plain beyond | 11, 12 | Yes |
| S2 | **The module as it is made**: an aluminium frame section 35 deep with mitred corners and its lip over the glass; glass over 144 half cells at true size (182 × 91, gaps 2, the middle gap 14), fine busbar lines; the back of a glass to glass module with the sky showing through the gaps; three junction boxes with their leads to the next module; the label | 12, 13 | Yes |
| S3 | **Existing panels** on a neighbour: the same module with a white back, in quiet grey in model pictures | 14 | Yes |
| S4 | **The parts lifted apart and named in plain words** ("Hat purlins", "Civil block round each foot"), for the customer. Page 9 keeps its colour key for the team | 17 | Yes |

## 4. Real light and shadows

| # | Proposal | Where | Tried |
|---|---|---|---|
| L1 | **The shadow box fitted to what the picture shows**, its depth to the site, the bias to one texel. A roof close-up gets 4 mm a texel (now 12 in pictures, 24 in the working view) and its shadows touch what throws them | Everywhere, free | Yes |
| L2 | **Gathered light for pictures**: the picture is drawn 48 to 64 times and averaged. Each time the sun shines from another point of its disc (an edge 2 m from its caster softens over about 19 mm, 10 m away over 93 mm, as outdoors), the sky lights from another point of the sky with a shadow of its own (soft shade under tables, beside walls, between buildings), and the picture is shifted by a part of a pixel (smooth edges). No new renderer: the app's own, run many times | PDF pictures, the cover of the video | Yes |
| L3 | **A lens for close-ups**: the same frames with the lens moved a little: the background goes soft, as in a product photo | PDF close-ups | Yes |
| L4 | **The view settles into real light when the finger stops**: the same gathering shown as it runs (about 32 frames, then it rests); a touch brings the fast view back | The working view | No |

Measured here (software drawing, 1,100 × 700): 0.32 to 0.55 s a frame, 16 to 35 s a picture of 48 to 64 frames. On a
phone's graphics chip it is to be timed (open point 205). The fake contact bands of 6.11 and the shade decal of the
first paper are not needed in gathered pictures. The trial found that the sky's light, sent as a second directional
light, glints on glass: its shine is dropped in the shader (one chunk changed in the trial; the build needs its own way).
The shade numbers of the plan do not come from the shadow box: they are worked out by the engine and do not change.

## 5. The architect's side

| # | Proposal | Picture | Tried |
|---|---|---|---|
| A1 | **The site as a model** (second paper), now with plain neighbours and gathered light, as a **parallel view**: lines stay parallel, nothing leans, sizes can be compared | 14 | Yes |
| A2 | **The measured drawing**: the parallel view with dimension lines as on a drawing (extension lines, ticks, mm with feet beside), north, the neighbours as outlines so our house is seen whole | 15 | Yes |
| A3 | **The section through the table**: every height on one drawing (parapet, clear height under the low edge, top edge, column lengths, column spacing, depth on plan, tilt), the cut slab and parapet filled dark, a figure for scale. Beside or in place of page 8's frame drawing | 16 | Yes |
| A4 | **Dimensions on the working view**: a switch; the roof's inside sizes, the picked thing's distances to its two walls, its height | | No |
| A5 | **The sun's path**, kept as proposed (second paper, B2), in the new look (picture 18, step 3) | 18 | Yes |

## 6. What the app is missing most

What the leading tools put in front of the customer, read on their own pages on 12 Dec 2026 (not tried): Aurora Solar
shows a sun path animation, shade and irradiance, and changes the design at the customer's table, and sends a web
proposal with a model the customer can turn; OpenSolar's online proposal in India opens on an interactive 3D of the
roof, shared by WhatsApp, and has a slide by slide proposal for selling side by side; ARKA 360's web proposal carries
an interactive 3D and walks the homeowner through step by step; Reslink sells a live 3D on the phone that closes at the
first visit. SuryaX makes a PDF, a video and plays the day in the Sun tab: good things to **send**. It has nothing made
to **show**.

| # | Proposal | Why |
|---|---|---|
| P1 | **Presentation** (recommended, the most important): the plan as a short story on the phone, one fact a screen, large type, Next. Your roof today; Your solar plant (the same view, before and after); Sun and shade (the day played, the sun's path); Space and height; What we install (the real structure); Share. No typing, no network, the pictures of the PDF (picture 18, a mock-up) | The visit is where the customer decides. The executive is semi-trained: the app tells the story, the same way every time. It needs no server |
| P2 | **The roof that stays free**, in one line and one plan: "Panels cover 16 of your 90 m². You can walk under them: 1.7 m clear at the low edge" (the sample plan's numbers) | The question every family asks; the app has the numbers and does not say them |
| P3 | **A link the family opens**: the plan in 3D on WhatsApp, turned by a finger, the day played | Who decides is often not at the visit. Needs hosting and Arka live: later |
| P4 | **Money beside the design**: the bill before and after is the Quote Maker's; one line of it on the last card | Later, when quotes are kept in Arka |
| P5 | **Hindi** for what the customer reads (already in the later list) | Agra |

## 7. Order

"first focus on making it look better the best in the class": the look comes first, and it is too much for one build.

| Build | Holds |
|---|---|
| 6.15.0 | The noted items (18:53, 21:40: the mumty and a room inside the parapet, the 4-panel table, galvalume, wall marks, a structure type from scratch), **no windows on neighbours**, S1 to S3, L1, true cell gaps |
| 6.15.1 | L2 and L3 for the PDF pictures, A1 as page 1's picture, A2, A3, S4, the callouts of the second paper |
| 6.16 | Accuracy as agreed, with the sun map and A5 |
| 6.17 | P1 and P2, A4, L4 if a phone can do it, the rest |

## 8. Questions for him

1. Neighbours: windows off everywhere, the working view too; their floor lines stay (floors are typed)?
2. Page 1's picture: the model in a parallel view (picture 14), in place of today's?
3. Presentation (P1): after the look and the accuracy (6.17), or before the accuracy?
4. The modules: can he send the datasheet of the modules in use (frame depth 30 or 35, the junction boxes, the leads), so
   the drawing is theirs and not a typical one?

## 9. What changes in the first two papers

- First paper 3.7 (the steel close-up as one PDF picture) becomes S1: the true sections everywhere near.
- First paper 3.4 (the shade decal, the occlusion pass) and second paper A8 (a traced cover) are replaced by L1 and L2.
- Second paper A2: the neighbours white **and without windows**. A6 (a sky photo for reflections) and A5 (rounded
  edges) stay, not tried. B1 (callouts), B3 (the sun map) and B5 stay; B4 (before and after) lives in P1.

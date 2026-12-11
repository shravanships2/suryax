# The look, second proposal: a premium presentation, and pictures that explain (11 Dec 2026)

His message of 11 Dec, 21:40: "for now okay well do the things you did for 3d but im still not satisfied with the looks
just yet what else we can do here to make it look more expensive and real and better like just going design wise and
looking good but also it clears things better so again do a proposal on top of that design proposal". **Proposed only.
Nothing is built.** It adds to `docs/look-accuracy-proposal.md` (its section 3 is kept, his "okay" of 21:40).

Pictures: `docs/look-accuracy/` 5 to 10 (5 the studio model, 6 callouts, 7 the sun path, 8 the sun map, 9 before and
after, 10 the panels). Trials: `docs/prototypes/look-accuracy/look2-page.js` and `run-look2.cjs`, run on the app's own
page from outside the app. The project's copy of this paper is `claude/suryax-look-design-proposal.md`.

## 1. What still looks cheap, after the first proposal

| What | Why it looks cheap or unclear |
|---|---|
| The site floats in an endless beige plain that fades into fog | No frame, no focus: a game level, not a presentation |
| Every building competes | The neighbours are as coloured and detailed as our house, the one the picture is about |
| The pictures say nothing by themselves | No names, no sizes, no north, no sun: the customer needs us beside him to read them |
| The panels' cell gaps | Drawn 3 px of a 512 px texture (about 6.6 mm); real gaps are 2 to 3 mm, so 2 to 3 times too wide. From a distance the panels read as light blue graph paper, not deep glass (`panelTex`, `gap = 3`) |
| One light | Every 3D picture of the PDF is lit by noon of 21 December (the Sun page also 9 and 3): the sun's path through the day and the year is not seen, nor the reason the panels stand where they stand |

## 2. Expensive and real

| # | Proposal | Where | Tried |
|---|---|---|---|
| A1 | **The studio model**: the site cut out as a model on a slab with rounded corners, a soft grey background, a soft shadow under the slab, no fog (picture 5) | PDF pictures, the video | Yes |
| A2 | **Our house in colour, everything round it in white** (an architect's massing model): neighbours, their tanks and mumties white or light grey, trees green (pictures 5, 6) | PDF pictures, the video | Yes |
| A3 | **True cell gaps** (1 px, about 2 mm) and the **glass coat** of the first proposal: deep blue glass with fine lines (picture 10) | Everywhere | Yes |
| A4 | **Thin edge lines** on the buildings, as architects draw: grey on the white model, darker on ours | PDF pictures | Yes |
| A5 | **Rounded edges** on copings, slab edges and parapet tops (25 to 40 mm): real edges are never sharp, and a rounded edge catches the light | Everywhere | No |
| A6 | **A real sky photo for the reflections** (a free licence, to pick and check): the glass shows clouds, not a smooth gradient | Everywhere | No |
| A7 | **One picture style** for the whole PDF and the video: the same background, light, line weights, label style and brand colours | PDF, video | Partly |
| A8 | **An HD cover picture**, traced light by light (three.js path tracing): true soft light and reflections. On a phone it may take minutes: to time before promising it | PDF page 1 | No |

## 3. Pictures that explain

| # | Proposal | Where | Tried |
|---|---|---|---|
| B1 | **Callouts**: white pills with a leader line, a green dot for ours, a grey one for the rest, as on the sample site: "Table 1 · 6 panels", "Mumty · 2.4 m", "Water tank", "Neighbour · 12.8 m high". Only what matters, hidden when behind a wall (picture 6) | PDF pictures | Yes |
| B2 | **The sun's path**: the arcs of 21 Jun, 21 Mar and Sep, 21 Dec over the roof, the hours marked, the sun at the picture's time, N, E, S, W on a ring (picture 7) | PDF Sun page; a switch in the Sun tab | Yes |
| B3 | **The roof's sun map**: the share of the year's direct sun at panel height (2 m above the roof), yellow to purple, our tables outlined (picture 8). It shows why a table stands where it stands. From the shade engine; with 6.16's engine it is exact | A PDF page; a layer in the Sun tab | Yes |
| B4 | **Before and after**: the same view, the roof today and with the panels (picture 9) | PDF page 1 or the video's first seconds | Yes |
| B5 | **Shade at 9, 12 and 3 on one picture** (three shadows, three tints) | PDF Sun page | No |

The trials found two things for the build: the contact bands of 6.11 have no normals and turn black in the ambient
occlusion pass (first proposal, 3.4); callouts must be tested for what hides them (a raycast), or a label points at a
wall.

## 4. What it costs on a phone

| Item | Live view | Pictures and video |
|---|---|---|
| A1, A2, A4, B1, B4 | Not used (the live view is for working) | About the same time as now |
| A3 | Free | Free |
| A5 | A little more geometry | The same |
| A6 | One more picture in memory (about 1 MB) | The same |
| A8 | Not used | Minutes: to time |
| B2 | A switch, drawn only when on | Small |
| B3 | A layer, worked out once per layout (the sample roof: 1,986 points × 139 sun hours × 25 shade casters, 74 ms on this computer; under a second on a phone expected, to time) | The same |

## 5. Order

The first proposal's order stays (his "your plan of building 15,16 and 17 looks good"); this paper adds:

| Build | Adds |
|---|---|
| 6.15 | A3 (true gaps), A1, A2, A4 and B1 for the PDF pictures and the video, A7 for those pictures |
| 6.16 | B3 (the sun map, from the new shade engine) and B2 (the sun path) |
| 6.17 | B4, B5, A5, A6, and A8 if a phone can do it in time |

## 6. Questions for him

1. The studio model (A1, A2) for the 3D pictures of the PDF and the video, and the real ground kept for the shade pages
   (shadows on the ground and on the neighbours read there)?
2. Neighbours in white in those pictures: the customer still sees their windows and heights, not their colours. OK?
3. Before and after (B4) on page 1, or as a page of its own?
4. The sun map (B3): a page of its own in the PDF, after Sun and shade?

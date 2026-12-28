# The design PDF, the video, the messages

One of the current files of `docs/now/` (`CLAUDE.md` has the map). How it works **now**. The story: `docs/archive/handover/pdf.md`, `app-share.md`, `app-view.md`.

## What it is

From the Share tab an executive sends the customer a **design PDF** (A4, 11 to 13 pages, about 1.6 MB), a **video** of about 24 s, or the **design link** (`customer-page.md`),
with a ready message, into the customer's own WhatsApp chat. All three are made on the phone, without a network, from the plan and its results, and show the same roof and the same numbers.

## The design PDF (`www/js/doc.js`)

| Page | What it shows |
|---|---|
| Design summary | Customer, address, ST Green ID (the lead's code), date, who prepared it; a 3D picture; system size, panels, tilt and every direction the tables look, solar access, units a year*, the least and the greatest panel height; the structure; the shade of the year in one line; the link's code and QR code when the design has a link; the one credit line "SuryaX Solar Roof Planner, Developed by Shravan Chaudhary" |
| Project details | The table of the trade (size, structure, inverter location, payment, excess cable, overhang, offering), additional charges, the company's standing notes, the cable table. **What nobody typed is not printed** (7.0.0), nor cable lengths that are all 0; a charge of 0 is |
| Top view | A true plan straight down, north, a scale bar, the tables; where they look two ways, a line under their list with the panels of each and that each needs an MPPT input of its own |
| 3D views | From two more sides |
| Roof dimensions | Every wall inside its parapet, as it was typed (the walls of a cut are named inside the roof), **the diagonal of a slanted roof** from its front left corner to the rear right one (`PL.measured`), an upper floor inside its own parapet, the roof edge in words, each thing on the roof with its size and its distances. A wall is named by both, "Wall 3, rear", because the plan beside it carries the numbers; in the narrow columns "4 right: 300". **Every thing on the roof is in it**: copies in a row are one line ("AC unit 1 to 6", with the distance of each); what does not stand under the plan has a page of its own after it, Objects on the roof (`roofItems`, `listPages`) |
| Shading objects | What rises above our roof, by its side (Left neighbour): height, gap, side; more than ten on a page of their own, Surroundings. The height is that of the roof's edge, and what stands on it after it ("900, water tank 1,250"). The picture shows the whole base the model stands on |
| Structure layout plan | Columns named, frame span, bay spacing, distances to two walls, the diagonal; the steel of all tables first, then the dimensions, on the free side of each table: none under a civil block, also where tables stand back to back; the end of the area in use dashed, with the mm of the nearest block ("Dividing line" on a shared roof); no line crosses the number of another, the name of a column stands clear of them; a distance too short for its number has it beyond the wall (`beyond`); Civil block positions on pages of their own from 14 frames |
| Side view | One frame to scale with every height, its parts adding up to its length, a worker 1,727 mm (5 ft 8 in) under it; over it two pictures, each named by where it is taken from ("3D view from the front", "from the front, right", "from the left"): a neighbour that stands before the table is left out of the picture (its shadow stays), and the side is seen from as high as it takes to see the feet of the columns over our own parapet (`VW.between`, `SC.unseen`, `feet` in `VW.best`) |
| Structure colour coding | The steel by part, sections and lengths. Our house stands alone in its picture (`alone` in `SC.build` and `VW.best`), seen from where the columns are seen and nothing of the roof lies large before them (`VW.steelSeen`, `VW.crowd`) |
| Sun and shade | Three plans of 21 December, solar access, shaded panels, the shading loss and when of the day it falls, generation month by month*, design checks. The page is full: a line more runs past its foot (`build66` holds it) |
| Annual shade analysis | The chart of the year and what shades when |
| Electrical layout | Only when the plan has one |
| Notes and approval | Notes and what the customer arranges (a heading only over something), checks that found no room before; where there is room **what is approved** (picture, system size, structure, panel height, nearest civil block, overhang), so that the signed sheet carries the design; two boxes to sign, or the approval as it was given. **A document of a plan by phone has no boxes to sign** and says what it was drawn from |

- **Nothing of a draft or of a measurement still to come is in it** (27 Dec: "We make the design after measuring"). What is not measured stays with the team.
- **The line on the shade** (`R.clientLine`, one for the document, the message, the video and the customer page): "Shadow-free all year, 9 am to 3 pm", or in two sentences what is in shade in those hours, by what and when, and what the whole day takes: "Up to 4 of 8 panels
  partly shaded by the right neighbour, before 10:40 am, late October to early March. Over the whole day shade takes 7% of the year's units, most of it before 9 am, already counted". In a message no hours stand (`brief`): "... by the right neighbour. Shade takes 7% of the year's units, already counted". Two causes are named when the second takes a third of the first or more. `short` is for one
  line (the video, the page: "Up to 4 of 8 panels partly shaded, 9 am to 3 pm"), `whole` the second sentence alone; where nothing but the arrester's thin line is there, that is what it names. Before the annual analysis is there it says the days. The share is `R.lossOf`: the one
  number of the Sun tab, the Generation sheet and the document. (Until 28 Dec 2026 the 7% stood beside "2:50 pm to 3 pm", ten minutes that take 0.1%.)
- **While a table does not fit there is no document, no video and no message** (`A.canSend`, `solar-structure.md`).
- **Pictures never follow the screen**: drawn clean, at a size of their own, by the sun of 21 December (noon; the sun page 9, 12 and 3), from angles the app works out (`VW.best`, `CAM.frame`). Two documents of
  one plan have the same pictures: a finger test builds it twice. The light is gathered over up to 32 frames a picture, fewer on a slow phone.
- **Rendered once**: `docKey` is the fingerprint of all that goes in; the pages are kept on the phone until something changes. The PDF is written by a small writer of our own (one JPEG a page).
- "Dimensions from the site survey, tolerance ..." on page 5 stands only when nothing required is missing (`R.surveyed`). Page 5's tolerance line, the generation page, the annual analysis and the approval page can be switched in the company settings.
- **What the customer reads is the trade's language without the supplier's name**; the structure by coating and height.
- **A line ends between words, never between a number and its unit** (`words` in `doc.js`): "2 × 3", "2,400 mm", "Table 2" stay whole.

## The video (`www/js/video.js`, `VideoMaker.java`)

Portrait 720 × 960, 24 frames a second: round the roof (6 or 8 s), the structure (4 s), the sun of 21 December (8 s), the wiring when it is on (4 s), the last card (4 s). The page draws every frame (`SC.film`), the
phone's encoder writes the file: nothing is recorded from the screen, so a slow phone makes the same video, later. **Only the phone app makes it, and it is never uploaded.**
Music: **First Light**, our own piece, a part for each shot, cut to the beat (`design/music/README.md`); others or none in the company settings. A video is made again when the plan or `MAKE` changed.

## Sending (`www/js/share.js`, `engine/report.js`)

- **Everything goes to the customer's own WhatsApp chat** when the plan has his number (`H.chat`, `waNumber`; WhatsApp or WhatsApp Business, the last choice kept): **the message first, because it makes the chat**
  (`wa.me/<number>?text=`), then the PDF, then the video, each one opening of WhatsApp; back in the app the next step starts by itself. Without a number or WhatsApp: the phone's share sheet.
- **WhatsApp keeps a text on a video and drops it on a document**: so a PDF is always shared without a text and the message is a step of its own. The number a file carries (`jid`) is an entry WhatsApp does not document
  (it asks for the contact when it does not know the number). A run of steps is kept for 15 minutes across a restart (`share.run`, `share.next`).
- **The message** is made by `R.shareText(plan, S, res, year, { kind })` (`pdf`, `both`, `video`, `link`, revised): greeting, headline, what is attached, one line on shade, the executive's name and number, the company. It says nothing of drafts.
- The file goes to the phone's folder too (`Documents/SuryaX/PDF`, `/Videos`; `Plans` holds every plan as a file). That folder outlives the app; plans in it are offered after a new installation (`backup.js`).
- A plan's files leave with the plan; all of them from the phone settings.

## The code

| What | Where |
|---|---|
| The pages, the pictures' order, the PDF writer, the preview | `www/js/doc.js` (`RP.doc`) |
| Angles | `www/js/views.js` (`VW.best`, `VW.watch`, `personSpot`), `camera.js` (`frame`) |
| A picture or a film off the screen | `SC.shot`, `SC.film` in `www/js/scene.js` |
| Texts of results and messages | `www/js/engine/report.js` |
| The video, its music, its sheet | `www/js/video.js`; Android: `VideoMaker.java`, `SoundTrack.java` |
| Share tab, plan menu, chats | `www/js/share.js`; Android: `MainActivity.java`, `ShareProvider.java` |
| The folder on the phone | `www/js/backup.js`; Android: `BackupFolder.java` |

## Why it is so

- Its content is the document customers know from the market leader, in our own design: every view, to scale, with the shade shown.
- "lets not squeeze the shade photo page" (9 Dec): the plans of the sun page are always full size; what finds no room goes to the last page.
- The form of the message (a headline, a line a fact with its sign, whom to call, the team): the examples he pasted on 24 Dec. "it's not opening the chat of the number put in for the plan" (24 Dec): everything goes to that chat.
- The first document says 21 December has the longest shadows; the **result line is of the whole year** (`sun-shade.md`).

## Traps

- A label that fits on this computer may not fit on the build machine or the phone: text is measured (`fitText`, `linesOf`) and never cut in the middle of a number; in a table a text wider than its cell is set smaller (`grid`).
- The worker moves from picture to picture and the light of the sky is counted once: he is left out of that count (`noocc`), or his soft shade stays on the floor where he had stood.
- `marks` on a page object are for the tests: they say what was drawn (tolerance, tops, block, months, year).
- A picture taken while the view is moving must wait: `shotSize` keeps a resize away from it.
- A shared address must be spelled the way Android decodes it: "+" is not a space (build 159).
- The WebView's `toDataURL` of a big canvas costs memory: one page at a time, released before the next.

## How to test it

Finger flows `more`, `build610`, `build6160`, `build6181`, `build6190` (messages and chats), `phone` (encoder, folder, shares against a stand-in phone); `tools/dev/tests.sh test/share159.test.js test/qr200.test.js`. By eye:
`index.html?demo=1&sheet=doc` (`&example=<name>` for another roof), the emulator's pictures `27-doc.png`, `31-video.png` on the branch `shots-next`. After a change of `scene.js`, `views.js` or `look/`: page 1, the side view and the sun page of three examples.

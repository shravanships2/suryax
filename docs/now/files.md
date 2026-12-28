# Every file of the code, in a line

One of the current files of `docs/now/` (`CLAUDE.md` has the map). A new file is a new row here. How a thing works is in the file of its area.

**How the code is made.** Plain JavaScript in the browser, no build step, no framework: each file is a function that hangs its part on one global, `RP` (`RP.plan`, `RP.solarui`). The order of the files is their list in `www/index.html`
(`<template id="later">`); `www/design.html` and `test/ui/selftest.html` have their own lists. `www/js/engine/` never touches the page: it runs in node, in the app and on the customer's page alike. Lengths are whole millimetres, angles degrees,
x to the right along the front, y to the rear, z up; in the 3D view metres. `A` is `RP.app`, `S` or `A.S` the settings, `res` the worked-out plan (`RP.report.evaluate`), `W` its world (`RP.plan.world`), `w` one thing in it.

## The app

| File | What | Area |
|---|---|---|
| `index.html`, `js/main.js` | The one page; the start, the phone's Back, pages opened for a check (`&sheet=`, `&tab=` ...) | `release.md` |
| `js/app.js` | The state, every change with Undo, opening and saving, tabs, the bar of the view, the modes of the view (`RP.modes`), settings and their moving on | all |
| `js/adding.js`, `css/adding.css` | The three steps of building, adding and placing | `building.md` |
| `js/build.js`, `js/edit.js`, `js/draw.js` | The cards of a thing; fingers on the model; an outline drawn | `building.md` |
| `js/full.js`, `css/full.css` | Full view | `building.md` |
| `js/picture.js`, `js/tools.js` | Satellite image and tracing; compass, sun and camera as measuring tools | `building.md` |
| `js/solarui.js` | The Solar tab | `solar-structure.md` |
| `js/structui.js`, `js/structart.js`, `js/kitui.js` | Structure types and their drawings; panel models and inverters | `solar-structure.md`, `settings.md` |
| `js/sunui.js`, `js/sunmap.js` | The Sun tab; the Irradiance map and the sun's path on the view | `sun-shade.md` |
| `js/share.js` | The Share tab, the message, a plan's menu and sheets | `pdf-video.md` |
| `js/settings.js`, `js/company.js`, `css/settings.css` | Company, Plan and Phone settings; the company's copy on the phone, its way to Arka and back | `settings.md` |
| `js/card.js` | The one order of every card: head, Size, Position, Height, Options, Appearance, More | `building.md` |
| `js/doc.js`, `js/video.js`, `audio/` | The design document; the video and its music | `pdf-video.md` |
| `js/linkui.js` | The design link in the app: making, sending, Preview, the answers of customers | `customer-page.md` |
| `js/elecui.js` | The Electrical layout | `electrical.md` |
| `js/arka.js`, `js/config.js`, `js/testapp.js` | Arka; its address (empty here, written by the build); SuryaX Test | `arka.md` |
| `js/home.js`, `js/open.js`, `js/skyline.js`, `js/name.js` | Home, the opening, the rooftops, the name SuryaX as it is drawn (**made by `tools/name.mjs`**; `img/suryax.svg`) | `home.md` |
| `js/motion.js`, `js/mini.js`, `css/motion.css` | Movement; the small house of work in progress | `home.md` |
| `js/trainui.js` | Training | `home.md` |
| `js/backup.js`, `js/store.js` | The folder on the phone; the app's own storage | `home.md` |
| `js/ui.js`, `css/base.css`, `css/app.css` | Sheets, lists, the number pad; the look of the screens | all |
| `js/icons.js` | The icons, **made by `tools/icons.mjs`, not edited by hand** | `words.md` |
| `js/engine/words.js` | The words of the app: what each replaces, and the local words the search takes. Read by the search, the test and `words.md` | `words.md` |
| `js/thumbs.js`, `img/kinds/` | The picture of each kind of object and of the four roof types, **made by `tools/kinds` with Blender from the app's own models**; one that is missing is drawn by the app | `building.md` |

## The 3D view

| File | What |
|---|---|
| `js/scene.js` | Builds the site from the plan: every kind of thing, the tables with their steel, the labels' places, picking |
| `js/camera.js`, `js/views.js` | Gestures and framing; the best angle on the roof, what stands in the way |
| `js/look/*.js` | Colours, finish, light, sky, shadows, steel, doors, ground (`look-3d.md`) |
| `js/appear.js`, `css/appear.css`, `img/looks/` | House appearance |
| `js/models.js` | Models of objects added from 7.0 on |
| `js/vendor/` | three.js r170 |

## The engine (`js/engine/`)

| File | What |
|---|---|
| `units.js`, `geo.js` | Lengths and their words; flat geometry |
| `plan.js` | Blocks: kinds, stacking, walls, parapets, slopes, distances, does a thing fit; `SETTINGS` |
| `shapefit.js` | An outline from what a tape gives, and back: the numbers an L or a slanted roof was measured by, one of them changed |
| `kit.js`, `profiles.js`, `types.js` | The kit, the steel sections, structure types |
| `solar.js`, `layout.js` | A table on its roof and its fit; auto layout |
| `sun.js`, `shade.js`, `cities.js` | The sun, the shade, the cities |
| `report.js` | Everything the screens show of a plan: numbers, words, issues, pending measurements, the message |
| `la.js`, `equip.js`, `elec.js` | Lightning arrester, inverters, Electrical layout |
| `link.js`, `qr.js` | The design as the customer's page gets it; the QR code |
| `looks.js` | Styles, paints, windows as data |
| `greet.js`, `training.js`, `training-data.js`, `examples.js` | The greeting; the sample plans and their numbers (**made by `tools/training.mjs`**); the plans of the checks |

## The customer's page

`www/design.html`, `css/design.css`, `js/page/page.js` (loading, scroll), `stage.js` (the roof and its camera), `story.js` (the parts and their words), `answer.js` (approval, change requested): `customer-page.md`.

## Android (`android/`)

`MainActivity.java` (the page, camera, files, sharing, the phone's bars), `VideoMaker.java` and `SoundTrack.java` (frames and sound to MP4), `BackupFolder.java` (Documents/SuryaX), `ShareProvider.java`, `ShareChosen.java`. No libraries. Two flavours, `live` and `next`:
`release.md`.

## Tools and tests

| File | What |
|---|---|
| `tools/build.mjs`, `tools/opens.sh`, `tools/emulator-check.sh`, `tools/screens.txt` | The build, the gate, the emulator's pictures and their list |
| `tools/web-page.mjs`, `web-sample.cjs`, `web-preview.mjs` | The customer's page for the web; its sample; a preview that is not on the web |
| `tools/training.mjs`, `icons.mjs`, `name.mjs` | Files of the app that are made |
| `tools/kinds/` | The pictures of the objects: `export.cjs` writes the models as the app builds them, `render.py` renders them in Blender. A model that changed: both again, for that kind |
| `tools/dev/` | `tests.sh`, `fingers.sh`, `ci.sh`, `hand.cjs` (the app worked by hand), `monkey.cjs` (random taps on old plans), `process*.cjs` (taps and stops counted), `screens360.cjs` (every screen at 360 px, measured), `texts.cjs` (every text of the code), `words-doc.mjs` (the word list into `words.md`), `open-speed.cjs`, `motion-speed.cjs`, `opening-film.cjs` (how long things take, frame by frame), `design-of.cjs` (a design from a plan), `check/` (the shade counted from outside) |
| `tools/look/` | Checks of the picture: sizes, sun, shadows, flicker, cost, Blender beside it (`bench/README.md`) |
| `test/*.test.js`, `test/fixtures/` | The engine's tests; plans and designs of older versions that must keep opening |
| `test/ui/fingers.cjs`, `test/ui/flows/` | The app worked by a finger; a new flow is a file in `flows` |
| `design/` | The company's logo, the app icon, the music as code |

## Traps that are not of one area

- **A new script** goes into every list: `index.html` (in `later`, in its order), `design.html` when the customer's page needs it, `selftest.html`, `tools/web-page.mjs` finds it by itself.
- **The app runs in a WebView that may be years old**: no syntax newer than what is there already without a look at the oldest phone of the team.
- Files that are made (`icons.js`, `name.js`, `training-data.js`) are changed in their tool.
- `localStorage` can be full or closed: every use stands in `try`.
- A sheet is closed by the phone's Back through `RP.ui`: a screen of one's own that does not go through it leaves the app at the first Back.
- What a finger test finds by a text breaks when the text changes: find by `data-` where there is one.
- A repository that is public: look at a picture before it is committed; a screenshot can carry a customer.

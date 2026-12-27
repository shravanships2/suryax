# SuryaX handover: section 13 (2 of 2), traps met from 6.17.1

Part of the handover in `docs/handover/`. `CLAUDE.md` is read first and holds the map of all the files and how
to keep them. Kept in the STG project as `claude/roof-planner-handover-traps-2.md`. It goes on from `traps.md`
(to 6.17.0). **Full (50 KB): the next trap starts `traps-3.md`.**

## 13. Traps met (continued)

### 6.17.1: the words and the icons

- **The words test reads only texts with a space in them** (a string without one is a key, a class or a selector far
  more often than a label). A label of one word ("Copy", "Turn", "Faces") is not read by it: those were read by hand
  (the groups "Short texts" and "Actions on an object or a table" of `changes-6.17.1.txt`), and the second test
  checks that the named terms are on the screens. A new one-word label is checked by eye against `files-words.md`.
- **An entry of `changes-6.17.1.txt` holds the final text.** An entry that changes the result of an earlier entry
  reports "not found" on a fresh source: change the earlier entry's `+` line instead. `apply.cjs check` on a copy of
  the source of 6.17.0 (`git archive 3b848b8 www/js`) must say 0 not found.
- **A kind's label is part of messages.** `engine/solar.js` built "on the keep free area" from the kind's label and
  the word "area"; with the label "Keep-out area" that read "Keep-out area area". After a label changes, search the
  code for the places that add a word to it.
- **The finger suite must run on a copy** (`tar --exclude=.git -cf - . | tar -xf - -C /tmp/snap`, then
  `node test/ui/fingers.cjs` there): it reads the files for 25 minutes, and an edit in the repository meanwhile makes
  flows fail for no fault of the build. `rsync` is not installed here.
- **A render target is not the screen.** `SC.thumbOf` renders into a target and reads the pixels back: they are
  linear and premultiplied, not tone mapped. It converts to sRGB and divides by alpha itself; without that the
  pictures come out dark with grey edges. The renderer's state is put back after it (the render target, the clear
  colour, `shadowMap.autoUpdate`, which is off while it draws): the view on the screen and its shadows are not
  touched.
- **Material Symbols paths may start with a small `m`** (a relative move). A check of the paths takes `[Mm]`.
- **The view's bar is wider than the round buttons were.** `handle()` in `edit.js` keeps a handle clear of the
  view's controls by fixed margins; the bar's rectangle is read from the page there. Anything new on the view's
  edge needs the same care, or a handle lands under it and cannot be touched.
- **An icon in a picture's place is drawn at half the box**; a kind without a picture (proposed and existing panels)
  at 0.62 of it, or it looks small beside the pictures.
- **`sed -n "${n}p"` with an empty `n` prints the whole file** (the finger tests are 1.1 MB): guard the variable.
- **`date -u` and `ls -l` differ by 5 h 30 min here** (the files show Indian time). A run's length is taken from one
  clock.
- **The workspace can restart in the middle of a run**: the files stay, every background process ends (the local
  server on port 8771, a finger suite). After a restart: `git status`, start the server again, and run again what
  was running.
- **A text that fits here by a hair is cut on the build machine.** Chrome there draws the same font 1 to 2 px wider
  on a line of fifteen characters: build 145 failed on the three sizes under Standard size and was not released. A
  text that must not be cut is made to fit by the code (`fitLabels` shrinks a choice's label and its small line),
  not measured once to fit. To find such a place before the build machine does: `/tmp/b171/narrow.cjs` opened the
  card at 360, 340 and 320 px and printed which lines are cut.
- **The release waits for the finger job.** A failed check there means no release and no build number used up for
  him: the next push builds with the next number (146 for 6.17.1), and the handover's build number is corrected in
  that push.
- **`apply.cjs md` writes both tables together and splits them by size**: when the list grows, a group may move from
  one file to the other. Both files are committed together.

### 6.17.2: Models 1

- **`add()` in `blockGroup` replaces a mesh's `userData`** with the block's kind and id. A flag on a mesh
  (`soft`, `leaves`, `tubes`) is set on what `add()` returns, never before it.
- **`merge()` takes geometries without an index and without uv.** `rod(a, b, r, sides)` (a round bar between two
  points of the scene) and `plainGeo(g)` make them. `mergeUV()` keeps the uv, but counts wrong for a geometry with
  an index: give it `g.toNonIndexed()`.
- **`finish()` draws edge lines on every mesh whose geometry is not of a curved type**, and a merged geometry is a
  plain one: a bundle of thin round bars would get a line along every facet. Such a mesh carries
  `userData.soft = true`. (`userData.look` also leaves a mesh out of look A's white: not for an object's parts.)
- **`renderer.info` after a frame may be another render's** (a picture of `RP.thumbs`, the gathered light): the
  cost of a scene is counted from its meshes, as the flow `build6172` does.
- **`.sw` is the switch.** A new class name is searched in `base.css` and `app.css` before it is used (the colour
  swatch is `.it.swatch`).
- **The line-up plans of `docs/prototypes/solar-library/lineup.js` were written for 6.16**: the layout of 6.17.0
  lays tables over them. Take the tables off after opening (`q.tables = q.tables.filter((t) => t.ours === false);
  q.solar.sets = []`, with `keepPanels`).
- **`/tmp/b172/run.cjs`** took the pictures of the models from fixed cameras (the line-up roof, the four trees, the
  street of the sample site), with `FAST=1` for 3D quality Fast and `PRE=` for a change to the plan first. Write it
  again from `docs/prototypes/models/run.cjs` if `/tmp` is empty.
- **A road's quad may look down.** The corners are set along the wall and out from it; whether that winds upward
  depends on the wall. `roadGroup` turns a face round when its normal points down.
- **A job with `if: always()` is not ended by a newer push.** The emulator job had it: build 145's ran on for an
  hour after its finger job had failed, and the next build waited in the queue behind it until the run was ended
  by hand (`gh api -X POST repos/shravanships2/suryax/actions/runs/<id>/force-cancel`; a plain `cancel` does not end
  such a job). The job's condition is `!cancelled() && ...` now.
- **The emulator's check closes the app after each picture.** What the app does in the background after a plan
  opens runs again on every one of its 71 screens. The pictures of the kinds were kept only after the last one was
  drawn, so on the emulator (no graphics chip, the app closed after a few seconds) they were drawn again on every
  screen and the job took an hour in place of 37 minutes. They are kept every 1.5 s while they are drawn now, with
  a pause of 120 ms after each. Its log is `phone-log.txt` on the branch `shots`.
- **The links of `tools/screens.txt` take only the signs the phone app lets through** (`[A-Za-z0-9_.?=&%-]`, an
  engine test checks it): a comma is written `%2C`, a colon `%3A`.

## 6.17.3: Training

- **`git rm` stages the removal at once.** While the build before is not committed yet, a commit by explicit paths
  still takes it along: `git reset -q HEAD <file>` first (6.17.2 was committed while `guide.js` was already removed
  for 6.17.3; with it, the page of 6.17.2 would have loaded a file that was not there).
- **The design document is not a sheet.** `RP.ui.back()` closes sheets only; a check or a script that opens the
  document closes it with `RP.doc.close()`, or every picture after it shows the document.
- **A plan built by code gets its ids from a counter that runs through the session** (`PL.newId`). The tables kept
  in `training-data.js` name their roof by its id, so `training.js` numbers the blocks again from one (`sb1`...) on
  every build of a plan.
- **A plan's picture fitted to its blocks is mostly wall.** `SC.thumbOf` fits the camera to the box of what it is
  asked to fit; with the house from the ground up the roof is a third of the picture. `fromY` (mm) cuts the box off
  below the roof.
- **`.kv .k` takes the row's width (`flex: 1`)**, so a long value wraps early. In the brief the label of a row that
  is not a button gives it up (`.tr-brief div.kv .k`); a button row keeps it, or its arrow moves beside the text.
- **A drawing's label is a text of the app.** The words test reads every string with a space in `trainui.js`, the
  labels of the drawings too ("stand in the middle", "distance d, typed" failed it).
- **The cards' numbers depend on the engine and on the defaults.** After a change to the layout, the shade, the
  default panel, the structure types or the column spacing: `node tools/training.mjs`, then `node tools/training.mjs
  md` if a number of the reading copy changed. The engine test says so when it is forgotten.
- **A flow that opened How to use by a menu row** (`data-m="How to use"`, `"Sample site"`) is moved to Training; a
  flow that only needed the plan of an example opens it by its link (`demo=1&example=<id>`), saved as the plan
  `demo`, not unsaved as before.
- **A foreground command of this session is moved to the background after 120 s** (a `sleep 240` at its end did
  it). The run goes on; a second copy must not be started beside it. Long runs are started in the background with
  their output in a file, and read later.

## 6.17.4: the larger 3D view and the measurement run

- **A fit function may turn the view.** `VW.best` picks the angle from which the roof is seen best for the window it
  is given: asked again for a taller window it chose another side, and the view turned when the tray was lowered.
  A fit that is made again for a new window takes the direction the view has (`make(keep)`, `VW.kept`, `fitPose` with
  `yaw` and `pitch`). Any new fit function given to `CAM.go(..., { make })` must take `keep` the same way.
- **`CAM.busy()` means a finger is on the view, not that the view is gliding.** What must act on the place where a
  glide ends looks again after it (`dimFrame` looks once more after 480 ms).
- **A sheet's backdrop closes the sheet on a touch outside** (`sheet()`, unless `modal`). The pad now leaves the whole
  3D view in sight, so a touch on the model would have ended a run: a pad of a run is `modal`.
- **Whatever closes a pad of a run without keeping its number must say so** (`kept = true` before `api.close()`), or
  closing ends the run: a chip of the pad (G+3) ended it until the chip set it. The same for a tool opened from the
  pad: the height tool, the compass and the facing by the sun now take `onCancel`.
- **`blockHandles` returns early for a locked house**, before what comes after it: the check for a dimension on the
  model stands above that line.
- **A check script that presses "the main button" of a sheet pressed "Use the phone's compass"** on the direction
  sheet and the run seemed to stop there. In a run the key to pass a sheet that is no pad is `[data-act="skip"]`.
- **The picture cannot be held still at every depth when the window changes**: the camera's angle of view is fixed
  (45° up and down), so a taller window either enlarges everything (the camera left alone) or changes the
  perspective (the camera moved back). It is held at the depth of what the view looks at (open point 457).
- **A newer push ends the emulator job of the build before it, and the job still pushes the pictures it has**
  (6.17.2: 50 of 67). A build's pictures are whole only when no push follows within about 70 minutes.
- **To see the instant before an ease in a check**, `requestAnimationFrame` is replaced by a function that does
  nothing for that one call (`build6174`); the page is slow enough here that 30 ms after a tap the ease is far along.
- **Build 149 was not released: the second text that fitted here and was cut on the build machine** (after build
  145). The name on the Next key of a run ("Gap from Neighbour 2 to the house") took exactly its three lines on a
  phone of 360 px here and a fourth there. It has four lines now and `fitNext` in `ui.js` makes it smaller until it
  fits. **Before a push, every text a check measures for a cut is tried with its letters drawn wider**
  (`letter-spacing` of 0.3 to 1.2 px on it in a scratch script): a text that only just fits here does not fit there.
  A check on a cut names the text and what was measured in its detail, so the build machine's log says which.

## 6.17.5: Home by today's visits

- **Home is drawn again with every sync** (`K.changed`): what it asks Arka for is asked once a minute at most and kept
  in memory between (`visitsGot` in `app.js`), or every saved plan would cost a call.
- **A list drawn from the phone's copy while the network is asked must not say Offline**: the kept list is drawn
  quiet when the phone is online, and Arka's answer takes its place.
- **A mark the phone keeps on a plan must stay out of what Arka gets** (`bodyOf` in `arka.js`), or it is a change of
  the plan: a new version there with every share. The check counts the saves the fake Arka received.
- **"Changed since" is told by the plan's own stamp, not by a clock**: `shared.of` is the plan's `updated` at the
  share; a save does not touch `updated`, a change does, and Undo back to the shared state has the old stamp again.
- **The head of a group on Home carries a count in a second span**: a check that reads a head reads its first span.
- **The emulator's build opens on the login screen**: Home with visits is pictured by the finger flow on the fake
  Arka (`FINGERS_SHOTS=<folder>`), not by the emulator.
- **A check of an older flow that reads a whole list reads a new group with it**: App settings' groups were read in
  two flows (`build6142`, `rest`); the second was found only by the whole suite. After a change to a screen, search
  the checks for its selectors (`grep -n "sheet.in .lbl" test/ui/fingers.cjs`), then run the whole suite.


## 6.18.0

- **A name is part of a plan's copy of its type.** `toKit` writes the type's name into `kit.label`, `kit.type.name`
  and each `kit.sets[...].label`, and `sameKit` compared the whole copy: a new rule of naming would have told every
  plan that its type was changed in App settings. `strip` leaves the names out. A new field of `kit.type` needs the
  same care.
- **A plan's copy is never rewritten for a new rule**: the name is read from the copy (`kitInfo`), which knows the
  old generated name by its tail (the column's depth and the coating's short).
- **A test that changes a column of a type changes its name** since 6.18.0: `fromFile` gave no "(from file)" name
  because the changed type no longer had the name of the type in the file.
- **`tagSprite` keeps its texture and material in `elTagRes`, and `elecBuild` disposes that list** on every build,
  after the tables are built: a tag made for a table must go into a list of its own (`exRes`).
- **A sprite with `sizeAttenuation: false` keeps its size on the screen only under a perspective camera.** Under the
  plan's camera its scale is in metres: `draw()` sets it from the height of the view (`flatV.half`).
- **The finger suite prints nothing until it ends**, and a flow that opens App settings sheets from a plan needs
  `shut()` before the next sheet is opened from the tray.

## 6.18.1

- **The 3D drawing does not exist on Home until a plan has been opened**: `RP.scene.ok` is false and `thumbOf` gives
  nothing. A picture wanted on Home starts it (`A.sceneStart()`).
- **A plan opened and left is saved with the summary of that day**: a check that counts Draft and Ready on Home
  after opening a plan made up for it finds other counts.
- **A style read back is not the string that was set**: `width = '25.0%'` reads `25%`.
- **The greeting's day goes by the phone's clock, Sun today by the place's**: a check run in another time zone
  compares each with its own.
- **The cover of the opening takes no tap** (`pointer-events: none`) and a tap anywhere ends the opening: a check
  that taps right after the page loads still reaches its button.
- **Work on the next version must not begin in the tree a release is made from.** 6.18.1 was begun while 6.18.0's
  suite ran; the release was then made from the tested copy in a worktree of its own (`git worktree add --detach`,
  the copy laid over it, the commit pushed as `HEAD:main`), and the working tree moved onto it with a mixed reset.
- **A regulation is read to its first sub-regulation before a rule is coded from it (6.18.2).** The first code let
  a table stand under a low voltage line with 2.5 m above it: the 2.5 m of regulation 62 (2) are for a line over
  a building that stands already, and 62 (1) says no building is built under an existing line. Found only because
  the source was fetched again for its address. A number from a law goes into the app with its sentence read whole,
  and into the handover with the address it was read at (never an address written from memory).
- **A comment after a statement in the middle of a one-line loop cuts the rest of the line off** (`doc.js`, 6.18.2:
  `note(...);   // ...` inside `for (...) { ...; note(...); if (big) note(...) }`): the file no longer parsed, and
  no engine test loads `doc.js`. `for f in www/js/*.js www/js/engine/*.js; do node --check "$f"; done` after edits
  made by a script; the finger tests would have found it 25 minutes later.
- **A table that is not locked is laid out again when it stops fitting** (`A.change`, since 6.17.0): a check that
  wants to see a refusal ("does not fit") locks the tables first (`t.locked = true`), or it sees the table moved
  away and "ok".
- **`B.add(kind)` puts a thing on what is under the middle of the view**: after a room is added, the next things
  land on that room, shrunk to fit it. A check gives `{ at, on }`.
- **An object with keys that look like whole numbers lists them first** (`PL.LINES`: '11', '33', '66', '132', then
  'lt'): an order that is shown is an array of its own (`PL.LINE_KEYS`).
- **A mark of the working view is made by `blockGroup`, which the pictures of the kinds call too**: `thumbOf` takes
  the marks its own blocks made out of the list and out of the picture.
- **The sample site has a building against each side wall**: a thing in the middle of its roof is nearest to a wall
  where On a wall face is not offered; a check moves the thing to the front wall first.
- **Build 154 was not released: two checks failed on the build machine only.** (1) A tap on a handle did nothing
  while the pictures of the kinds were still being made: the check asks for a handle's place, which returns when a
  picture has just been drawn; the next picture begins 136 ms later, and on the build machine the finger's lift
  came after that, so the touch lasted a whole picture and read as a hold. Here the pictures are done long before
  that check; with ten more kinds they were not, there. Not reproduced here, even with every picture slowed down:
  **what the build machine's log says is all there is to go by, so read which check, of which flow, at what point
  of the session.** The fix is in the app (`TH.quiet`), not in the check. (2) **A thin thing's picture is fainter in
  the build machine's browser** (Chromium 141 there, a newer one here): the mast's picture had 4.5% drawn here and
  1% there, where the check wants 2%; a pole has 2.6% and 2%. A new kind's picture should have 6% or more here
  (measured as the check does: a 42 px copy, the points with more than 40 of 255).
- **Build 155 was not released either: with the pictures waiting for touches, they were drawn later in each flow and
  met other timed checks on the build machine** (Training's sheet read 500 ms after it was opened; the camera read
  after the tray was raised). Neither showed here, not even with the page slowed three times (`FINGERS_SLOW=3`
  slows the script, not the drawing). **The cause was in the tests: each flow is a fresh session and drew all 39
  pictures again.** Since build 156 `fingers.cjs` makes them once before the flows (`warmThumbs`) and puts them into
  each session's store with an init script; `build6171`, which checks their making, starts without them
  (`UNSEEDED`). A new store the app fills in the background (a plan's pictures on Home, the sample plans' pictures)
  may need the same.
- **Build 156 was not released either, and this time the cause was found and shown here.** With the pictures out of
  the flows only the flow of the tray (`build6174`) failed on the build machine: "a tap raises it again: the view
  and the camera are where they were" read the camera 750 ms after the tap and found it at the start of its ease.
  **On the build machine a frame of a gliding view takes most of a second**, so an ease of 420 ms has its first
  step at once and its last one after the read. Until 6.18.1 the pictures of the kinds, drawn in the background,
  held the check itself up, and it passed. **`FINGERS_FRAME=800 node test/ui/fingers.cjs build6174`** (every frame
  of a glide takes 800 ms more) fails here with the same numbers as there; with `still()` waiting for the view to
  settle (not gliding, no finger, the camera, the view and the tray the same three times running) it passes.
  `FINGERS_RESIZE=900` (the page held after the view changed its size) and `FINGERS_SLOW=3` did not show it. A new
  check that reads the camera after a move waits the same way, never for a time.
  The whole suite run with `FINGERS_FRAME=800` showed two more checks of the same kind, which the build machine had
  not failed yet: the tag of existing panels read 1.6 s after Plan was tapped (`build6180`), and a pad read 500 ms
  after its cell was tapped (`build66`). Both wait for their state now. Everything else passed under it.
  **Build 157 passed on the build machine and was released**: 862 checks, every flow at its first try, 2,028 s of
  flows (here 862 at the first try, 1,674 s).
- **The emulator's pictures are looked at for every build, each of them, not only the new screens.** Since 6.17.1
  (objects by their picture) the emulator's picture of the Add sheet (`06-add.png` on the branch `shots`) showed
  objects with other objects behind them: a tank on a stand over a balcony, a dish over a tin shed. It was first seen
  on 23 Dec, in the pictures of 6.18.2 (a vent pipe and an antenna mast over a desert cooler), eight builds later.
  The finger tests could not see it: "every picture is drawn" counts the points drawn, and the browsers here and on
  the build machine draw the pictures right.
- **On the emulator a clear empties one sample of four of a multisampled half-float picture** (Android 14 image,
  WebView Chrome 113, "Android Emulator OpenGL ES Translator (Google SwiftShader)"). Measured in the emulator's
  picture: the dark slats of the cooler are 49 of 255 in its own picture and 101 where they are left behind a vent
  pipe, on a white tile: (255 - 101) / (255 - 49) = 0.75, three samples of four kept, and the same two pictures
  later. The depth is emptied whole (the new object is drawn whole over what is left). A drawn quad writes every
  sample: `SC.thumbOf` empties the picture with one (build 158). **A picture that must start empty is emptied by a
  drawing wherever it is multisampled**; the light gathered over many frames uses plain pictures (not multisampled)
  and showed nothing of the kind.
- **After `renderer.readRenderTargetPixels` of the picture that is being drawn into, three.js leaves the picture's
  resolved copy as the place drawn into, not its multisampled one** (it "restores" `__webglFramebuffer`). What is
  drawn next goes into the copy and is then overwritten by the resolve of the multisampled picture, which still
  holds the old drawing: a clear or a drawing after a read seems to do nothing. `renderer.setRenderTarget(rt)` again
  after the read puts it right (`left()` in `SC.thumbOf`'s check; the first version of that check read 15,297 points
  left after every step, here, for this reason).
- **Two drawings of the same code give the same outline of a picture but not the same picture**: the textures of
  plaster and tiles are made with random numbers. To compare the pictures of two versions, compare the alpha of
  each (`docs/prototypes/pictures/pics.cjs` and `compare.cjs`: the count of points drawn and a hash of the alpha,
  with the mean colour within 2 of 255). A tree's leaves depend on what was drawn before it in the session.
- **Build 158 on the emulator, as its own check says it** (`app-messages.txt` on the branch `shots`):
  `ROOFAPP thumbprobe {"points":28224,"before":15114,"clear":15087,"plain":15087,"quad":0}`. A clear leaves 15,087
  of the 15,114 points of the picture before, with the state as it was left and with a plain state alike; the quad
  leaves none. Here and in the build machine's browser: clear 0, plain 0, quad 0. The emulator's Add sheet shows each
  object alone (`06-add.png`), the tiles of `71-objects.png` too. Build 158 passed the build machine with 863 checks,
  every flow at its first try (2,037 s of flows).
- **WhatsApp sends several files in one share only without a text.** `ACTION_SEND_MULTIPLE` with the PDF and the
  video (type `*/*`) and `EXTRA_TEXT`: WhatsApp sent the text alone (his report of 24 Dec; the same is reported for
  several audio files shared with a caption from another app). One file with a text goes with it as its caption.
  The app never shares several files with a text any more: the PDF with the message, then the video.
- **The share cannot be tried here or on the build machine**: no WhatsApp on the emulator, and the fake phone of the
  finger tests only records what the page asks for. What `MainActivity` does with it is read, not run. The Java is
  at least parsed here: `javac` (JDK 21 is installed) on the changed files gives only "package android... does not
  exist" and "cannot find symbol"; any other kind of error is a mistake in the file (the Android classes cannot be
  fetched: the Java registry is not allowed in this session).
- **Words that touch are not words that are cut.** The check "no label is cut at 360 px" passed while the chips of
  View layers had less than no room and two heads of the Solar tab's table met. Room is measured as the eye sees it:
  from the rectangle of the words (a `Range` over the element's content) to the element's edge, and from the words
  of one cell to the words of the next (`words()` in the flow `build6171`). **His phone is 360 px wide** (his
  picture of 24 Dec, by the height of a chip): pictures of a screen for him are taken at 360.
- **`A.change` with the value a field has already changes nothing** (no new stamp): a test that needs a changed
  plan must change something (the sample site's address is "Kamla Nagar, Agra" already).
- **`node --check` passes a name that is not in scope.** `doc.js` and `video.js` take `h, ic, sheet, toast` (and
  `pick`) from `RP.ui`, not `icon`: a row written with `icon(...)` there stops the sheet when it opens, and no
  check of the syntax says so. A new sheet is opened once in the browser before the tests are run (the Share sheet
  needs a video: `RP.video.can = () => true` in the page, the Video sheet also `RP.video.ensure` giving a video).
- **A test that lists the parts of App settings fails on a part more** (`build6142`, `rest`): a new part is three
  failed checks in a run of 28 minutes. The contact of the message was such a part for an hour; it is now three
  fields of Company.
- **The build machine draws text wider than this session and than a phone: full hinting.** Build 159 failed there
  on one check and was not released: the room of the label "solar access" in the Solar tab's strip at 360 px, 9.2 px
  here and 2.8 px there (the words 66.6 px wide here, 72.9 there, at 11.5 px; "panels" 35.1 and 38.5). The same
  numbers come here with the browser started with `--font-render-hinting=full`: **`FINGERS_HINT=full` in front of
  the finger tests** (and in a script of one's own, the same argument). A new check of the room of words, and any
  screen changed at 360 px, is run here both ways before the push. Build 160: the strip's fourth column takes 5 px
  from the first and the third, and the check measures to the edge of the cell (what the eye sees), with 12 px
  asked where 15.9 is the least on the build machine. The gap between the heads of the Solar tab's table cannot
  fall under its `column-gap` of 6 px: a column of a grid grows to its words.
- **A build that fails on the build machine keeps its number**: the next push is the next number (159 was written,
  160 is released). Notes copied to the STG project before the release name the work by the number it was written
  as: copy the files that name the build (this file, `next-3.md`, `versions-3.md`, `CLAUDE.md`) only after the
  release.
- **WhatsApp and a share (his tests of builds 158 to 160).** Several files with a text: the text alone arrives.
  One PDF with a text: the PDF alone arrives. One video (or picture) with a text: both arrive. So: one file a
  share, a text only with media, the message of a document as a share of its own. None of it can be tried here.
- **A file is never cut between two `index()` calls** when the end mark can also stand elsewhere: build 161's first
  change of `MainActivity.java` took the text from a comment to the next `shareLeft = false;`, which was 460 lines
  further down than meant, and the file was 541 lines of 1,000. `git checkout` brought it back. A change replaces
  the exact old text (asserted to stand once), and the file's line count is read after it.
- **A check that forces a new video by changing a note fails since build 161**: the video's key is what the film
  shows. The flow `phone` changes the house's wall colour with the note where it needs a new video.
- **The test phone writes a shared file into its share folder** (`F.shared`) since build 161, as the phone does:
  the list and the delete of shared files are tried against it. The page is loaded anew in the flow `phone` (a new
  install): at its end the test phone holds no files, and what a check needs there is put back first.
- **A slide along the ground is a zoom from the side** (6.19.0). One finger moved the camera over the plane of the ground
  at every tilt. At 15 degrees 110 px of a finger made the house 1.84 times as big, or 0.16. The same plane stands behind
  every "point under the finger" (`SC.planeAt`): the things moved by a finger had the fault too, and a new object
  placed from a low view. Anything new that turns a finger into millimetres asks `CAM.lowMove` first (`edit.js` `under`).
- **What a rotation goes round is not what stands in the middle of the screen.** Round the thing hit there, the house
  drifted off the screen from the side, and each neighbour's roof the camera passed ratcheted the tilt up. Round the
  house, and on from the last look (`looked`), both are gone.
- **A finger that lands on a button of the view is lost to the view** unless `edit.js` takes it: a tilt with two fingers, one
  on the shading line, became a slide of one. A new button over the 3D view needs no handling of its own; a new
  layer over it that is not a `button` does.
- **A line that turned into a mark has no text**: a check reads `aria-label` of `#statePill`, and waits for `.mini`.
- **The app does not know whether a message was sent**: it knows how long the person was away. Under 2.5 seconds nothing
  can have been sent; a run of shares that goes on then would throw a person who came back with a second thought into
  WhatsApp again.
- **`process.exit` cuts a list longer than a pipe holds** (64 KB): the finger job's log of build 162 stops 17 checks before
  its end, in the middle of a line, while its result (the exit code) was right. Since then the list is written out whole
  first, and its last line says how many checks passed. A count read from a log is held against the count here.

**6.19.1** (build 163):

- **A script in `index.html` stands in the template `later`**, not beside it: one outside runs before `ui.js` and the engine.
  `open.js` starts them after the first picture; a page that waits for the app waits for `window.RP && RP.app`, never for the
  page's `load`, which may come first.
- **`opacity` under 1 on an element with `transform-style: preserve-3d` presses it flat** (and so do `overflow`, `filter`, a
  clip), also while an animation of its opacity is only waiting. In the small house only flat pieces fade; a group goes
  away by `scale3d(.001, .001, .001)`.
- **Short class names meet each other**: `sk-n` was a figure not there yet and a roof, `tp` the top of a box and a rule of
  app.css, `i` inside a key a dot; `gy`, first the name of the small loaders, is the grey of every chip and button, and
  made all of them 18 px wide (the whole suite found it, one flow of its own did not). A new drawing takes a prefix of its
  own (`ag-` the roofs, `mi-` the small house, `gly-` the small loaders, `li-` the login), looked for in `www` before.
  `tools/compare.cjs` lays every page of the last build over the new one: with it only the three pages meant to change did.
- **A drawing in an element that is stretched on its way** is counted against that movement at every step
  (`scale(k / w, k / h)`): two easings that look alike drift apart between their ends.
- **An element put to another place in the page begins its CSS animations anew**: the clouds jumped back when the card went
  home. Their times are kept and set again (`putBack`). The same by `innerHTML = ''` and drawing again: Home now leaves its
  card and today's visits standing.
- **Two pictures of one thing fading into each other show it twice** unless they stand at the same place: the login's card
  is taken away in the moment Home's stands over it, looking the same.
- **A Web Animation without an end runs on when its element has left the page**, unseen and served at every frame. CSS
  animations end with their element. `mini.js` looks every four seconds.
- **`getComputedStyle` and `animate` in turns** make the browser work the page out once for each: read all, then move all.
- **`radial-gradient(circle, ...)` ends at the far corner of its box, 1.41 times its half**: a glow that should fade out at the
  edge of a round element was cut there with a hard rim. `closest-side` ends it at the edge.
- **`offsetLeft`, `offsetWidth` are whole numbers**: a full-screen element at -8% and 116% landed 0.4 px beside its target.
  Where something flies to a place: `getBoundingClientRect` for both.
- **A dark layer under a light one shows as a line along a round corner** (each layer's edge is smoothed by itself). In a
  stack that is cut round, the later, darker layer goes on top and fades in; what is no longer needed behind it goes.
- **An animation must end at the value the element has in the style sheet**: the date ended at opacity 1 and fell to its .92
  when the animation was taken away.
- **A film of an animation**: the page's clock slowed (`Animation.setPlaybackRate`, `setTimeout` and `performance.now` scaled
  with it), a picture each 30 to 90 ms of its own time, laid out as a strip. The faults above were seen in the strips, in
  the last frame laid over the first one after it, and at no other place.
- **`Animation.finish()` on every running animation throws for a loop**: only those with one iteration.
- **The build machine's text is wider** (`FINGERS_HINT=full`): the line under a plan's name ran under its menu there, as it
  would on a phone with larger letters. It wraps now.
- **The emulator runs with the phone's animations off**: the app has no opening there. The two films switch them on and off
  again.
- **What belongs to the phone and what belongs to the page do not begin together**: a call to the phone app is carried out at
  once, the page's own change is seen only with its next picture, on a slow phone a tenth of a second and more later. The
  call goes after that picture (`requestAnimationFrame` twice), and never into a page whose scene is already over.
- **A check waits for what it looks at, never for a time.** Build 163 failed on the build machine by two checks that read Home
  400 ms after the login: there the login was still on its way into Home, and the greeting's card stands outside Home until it
  has landed (`RP.motion.opening.running()` says when). An answer of Arka that a check wants to see waited for is held by
  the check itself (`shut()`, `open()` in the flow `build6191`), not by a number of ms.

**6.19.2** (build 165):

- **`git ls-tree -l` in a clone without files fetches every one of them** to say its size (`--filter=blob:none`): names alone.
- **The octave in a sample's name is the library's own** (C3 or C4 for the middle C): the pitch class is taken from the name,
  the octave and the cents are measured.
- **Bowed and blown notes speak late**: 40 to 110 thousandths of a second after their file begins. Begun on the beat they drag;
  each is begun that much earlier (`early` in `band.py`), and the part needs room before its first beat (`LEAD`).
- **A setting whose default was written into every phone's settings cannot be told from a choice.** A new default needs a new
  name (`videoTrack`); the old one is read only for what nobody gets without choosing it.
- **The emulator can stop answering**: the runs of builds 160 and 163 stood still between two pictures until their 80 minutes
  were over, and showed no picture after it. Every question to it has a time now (`adb()` in `tools/emulator-check.sh`), a
  start without an answer is written into `phone-log.txt`, and the log carries the hour of each picture.
- **In a static export of Next.js a `fetch` with `cache: 'no-store'` is never sent** (`web/`, branch `web-static`, 25 Dec): it throws
  while the page is made, the `catch` said "Not reached. Check the address." with the right values. No cache option, and the
  time in the address so that the build cache does not answer. A check of a setup is tried against a stand-in that counts the
  requests, not only read.
**6.20.0** (the design link):

- **`state.screen` says "home" from the first moment**, before the app's start is over; the start then closes whatever plan was
  opened before. A script that drives the app waits until Home is drawn (`#homeBody` has children), not for the word.
- **A 3D page under a scrolling text needs its own idea of the window**: the roof is fitted into the part of the picture that is
  not covered (`ST.cover`), not into the canvas. The canvas is larger than the window it is seen through, so that the full view
  opens without a new picture.
- **A layer mixed half in between two parts of the page looks like a fault** (a half-coloured roof, a half-clear panel): layers go
  first and come last (`story` in `stage.js`).
- **`IntersectionObserver` says "away" for a stage that is fixed over the whole screen**: the full view drew nothing when it was
  opened from far down the page. Being away counts only while the page is scrolled.
- **Of three.js the web page takes only the names it finds written as `T.Name` or `THREE.Name`** in the page's files
  (`tools/web-page.mjs`). A class reached by another way is missing on the web and there in the app: write it as `T.Name`, and
  walk through the built page before the push.
- **The host serves `/d/<code>` by a small script**, and only that: with a rule for all addresses the plain files were counted as
  calls of the Worker too. A page that is framed by the app may not send `frame-ancestors 'none'`.
- **The picture of a link in a chat needs a whole address** (`og:image` with the host); the crawler runs no script, so it is written
  into the answer by the Worker, and an opening is not counted by a preview.
- **`json null` is not `null`**: a parameter of type jsonb can hold the JSON word null when it is called from SQL; both are taken as
  nothing (`design_sign_ok`, `design_page_request`).
- **`create or replace` keeps the grants of a function, a new one gets the grants of the schema**: every new function of Arka is
  revoked and granted by name at the end of its migration (the tests look for functions the signed out may call).
- **A workflow that did not start is not a failure of the code**: "The job was not started because recent account payments have
  failed" stands only in the annotations of the check run (`gh api repos/<repo>/check-runs/<job>/annotations`).
- **Build 166 was not released**: five checks of the customer's page read it 350 ms after a scroll or a tap, and on the build machine
  a picture of it takes most of a second. They wait for the state now (`till` in `build6200`), and `FINGERS_FRAME=800` makes every
  picture of that page slow here too. **One of the five was a real fault**: an approval that had been looked at came back as news on
  Home as long as the page stayed open on the customer's screen, because the row was known by the time it was last seen. What tells
  "looked at" from "new" must be what the row says, not a clock.
- **A loop of questions with a time each has no time of its own**: the emulator stopped answering, and 90 questions of 90 seconds are
  two hours. The loop has its own limit now, and before each picture the script asks whether the emulator still answers
  (`alive` in `tools/emulator-check.sh`; tried against a stand-in for `adb`).
- **Cloudflare says the address of a Worker nowhere outside the account**: the check on the commit and the comment on the pull request
  carry the build and the version, not the `workers.dev` name (25 Dec). A preview build of another branch fails here without a
  reason that can be read. The address is asked from him.
- **A push that deletes a branch is refused in a session of Claude** (403): a branch made for a try stays. Try on a branch that
  exists, or not at all.
- **`camera.setViewOffset` of three.js sets `camera.aspect`** by the full size it is given. Given whole points in place of the window's own
  shape the camera changed by a hair, and the view at rest took it for a finger and stopped after one frame, on some window sizes only (6.21.0, `still.js`).
- **A linear filter over a picture of distances gives distances that nothing has**: beside an edge the "nearest thing" came out behind the surface, a
  negative distance, and a band of false shade ran round every shadow (`max( 0.0, ... )` in `light.js`).
- **Too few directions of the sky look like damp on a wall.** 128 leave soft clouds on a shaded parapet; 512 do not. More directions, not more blur.
- **What lies in the shade sends light back too, and that light is blue.** Counted as a fifth of a floor in the sun it made every shade brown and 15 of 255 too light.
  Found by holding flat places against Blender's by brightness, not by looking.
- **Leaves on cards**: a tone for each card shows the cards as plates. Light, tone and direction are worked out at each corner by where it is. And a picture with alpha needs its colour
  where it is clear: the smaller copies mix the clear points in, and each leaf had a dark rim from far.
- **`node tools/training.mjs --help` writes the file**: there is no help, any word starts it.
- **`pvlib` gives an early sunrise for the next day in UTC**: a difference of 24 hours is its day, not our error.
- **Two checks of the finger tests read the screen 600 ms after a tap.** A frame takes 200 to 500 ms on a computer without a graphics chip: wait for the thing (`waitForSelector`), not for a time.
- **A shade "at the foot of a wall" is a floor of its own**: beside a stair room at the edge of a roof it hung 900 mm out in the air before the front, and from below it was a dark fold on the wall. Whatever lies on a roof is
  cut at the roof (`contact` in `details.js`).
- **One number for each mesh in a material that many meshes share**: three.js has no value of its own for an object in its standard materials. An attribute with one entry that steps by the instance does it, with the geometry marked as
  drawn in instances (`isInstancedBufferGeometry`, `instanceCount = 1`), so that every phone takes the usual way (`onFloor` in `scene.js`).
- **Build 170 passed 240 engine tests and 1,029 finger tests and took the emulator down with the first house.** A browser on a computer is one graphics driver of many. "adb: device not found" in the middle of a run is not a weak machine: look at what was drawn last. Found in four trials on the branch `web-check`
  (nothing is released from there), many variants side by side: (1) parts of the look off by the link; (2) every call to the graphics chip said to the phone's log *before* it is made, through the phone app's own bridge with a pause of 6 ms, or the line does not leave the phone in time; the last line is the call
  that did it; (3) the call written nine other ways; (4) the core dump of the emulator read (`kernel.core_pattern`, `prlimit --core`, `gdb`): the fault stood in the shader's own machine code, a load from `list + index` with an index nobody had set.
- **A list read by the counter of a loop in a fragment shader**: the software driver (SwiftShader 4) works four points at a time, and for a point that a branch left out the index was never written. It read far outside the list. Written out by hand there is no index. Which harmless change made it pass or fail
  (one more variable, another order) said nothing about the cause.
- **`texelFetch( list[ 0 ], ... )`**: ANGLE looks the name of the picture up and finds none for an element of a list. `textureLod` is not looked up.
- **A way that nobody runs is not known to work.** Without half floats the count is off, and then the steel's shader did not compile (`skySeen` declared only with the count): everything of steel, glass and plastic would have been missing. A fallback has a test that opens it.
- **A rule that is right for 128 samples is wrong for 12.** "Sees neither sky nor ground: inside a wall" gave deep shade one fixed light number in the first second, and for good on a phone that stops early: beige blocks. Seen only on the emulator, because it is as slow as the slowest phone.
- **A light that is added to everything of a kind is added where it cannot come from**: the neighbours' extra light lit the inside of our hollow house, and every open duct shone.
- **Two runs of the bench can differ in the windows** (curtains and wood go by the ids of the plan's things, and those count on through a session): differences are looked at, not only counted.
- **three.js gives a mesh's own depth material the map and the alpha test of whatever the mesh is drawn with at that moment** (`WebGLShadowMap`). See-through draws the trees as plain glass: the shader of the leaves' shadow was made anew without its picture, did not compile, and the shade of the trees was gone.
  The two depth materials keep their own now (`ownPicture` in `scene.js`). Found only once "Shader Error" on the console failed a flow: a thing left out of a picture makes no other noise.
- **More drawing makes timed checks fail, not wrong ones.** With the new look half of the finger flows failed on the build machine and none here. Before looking for a fault in a screen: what does one change of a plan cost there (`rebuild.cjs` of the bench: 0.13 s before, 0.45 s with all of the light)? Two things hold the flows now: a lighter view (`quick`) and a wait that
  also gives late frames and what still slides their time (`late`), both in `session` of `fingers.cjs`.
- **Not every end of the emulator is ours.** With the irradiance map and a table selected it ended again, at the second opening each time. The core: two lists of eight colours read by the counter of a loop, which none of our shaders has. It fits the way the web view draws a CSS gradient of six colours or more (the key of the map, the strip of the day): read from the machine code, not proven.
  Then it is the same fault of SwiftShader 4 as above, in Chrome's own shader; what was drawn before decides whether it strikes (the look of 6.20 had passed there by luck, and `08e-size-comparison` had not). The picture run starts the emulator again and goes on (`again` in `tools/emulator-check.sh`). A screen takes 70 seconds there now, 26 before: 87 of them are three jobs of up to an hour.
  Build 180: at both. **Not tried**: every CSS gradient of four fields at the most (key of the map; `.mi-q1`, `.op-dawn`).
- **Two WebGL canvases with antialiasing and of different sizes in one app** take the emulator's second back end (`swangle_indirect`) down: colours of a picture written into its own memory ("Attempt to free invalid pointer 0xff14350f..."). Preview is such a case, the customer's page over the app's view. It is the emulator's own fault:
  pages with nothing of the app, one triangle on each canvas, went down 22 times of 23; the same size, one canvas, or no antialiasing 0 of 15; build 167 does it too (4 of 4). With the app's view at rest under the page (6.21.0) it stayed up 14 times of 14; after Back, when the app's view goes on, four of four went down sooner or later. Open point 592.
  Six trials led nowhere first: one run that passes says nothing (four of the same); a trial with parts off is one only if its log has no shader error; `gl.finish()` in Chrome only sends, the sure wait is a point read back. The question that settled it: does a page without the app do it?
- **A canvas that is given its size again is emptied, the same size too**, and a picture asked for in that frame comes one frame later. The house was gone for a frame at every lowering of the tray (since 6.17.4: `ResizeObserver` set the size a second time after the drawing) and on the customer's page when a slow phone got fewer points.
  Found because one screenshot of seven was plain green. A picture that is wrong once is not a slip of the screenshot: the same moment was looked for until it came again (2 of 9), and the page was asked what it knew of it.

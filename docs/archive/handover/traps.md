# SuryaX handover: section 13, traps met

Part of the handover in `docs/handover/`. `CLAUDE.md` is read first and holds the map of all the files and how
to keep them. Kept in the STG project as `claude/roof-planner-handover-traps.md`.

## 13. Traps met

- The finger tests take minutes: run one copy at a time; wait for the demo to be open before reading state.
- A joined table key is not in `kit.sizes`: always go through `K.sizeOf`.
- `scene.shot()` changes the renderer size: it restores it itself; do not call it while a drag is on.
- The 3D camera can be inside or behind a building: `views.js` checks the line of sight to every panel
  and tries the next angle (`VW.best`); `CAM.go(pose, { keepOut: false })` keeps a framed pose exact.
- The document builds a clean scene and puts the app's back after (`D.build`, `A.rebuild()`); a page that
  rebuilds the scene for itself (colour coding) must build it clean again, not with the app's state.
- A slab band drawn as a solid over a roof fights with the roof's top face (stripes): bands are rings.
- A crown or frond that takes shadows shows stripes on itself: leaves cast shadows but take none.
- `mesh(geo, [a, b])` draws only the groups 0 and 1: a box needs one material, not a list.
- The blocks finger flow puts the camera on the 5.2 street view first: its drags are planned on that view
  (from the best view of 5.3 a table can stand between the camera and the mumty).
- Old plans keep the kit they were made with (`plan.solar.kit`); Settings changes reach them only by
  "Apply to this plan".
- In the Claude project a doc can be replaced only after its present text was seen in the session.
- In `scene.js` the name `flat` is the function that makes a flat slab: the flat plan's state is `flatV`.
- In the flat plan every pick and every screen sum must go through `SC.view()` (the camera in use), never
  the perspective camera directly.
- The flat plan shows only its box: a 3D view shows the ground past the box by itself, a plan straight
  down does not. Top and Trace add a ring of ground on purpose (`A.fitBox({ around })`).
- Saved settings keep the defaults of the day they were saved: a new default needs a step in
  `loadSettings` (`app.js`) and a higher `SETTINGS.version` (`engine/plan.js`).
- A function given straight as a click handler gets the click event as its first argument:
  `onclick: H.settings` opened nothing once `H.settings` took a part name. Write `onclick: () => H.settings()`.
- In Claude's cloud session playwright is in `/opt/node-tools/node_modules` (set `NODE_PATH`).
- The pictures of the PDF are loaded once and kept (`loadArt` in `doc.js`); a logo changed in App
  settings is a new source, so the cache is keyed by the source, not only by the name.
- Plans live in the WebView's IndexedDB: uninstalling SuryaX or Clear data deletes every plan on the
  phone. Since 6.0 a plan on a lead is also in Arka (Plans in Arka brings it back); a plan without a
  lead is not. Since 6.2 every plan is also in Documents/SuryaX, once the folder is allowed.
- (6.0) Arka's database keeps the keys of a saved plan in an order of its own: compare plans with
  `stable()` in `arka.js` (keys sorted), never with `JSON.stringify`.
- (6.0) A new version in Arka only for a change to the plan (`keyOf`: not `view`, `updated` or
  `summary`), else opening a plan or moving the sun's hour would make versions.
- (6.0) The plan on the screen is sent only when `busy` and `shadeDue` are off, else Arka's summary
  lacks the units and the sun score.
- (6.0) `later()` keeps the sooner of two send times; a save must not push a conflict's second plan
  15 seconds back.
- (6.0) After `stale_version` the plan on the screen gets a new id (`conflict` in `arka.js`); undo is
  cleared, since the undo copies hold the old id.
- (6.0) The login screen closes every sheet first (`closeSheets`): Log out from App settings left the
  sheet over it once.
- (6.0) `www/js/config.js` is empty in the repository on purpose: a computer opens without a login and
  the finger tests run as before. The build writes the address; never commit one.
- (6.0) The finger flow `arka` uses a fake Arka (`fakeArka`, `arkaRoute` in `fingers.cjs`): a change to
  the database functions needs the same change there.
- (6.0) Deleting a plan deletes its roof picture only when no other plan (a copy) lies on it.
- A held finger lifts a block after `LONG` and then one more frame, and not at all when the timer comes
  more than 200 ms late (`edit.js`): while the shade is counted again the page is busy, the timer and the
  finger's moves wait together, and a quick slide of the flat plan was twice taken for a hold on the build
  machine (never on a PC). The camera flow also waits for `busy` and `shadeDue` before its slide. The
  finger tests take `FINGERS_SLOW=4` to run the page four times slower.
- The finger tests' own touches wait for the page's answer to each touch (`T.touch`). A double tap sent
  that way came more than 330 ms apart on a busy build machine, because the first tap's work (the pick,
  the card) came in between, and "a double tap comes closer" failed (6.2, run 6). That check now sends
  its touches without waiting (`fire`), as fingers do. The app also tells a double tap by the taps' own
  times (`e.timeStamp` in `tap`, `edit.js`), not by when a busy page got round to them.
- (6.1) Arka's `drive` function answers the browser's preflight (CORS): SuryaX is a web view, and a
  server function, unlike the database's own addresses, must send those headers itself.
- (6.1) A link from Arka is taken only as `suryax://(lead|plan)/<id>`, checked in Java and again in
  `K.open`; anything else is dropped. Before the login it waits in `pendingLink`.
- (6.1) The login screen's DOM stays in the page, hidden: a test asks `#login` is hidden, not that its
  fields are gone.
- (6.1) In Postgres a regular expression's repeat count stops at 255 (`{8,400}` fails at run time): met in
  Arka's `roof_plan_pdf_set`.
- The session's GitHub access reaches only the repositories attached to it and cannot create one.
- (6.2) The encoder shares its bits out by the times of the frames. A frame drawn onto its surface with a
  plain canvas gets the time it arrived, so a video made slower than it plays came out several times the
  size asked: `VideoMaker` draws through EGL and sets each frame's time itself (`eglPresentationTimeANDROID`).
- (6.2) `VideoMaker` leaves the EGL display open (no `eglTerminate`): the web view draws on the same display.
- (6.2) The page's calls reach Java on one thread of their own, but the activity can end on another: the
  video is behind `videoLock`.
- (6.2) `SC.film` stops the screen's own drawing while a film runs (`paused`) and sets `shotSize`, as
  `SC.shot` does; a film and a picture of the PDF never run together (`SC.film` gives null then).
- (6.2) The words of two shots must not lie over each other in the fade between them: a shot's words fade
  in after the picture has come in and out before the next shot (`words(ctx, x, alpha)` in `video.js`).
- (6.2) Two plans of one customer share the video's file name: `video.file.<name>` says whose video the
  file is (`V.current`), else one plan would send the other's video.
- (6.2) The plan on the screen has no `summary` (it goes with the saved copy): a name with the kWp takes
  `D.summary(p, res)` (`keepPdf`, `keepVideo`).
- (6.2) After a reinstall the phone no longer knows which version of a plan Arka has. A restored plan is
  never sent straight away (it would make a second plan on the lead): `K.restored` puts it in `sync.chk`
  and `settle` asks Arka first.
- (6.2) The first ask for the folder waits until no sheet is open (a lead opened from Arka shows New plan
  at once) and is marked asked only when it was shown.
- (6.2) The Java of the phone app is compiled only by the build (no Android SDK in Claude's cloud
  session, and Maven is not reachable from it): read it twice before a push.
- (6.3) A handle that lies under a button of the view (the pill, Add, the Turn pad, Fit, Top, Steel) cannot
  be touched: handles are kept in the area clear of them (`handle()` in `edit.js`). Handles of a block put in
  the middle of the roof (tried for big blocks) covered what stands on it: they stay outside the block.
- (6.3) The handles were drawn again on every redraw; the shade counted again after a change took a handle
  away from under a finger and its tap was lost: `held` keeps them while a finger is on one.
- (6.3) A selected block under a finger moves with it: a camera check that flicks must let go of the
  selection first, or it moves a block.
- (6.3) A glide goes on after the finger lifts: a check that a point stays under the finger holds the finger
  still before lifting it. The flick is measured from the touches' own times (`e.timeStamp`), not from when
  a busy page handled them.
- (6.3) Back leaves a plan on the second press: the finger tests use `T.leave()`.
- (6.3) A glide used to stop only when a finger moved: one put down and held still let the view glide on
  under it. Any finger on the view now stops it (`CAM.stop` in `down`, `edit.js`).
- (6.3) The finger tests' flick gives its touches their own times (`touch(type, pts, ts)`, the `timestamp`
  of the devtools call), as a phone stamps them: without them a busy page took the touches in late and
  measured the flick as too slow to glide.
- (6.3) Playwright's `hasText` with a string is a case-insensitive substring: "Remove panels" matches "Add or
  remove panels".
- (6.3) An `around` thing used to stand on the ground under the middle of the view, which was often inside
  the house: `clearOf` in `build.js`.
- (6.3.1) A sheet of options must draw itself from the plan as it is when drawn (its `content` reads
  `A.block(id)`, not the block it was opened with), or `refresh()` shows the old value.
- (6.3.1) All sheets had one z-index, so a sheet under another lay above the upper one's scrim and took
  its taps: `sheet()` raises the scrim and the sheet by the depth of the stack.
- (6.3.1) A pad's `onDone` runs after it closes: the sheet under it is drawn again a tick later
  (`setTimeout` in `backTo`, `ui.js`), when the change is in.
- (6.3.1) `T.cell()` of the finger tests finds cells in `.cards` only; the Solar tray's cells are in a row.
- (6.3.1) In `doc.js` the worker is hidden while a plan straight down is taken (`personAt`, `snapPlan`)
  and put back after; `SC.setPerson` builds him again.
- (6.3.2) Home saves the plan it leaves (`A.showHome`): leaving a worked example, `A.leave` takes the plan
  off the screen first (`state.plan = null`), else Home saved the example into the list.
- (6.3.2) Opening an example from the guide must close the guide's sheets (`A.openTemp`), else How to use
  stays over the example and Back closes the sheets, not the example.
- (6.3.2) A number pad drawn again (`refresh`) rebuilds its chips and its link line from the plan as it is
  then (`presets` and `link` may be functions; `valueOf` gives the number), else the Height pad came back
  with the old floor height.
- (6.3.2) `A.save` checks `state.temp` when called: a save queued before an example was opened still saves
  the plan it was queued for (the timer keeps that plan), which is right.
- (6.3.2) In the finger tests a touch on a table can land on its turn handle when the table is small on the
  screen: start a drag on the panels away from the handles.
- (6.3.2) Existing panels go onto another roof only by the pick of a top under the finger (`hit.up`);
  a pick on a wall keeps the roof they are on.
- (6.3.2) The video's last card needs its roof picture before the film starts (`SC.shot` inside `V.make`):
  a picture and a film never run together.
- (6.4) The heights of the kit come only from `geom` (`base` is the plate on the roof); the civil block's
  height only sizes the block. A test that put a table just under a mumty's slab or beside a 2,280 mumty
  was set for the old heights: `blocks.test.js` lowered the mumty and checks the east pocket with +300.
- (6.4) The music is decoded by the page (`fetch` of `audio/...` is served by `MainActivity.serve`, and
  the playwright Chromium decodes MP3 too), so the fades and the alignment are tested in the browser; only
  the AAC encoding and the joining are Java. MediaMuxer takes all tracks before `start()`, so the sound is
  joined after the picture is written, in a second file that then takes the video's place.
- (6.4) A video's record keeps `make` (2; 3 since 6.6) and `want` (the music asked for): a video from before 6.4, or one
  made with other music asked for, is made again; one whose music the phone could not add is not made
  again and again (its `music` is 'none' but `want` matches).
- (6.4.1) A signed pad keeps the sign in `neg` and only the digits in `raw` (the unit parser reads no
  sign); +/− on a number not yet typed over changes `o.value` itself, so Done gives it with its new sign.
- (6.4.1) The adjustment is read through `K.adjust` everywhere (engine, cards, PDF): a value outside
  −600 to 3,000, from an old file or typed into a plan file, is brought into range, never refused.
- `node --test test/` fails (it takes `test/ui` in too): run `node --test test/*.test.js`.
- (6.5) In `blocks.test.js` the ids of a sample plan depend on the plans made before it in the same file
  (`b1` only in a fresh process): find its blocks by kind.
- (6.5) A slide is checked against the last place it could stand (`drag.ok`): a block that starts inside
  another (an old plan) has none, so it moves freely until it is clear; going up onto a top changes the
  point it is held by (`drag.off`, put back from `drag.offWas` when it cannot stand there).
- (6.5) `PL.theName` keeps AC in capitals ("the AC"): it names blocks in the checks and on the labels.
- (6.5) A hold in the finger tests is ignored when the page is busy counting the shade (the 6.2 trap): the
  6.5 flow waits for `shadeDue` too before every hold.
- (6.6) `A.year()` gives null while the panels are being placed (`busy`): the PDF and the video wait for it
  (10 s at most); the Sun tab's sheet looks again in a moment. Its result is kept by `yearKey` (the plan's
  blocks, tables, facing, solar, floor height, the check hours, the place): a change makes it again, the
  customer's name does not.
- (6.6) The year and the 21 December check must count the same instants (9:00 to 15:00, both ends, every
  10 minutes): `yearSuns` steps by i / 6 from 7 (no sum of steps), and a test compares the two.
- (6.6) `PL.fromHouse` takes the block (its body), not a point: the drag label passes a moved copy of it.
- (6.6) Playwright's `hasText: 'Offered'` matches "Not offered": the 6.6 flow uses `/^Offered/`.
- (6.6) `periodsText(list).toLowerCase()` would lower the months too: the PDF lowers only the first letter
  (`low` in `doc.js`).
- (6.6) How to use has a row under On site (`data-guide="measure"`) before the worked examples: the flow
  `more` counts the examples as `.sheet .kv:not([data-guide])`.
- (6.6.1) The pages of one build share `x` (`D.build`) and are drawn in order: page 10 leaves the design
  checks it cannot hold in `x.carry` for a later page. Their heights are measured first (`checkH`,
  `linesOf`), so the analysis page keeps room for them (`yearBlock`'s `room`). `marks.end` is where a next
  line would start: up to one line past `BOT`.
- (6.6.2) The sets a steel is sold in are read through `K.setSizes(kit, set)`, never `kit.sets[set].sizes`: a
  plan's own kit, or settings saved earlier, can list fewer sets than the app's kit does now.
- (6.6.2) A card has one `.lk` link (Join two sets): the kit flow of the finger tests reads `.cd .lk`. The
  words on the Panels cell have the class `go`. That cell has its name in a head line: a test that lists the
  cells of a card reads `.cards .cd > small, .cards .cd > .cdh > small`.
- (6.6.2) In a finger test `RP.store.set('settings5', null)` and then `RP.app.loadSettings()` put the
  default settings back.
- (6.7) Every plan has an LA by default: an engine test that wants a site with no shade sets `plan.la = []`.
- (6.7) The LA's line is drawn by the app as triangles with an alpha at each corner (`laQuad`): a strip made only
  of its two edges (alpha 0 at both) shows nothing; it needs a middle line of its own (the `across` offsets of
  `laStrip`).
- (6.7) The LA's group is `la:<id>` and rides with its table in `SC.shift` (the preview of a table moved by a
  finger); its line is hidden while a finger moves and drawn again by `SC.unshift`.
- (6.7) The LA casts nothing in the shadow map (`castShadow` false) and its pick column is unseen (`visible:
  false`): either would draw a blur or a cylinder's shadow.
- (6.7) The sky dome follows the camera and takes no pick (`raycast` empty); the reflections go only on shining
  materials (`std`: metalness over 0.3 or roughness under 0.5), so walls keep their colour.
- (6.7) The default inverters are written as shown ('Havells', 'Deye'): `EQ.pick` and the tick in App settings
  compare in lower case.
- (6.8) The tab bar was a grid of four columns: a fifth tab wrapped out of sight. It is now `grid-auto-flow: column`,
  and a hidden tab needs `.tabs button[hidden]{display:none}` (the `display:flex` of `.tabs button` won over the
  hidden attribute, so a test of `hidden` passed while the tab showed).
- (6.8) The scene draws the Electrical layout only when asked (`o.elec`: the app's view and the PDF's own page):
  the other pictures of the PDF and the video are built without it. The PDF's page builds the scene with `elec` and
  `seeHouse`, takes its picture, and builds it again as the other pages have it.
- (6.8) See-through swaps the materials of the building groups after they are built (`userData.mat0`); every build
  makes them anew, so it is applied again by `sceneOpts` (`seeHouse`) on every rebuild.
- (6.8) From a low view, a tap 1 m behind a parapet lands on the parapet: a tap on its top is the roof at its foot.
  The finger flow aims at the roof 2.2 m in from the wall.
- (6.8) The way in words leaves out runs under 100 mm (round a corner, up to the roof's edge), else "up the inside of
  wall 1, 0.0 m" was printed.
- (6.8) Builds 119 and 120 were not released: on the build machine the first video of the flow `phone` did not
  finish in 180 s, then in 360 s (on a computer it takes 25 s, also after the other flows), the double tap of the
  camera flow came too late, and once the plan's menu took more than 400 ms to open. Now the double tap's touches
  carry their own times (`T.touch(type, pts, ts)`), the flow waits for the menu's Delete row, and the flow `phone`
  runs second, right after `blocks`, before the flows that build whole PDFs. Build 121 is the first release of 6.8.0.
- (6.9) A ray still hits a mesh that is not visible: what Inside view takes away is marked `userData.cut` on its group
  and left out of `pickables` in `SC.build` (the LA's unseen pick column, `visible: false`, must stay pickable, so a
  plain `traverseVisible` is wrong).
- (6.9) Inside view and See-through swap the materials of the groups after they are built and keep the first in
  `userData.mat0`; every build makes fresh meshes, so they are applied again by `sceneOpts` on every rebuild.
- (6.9) A sprite with `sizeAttenuation: false` is sized in screen terms only by a perspective camera: on the flat plan
  (orthographic) it would be a few cm of the world, so the tags are hidden there (`draw`). The tags' materials and
  textures are disposed by hand on each build (`clearGroup` disposes geometry only).
- (6.9) Picking a cable draws the scene again (`A.select`, when the picked cable changes); leaving the Electrical tab
  ends Inside view and draws it again.
- (6.9) `RP.layout.place(plan, S)` places the tables on the plan it is given; its result is not the list of tables.
- (6.9) `X.inside` frames the storey only when it opens; a change of storey keeps the view.
- (6.10) `SC.mark` draws without depth (`m.ok`, `m.bad`): the door's swing behind the mumty shows through it. Kept: the
  marks are meant to be seen.
- (6.10) In Draw a tap reaches `D.tap` before any pick: the test for corner 1 is in screen pixels (`SC.toScreen` of the
  corner against the tap's view coordinates), so it holds at any zoom.
- (6.10) `SF.walk` may return fewer walls than were drawn plus one (`back`, a dropped tap): the closed tray, `setLen` and
  `typeWall` count the walls of the result (`nWalls()` in `draw.js`), not `s.walls.length + 1`.
- (6.11) The handles of a picked block take the taps over them (`down` ignores a pointer on a button): in mode `pipe` no
  handles are drawn, or a tap meant for the roof lands on the tank's move handle and nothing happens.
- (6.11) `pipeOf` keeps the gap to a tenth of a mm and `pipeSpot` gives the offsets so: rounded offsets made "101 from
  the tank" of a typed 100.
- (6.11) `parOf`'s edge `h` is the highest part of the wall (a section, a railing); the parapet's own height is `wall`.
  Readers of 6.10 and before read `h`: the steel stays clear of the highest part, the shade and the drawing go by
  `parPieces`.
- (6.11) `PL.followWalls` runs inside `A.change` with the plan being changed (`setBlock` gives `(b, p)`): calling it on
  `A.state.plan` instead would change the plan behind Undo's back.
- (6.12) A two finger gesture does nothing until it is decided (`step` in `camera.js`): a finger test's `T.two` must move
  each finger more than 10 px (a tilt) or spread more than 22 px (a pinch), else nothing happens. The twist made before
  the decision is carried into it (`g.twist = tw`), or a twist would need 14° before it turned.
- (6.12) The tilt turns the camera where it is once it is at eye height over a roof or level with the spot: a check that
  "the spot stays under the fingers" holds only while the camera swings. Over the sky, looking about level, `pivotAt` gives a
  point 30 m ahead at the camera's height (`hit` unset): `farOf` sends a twist to turn in place.
- (6.12) The handover is in files under 50 KB (`CLAUDE.md`, `docs/handover/`): a `Read` takes 25,000 tokens (about 60 KB
  of this text), and `project_write` with `local_path` needs the file read whole in the session.
- (6.12) Build 126, first try: on the build machine the video of the flow `phone` did not finish in 360 s (as builds 119
  and 120), and four checks of other flows failed on timing (a slide of the flat plan taken as a hold, a pad read 500 ms
  after its tap, an example read before its tables were placed, the late view's size). The same flows all passed in the
  session. Re-running only the failed jobs (`gh api -X POST repos/shravanships2/suryax/actions/runs/<id>/rerun-failed-jobs`)
  passed and released with the same build number (the run number stays); a new push would have made the next build.
- (6.12) A release cannot be edited from this session: a PATCH of the release or of its file answers HTTP 403 ("not
  permitted for this session type"). Do not look for another way: the workflow names the release and its file.
- (6.12) A mock screen drawn over the app's page: a class name of the app's (`c`, `d`, `g`) on a mock element takes the
  app's style (a progress segment with the class `c` became a row 56 high); the mocks use `mk-` names.
- (6.13) `normalise` lays `S.structure` under a plan's own structure (`Object.assign(clone(s.structure), so.structure)`):
  a new field there (such as the type) would be written into every old plan when it is read, and make a new version
  for Arka. The type of a plan lives in its kit (`kit.type`), its foot in `structure.foot` only once chosen in the plan.
- (6.13) `mergeDeep(SETTINGS, S)` takes arrays whole: `S.types` saved replaces the defaults, so a type deleted stays
  deleted; the move of `S.kit` into `S.types` is `loadSettings`' version 11, before the merge.
- (6.13) The kit of a type has one set, keyed by its coating ('hdg', 'zam', ...): `K.setSizes` gives a typed kit its own
  list only, and code reading `kit.sets.hdg` must fall back to `Object.values(kit.sets)[0]`.
- (6.13) Three.js `ExtrudeGeometry` of a section set in a left-handed frame (X × Y against the run) is inside out: the
  section is mirrored and X turned (`profileGeo`). `merge` drops texture coordinates: the steel uses `mergeUV`, or the
  zinc of its coating is one flat colour.
- (6.13) A finger test reading `.sheet.in` with `querySelector` reads the lowest open sheet (Structures under a step):
  the top one is the last (`[...querySelectorAll()].pop()`).
- (6.13) A row that changes a value and does not refresh its sheet (`api.refresh()`) shows the old value; a pad or a list
  opened with `back: api` refreshes it when it closes, a switch must do it itself.
- (6.13) The real-look pictures of the forms use a second WebGL context (`structart.js`, made once, kept): the 3D view
  keeps its own. A phone without WebGL for it gets no picture, nothing else is missing.
- (6.13, 22:40) The civil block of new plans is 240 × 200 × 130 (`PL.SETTINGS`), but the engine tests keep 300 × 300 ×
  300 in their own settings (`SK`): every height, shade and fit they compare was worked out with it. A finger test of
  the sample plan sees 130 (the side view's block, the pedestal's rise). The auto layout reads the block's length and
  width: on the guide example "Neighbours, a tree and a mobile tower" the table now stands 270 mm further east, and the
  neighbour's shadow reaches one panel for 10 minutes on winter mornings (build66 checks those numbers; the guide's
  sentence about the tower stays true). A new test that needs the old block sets it.
- (6.13, 22:40) A purlin piece's holes are kept by its length (`holes.measured[3050]`), from the end that laps: the first
  piece of a lapped line laps at its right end, the others at their left (`TY.holesOf`). Reading them from the left end
  of every piece puts the first piece's holes at the wrong end (a hole 627 from its lapped end drawn 627 from its free
  end).
- (6.13) The finger tests load the app's files from disk at each flow: a file edited while the whole run goes on can
  change the flows not yet run. Edit after a run, or run the changed flow again on its own.
- (6.13) Builds 127 and 128 were not released. Build 127: on the build machine four checks read the page before it was
  ready (the Distance pad's unit, the Height pad's chips, the L-shaped example's tables, the next step of a new structure
  type: How it is built draws a 3D piece on each tile, about 0.8 s the first time); build 128: Playwright's click on the
  video's Cancel waited more than 20 s for the button to stand still while the film's frames were drawn. Each now waits
  for what it reads, and Cancel is tapped as the page gets it. Build 129 failed four older checks on timing (a double
  tap, two reads in build632 and build69, the late view's size), and its re-run four others (the video not made in
  360 s, the double tap, a slide taken as a hold, the floor height read too soon): a different few each run, all passing
  in the session. So a flow that fails now runs once more in a fresh session and only its second try counts; the first
  try's failures stay in the log as "(first try) FAIL ..." (`FINGERS_RETRY=0` turns it off; `FINGERS_FAIL_ONCE=<flow>`
  makes up a failure to try it). A real fault fails both times. Build 130 still failed twice on two of them: the phone
  flow's first video (quick, 47 frames) was not made in 360 s on either try (on a computer it takes under a minute, on
  the emulator about two), and build632 read no Floor height sheet: the first video now has 900 s, and build632 waits
  for the page to be still and for the sheet (a second tap if it did not open). Each flow's time is in the log
  ("== phone (171 s)"). Build 131: the phone flow took 666 s and passed; the camera flow's double tap failed on both
  tries (the camera read before the first step of its 320 ms glide: a frame of the view can take most of a second on the
  build machine) and its quarter turn once (read two thirds of the way): both now wait for the camera, up to 10 s. A
  frame of the sample site with the true sections takes about 5% longer than with 6.12.0's boxes here (230 ms against
  220 ms, 824 × 900, software drawing), so the build machine's slowness is not the steel. The finger job took 24 to 45
  minutes on the build machine for the same code; build 132 is the first release of 6.13.0.
- (6.13) A run replaced by a newer push did not stop while its emulator job ran (cancel-in-progress waited on it for half
  an hour): `gh api -X POST repos/shravanships2/suryax/actions/runs/<id>/force-cancel` stops it, and the newer run starts.
- (6.13) Build 132 passed every finger check on its first try, but GitHub did not start its release job: "The job was not
  started because recent account payments have failed or your spending limit needs to be increased. Please check the
  'Billing & plans' section in your settings" (read from the job's check run: it has no log). The repository is private,
  so its Actions minutes are the account's; six runs of 6.13.0 that evening took about 40 minutes of finger tests and
  30 of the emulator each. Only the owner can put it right (GitHub, Settings, Billing and plans). Then
  `gh api -X POST repos/shravanships2/suryax/actions/runs/48655760240/rerun-failed-jobs` runs the release of build 132.
  A new push meanwhile builds nothing either.
- **Soft blocks were never checked against walls** (6.13.1): `PL.soft` (a zone, a duct, a sheet, a chajja) skips the
  drag's clash test, so a duct went into the parapet. A duct is now `PL.walled` and tested with `{ wallsOnly }`. A
  shed is not: its sheet may stand over the parapet; its posts are not checked (open point 147).
- **The shade over a duct has two heights** (6.13.1): `b.shade.h` as typed and the height it stands at
  (`PL.dshadeOf(w).S.h`, raised to clear the duct's wall). Read the second everywhere it is drawn, cast or printed; the
  card shows it and says when it is raised.
- **`RP.ui.fitLabels` measures after the row is drawn** (`requestAnimationFrame`): a row drawn hidden (a tray not shown)
  measures 0 and is left alone; it is measured again the next time the card is drawn.
- **Re-running after billing** (11 Dec): run 32 (6.13.0, build 132) and run 33 (6.13.1, build 133) both wait on GitHub
  billing (run 33's jobs, id 48756572907, were not started either: "The job was not started because recent account
  payments have failed"). Re-run the newest only, `gh api -X POST repos/shravanships2/suryax/actions/runs/48756572907/rerun`:
  each release replaces `test-latest`, so re-running 32 after 33 would put the older build back as the latest.
- **Two readings of an outline** (6.14): a house, floor or part floor of a plan with `p.inside` is its inside face, of a
  plan without it the outside (as before). `newPlan` sets `inside`; `normalise` takes a plan without it in
  (`PL.toInside`); `world` reads both. So: a test that builds a site with `newPlan` and places things by the outside of
  the walls sets `plan.inside = false`; `v4/convert.js` deletes `inside` after `newPlan`; `samplePlan` is laid out to the
  outside and taken in at its end. Read `w.inner` for the roof and `w.poly` for the walls; `w.b.pts` is the inside on an
  inside roof (the card, Edit corners, Draw).
- **Sections of a parapet** are kept from the inside corner on an inside roof: `parPieces` adds `w.off[i]`. Anything
  placing a section along `w.poly` goes through `parPieces`.
- **A chajja under a parapet on its edge** is a virtual chajja with `edge: true` inside `w.poly`, between `w.body` and
  the outside: not an obstacle (`W.extra`, as every chajja), refused for columns by `onChajja`, not by the clash.
- **Deep links to a sheet** (`&sheet=sx-set-2x5`) open once the plan's first layout is done: a picture taken at 3.5 s
  can come before it. Wait 6 to 7 s.
- **A command started with `&` inside a background tool call** is reported done at once but goes on running: started
  again, two runs of the finger suite went on together on the session's two cores, and the second was stopped by its
  40-minute `timeout` with nothing printed (the suite prints only at its end). Start the suite as the background command
  itself, with no `&`, and run its flows in groups of four to six, each with its own log
  (`node test/ui/fingers.cjs build614 build613 kit more > /tmp/fg1.log 2>&1`).
- **Two functions decide what carries a thing** (6.14.1): `holds` inside `dragMove` (while the finger slides) and
  `landOn` (a drop). A rule put into one only is not a rule: "ours stays on ours" was first in `landOn` alone and the
  AC still ended on the neighbour's roof.
- **A room's limit on a roof is the outer face** (`clash` with `o.room`, `misfit`): tried as the walls below under a
  parapet on the chajja edge, it turned a mumty of a 6.14.0 plan red (636 past wall 3) with nothing changed by the
  user. Left as 6.5 has it (open point 274).
- **A pad that refuses** (`o.check` of `RP.ui.pad`): Done keeps the pad open. In a finger test `T.press(keys)` taps Done
  and goes on: for a refusal tap the keys only, read `.sheet.in .kp-note.bad`, then `RP.ui.back()`.
- **Typed walls** (`b.m.walls` on a mumty or a room): `setBlock` in `build.js` works `b.pts` out again when the roof
  edge changes. A test that changes the block with `RP.app.change` directly goes round it, and a parapet thickness left
  by an earlier step changes how far the walls stand in (the flow `build6141` sets `b.par` again before its chajja
  edge step).
- **Met again in 6.14.1**: the ids of a sample plan count on within a process (the 6.5 line above; `who(p)` in
  `test/fit141.test.js` looks the blocks up by kind), and a file of `www/` edited while the finger suite runs is loaded
  by the flows that start after (the 6.13 line above). The whole suite takes about 17 minutes on the cloud machine and
  prints only at its end: stop it by its process id before an edit, then start it again.
- **Older checks that a rule of 6.14.1 changes**: the knob of `blocks` turned the mumty where it stands against two
  walls (now refused: the AC is turned), the locked house had "Wall 1" marks (now none while merely picked), the Check
  list had five lines (six), the block was 130 (140), the settings version 12 (13).
- **A patch by text**: a line of `turnDrag` is also a line of `tableTurn` in `edit.js`. Replace by a text that occurs
  once, and assert the count before writing (a script that stopped half way had written `ui.js` and not `edit.js`).
- **The STG project copy** (`project_write` with `local_path`): a doc changed in place whose text was not seen in the
  session is refused once, and the refusal returns its whole text (about 9,000 tokens for `CLAUDE.md` or `next.md`);
  the same write then passes. A change that only adds at the end, and a new doc, pass at once. The local file must be
  read after its last change: finish every file first, then read and send it; a small late change is made with the
  Edit tool (the file then counts as read), or the changed part is read again with an offset.
- **6.14.2: a card's cells are in rows of three** (`.tri`): a test that reads `.cards > .cd` misses the sizes and the
  position; read `.cards > .cd, .cards > .tri > .cd`. The mumty's walls are the row `.tri[data-row="walls"]`, its cells
  called Length and Width under the row's label Walls.
- **Page 10 of the worked example with the tower** ends a few px above its frame (about 1,641 of the 1,668 the test
  allows): one more row or a longer note runs it past. In 6.14.2 the Specific yield row and two more sentences of the
  note ran it to 1,670; the note was kept as long as before.
- **A finger run prints only at its end**, and `timeout` kills it with nothing written: give the whole suite 25 minutes,
  run the changed flows first by name (`node test/ui/fingers.cjs build6142 rest ...`, `FINGERS_RETRY=0` to skip the
  second try), and a session restart in the middle loses the run (commit the work before a long run).
- **The 4-panel table offered** (6.14.2) changes what Auto layout picks for 2 to 4 panels and the rows of Fit check:
  older checks that counted the tables or the sets of a type were made for it to be off.
- **6.14.3: a sample's facts lay the plan out again** unless the plan given is laid out by the app with the same solar
  settings (`laid` in `examples.js`): a test builds the sample, normalises it and lays it out as the app does on opening
  (`opened` in `samples143.test.js`), else it measures a different plan. The numbers its card says are the engine's:
  a change of the engine that moves them breaks the finger checks of `build6143` on purpose.
- **A late mix must not be cut off**: `K.options` puts the mixes with the 4-panel table as a table of its own last;
  `placeKit` keeps eight options and then up to three late ones, and Sets eight and two. A `.slice(0, n)` of the whole
  list loses them.
- **The demo link's plan is a saved plan** (id `demo`, not a sample site): Back from a sample opened over it returns to
  it with How to use over it, not to Home.
- **`pen().tag` in `guide.js`** draws a band of paper under its words: the alignment must reach the words too (in the
  first draft the band was centred and the words started at its middle).
- **The emulator job can run out of time on a slow runner**: build 137's took its 55 minutes to reach screen 27 of 41
  (about 2 minutes a screen; the 3D drew about half the frames a second of the day before), every screen drawn and no
  fault in the app's messages. The screens of 6.14.3 (39 to 41) were not taken. Run workflow with only: emulator
  takes them again on the latest test build; or raise `timeout-minutes`, or put new screens earlier in `screens.txt`.

### 6.15.0
- **`gl.finish()` does not wait** in Chrome: timing the GPU needs a pixel read back (`readRenderTargetPixels` of one
  pixel); a time taken after `render()` is only the time to send the work.
- **`opts.tint` is a function** in `tableGroup` (it returns a colour or nothing): test what it returned (`tint`), not
  `opts.tint`, or nothing is drawn that waits on it.
- **A box made with `obox` turned inside out**: its three directions must be right handed (`cross(A, B)` along `n`), or
  its faces look inward and vanish.
- **Rendering into a render target applies no tone mapping and no colour space** (three r153 and later): the gathered
  frames are linear and the showing pass needs `#include <tonemapping_fragment>` and `<colorspace_fragment>`.
- **Gathering on the build machine** (software drawing) takes about 0.35 s a frame: the finger tests set
  `window.SURYAX_GATHER = 1` in every session (`session()`); `build615` sets its own number for its check.
- **The examples of 6.9 are still built** (`GD.plan` builds any id of `examples.js`): links and tests that open
  `example=around` or `example=wiring` keep working though the list shows other ones.
- **"toNonIndexed(): BufferGeometry is already non-indexed"** fills the emulator's `app-messages.txt` (1,191 lines in build
  138, 794 on 7 Dec): three's `IcosahedronGeometry` is made without an index, so `.toNonIndexed()` on it (the leaf clumps
  of a tree and the pots in `scene.js`) only warns and returns the same geometry. Harmless; the new examples have more
  trees and pots. Dropped in 6.15.1 (the leaves and the pots' plants).
- **The emulator's speed changes from run to run**: build 137's job reached screen 27 of 41 in its 55 minutes; build 138's
  took every picture, 52, in 21 minutes (limit now 80).
- **A quiet add keeps the tables where they stand** (6.15.1): `addHere` uses `keepPanels`, so a table under a new mumty
  stays and shows red for the person to move. Quick start adds without a card and places the tables again itself
  (`refit`), or the first plan opens with a table that does not fit.
- **`A.placePanels` is async**: a line that says what was placed (Quick start's size step) waits until `state.busy` clears.
- **A `.chip` inside a `.c` row of a `.g` card is white on white**: the first Quick start drew the walls' chips there and
  they read as plain text. Chips go on the sheet's own background.
- **The layout does not know a mumty's door** (6.10's check does): a table laid out over the door's swing shows the
  warning and the red leaf; Quick start puts the mumty at a corner (on the plans tried, its door stayed clear).
- **The weights of To measure run the shade check once a number**: on a plan with many numbers not measured (an old
  plan, a traced colony) the sheet takes longer to open. Not timed on a phone (open point 336).

### 6.16.0

- **A best place needs the whole count of the shade, not the map alone**: the map gives the light at a spot; the strings of a
  panel and the panels in one line lose more. `search` takes the best few places of the map, `yearOf` decides.
- **The Sun map lies under see-through glass**: transparent things are drawn after opaque ones and the map covered them; its
  `renderOrder` is -1.
- **A job that waits must check its plan**: `A.job` gives null when the plan changed or another job began; every caller stops
  there and says nothing.
- **The clock of `RP.sunmap.update`**: worked out again 350 ms after a change, never while a finger drags or a job runs.
- **`K.mixedKey(key)`**: a joined table of two different sets has two ways round (8 + 6 and 6 + 8); a search or a fit check
  that tries one only misses half of the places. `P.fitsHere` and `spot` try both.
- **The frames of a joined table can stand off its middle** (`kg.umid`): anything that takes the middle of the glass for the
  middle of the frames is wrong for 14 and 18 panels.
- **A list cut short without a word** (the PDF's columns, the tables under the top view): a list on a page is counted against
  its room, and what does not fit goes to a page of its own or is said.
- **The finger tests under load**: the video of the `phone` flow waited 15 minutes once while other browsers ran on the same
  two cores; alone it takes under 3. The session now reports "ROOFAPP video failed" as a fault, so the reason shows.
- **`git archive` and `package.json`**: the repository has none; a copy for a second run of the finger tests needs `www`,
  `test` and `tools` only.
- **A text that fills its last line takes one more on the build machine**: its Chrome measures a hair wider than this
  session's, so the note under the Sun and shade page ran to a fourth line there and past the page's foot (run 40, both
  tries; not released). Leave a third of a caption's last line free, and try it at 2% less width.
- **A link the phone app does not take opens the login page without a word** (`MainActivity.onCreate`: letters, digits and
  `_.?=&%-` only): `sel=t:1` with a raw colon in `tools/screens.txt` made picture 24 the login page since 6.15.0, and nobody saw
  it in the count of pictures. Write `t%3A1`; a test reads every line now. Look at the pictures, do not count them.
- **A list of tables written by hand on a screen goes stale** (the Panel sheet said 6, 8, 10 panels a table after the 4-panel
  table was offered): ask `K.setSizes`, `K.carried` or `SO.sizesOf`.
- **Small pictures side by side hide what is wrong on a screen** (an arrow over a number, a line cut short): look at the new screens
  one by one at full size, the large systems too, with the whole tray and every sheet in one tall picture (a page 412 x 1,900
  with `.tray{height:1400px!important}`), and at 393 and 360 wide.

**A proposal's screens drawn over the app's page (22 Dec, `docs/prototypes/ui-redesign/`)**

- **A class name of a mock can be the app's.** `.hd` (a handle on the view: absolute, margin -22 px), `.c`, `.m` and
  `.seg` are the app's own: a table's head row drawn with `.hd` stood 22 px up and to the left, a pad's head was hidden.
  Every class of a mock takes a prefix of its own (`ux-`, and inside it names the app does not have).
- **`?demo=1&example=...` saves its plan** under the id `demo` (the emulator's pictures need it), so Home in the same
  browser lists it. A screen of Home is taken in a browser of its own. A person's worked example (`A.openTemp`) saves
  nothing: checked.
- **Like with like.** The Solar tray's content is 707 px on the standard house and 815 px on the sample site (its
  existing panels add a row). A number on a board is taken on the plan the board shows.
- **The canvas check shows 20 uploads at most.** A blank picture whose address is a saved file is not a fault:
  `list_assets` says whether the file is there.
- **The notes' register is not a screen's.** The plain sentences this handover is written in reached screens in 6.16.0
  ("Undo brings it back", "Panels that get shade", "What if a neighbour builds a floor") and he called them out the
  same evening. A screen's text is written as a term and a number, then read once more against the table of
  `docs/ui-redesign-proposal.md`, section 6.

### The trials of the ninth and tenth papers (23 Dec)

- **`span{flex:1}` in a mock's list also stretched the icon**, which is a span: the arrow sat in the middle of the row.
  Write `>div>span:first-child`.
- **A rename of class names by a pattern also renamed `lay.att` in the code.** Check the script still parses
  (`node -e "new Function(src)"`) after any such pass.
- **`LY.place` with `solar.sets` that do not fit lays out its own choice**: in `rule.js` every option of the narrow roof
  from 4 kW up came back as the same layout. Read the tables of the result, not the key that was asked.
- **A picture of one object**: `RP.scene.toScreen(x, y, z)` of the eight corners of a block's box (`w.bb`, `w.z0`,
  `w.z1`) gives its box on the screen; `RP.cam.setState({ yaw, pitch, pos })` fixes the camera (yaw 0 looks north, a
  negative yaw turns east; `pos` in metres, x east, y up, z south).
- **A block placed by code without its wall** (a balcony, a chajja) is drawn with red marks: it is the trial's fault,
  not a model. The line-up of the house's front leaves them out.
- **The top bar's buttons hold a bare `svg`**, the tabs a `span.i`: to swap an icon in a mock, remove both kinds.
- **`list_files` of a Design canvas returns every file of its type** (about 6,000 tokens). Call it once.
- **A new model in a trial hides the old meshes of the block's group** (`userData.kind === 'block'`, `userData.id`) and
  adds its own to the same group; `THREE` is a global of the page, `RP.scene.three` gives the renderer and the scene.

### 6.17.0: the layout rule and the Solar tab

- **Options compared at their first places mislead.** `tryMix` puts each table at its best place by the map; `refine`
  can then win back 5 to 8% of the year. The rule must compare options after `refine`, or it takes more tables for a
  gain that is not there (the narrow roof of the kit test: two 6-panel tables).
- **The engine tests take about 70 s.** A foreground command with the usual limit is cut: run `node --test test/*.test.js`
  in the background or with a limit of 3 minutes.
- **Short class names collide.** The app has global rules for `.hd` (the handle dots of the view, `position:absolute`),
  `.w` (a result tile) and `.v`. New parts take a prefix (`sv-` for the Solar tab) and no bare `.hd`, `.w`, `.v`.
- **`state.plan.updated` is the version of a result kept for the plan** (`state.gain`, `state.layoutNote`). `A.placePanels`
  now stamps it too: a result counted before the tables were laid out again is then dropped.
- **A change that locks a table must not pass `keepPanels`** when the tables the app placed should make room: a hand
  move and a turn call `A.change` without it; the others keep it.
- **`p.solar.mode` is written by `SO.syncMode` only.** Code that sets `'hand'` by itself is undone at the next
  `A.change`; lock the table (`SO.lock`) instead. `test/ui/fingers.cjs` still reads `solar` from it.
- **The minus of a loss is U+2212**, as on the steppers: not a hyphen and not a dash.

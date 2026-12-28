# Building, testing, releasing

One of the current files of `docs/now/`.

## On a computer

```
node tools/serve.mjs                    # http://localhost:8770/ in a phone-size window; opens without a login (js/config.js is empty in the repository)
index.html?demo=1                       # the sample site; more on the link: &tab=solar, &sel=b:mumty, &sheet=doc ... (www/js/main.js has them all)
tools/dev/tests.sh [test/file.js ...]   # engine tests (node); all of them take 8 minutes here: LIMIT=1500 in front, in the background
tools/dev/fingers.sh <flow> [<flow>]    # finger tests of chosen flows on a copy of the tree; SHOTS=<folder> keeps pictures, LIMIT=<seconds>
tools/dev/ci.sh <branch> [seconds]      # what GitHub says of the newest run of a branch; waits that long
node tools/dev/hand.cjs start &         # the app worked by hand, step by step, from the command line; a second one beside it: HAND=<name> in front of every call. It taps a thing once that stands still
```

- A Chrome with playwright is needed: in Claude's cloud session `NODE_PATH=/opt/node-tools/node_modules` in front. **Two cores**: `tests.sh` and `fingers.sh` wait for one lock (`/tmp/suryax-heavy.lock`), so two heavy runs never
  disturb each other's times; `hand.cjs` takes none, and a script without it that runs longer than 20 seconds gets `flock -w 3000 /tmp/suryax-heavy.lock` in front.
- **All finger tests take about 45 minutes here and are not run here**: push a branch `next/<name>`, GitHub runs them on six machines in about 20 minutes and builds nothing.
- `FINGERS_FRAME=800` makes each frame of a glide take 800 ms, `FINGERS_HINT=full` draws text as wide as the build machine does, `FINGERS_SLOW=3` slows the page: a check that fails only on the build machine shows here with one of them.
- A check that waits a fixed time fails there sooner or later: wait for the state it checks.

| Checks | What they hold |
|---|---|
| `test/*.test.js` | The engine: sizes, stacking, tables, the fit, sun, shade, units, words, links, the design's fixture |
| `test/ui/fingers.cjs`, `test/ui/flows/*.cjs` | The app as a finger works it. A new flow is a file of its own in `flows` (the comment at the end of `fingers.cjs` says how) |
| `viewsize700` | The 3D view is never smaller than in build 180 |
| `tools/look/sun-check.py`, `shadow-check.py`, `dims-check.py` | The sun against NREL's algorithm, the drawn shadows, the drawn sizes |
| `tools/dev/check/` | **The shade worked out a second time from outside the engine**, in seven cities: `node tools/dev/check/export.js > s.json; python3 tools/dev/check/shade.py s.json 8` (pvlib, shapely) |
| `node tools/dev/monkey.cjs` | Random taps on the old plans of `test/fixtures/plans-180.json`: a fault, "NaN", a text that is cut, a dash, a wait without end. By hand, before a release: `node tools/dev/monkey.cjs --plans "sample site,example lshape" --steps 200 --seed 3` (its head says the rest) |
| `tools/opens.sh` | The gate of every release: the app opens on an Android emulator with both graphics back ends |

**Before each release** (Bharat, 27 Dec): all size, sun, shade and screen tests, for Agra and at least four other cities. And the three houses counted once more (`node tools/dev/process.cjs`: 27, 42 and 24 taps on 28 Dec): no test of GitHub does it, and it found a headroom that could not be tapped any more. After a change of the
layout or the 3D view the speed beside the last build: `tools/dev/process-speed.cjs`.

**A commit**: the first line says what is new (with the version while one is being made), the reasons below, the last line is `Co-Authored-By: Claude <noreply@anthropic.com>`. English, no long dash, no private name or number.

## GitHub

`.github/workflows/suryax.yml`, workflow "SuryaX". The repository is public so that builds run free (his GitHub billing is blocked): nothing private goes into it.

| Push to | Runs | Releases |
|---|---|---|
| `main` | Everything | **SuryaX**, `in.stgreenenergy.roofplanner`: `test-latest` and `v<version>-build-<n>` |
| `suryax-next` | Everything | **SuryaX Test**, `in.stgreenenergy.roofplanner.test`, beside it on the phone: `next-latest` and `next-v<version>-build-<n>` |
| `next/<name>` | Engine and finger tests | Nothing |
| `web-static` | Cloudflare builds and **puts the customer's page live** | |

- The version is `ROOF_VERSION` in the workflow; the build number is the run's number plus 100. `[skip ci]` in the first line of a commit builds nothing; a commit of Markdown, `docs/` or `design/` alone neither.
- `CHANNEL`, `PKG`, `FOLDER`, `SHOTS` in the workflow tell the two apps apart; Android has the flavours `live` and `next` (`android/app/build.gradle`; the icon with a TEST mark in `android/app/src/next`).
- Nothing is released unless the login server answers to the build's key, the functions are in Arka's database and the gate passes. The pictures of the emulator come after the release, on the branch `shots` (`shots-next`), from the list `tools/screens.txt`, made in four parts side by side (each up to 70 minutes: the machines differ).
- He downloads the APK from the Releases page himself; none is sent in a chat. An older build installs only after the app is removed.
- Secrets of the repository: `ARKA_KEYSTORE_BASE64`, `ARKA_KEY_PASSWORD` (the signing key, the same as Arka's), `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`. They are never read by a person or a chat.
- From Claude's session: `gh api` with REST only (GraphQL is blocked); a release cannot be edited, a branch not deleted by push, Pages and the secrets are closed. Logs of a job: `gh api repos/shravanships2/suryax/actions/jobs/<id>/logs`.

## Going live with a version tried as SuryaX Test

Only on his words "go live":

1. Merge `suryax-next` into `main` and push: SuryaX itself is built with it. Its plans are the present ones; those of SuryaX Test stay in their own table (they can be opened there and made again, or copied by a migration if he wants them).
2. Put the customer's page on the web (`docs/now/customer-page.md`), else a customer sees another roof than the app shows.
3. Open one present plan, one link already sent, one design PDF. SuryaX Test can stay on the phone or be removed.

## A preview of the customer's page that is not on the web

`node tools/web-preview.mjs <folder> <design.json> [<name>=<design.json> ...]` writes a folder that opens by itself: the app's own files, a design beside them, nothing sent anywhere. Published as a Claude artifact it has a link only he can open: **"SuryaX customer page preview"**,
https://claude.ai/artifact/1MdqWSx8eTtPRYiAkDzBHk (a corner house in Lucknow; with `#agra` at the end a small house in Agra, with `#terrace` a shared terrace in Chennai, with `#headroom` a roof whose headrooms stand in the way, with `#notes` a design with points under Please note, with `#phone` a design made from a phone call). A new state goes onto the same one (`slug`, `base_version`).

## The copies in the project STG on claude.ai

He and other chats read these documents there. After a stage or a release, only the files that changed: read the local file whole, then `project_write` with `local_path` set to it, under `claude/suryax/<name of the file>` (`claude/suryax/CLAUDE.md`,
`claude/suryax/building.md` ...). A copy is written after the repository, never edited by itself. The older copies there (`claude/roof-planner-handover-...`) are the archive.

## Traps

- The emulator's second back end (`swangle_indirect`) goes down with two antialiased WebGL canvases of different sizes in one app; its own fault (`docs/now/look-3d.md`).
- A shader that does not compile leaves a thing out of the picture and says it only in the log: the finger tests read the log for it.
- A folder is tested on a copy, never while its files are being edited.
- An emulator's run can end by itself (SwiftShader): a missing picture is not a wrong one; run it again.

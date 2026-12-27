# SuryaX: Solar Roof Planner

The phone app (Android) of **ST Green Energy**, Agra: a person on the customer's roof with a tape builds the house and what stands around it in 3D, to the millimetre; the app lays out the panels on the company's
prefabricated structure, counts the sun and the shade of the whole year from the geometry, and sends the customer a page in 3D on which he approves his design, a document (PDF) and a video.

**Read `CLAUDE.md` first.** It says where the app stands, how the work is done and which one file of `docs/now/` to open for the change in hand.

| Folder | What it holds |
|---|---|
| `www/` | The app: plain JavaScript without a build step. `www/js/engine/` is pure (sizes, sun, shade, layout) and runs in node |
| `android/` | The shell: one screen that shows `www/` and gives it the camera, the files, sharing and the Back button |
| `web/` | How the customer's page gets on the web |
| `test/` | `*.test.js` the engine, `ui/` the app touched as a finger does |
| `tools/` | Serving, building, the emulator's pictures, the page for the web, the pictures of the objects (`kinds/`, with Blender); `dev/` the tools for working on the app |
| `design/` | The logo, the app icon, the music |
| `docs/` | `now/` how it is, one file for each part; `decisions.md`, `open-points.md`, `next-steps.md`; `archive/` how it came to be |

```
node tools/serve.mjs                 # then http://localhost:8770/?demo=1 in Chrome, phone view
node --test test/*.test.js           # the engine
tools/dev/fingers.sh <flow> ...      # the app under a finger (docs/now/release.md)
```

Keys and passwords never go into the code. Texts are plain English, short, without a long dash of any kind.

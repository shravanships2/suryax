# SuryaX: Solar Roof Planner

Read this first, then the one file of `docs/now/` you need. Everything here is true **now**; how it came to be is in `docs/archive/`, which nobody needs for a change.

## What it is

A phone app (Android) for **ST Green Energy**, a rooftop solar installer in Agra that works in 18 cities. A person stands on the customer's roof with a tape, builds the house and what stands around it in 3D to the millimetre, and the app lays out
the panels on the company's prefabricated structure, counts the sun and the shade of the whole year from the geometry, and sends the customer a page in 3D on which he approves his design, a document (PDF) and a video.

What it is for, in the owner's words: the business should run on systems, not on people; the customer's experience must beat the larger companies at every stage. So:

1. A semi-trained person makes a correct plan of a usual house in under 5 minutes, on the phone, with no network.
2. The model is what will be built: the real steel, true sizes, true shadows. **Never a wrong design silently**: what the app does not support it says early, in one line.
3. One record: a plan belongs to a lead of Arka (ST Green's CRM) and is kept there and on the phone.

## Now

| | |
|---|---|
| Live | **SuryaX 6.21.0**, build 180 (27 Dec 2026), branch `main`, release `test-latest` |
| Finished, waits for his test | **7.0.0**, build 243 (29 Dec 2026), branch `suryax-next`, on the phone as an app of its own, **SuryaX Test**, release `next-latest`. His brief, word for word: `docs/next/brief.md`. How it was done, with the report he got: `docs/next/plan.md`. What he writes after his test is changed on this branch |
| Goes live | Only on his words **"go live"**: `docs/now/release.md`. Until then nothing is pushed to `main` or `web-static` |
| Comes next | `docs/next-steps.md` |
| Waits for him | `docs/open-points.md`, section 1 |

## The owner, and how the work is done

Bharat Tyagi, founder; he signs as Shravan Chaudhary, CEO. He tests each build on his phone and writes fast, plain messages. His decisions in his own words: `docs/decisions.md`. **What he wrote last wins over any file.**

- **Reply in the language of his message**, short, structured, practical. Challenge his ideas honestly.
- **Never an em dash or an en dash**: replies, texts on a screen, comments, documents, commit messages.
- **Never guess a number.** What is not measured, given or from a source is an assumption, is said to be one and stands in `docs/open-points.md`.
- **Words on a screen are the trade's terms**, never filler, never cute, never invented: `docs/now/words.md`, held by `test/words171.test.js`.
- What can happen by itself, happens by itself. A button only where something failed.
- Large changes: the proposal first, then his word ("build"). Pictures and films made for him are rendered in Blender; the app's 3D view is its own.
- Never make the 3D view smaller (the flow `viewsize700` holds it). Every button at least 44 px, nothing cut off at 360 px width. Performance on his phone is good: keep it.
- The app does not check wind strength and must never say that a structure is safe for a city's wind.
- **Not without his word**: the Electrical layout, new structure heights, the Roof outline editor, the Order, site-cut structures, team accounts, SuryaX Editions.
- He does not get an APK in a chat: he downloads it from the Releases page.

## Where everything is

| What | Where |
|---|---|
| The code | This repository, `shravanships2/suryax`. Public, so that GitHub builds for free: **no password, key, private name, phone number or address in code, tests, documents or commits** (test numbers: 9811100001 and up) |
| The app | `www/`: plain JavaScript without a build step, three.js, `RP.*` in one global; `www/js/engine/` is pure and runs in node; `android/` the shell |
| The customer's page | Written here (`www/design.html`, `www/js/page/`), on the web from the branch `web-static` by Cloudflare |
| Arka | Repository `shravanships2/ark`: the database functions SuryaX uses are migrations there, by Arka's rules. Everything runs on its test database `arka-test` |
| Releases, builds | GitHub Actions, workflow "SuryaX" |
| Copies of these documents | The project "STG" on claude.ai (`docs/now/release.md`, at its end) |

## The map

| File | What it holds |
|---|---|
| `docs/now/building.md` | The Build tab: the three steps, objects, the number pad, Full view, pending measurements |
| `docs/now/roofs-cities.md` | Roof types, roof only, heights from our roof; the 18 cities |
| `docs/now/solar-structure.md` | Tables, auto layout, the kit, structure types, does it fit |
| `docs/now/sun-shade.md` | The sun, the shade, units a year, the year in the result, what is Required |
| `docs/now/look-3d.md` | How the 3D view looks, House appearance, **the rules for shaders** |
| `docs/now/customer-page.md` | The design link, the page, the approval, putting the page on the web |
| `docs/now/pdf-video.md` | The document, the video, the message |
| `docs/now/arka.md` | Login, leads, plans in Arka, SuryaX Test |
| `docs/now/settings.md` | Company, Plan and Phone settings; the Owner account |
| `docs/now/home.md` | The opening, Home, New plan, the folder on the phone, Training |
| `docs/now/words.md` | The words of the screen, icons, motion |
| `docs/now/electrical.md` | The Electrical layout (not to be touched) |
| `docs/now/release.md` | Running, testing, building, releasing, going live |
| `docs/now/files.md` | Every file of the code in a line, and the traps that are not of one area |
| `docs/decisions.md`, `docs/open-points.md`, `docs/next-steps.md` | One of each. Kept, not copied |
| `docs/training.md` | The texts of Training in the app, made by `node tools/training.mjs md`, not edited by hand |
| `docs/look/`, `docs/next/` | The look's style and rounds; the brief, plan and reports of 7.0 |
| `docs/archive/` | Everything older: the handover of 6.21, the proposals with their pictures, the story of every version |

## With every change

1. The engine tests and the finger flows it touches (`docs/now/release.md`); size, sun and shade for Agra and at least four other cities before a release.
2. **The file of `docs/now/` it changes is rewritten where it is no longer true**, not added to. A decision of his, in his words: a line in `decisions.md`. An assumption, or something decided without words of his: a line in `open-points.md`.
3. The line in **Now** above, when a version is released. What a version brought: a row in `docs/versions.md`.
4. When the engine, the 3D scene or the customer's page changed and he has said that it goes live: the page on the web is made again.

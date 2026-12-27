# Agent 3: the screens at 360 px, the settings, the Owner account (7.0.0), handed back

Branch `next/a3-ui`. Every setting with the reason where it stands: `settings.md`. Before and after of eleven screens, screenshots of the real app (not renders): `/home/claude/next/a3-shots`.

## What is built and where

| | What | Where |
|---|---|---|
| The walk | Opens every screen, sheet, card, pad and state by pressing whatever can be pressed, takes the picture and measures at 360 x 740 and 360 x 640; says what it did not open | `tools/dev/screens360.cjs` |
| A row | Its value stands under its name when both do not fit side by side; the arrow keeps its room | `css/base.css` (`.kv`) |
| A sheet's head | A title of one line, smaller by what it is too wide; the term is the title, the thing it is set on stands under it ("Roof edge", "Staircase headroom") | `ui.js` (`oneLine`) |
| A card | One order for every card: head, Size, Position, Height, Options, Appearance, More; Rotate, Move, Duplicate, Delete beside the thing | `js/card.js`, read by `build.js`, `solarui.js` |
| The number pad | The camera in the head: the number has the whole line and is made smaller until it is whole; the floors have 43 px each; on a low screen no higher than the tray | `ui.js` (`fitNum`), `css/app.css` |
| Fingers | What is drawn smaller than 44 x 44 px has an empty area round it; all of them in one place | `css/app.css`, "a target for every finger" |
| On the model | The bar of actions keeps clear of the result; a result that opens as a line stands above it (a second tap on Rotate opened the Sun tab) | `adding.js` (`bar`), `edit.js` |
| Three places | Company, Plan and Phone settings; the rest under More; a plan's own value says the company's, one tap takes it | `js/settings.js`, `css/settings.css` |
| Owner account | One body with a version in Arka; saved by itself; the last copy without a network; two versions compared setting by setting | `js/company.js` |
| Rules of a plan | A plan keeps the clearances, shade check hours and units it was made with (`plan.rules`), its own tolerance and approval page (`plan.own`) | `engine/plan.js`, `engine/cities.js`, `app.js` |
| New for a visit | City for new plans, Keep the screen on, High contrast; per plan: clearance around objects, empty slots, tolerance, approval page | `settings.js`, `app.js` (`awake`) |

## The four things of the lead

1. The number under the camera button: whole with six digits, a sign and in each unit. The walk types the longest numbers on every pad.
2. Design link, "Not sent": one sentence; Preview is a full button.
3. Measure now on Share ends on Share.
4. The four tiles of Share have one layout.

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
| Documents | `settings.md`, `home.md`, `arka.md` as they are now | `docs/now/` |
| New for a visit | City for new plans, Keep the screen on, High contrast; per plan: clearance around objects, empty slots, tolerance, approval page | `settings.js`, `app.js` (`awake`) |

## The four things of the lead

1. The number under the camera button: whole with six digits, a sign and in each unit. The walk types the longest numbers on every pad.
2. Design link, "Not sent": one sentence; Preview is a full button.
3. Measure now on Share ends on Share.
4. The four tiles of Share have one layout.

## Checked

| What | Result |
|---|---|
| The whole walk on the state I was given | 770 screens, a finding on 649 of them (12,727 findings at the two heights) |
| The whole walk, midnight | 585 screens (pads of one kind are counted once since), a finding on 80 (236 findings). Each was mended or stands below |
| A walk of ten places after that (Home, a neighbour, objects, tables, structure pages, Plan settings, licences, design link) | 363 screens, a finding on 13 (24 findings): one was a fault (rows beside a letter 22 px apart), mended since; the rest stands below. **The whole walk was not run again on the last state** |
| Over the 3D view, same walk | The result line lay over Rotate, Move, Duplicate, Delete, and lengths of an outline were 25 px high to a finger: both mended, tried by hand at both heights |
| GitHub, run 104 (`28bd8d7`) | Engine tests and all six parts of the finger tests passed. The commits after it: the engine tests of what changed and the words test here; the finger tests run with the push of this report |
| Taps (`process.cjs`) | 27, 42, 24, as before; counted before the last mends, which touch no step |
| The 3D view (`viewsize700`, in run 104) | As high as before at 360 x 640, 360 x 740 and 412 x 839 |
| Speed (`tools/dev/open-speed.cjs`, new: 14 openings, old and new in turn, four times slower than this computer, 9 times each) | First run: the 14 together 326 ms before, 323 now, but the number pad 15 to 21 ms: a title and a number were measured as the pad opened. Mended. Second run: together 278 before, 292 now; the pad 15.7 to 17. **The clock is not fine enough for a tenth of one opening**: the same screen differed by up to 30 per cent from run to run (Company settings 46 to 29, then 24 to 31). None was slower in both runs. `process-speed.cjs` was not run |
| The lock | `owner700`: the employee's login calls `suryax_settings_set` directly and is refused; the stand-in of Arka has the migration's refusals in its order. **Against the real test database nothing was called from here** |

## Weak, or not done

1. **Nothing was tried on a phone.** The walk measures boxes in Chrome, not a thumb in the sun.
2. **Arka's migration must be live before 7.0 goes live.** With an Arka from before it no login has the right: Company settings are read only for everybody, the CEO too; plans, documents and links work as before.
3. A phone without a network cannot be locked until it is online. What is changed on it never reaches Arka, and the company's values are back with the next save.
4. The offer "Use the settings of this phone" in SuryaX Test is about the settings of the test app. When 7.0 goes live his real phone's are compared with the company's version before anything is taken.
5. For about a second after the login the greeting's card lies over a sheet that opens then; the offer of the settings waits for it.
6. `open-speed.cjs` stopped in two of its four runs: it waited 120 s for a plan to be worked out, old or new build not known. Opened ten times apart from it, five times each build, the plan was ready within 12 s every time. The cause was not found.
7. The walk opened 215 of the 274 places in the code that open something. Of the other 59 most are number pads of the same part; sheets among them: Missing corner, Columns in a grid, Request sent, Send Design 2, Traced object, Legs of a table, Video. Places for a new plan, things just placed and seven of those sheets are written into it since (`new plan`, `placed`, `design link revised` ..) and **were not run**.

## What I still see, and left

| Where | What |
|---|---|
| The mark of the result (`.pill`, `pillDraw`) | As a line 34 px high to a finger; its long texts end in dots ("Table 1 does not fit: The upper floor obstructs the structure: it is 3,200 mm hig..") |
| Door of the staircase headroom (`doorSheet`) | "Hinge side, facing the door from the roof" in two lines, its hint in three. My wish: title "Door", the headroom under it, "Hinge side, from the roof", no hint |
| Electrical layout | The hint "Laid by hand .." has five lines; `elecui.js` 81, 473, 500 still say "App settings" |
| Drawing pad, Next | 5.3 px beside the word; "Polycarbonate" on the sheet of a duct once 2 px |
| Two lines where one would do | "Wall 2, 7,000 from its corner, 3,500 long" (Roof edge), "Example: roof with many obstructions" |
| Lightning arrester, choosing a purlin end | A gold mark can lie over the mark of the result |
| Structure types, notes on where a number is from | They name persons ("Bharat's word"): for agent 4 |
| Known, with the reason in the script (`KNOWN`) | The eight system sizes are 41 px wide each in one control; a customer's name longer than the top bar and his own words on the row of the link end in dots |

## Assumptions (for `open-points.md`)

- Keep the screen on: ten minutes without a touch, then the phone sleeps as usual. A change of the company's settings is sent 6 s after the last one.
- 44 px is the usual measure for a finger (the brief: "easy to tap"), not tried on the team's hands.

## Wanted in other people's files

| File | Old | New |
|---|---|---|
| `docs/now/files.md` | `The Share tab, the message, a plan's menu and sheets, App settings \| `pdf-video.md`, `settings.md`` | `The Share tab, the message, a plan's menu and sheets \| `pdf-video.md`` |
| same, two new rows | | `js/settings.js`, `js/company.js`, `css/settings.css`: Company, Plan and Phone settings; the company's copy, its way to Arka and back (`settings.md`). `js/card.js`: the one order of every card (`building.md`) |
| `docs/now/solar-structure.md`, 98 | `` `loadSettings` (`app.js`)`` | `` `A.upgrade` (`app.js`)`` |
| `engine/solar.js`, 413, 417, 422 | "Front block 1 is on the neighbour 4" | "Front block 1 is on Neighbour 4": `PL.theName(w.label)` in place of `'the ' + lower(w.label)` |

A rule of your new layout that must not change old plans belongs in `PL.RULES` (`engine/plan.js`): a plan then keeps the value it was made with.

## For Bharat to test on his phone

1. Home, Menu, Company settings with his own login: "Use the settings of this phone". Then a second phone with another login: the same values, "Set by the company", nothing to change.
2. Change the parapet clearance: an old plan stays as it was, a new plan has it. In the old plan: the plan's menu, Plan settings, "Company: ..", Use.
3. Airplane mode, change something, go online: the version on the other phone.
4. On a roof at noon: Phone settings, High contrast; and whether the screen stays on while measuring.
5. Any card, any button with the thumb of the hand that holds the phone; what is missed twice, tell the name of the button.

## New words on screens

Company settings, Plan settings, Phone settings, Set by the company, Use the settings of this phone, Company settings differ, City for new plans, Keep the screen on, High contrast, Capacity (was Litres), Colours and finishes (the row
under Appearance), Neighbours one floor higher (was Scenario: neighbouring building one floor higher), Slant (was Slanted), High side, At the wall, Side bracing, lower bolt and upper bolt, Rafter past the front column, Bottom width (was Width
at the foot of the sides), Page 3 of 12, 12 pages · ready, ASK 6 × 8 ft (copy 2).

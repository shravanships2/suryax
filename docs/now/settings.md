# Settings: company, plan, phone; the Owner account

One of the current files of `docs/now/` (`CLAUDE.md` has the map). How it works **now**. The story: `docs/archive/handover/app-share.md` (App settings).

## How it works now

App settings (Home, Menu) are one set for every plan on this phone, in five groups; each row says what is set now.

| Group | What |
|---|---|
| What we fit | Structure types (`solar-structure.md`), Panel models, Inverters |
| A new plan starts with | Structure, civil block, column extension, panel, inverters, floor height, parapet, house position, Electrical layout |
| Design rules | Clearances, Column spacing, Sun and generation (units per kW, check hours, the month table), Cities (`roofs-cities.md`), Electrical layout |
| Documents | Company (logo, name, phones, website), Design PDF and video, Design link (the page's address) |
| This phone | The person logged in and Log out, the backup folder, storage of PDFs and videos, feet, eye height, 3D quality, Check this phone |

**Pending setup** stands first while something is missing (column spacing not confirmed, no page address).

**A plan has settings of its own** in the plan's menu and its trays: city, floor height, structure, panel, column spacing, project details. **A setting changed later never changes an old plan**: a plan carries a copy of its structure and its panel.

## The Owner account

The server's side is in Arka's test database (`arka.md`): the right `suryax.manage` (the Owner role has it), one row of company settings with a version, `suryax_settings_get`, `suryax_settings_set` (refused without the right, refused when someone else saved
first), and `manage` and `settings_version` in `suryax_me`. **The lock is on the server**: hiding a button in the app is not the lock. The app's side is made in stage 2 of 7.0 (`docs/next/plan.md`).

## The code

`www/js/share.js` (`H.settings`, `settingsPart`), `www/js/kitui.js` (panel models, inverters), `www/js/structui.js` (structure types, column spacing), `PL.SETTINGS` in `engine/plan.js` (every default), `loadSettings` in `app.js` (moving saved settings to new defaults).

## Traps

- **The settings of a phone are saved**: a new default reaches no phone that has the app already unless `loadSettings` moves it and `SETTINGS.version` goes up.
- Never write a password, a key or the page's real address into a default: the repository is public.

## How to test it

The finger flows `panels`, `build6142`, `build6160`; with the stand-in Arka of `fingers.cjs` one Owner and one employee login.

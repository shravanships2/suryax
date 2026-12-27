# The Electrical layout: the inverter, the boards, the pits and the cables

One of the current files of `docs/now/` (`CLAUDE.md` has the map). **Not to be touched without his word** ("don't focus on the electrical section or wiring section", 10 Dec; "Don't touch the
Electrical layout", 27 Dec 2026). This file says what it is, so that nothing breaks it by accident. The story: `docs/archive/handover/app-solar.md`, `engine-2.md` (6.8, 6.9).

## How it works now

- **Optional on a plan**: the plan's menu, Electrical layout. On, the tab Electrical shows and the document gets a page. Off, the tab and the page go and what was laid is kept (`plan.elec.on`).
- **The person places and lays, the app measures.** "we are the one who put this not the app": the app proposes no place and no route.
- **Parts**: the inverter (its true size, `engine/equip.js`) and the meter board on a wall face, outside or inside, on a floor; three earthing pits on the ground; the DCDB and ACDB hang beside the inverter.
- **Cables**: one DC cable a table, AC, two earthings, the arrester's down conductor. Laid by taps on roof, wall or ground; each point is joined to the one before square along the building. What cannot be joined is said and
  never guessed: Through the wall, or a typed run.
- **Cable to order** = the route + 10% + 1 m at each end, for each run (`S.cableRule`).
- **Views**: See-through; Inside view (a storey cut open at 2,100); Wall view (one face of a wall drawn flat, to scale).
- **Checks**: hours of direct sun on the inverter in summer, a cable across a keep-out area or a gate, a part behind another building, parts not placed, cables not laid.

## The code

`www/js/engine/elec.js` (points, joins, ends, checks; pure), `www/js/elecui.js` (`RP.elecui`: the tab, cards, taps, Wall view), the parts and cables in `scene.js` (`storeys`, `insideBuild`), the page in `doc.js` (`elecPage`), a shot in
`video.js`. Data: `plan.elec = { on, show, inverter: { type, id }, parts: [{ id, kind, at }], cables: [{ id, pts, laid }] }`.

## Traps

- Points are kept on a surface of a block: `{ on, wall, side, s, z }` or `{ on, at }`. A change of how walls are numbered or outlines are kept moves every cable.
- The Inside view ends on any other tab (`A.setTab`): a new way to change tabs must do the same.

## How to test it

`tools/dev/tests.sh test/blocks.test.js test/examples150.test.js` (joins, ends, checks, the worked example), the finger flows `build68`, `build69`; by eye `index.html?demo=1&example=electrical&tab=elec`. After any change of `plan.js`, `scene.js` or `edit.js`: these must pass unchanged.

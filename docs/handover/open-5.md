# SuryaX handover: section 11 (5 of 5), open points and assumptions from 501

Part of the handover in `docs/handover/`. `CLAUDE.md` is read first and holds the map of all the files and how
to keep them. Kept in the STG project as `claude/roof-planner-handover-open-5.md`. It goes on from `open-4.md`
(points 345 to 500), which had reached 44 KB.

## 11. Open points and assumptions (from 501; a new point takes the next number, at the end)

501. **6.18.2, an overhead power line: to be read once more by someone qualified.** The rule and the numbers
    (`PL.LINES`, `lineCheck`) are those of the Central Electricity Authority (Measures relating to Safety and
    Electric Supply) Regulations, 2023 (notified 8 June 2023), regulations 62 and 63, as read on 23 Dec 2026 from a
    copy of the Gazette text on the web (https://www.slideshare.net/slideshow/cea-safety-regulations-2023pdf/264347006),
    not from the Gazette itself: no building under an existing overhead line of any voltage (62 (1), 63 (1));
    "building" includes any structure, permanent or temporary; beside a building a horizontal clearance from the
    nearest point of 1.2 m up to 11 kV, 2.0 m up to 33 kV and 0.3 m for every further 33 kV or part of it; above a
    building that stands already 2.5 m up to 650 V, 3.7 m up to 33 kV and 0.3 m for every further 33 kV or part of
    it. **Closes 482.** His electrical contractor, or the distribution company, to confirm the rule and the numbers
    before a plan near a line is promised to a customer.
502. **6.18.2, how the app applies it (Claude's reading).** (a) A table under the conductors' run does not fit, at
    any voltage and any height; a table beside it nearer than the horizontal clearance does not fit, at any
    height. A refusal, not a warning. (b) The horizontal clearance is counted from the conductors **as they are
    drawn**; the regulation counts them at their greatest swing in the wind. The app adds nothing for the swing
    (how much is not known to it): the card says so, and the line is to be entered where its conductors can come
    to. (c) The vertical clearance is used by nothing (a new structure is never under a line): the height of the
    conductors is for the drawing. (d) Regulation 62 (3) (a line with less clearance is to be replaced with aerial
    bunched cable) and regulation 65 (notice before building near a line) are on no screen: where a line is in
    the way, the distribution company decides, not the app. (e) Only tables are checked: a mumty or a shed drawn
    under a line is not flagged. (f) Existing panels under a line are not flagged either.
503. **6.18.2, the power line as drawn.** One straight run, 12 m or the wall's length and 2 m past each end, 3 m
    from the wall, its conductors spread 1,000 mm, the lowest 6,000 above the ground: Claude's numbers until
    entered. Its poles stand at the two ends of the run as drawn, not where they stand on site. Voltages offered:
    up to 650 V, 11, 33, 66 and 132 kV; 220 kV and above are not offered. The space no structure is built in is
    drawn in the working view only, not in the document.
504. **6.18.2, the rainwater outlet.** 300 mm from its rim (480, Claude's number), as a refusal. The legs of a
    site-cut structure are not checked against it. Its size is not asked (a grating of 150 mm).
505. **6.18.2, usual sizes, all Claude's numbers** (481: from site knowledge, his to confirm): desert cooler
    900 × 900 × 1,000; vent pipe ⌀ 110, 1,500 high; antenna mast ⌀ 50, 3,000 high; pipe run 3,000 × 150 × 150;
    column stub 300 × 300 × 900; walkway 4,000 × 600; Lift room 2,400 × 2,400 × 2,700; Masonry tank
    1,800 × 1,200 × 1,200.
506. **6.18.2, Mounting (483 and 413 with it: his to confirm that this is what "wall which can be added on a wall or
    anywhere" meant).** On the parapet: on the centre line of the nearest wall; two things there are not checked
    against each other; a thing wider than the wall overhangs it as drawn. On a wall face: the outside face only,
    for an AC unit and a desert cooler only, 300 mm below the top of the wall until its height is entered; a dish
    on a wall face is not built. Moving a thing on a wall face along the walls with a finger uses the code of a
    chajja and was not tried by a finger test.
507. **6.18.2, not built of the paper's section 6.** A tank lying on its side (Orientation); Mounting on the inside
    face of a wall; a pipe run with bends as one object (a bend is two runs); a preset tile for a chimney (a vent
    pipe from ⌀ 200 is drawn as a masonry chimney). A walkway is a keep-out area by another name: an elevated
    table over it is refused too, though people walk under one.
508. **6.18.2, the Add sheet.** Mumty and Room are under Rooftop structures now (House before); Other object is
    under Use of the roof. His to change.
509. **6.18.2, a plan with the new kinds on a phone with an older build.** A build before 6.18.2 reads a kind it
    does not know as a Room (tried with 6.18.1: it opens and works out, the power line a room of 12 m on the
    ground, a thing on the parapet back on the roof). Every phone takes 6.18.2 before such plans are shared; the
    same held for every build that brought kinds.
510. **6.18.2, a fault in the 3D view's pill takes three lines** (two before), so that a clearance is read whole.
511. **6.18.2, the pictures of the kinds kept on the phone.** 39 pictures are about 640 KB in the phone's small
    store (26 were under 600 KB, the limit a check held; the limit is 800 KB now). Where the store is full the
    pictures are kept only while the app runs. Saving them as WebP would take about a third of the room: not done.
512. **6.18.2, build 158: the pictures of the objects on a real phone.** On the build machine's emulator (Android 14,
    its own browser Chrome 113 of 2023, the emulator's software 3D) every picture of an object kept three quarters
    of the pictures drawn before it in the same session, since 6.17.1 (the clear emptied one sample of four of the
    multisampled picture); it was seen only on 23 Dec, in the emulator's pictures of 6.18.2. Whether any real phone
    showed it is not known: nothing was measured on a phone, and he has not said so. Build 158 empties the picture by
    a drawing, which does not rest on the clear. The pictures of the sample plans and of the plans on Home are drawn
    the same way; they fill their frame, so little of it showed there. `RP.thumbs.probe()` and `&thumbprobe=1` stay
    in the app as the check of it.
    **Checked on the emulator in build 158**: its own check reads 15,087 points left by a clear and none by the
    quad, and its picture of the Add sheet shows each object alone. What is still open is only whether a real phone
    ever showed it.

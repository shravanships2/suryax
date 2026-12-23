# SuryaX handover: section 13 (2 of 2), traps met from 6.17.1

Part of the handover in `docs/handover/`. `CLAUDE.md` is read first and holds the map of all the files and how
to keep them. Kept in the STG project as `claude/roof-planner-handover-traps-2.md`. It goes on from `traps.md`
(the traps to 6.17.0), which had reached 48 KB. A new trap goes at the end, under its version.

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
- **`apply.cjs md` writes both tables together and splits them by size**: when the list grows, a group may move from
  one file to the other. Both files are committed together.

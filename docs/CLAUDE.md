# docs: the deeper notes

Read only when needed. The root `CLAUDE.md` is the map; this folder is the why.

- `DECISIONS.md`: dated log of what was decided and why. Add an entry when you
  decide something a later session could undo by accident.
- `KIT.md`: the kit's building blocks, generated from the comments in
  `core/kit/`. Do not edit; edit the comment.
- `SIZES.md`: everyday sizes and the scale figure's landmarks, generated from
  `core/scale/`. Do not edit.
- `COMMANDS.md`: generated from the command table in `lab.js`. Do not edit.

Generated files start with a "do not edit" line. `node lab.js docs` writes
them; the docs test fails when one is out of date.

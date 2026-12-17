# docs: the deeper notes

Read only when needed. The root `CLAUDE.md` is the map; this folder is the why.

- `DECISIONS.md`: dated log of what was decided and why. Add an entry when you
  decide something a later session could undo by accident.
- `KIT.md`: the kit's building blocks, generated from the comments in
  `core/kit/`. Do not edit; edit the comment.
- `SIZES.md`: everyday sizes and the scale figure's landmarks, generated from
  `core/scale/`. Do not edit.
- `COMMANDS.md`: generated from the command table in `lab.js`. Do not edit.
- `ASSETS.md`: the assets, their settings and how they measure, generated
  from `library/`. Do not edit.
- `SETUP.md`: for a person, not a session: how to put the app on a
  Windows PC, the checklist to try, and what to send back if a step fails.
- `round-1/`: the report on round 1 and its before and after stills. A dated
  record.
- `round-2/`: the hero assets: report, research, and the first integration
  notes. A dated record.
- `round-3/`: the turret's two views and baked light: report, and the
  integration notes for the game's developer.
- `round-4/`: one combat view in place of those two views, built four ways
  to choose from.
- `round-5/`: the B-17G: the spec sheet it is built to, the research
  behind it, the report and the integration notes.
- `round-6/`: the lab as an app on a Windows PC, the page redesigned for
  reviewing, and review mode: the report, with before and after.
- `round-7/`: two fixes from the app in use: no console windows at start,
  and settings that feel live. The report, with before and after times.
- `round-8/`: a review of the B-17G acted on (tail, serial, skin,
  underside), turning the model in every mode, and two gizmos: the
  report, with before and after pictures, from the ball turret too.
- `quality-levels/`: what the app's Quality switch changed, why the
  three levels looked alike, and what they mean now: the report, with
  before and after pictures at each level.

Generated files start with a "do not edit" line. `node lab.js docs` writes
them; the docs test fails when one is out of date.

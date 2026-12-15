# tests

`node lab.js test` runs every test; `node lab.js test docs` runs one.
A test is `<name>.test.js` exporting `async t => { ... }`; the order is in
`run.js`.

- `docs.test.js`: the docs check (`checkDocs()` in `core/cli/docs.js`).
- `kit.test.js`: the kit. Primitives are closed and face outward, bevels and
  wear do what they say, the same seed gives the same shape, the registry
  checks settings. No browser.
- `checks.test.js`: each geometry check passes a sound shape and catches the
  fault it is for, the rules for hero assets, far versions and poses
  included; the report from the eye; the everyday table is complete. No
  browser.
- `plugin.test.js`: the game's files are in the page unchanged, every light
  draws, the same state gives the identical picture, the hangar's props
  build, and the plugin's notes about the game are still true. It also opens
  the game itself in play, puts a lab asset at the gunner's eye and takes it
  out again.
- `bake.test.js`: the bake. The game's own reader gives back the bytes the
  lab draws with, the tables say what the asset says, the command keeps
  its files by their stamp and refuses to write into the game, and a
  baked version read by `plugins/forty-below/baked-model.js` in the lab's
  page is the lab's own picture.
- `render.test.js`: sheets, comparisons, links, picking, numbers from
  pictures, the scale figure, and the two checks that look at pictures.
- `assets.test.js`: every asset in the library passes every check, and every
  choice of every setting still builds.
- `page.test.js`: the page with its controls, driven as a person would: the
  tree, turning and picking, settings, the tabs, comparing, saving, links.
- `fixture.js`: small assets the picture tests give to the page, one of them
  a room seen from inside, which is also the tests' hero asset. Not in the
  library.

`plugin`, `bake`, `render`, `assets` and `page` need the game's checkout and
Chromium. Without the
checkout they fail and say so; they are never skipped quietly.

## Rules

- One fixed environment, small tolerances. A flaky check is a bug: fix it at
  once, never rerun until green.
- Terse: one line when a test passes, every failed check printed.
- `t.ok(what, condition, detail)`, `t.near(what, got, want, tolerance)`,
  `t.throws(what, fn)`.

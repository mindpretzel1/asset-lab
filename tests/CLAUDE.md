# tests

`node lab.js test` runs every test; `node lab.js test docs` runs one.
A test is `<name>.test.js` exporting `async t => { ... }`; the order is in
`run.js`.

Every run begins by bringing the game's checkout to its latest main
(`latestGame()` in `run.js`, the same fast-forward the app does at every
start) and says in its first line which commit it tests. The game moves on
without the lab: tests that pass against an older game prove little. A
checkout on main that cannot be brought up to date fails the run; one on a
branch of its own is tested as it is, and the line says so.

- `docs.test.js`: the docs check (`checkDocs()` in `core/cli/docs.js`).
- `kit.test.js`: the kit. Primitives are closed and face outward, bevels and
  wear do what they say, the same seed gives the same shape, the registry
  checks settings. No browser.
- `checks.test.js`: each geometry check passes a sound shape and catches the
  fault it is for, the rules for hero assets, far versions and poses
  included; the report from the eye; the everyday table is complete. No
  browser.
- `review.test.js`: a review as data and as text: the eight questions,
  how far a review has got, a damaged file read back sound, and the
  block of text a session is handed, line by line. No browser.
- `plugin.test.js`: the game's files are in the page unchanged, the rule
  that picks them (a new file in a folder the lab draws with is run; one
  that is gone stops the build), no function declared twice in the scope
  the game and the plugin share, every light
  draws, the same state gives the identical picture, the hangar's props
  build, and the plugin's notes about the game are still true. It also opens
  the game itself in play, puts a lab asset at the gunner's eye and takes it
  out again.
- `bake.test.js`: the bake. The game's own reader gives back the bytes the
  lab draws with, the tables say what the asset says, the command keeps
  its files by their stamp and refuses to write into the game, and a
  baked version read by the game's own loader
  (`game:src/models/baked-model.js`) in the lab's page is the lab's own
  picture.
- `render.test.js`: sheets, comparisons, links, picking, pinned spots,
  one linked view from the command line, numbers from pictures, the scale
  figure, and the two checks that look at pictures.
- `assets.test.js`: every asset in the library passes every check, every
  choice of every setting still builds, and the hinges of an asset with
  moves hold as it stands by default (parked), not only as the moves
  check tries them.
- `page.test.js`: the page with its controls, driven as a person would:
  how it opens, the library, parts in their groups, turning and picking,
  turning in every way of drawing under every light (each picture held to
  where the shape really is),
  lights and views by button and by key, settings and poses, the two
  gizmos (the axis ball's ends, drag and buttons; a hinge's handle dragged
  to a value, past its limit, and by key; hiding both), the three
  ways of comparing, the info tab, the review (scoring, skipping, pinning
  notes, the verdict, the copied text and its dated file), saving, links,
  what it remembers, the two window sizes, and that every colour of the
  interface is a grey. Then a page that cannot start (one of the game's
  files left out): the plain message with the file and line, the same
  for the command line, and a first picture that cannot be drawn.
- `live.test.js`: settings that feel live in the window. The move that
  takes one set of points onto another; dragging a setting that only
  moves parts (they move as painted, at once, nothing is painted);
  turning the view while the skin is painted on the side; the painted
  result is the command line's byte for byte; going back to an earlier
  value paints nothing; parts that change shape; paint alone painted
  again from what was kept; and a page with no workers.
- `app.test.js`: the app. That every program is started hidden and
  through one file, finding Edge, the shortcut command, the icon,
  fetching the latest version (against git repos of its own; what a test
  run says about the game it tests is checked there too), the server
  (what it serves, what it refuses, commands, reviews as files, stopping
  with its window), then the real launcher with the real page: quality
  (what each level draws, counted in the canvas's own points),
  commands from buttons, a review kept and handed over as files, closing
  the window. A page that does not start: its line in the log, the last
  page that worked kept, offered and opened. It also renders through a
  plain browser with no Playwright and compares. Last, both checkouts as
  Git for Windows makes them (every text file with Windows line ends, by
  git's own conversion, in folders with spaces): the page is built from
  them, starts, draws the identical picture, and a failed start still
  names the right line.
- `fixture.js`: small assets the picture tests give to the page, one of them
  a room seen from inside, which is also the tests' hero asset. Not in the
  library.

`plugin`, `bake`, `render`, `assets`, `page`, `live` and `app` need the game's checkout and
Chromium. Without the
checkout they fail and say so; they are never skipped quietly.

## Rules

- One fixed environment, small tolerances. A flaky check is a bug: fix it at
  once, never rerun until green.
- Terse: one line when a test passes, every failed check printed.
- `t.ok(what, condition, detail)`, `t.near(what, got, want, tolerance)`,
  `t.throws(what, fn)`.

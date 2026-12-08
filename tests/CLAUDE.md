# tests

`node lab.js test` runs every test; `node lab.js test docs` runs one.
A test is `<name>.test.js` exporting `async t => { ... }`; the order is in
`run.js`.

- `docs.test.js`: the docs check (`checkDocs()` in `core/cli/docs.js`).
- `kit.test.js`: the kit. Primitives are closed and face outward, bevels and
  wear do what they say, the same seed gives the same shape, the registry
  checks settings. No browser.

## Rules

- One fixed environment, small tolerances. A flaky check is a bug: fix it at
  once, never rerun until green.
- Terse: one line when a test passes, every failed check printed.
- `t.ok(what, condition, detail)`, `t.near(what, got, want, tolerance)`,
  `t.throws(what, fn)`.

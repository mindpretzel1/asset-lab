# core/cli: behind the command line

Plain Node, no packages. `lab.js` at the root holds the table of commands;
the code for each is here.

- `files.js`: `ROOT`, reading a file by its path from the root, and
  `plugin()`, the one place that names the game plugin.
- `scope.js`: `loadLab()` joins the files of `core/load-order.txt` into one
  function, runs it, then runs every asset file inside it. Returns the scope:
  an object with every public name of the kit.
- `build.js`: `build()` makes the page as text. `fingerprint()` is what a
  picture depends on; `previousVersion()` finds an asset's earlier source
  in git.
- `page.js`: `labPage()` opens the built page in headless Chromium, once,
  and runs viewer calls in it. Needs Playwright; nothing else here does.
- `commands.js`: `list`, `render`, `compare`, `overlay`, `eye`, `inplay`, `bake`, `build`. The `check`
  command is in `core/checks/run.js`. `inplay` does not use the lab's page:
  it asks the game plugin to open the game itself (`play` in the plugin).
  `bake` is the game plugin's too (`bake` in the plugin): the format is
  the game's.
- `docs.js`: the generated docs and the docs check (`checkDocs()`). To add a
  generated file, add a line to a `GENERATED` list.
- `docs-more.js`: the generated docs that describe the kit (`kitDoc()`) and the sizes
  (`sizesDoc()`).

Keep output terse: one line when something passes, details only on failure.

## Pitfalls

- Pictures land in `out/` with a `.key` file beside each. A picture whose
  key still matches is not rendered again (`cached()` in `commands.js`).
- One fixed renderer: Chromium's software one (SwiftShader), set in
  `page.js`. Do not add a GPU path; pictures must be the same on every run.

# core/cli: behind the command line

Plain Node, no packages. `lab.js` at the root holds the table of commands;
the code for each is here.

- `quiet.js`: the one file that starts another program (git, node, a
  browser). It starts each one hidden, because on Windows the app's
  server has no console and every console program it started would open
  a window of its own. `spawnShown` is for the two things that are there
  to be seen: the app's window and the file manager. Nothing else in the
  repo may reach for Node's own module; the app test fails on it.
- `files.js`: `ROOT`, reading a file by its path from the root, and
  `plugin()`, the one place that names the game plugin.
- `scope.js`: `loadLab()` joins the files of `core/load-order.txt` into one
  function, runs it, then runs every asset file inside it. Returns the scope:
  an object with every public name of the kit.
- `build.js`: `build()` makes the page as text (the lab's own commit goes
  in with it, for a review to say what it was made on). Every script in
  it begins with a line naming its file, and `fileLines()` leaves a table
  of where each begins, so that an error can be told by file and line.
  `fingerprint()` is what a picture depends on; `previousVersion()` finds
  an asset's earlier source in git.
- `page.js`: `labPage()` opens the built page in a headless browser, once,
  and runs viewer calls in it. With Playwright installed it drives
  Playwright's Chromium; without (a person's own PC, where the app's
  buttons run these commands) it drives the Edge or Chrome that is there.
  A page that does not start fails the command in one line, in the
  page's own words: what failed, and in which file
  (`core/browser/start.js`).
- `browser.js`: `findBrowser()` finds that Edge or Chrome, and holds the
  arguments for the app's window and for a headless page.
- `cdp.js`: `cdpPage()`, the headless page without Playwright: the
  browser's own remote-control protocol over Node's built-in WebSocket.
- `commands.js`: `list`, `render`, `view`, `compare`, `overlay`, `eye`, `inplay`, `bake`, `build`. The `check`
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
  `browser.js` for both ways of driving it. Do not add a GPU path;
  pictures must be the same on every run.
- A path becomes a page address through `pathToFileURL`, never by
  gluing: Windows paths have backslashes and user folders have spaces.
- The environment variable LAB_BROWSER names a browser to drive without
  Playwright even where it is installed. The app test uses it to prove
  both ways give the identical picture.

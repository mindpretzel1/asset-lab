# core/cli: behind the command line

Plain Node, no packages. `lab.js` at the root holds the table of commands;
the code for each is here.

- `files.js`: `ROOT`, and reading a file by its path from the root.
- `docs.js`: the generated docs and the docs check (`checkDocs()`). To add a
  generated file, add a line to its `GENERATED` list.
- `docs-more.js`: generated docs that describe the kit and the assets.

Keep output terse: one line when something passes, details only on failure.

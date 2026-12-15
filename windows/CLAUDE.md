# windows: the two files Windows runs

Both only find Node and hand over to `node lab.js app`; the work is in
`core/app/`, where it is tested.

- `setup.cmd`: run once, by a person, often downloaded on its own. It
  checks that Git and Node are installed, clones the lab into a folder
  named Asset Lab in the user's folder if it is not run from inside a
  clone, then runs `node lab.js app --setup`.
- `asset-lab.cmd`: what the desktop shortcut runs: `node lab.js app`.

## Rules

- Windows line ends, plain ASCII. `.gitattributes` keeps every `.cmd`
  byte for byte, because the setup file is downloaded straight from
  GitHub and must arrive as Windows wants it.
- Every path is quoted: user folders have spaces in them.
- No PowerShell script files (many PCs forbid them) and no `goto`: an
  `if errorlevel 1 ( ... )` block ends each step that can fail, with a
  plain sentence and a pause, so the window stays open to be read.
- Nothing here commits or pushes.

They cannot be run where the tests run. `node lab.js test app` checks
their line ends, their quoting and that they call Node; the rest is the
checklist in `docs/SETUP.md`.

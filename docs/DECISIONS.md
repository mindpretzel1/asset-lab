# Decisions

A dated log: what was decided, and why. Newest at the bottom. A decision that
is later reversed stays here, with a line saying what replaced it.

## 2026-12-08: round 1

### Repo shape

As proposed in the brief (`core/`, `library/`, `plugins/forty-below/`,
`docs/`), with two additions:

- `tests/` at the root, beside the code it tests, run by `node lab.js test`.
- `lab.js` at the root: one command-line entry for everything.

Why: an agent finds everything from two files (`CLAUDE.md`, `lab.js`).

### Every folder has a CLAUDE.md, except inside an asset

An asset folder is described by its own `asset.js` (what it is, its settings)
and its `reference/`. A second description beside them would be a second
place for the same facts.

### One page for both views

The command line does not have a renderer of its own. It opens the same built
page the human uses, in headless Chromium, and asks it for pictures. Why: one
renderer, one code path, and a picture I describe is the picture you see.

### The docs are checked, and partly generated

`node lab.js test docs` fails when a `CLAUDE.md` names a file, folder,
function or command that does not exist, when a folder has no notes, when an
asset lacks settings or a reference, or when a generated file is not what the
code would generate now. To be checkable, a name in a `CLAUDE.md` goes in
backticks: a path, `name()` for a function, `node lab.js <command>`, and
`game:` in front for something in the game's checkout.

### Asset status lives in the asset's source

`status: 'draft' | 'approved' | 'rejected'` in `asset.js`. The page can mark
a status for the reviewer's own use and put it in a shared link, but the
source is the record. Why: one place, and a status change shows up in a diff.

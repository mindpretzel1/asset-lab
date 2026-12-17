# Asset Lab

A tool for building, viewing, measuring and reviewing 3D assets made by code.
It serves one game, Forty Below (the repo mindpretzel1/ball-turret-test), and
never changes that repo.

## Rules

1. **Code is the asset.** Plain text that reads, edits and diffs. No binary
   scene files, no export or import step. Everything works from the command
   line.
2. **Source is written for a human** who knows basic programming and the
   kit's building blocks: real names, metres, one building step per line,
   named settings with a note and a range, short "why" comments. There is no
   second, translated copy.
3. **One fact, one place.** Everything else is generated from it and marked
   "do not edit". Docs explain why; code holds the what. A name in a
   `CLAUDE.md` goes in backticks so that the docs check can verify it.
4. **Before working in a folder, read its `CLAUDE.md`.** Then read only the
   files you need.
5. **No flaky checks.** One fixed environment, small tolerances. If a check
   is flaky, fix it at once; never rerun until green.
6. **Keep it cheap.** Tool output is one line when passing, details only on
   failure. Never read `out/`, except the one picture you mean to look at.
7. **Game-specific things live in `plugins/forty-below/`** and nowhere else.
   No features for hypothetical other games.
8. **Decisions are logged** in `docs/DECISIONS.md`, dated, with the reason.
9. **Neutral, descriptive wording** in code, comments and docs. Call a
   thing by what it is ("the B-17G", "the player's aircraft", "the hero
   version") and refer to it as "it": never "she", "her" or "our ship".
   Do not write as if the author owns the work ("my fix", "I chose").
   Older notes and comments are reworded when they are touched, not all
   at once.

## Map

| Path | What it is |
| --- | --- |
| `lab.js` | the command line: `node lab.js` lists the commands |
| `core/` | the lab itself; nothing in it knows about a particular game |
| `core/kit/` | the modelling kit; `docs/KIT.md` is its generated reference |
| `plugins/forty-below/` | everything specific to the game; `plugins/forty-below/STYLE.md` is its taste |
| `windows/` | the two files Windows runs: the setup, and what the shortcut starts |
| `docs/` | deeper notes; `docs/DECISIONS.md` is the dated log; `docs/SETUP.md` puts the app on a PC |
| `tests/` | `node lab.js test` |

## Commands

`docs/COMMANDS.md` is the list, generated from `lab.js`.

```bash
node lab.js test
```

Run it before every commit. `node lab.js docs` rewrites the generated docs.

# Asset Lab

A tool for building, viewing, measuring and reviewing 3D assets that are
made by code. It serves one game:
[Forty Below](https://github.com/mindpretzel1/ball-turret-test), a WWII ball
turret gunner game in which every picture is made by code. The lab reads the
game's repo and never changes it.

An asset is a folder of plain JavaScript in `library/`. There are no scene
files and nothing is exported or imported. The lab draws every picture with
the game's own renderer, shaders and film look, so what you see here is what
the game would show.

## What you need

- Node (22 is what it was run on). No packages to install for the kit and the
  checks.
- A checkout of the game, and Playwright with Chromium, for anything that
  draws a picture.

Tell the lab where the game is (without this it looks for a checkout beside
this repo):

```bash
export FORTY_BELOW_DIR=/path/to/ball-turret-test
```

## The page

```bash
node lab.js build
```

writes `asset-lab.html`. Open it with a double click; it needs no server.
Pick an asset in the tree, turn it, change its settings, read its source and
its reference, run its checks, compare it with the hangar's own prop, and
copy a link to exactly what you see.

## The app

On a Windows PC the lab opens like any program: `docs/SETUP.md` is the
guide (install Git and Node, run one setup file, double-click the icon).
Anywhere else:

```bash
node lab.js app
```

starts a small local server in the background and opens the page in a
window of its own. It fetches the latest version of both repos at each
start, runs the lab's own commands from buttons, and keeps reviews as files
in a folder beside the repos. It never commits or pushes.

## The command line

```bash
node lab.js list
```

```bash
node lab.js render oil-drum
```

```bash
node lab.js check
```

```bash
node lab.js compare oil-drum --with hangar-drum
```

`render` writes a labelled contact sheet and `compare` a side by side with a
difference image, both under `out/`. The same settings and seed give the
identical picture. `docs/COMMANDS.md` lists every command.

```bash
node lab.js test
```

runs the tests. Run it before every commit.

## Where things are

| Path | What it is |
| --- | --- |
| `CLAUDE.md` | the rules of the repo and a map of it |
| `library/` | the assets, one folder each; `docs/ASSETS.md` lists them |
| `core/kit/` | the modelling kit; `docs/KIT.md` is its reference |
| `core/checks/` | the automated checks |
| `core/app/`, `windows/` | the app: its server, and the two files Windows runs |
| `plugins/forty-below/` | everything specific to the game; `STYLE.md` there is its taste |
| `docs/DECISIONS.md` | what was decided and why |
| `docs/round-1/REPORT.md` | what the first round built and found |

Reference photos in `library/` stay in the lab. They are never part of the
game.

# Asset Lab

A separate tool where 3D assets made by code are built, viewed, measured and
reviewed, so that an asset gets better than it would if it were built blind
inside a game scene.

It serves one game: [Forty Below](https://github.com/mindpretzel1/ball-turret-test),
a WWII ball turret gunner game in which every picture is made by code.

This is round 1: a first slice, built to find out whether a lab makes assets
visibly better. This file grows as the lab does.

## What is here so far

- The rules of the repo and a map of it: `CLAUDE.md`.
- Why things are the way they are: `docs/DECISIONS.md`.
- The taste assets are judged against: `plugins/forty-below/STYLE.md`.
- A check that keeps the docs true to the code.

## Running it

Plain Node, no packages to install.

```bash
node lab.js
```

lists the commands.

```bash
node lab.js test
```

runs the tests.

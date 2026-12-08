# core/checks: is the asset sound

`node lab.js check` runs every check for every asset: one line each when it
passes, every finding when it does not. `--geometry` leaves out the two
checks that need pictures; `--verbose` prints the passing ones too.

- `geometry.js`: the checks that need no picture. In the lab's scope, so
  they run in Node and in the page. `checkShape()` runs them all.
  - attached: every piece touches the rest (within 1 mm). `pieces()` finds
    the pieces: triangles joined by shared corners.
  - floor: the lowest point is on the floor and the middle of the asset is
    over what it stands on.
  - poke-through: no piece shows on two sides of another (a handle through a
    cup wall), and no two pieces share a face in one plane (it would flicker).
    A piece that ends inside another is a joint, and fine.
  - dimensions: each measured row of the reference is within tolerance
    (10% unless the row says otherwise).
  - triangles: within the plugin's budget for an asset of that size.
- `run.js`: the command, and the two picture checks.
  - brightness: under the two hangar lights the asset is no darker or
    brighter than the hangar's own props, and does not burn out.
  - seeds: seeds 1, 2 and 3 give visibly different pictures.

## Deviations

A check's finding has a key, such as `poke: rope > end board`. A deviation in
the asset's reference can allow it: `allows: ['poke: rope > end board']`. An
allowance that no longer matches any finding fails the check, so the list of
deviations cannot go stale.

## Pitfalls

- The geometry checks run for seeds 1, 2 and 3: a dent can pull a joint
  apart on one seed only.
- Marks (chips and stains from `marks()`) are left out of every check. They
  sit on the surface on purpose.
- "Inside" is decided by counting how often a ray leaves a piece. It is only
  sure for closed pieces. An open sheet has no inside.

Test: `node lab.js test checks` (no browser). The picture checks are tested
in `tests/render.test.js`.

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
    (10% unless the row says otherwise). A row with `set` is measured on
    the asset built again with those settings (an aircraft's length in
    flying attitude, while it is drawn parked).
  - triangles: within the plugin's budget for an asset of that size.
  - far version (`checkFar()`): it is small and fills the same space as the
    full version. An asset with a `mid` choice of a
    setting named `detail` has that middle version held to the same,
    against the budget's `mid`.
  - poses (`checkPoses()`): attached and poke-through again, in every
    position the asset names for its moving parts. And nothing clips:
    each pose is held to the asset as built. No part may be more than
    10 mm (`CLIP`) deeper inside another, closed, piece than it is as
    built, and two parts that do not pass through each other as built
    may not do so moved (`clip: <part> + <part>`). The first finds a
    wheel folded into a wall; the second a door swung through the skin
    beside it, or a gun barrel through the frame of its window.
  - hooks (`checkHooks()`): each place the asset gives a game to hang
    something from is on the part it names (within 30 mm, `HOOK`) or
    inside it, as built and in every pose: a muzzle goes with its gun.
  - moves (`checkMoves()`): the asset is built at both ends of every
    setting, and each part must be where turning it about its move's
    pivot puts it (within 1 mm, `MOVE`); nothing else may change. A move
    carried by another is tried with both at the end of their travel.
    Every setting must be a move, or named as rebuilt, or given.
  - sits (`checkSits()`): for an asset a man sits in. His limbs in the pose
    the asset gives are as long as the scale figure's own, and nothing he
    is not meant to touch is pressed more than 15 mm into him.
  A poke-through finding says where the two pieces are: an asset of a
  hundred pieces has many with the same part name.
- `eye.js`: for an asset with an eye. `eyeReport()` says how much of the
  game's frame each part fills, where, how much of the frame's middle it
  covers, how sharp its sheet is there, and what the camera's near plane
  cuts open. `checkEye()` is the check.
- `run.js`: the command, and the two picture checks.
  - brightness: under the two hangar lights the asset is no darker or
    brighter than the hangar's own props, and does not burn out.
  - seeds: seeds 1, 2 and 3 give visibly different pictures (a hero is
    compared in the close-up view: its wear is fine).

## Hero assets

An asset with `tier: 'hero'` is one the player sees close all the time. It
is held to more:

- dimensions within 5% (`TOLERANCE_HERO`), unless a row says otherwise;
- a triangle budget and a sheet size of its own, by name, in the plugin's
  `HERO_BUDGETS`;
- it must have a far version;
- from its eye, at most 15% of what is seen may have a sheet coarser than
  two screen points to one of its own, on a screen 1080 high.

An asset with an eye is judged from its eye. The brightness and seeds checks
look at it from outside in the hangar's light, so they are left out for it.

An asset's named `eyes` are judged too, each built with its own settings and
seen through its own near plane. Nothing may be cut open from any of them
(`cut in <name>: <part>`). One that `plays` is a view to play from, and is
held to the openness of the game's own view, which the game plugin measures
and keeps (`PLAY_BUDGET`): it may cover no more of the frame
(`open in <name>: frame`) and no more of the frame's middle
(`open in <name>: middle`; `MIDDLE`, 40% of its width and of its height).
An eye whose `plays` is a number (0.35) may cover that share of the frame
instead of the game's own; its middle is held to the game's all the same.
One with `shares` must give each part named there a share of the frame
within its range (`share in <name>: <part>`). From the true eye the middle
is only reported: the true eye is where it is.

`coverReport()` gives the same numbers for a view that is not a shape, from
a picture of names: the game's own painted interior is measured with it.

## Deviations

A check's finding has a key, such as `poke: rope > end board`. A deviation in
the asset's reference can allow it: `allows: ['poke: rope > end board']`. An
allowance that no longer matches any finding fails the check, so the list of
deviations cannot go stale.

What the picture checks find (brightness, seeds) is allowed the same way:
`'seeds: 1 3'`, `'dark: hangar-door'`. `allowPictures()` marks those and
finds the stale ones.

A clip may be allowed in every pose at once: `'clip: main gear + wings'`.
It goes stale when no pose finds it.

An allowance may be for one pose only: `'<pose>: <key>'`. An asset whose
settings include other compositions of itself (the turret interior's
combat views) names each as a pose, and what is allowed there is
not allowed in the asset as built.

## Pitfalls

- The geometry checks run for seeds 1, 2 and 3: a dent can pull a joint
  apart on one seed only.
- Marks (chips and stains from `marks()`) are left out of every check. They
  sit on the surface on purpose.
- "Inside" is decided by counting how often a ray leaves a piece. It is only
  sure for closed pieces. An open sheet has no inside.
- The clip check compares part with part, so it sees nothing between
  two pieces of one part, nothing in a pair that is already deeper than
  250 mm (`DEEP`) as built, and nothing in a pair that already passes
  through each other as built (a leg whose top is inside its nacelle
  hides the wheel folding into the same nacelle). A part that only a
  pose has (a propeller's blur) is held to nothing.
- A moving sheet that shares corners with the skin beside it is one
  piece with the skin, and is checked against nothing. Stand it half a
  millimetre inside (the B-17G's doors and panes).
- The moves check compares corner with corner, in the order they are
  built. A part must be built once and then turned (`turn()`,
  `turnAbout()`); built again from its angle, a rod's corners fall
  elsewhere round it and a lathe's are counted from another place.
- A piece's triangles are kept in grids (`_nearby()`, `_along()`) so that a
  hero asset's tens of thousands of triangles can be checked in seconds.
  They only narrow the search; the answers are the same as without them.
- `eyeReport()` draws its own small picture, 480 points wide. A part
  thinner than a point of it can be missed.

Test: `node lab.js test checks` (no browser). The picture checks are tested
in `tests/render.test.js`.

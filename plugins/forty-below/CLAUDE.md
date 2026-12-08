# plugins/forty-below

Everything the lab knows about Forty Below. The game's checkout is read, never
written: it is expected in a folder named ball-turret-test beside this repo, or
wherever the environment variable FORTY_BELOW_DIR points.

- `STYLE.md`: the taste an asset is judged against. Read it before making or
  reviewing an asset.
- `plugin.js`: which of the game's files the lab runs (its renderer, shaders,
  film look, kit and hangar), in the game's own order.
- `seam-no-aircraft.js`, `seam-no-missions.js`, `seam-keep-clutter.js`: each
  runs just before one game file and stubs what the lab leaves out, or keeps
  hold of something the game builds and drops.
- `stage.html`: the elements the game's renderer looks for when it starts.
- `adapter.js`: `LAB_HOST`, the only code in the lab's page that touches the
  game's names. It wraps `game:src/hangar/scene.js` (`hangarCollect`,
  `hangarPass`) to put the lab's meshes in the game's own frame.
- `pack.js`: `labPack()` turns a lab shape into the game's mesh data and
  `labSheet()` a painted skin into one of its textures. Used by the adapter
  and by `in-play.js`.
- `play.js` and `in-play.js`: the game itself in play, for before and after.
  `playPage()` opens the game's own built page headless through the game's
  own test helper (`game:tools/lib/browser.js`), starts a mission and holds
  a moment still. `in-play.js` then runs in that page: it wraps
  `game:src/rendering/collect.js` (`collectScene()`) so that a lab asset is
  drawn at the gunner's eye by the game's `drawMesh` and `drawGlass`.
  `node lab.js inplay` uses both. For an asset with a `gameplayEye` it shows
  three pictures: the game as it is, the asset from its true eye, and the
  asset from its gameplay eye (whose lens must be the game's: the game has
  one lens).
- `lights.js`: the lighting presets. Three are the game's light at a place
  the lab picks; `neutral` is the lab's.
- `legacy.js`: the hangar's current props, called from
  `game:src/hangar/dressing.js`, for before and after.
- `materials.js`: material names and the game's code for each.
- `budgets.js`: triangle budgets by size (`BUDGETS`), and a budget by name
  for each hero asset (`HERO_BUDGETS`). First guesses.

## How it works

The build reads the game's files from its checkout and puts them in the page
unchanged, each as its own script, so the lab draws with the game's real
`hangarDraw` and `renderFrame`. Nothing of the game is copied into this repo.

## When the game changes

The lab follows the game's checkout as it is. If the game renames something
the adapter or a seam uses, `node lab.js test plugin` fails and says what.
Fix the adapter; never paste the game's code here to get going again.

## The game in play

- The camera is the gunner's eye, at the origin, and never moves from it:
  58 degrees high, and nothing nearer than 0.22 m is drawn (`FOVY` and
  `NEAR` in `game:src/core/math.js`). `LAB_HOST.eye` hands that lens to the
  viewer.
- What is in the turret turns with the camera: the game draws its gun mesh
  with the camera's own axes. A lab asset with an `eye` is drawn the same
  way, moved so that its eye is the camera.
- The inside of the ball is a painting today (`game:src/ui/interior.js`),
  laid over the picture and lit in the last pass. `window.__noint` turns it
  off; `FX.ring` is the radius of its round window, which the last pass
  also treats as glass. `in-play.js` sets both, and puts them back.
- The play pass casts no shadows and knows no inside: a wall inside a closed
  shell is lit by the sun as if it stood in the open.

## Pitfalls

- The game's files are classic scripts in one global scope. The adapter runs
  after them in that scope; the lab's own code is kept inside `LAB`.
- What shines is decided by the game's shader from the sheet's colour, not by
  the material: only a neutral grey point (neither dark, nor near white, nor
  coloured) reflects, as much as its material's code says. So bare steel is
  painted grey and shines; brass, a blue enamel rim and anything dark are
  matt. With no sheet at all (the hangar's own props) the codes do nothing.
  The plugin test proves all three each run.
- The hangar pass has no clear glass. Lamp glass is a dark mirror; a lit
  globe is drawn as something that gives off light.
- The play pass has glazing (`drawGlass`): a mirror for the sky that hides
  at least three tenths of what is behind it. A part that is all `glass`
  goes there. It is never clear.
- `adapter.js` gives the skin to the game as an ordinary texture of a mesh,
  the way the game's aircraft have theirs.
- The hangar's near plane is 0.25 m. For a small asset the viewer uses a
  longer lens rather than a nearer camera.
- Film look off means exposure and screen gamma only: no bloom, film curve,
  grade, vignette or grain.

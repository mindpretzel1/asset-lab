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
- `adapter.js`: `LAB_HOST`, the only code that touches the game's names. It
  wraps `game:src/hangar/scene.js` (`hangarCollect`, `hangarPass`) to put
  the lab's meshes in the game's own frame.
- `lights.js`: the lighting presets. Three are the game's light at a place
  the lab picks; `neutral` is the lab's.
- `legacy.js`: the hangar's current props, called from
  `game:src/hangar/dressing.js`, for before and after.
- `materials.js`: material names and the game's code for each.
- `budgets.js`: triangle budgets by size. First guesses.

## How it works

The build reads the game's files from its checkout and puts them in the page
unchanged, each as its own script, so the lab draws with the game's real
`hangarDraw` and `renderFrame`. Nothing of the game is copied into this repo.

## When the game changes

The lab follows the game's checkout as it is. If the game renames something
the adapter or a seam uses, `node lab.js test plugin` fails and says what.
Fix the adapter; never paste the game's code here to get going again.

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
- `adapter.js` gives the skin to the game as an ordinary texture of a mesh,
  the way the game's aircraft have theirs.
- The hangar's near plane is 0.25 m. For a small asset the viewer uses a
  longer lens rather than a nearer camera.
- Film look off means exposure and screen gamma only: no bloom, film curve,
  grade, vignette or grain.

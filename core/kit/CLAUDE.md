# core/kit: the modelling kit

What an asset file builds with. Pure JavaScript with no browser and no game
in it: the same files run in Node (for the checks) and in the page (for the
pictures). `docs/KIT.md` is the reference, generated from the comments here.

## Files, in load order

- `vec.js`: vectors as `[x, y, z]` arrays, `TAU`, `DEG`.
- `random.js`: `seeded()` and smooth noise (`noise3()`, `cloud3()`).
- `shape.js`: the `Shape` class (a list of triangles), `colour()`, `tone()`,
  `join()`, and `shapeNormals()`, which makes the soft normals.
- `primitives.js`: `lathe()`, `box()`, `rod()`, `ball()`, `disc()`, and
  `rounded()` for paths. Bevels are built into `lathe()` and `box()`.
- `deform.js`: `refine()`, `dent()`, `warp()`, as methods of a Shape.
- `surface.js`: `grime()`, `rust()`, `mottle()` (soft washes of colour) and
  `marks()` (small crisp patches laid on the surface).
- `measure.js`: `measure()`.
- `registry.js`: `asset()`, `part()`, `reference()`, `buildAsset()`,
  `makeRegistry()`, `runSource()`.

## Conventions

- Metres. y is up, the floor is y = 0, an asset stands at the origin and
  faces +z. Seen from the front, +x is on your left: the game's frame is
  left-handed and the kit keeps to it.
- These are classic scripts joined in the order of `core/load-order.txt`
  into one scope. Every top-level name must be unique across them. A name
  that starts with an underscore is private; every other one is something
  asset files can use, and should have a comment above it (the comment is
  its entry in `docs/KIT.md`).
- A block takes one object of named settings: `box({ size, bevel, colour })`.
  An unknown measurement or setting is an error with the valid names in it.
- Nothing changes a Shape in place. Every step returns a new one.
- Randomness comes from `seeded()` only, never `Math.random`: the same
  settings and seed must give the identical shape.
- Steps that bend a shape (`dent()`, `warp()`) move a point only as a
  function of where it is, so faces that met before still meet after.
  That is what lets them run over a whole joined assembly.
- `marks()` go last: they are laid on the surface as it is at that moment.

## Pitfalls

- `refine()` multiplies triangles fast. Refine only the part that needs it,
  and only as fine as the dents or grime that follow.
- A wash (`rust()`, `grime()`) is only as fine as the triangles under it.
  For something crisp, use `marks()`.
- `lathe()` closes a profile that does not start or end on the axis. Pass
  `open: true` for a band or a tube with no ends.

## Test

`node lab.js test kit`. No browser needed.

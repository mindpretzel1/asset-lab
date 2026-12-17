# core/kit: the modelling kit

What an asset file builds with. Pure JavaScript with no browser and no game
in it: the same files run in Node (for the checks) and in the page (for the
pictures). `docs/KIT.md` is the reference, generated from the comments here.

## Files, in load order

- `vec.js`: vectors as `[x, y, z]` arrays, `TAU`, `DEG`; `v3turn()` about
  the three axes, `v3about()` about any line.
- `random.js`: `seeded()` and smooth noise (`noise3()`, `cloud3()`).
- `shape.js`: the `Shape` class (a list of triangles), `colour()`, `tone()`,
  `join()`, and `shapeNormals()`, which makes the soft normals.
- `primitives.js`: `lathe()`, `box()`, `rod()`, `ball()`, `disc()`, `dome()`, `pierced()`
  (part of a hollow ball, with openings), and `rounded()` for paths. Bevels
  are built into `lathe()` and `box()`. For hulls and wings: `loft()` (a
  skin through rings of points, with faces left out or glazed), its rings
  `ovalRing()` and `aerofoilRing()`, `aerofoil()` and `curveThrough()`.
- `deform.js`: `refine()`, `dent()`, `warp()`, `trim()`, as methods of a Shape.
- `surface.js`: `grime()`, `rust()`, `mottle()` (soft washes of colour) and
  `marks()` (small crisp patches laid on the surface).
- `measure.js`: `measure()`, `seenFrom()` (a small picture of what an eye
  at a point sees, made here with no renderer), and the geometry helpers
  the checks and the skin share.
- `materials.js`: `MATERIAL_LOOKS` (what each material looks like close up:
  wood grain, enamel, painted steel) and the wear layers: `chips()`,
  `streaks()`, `dust()`, `polish()`, `scuffs()`, `stains()`, `soot()`, and
  the skin's own rust and grime. For things seen close: `lettering()` (a
  placard, the name over a switch), `dial()`, `rubbed()` (hands, boots and
  belts), `oil()` and `rivets()` (painted heads, not shapes). For light:
  `shadowed()` (baked soft shadow) and `dimmed()` (quiet away from a line
  of sight, for something composed for one eye).
- `skin.js`: `paintSkin()` unwraps a shape onto one sheet (`SKIN_SIZE`
  points square) and paints every point from where it lies on the model.
  `paintAsset()` does it the way an asset asks for it. An asset's own
  paint is a list of layers from its `finish()`; `blockInk()` in
  `materials.js` says where the strokes of block capitals fall, for
  markings on a surface that is not flat.
  `paintSkin()` is three steps in a row, which a window runs on several
  cores at once: `skinPlan()` (what the shape says, worked out once),
  its `rows` (some bands of the sheet, painted) and its `finish`. There
  is one painter: a sheet painted in bands is the same sheet, byte for
  byte, and the kit test holds it to that. `skinAsk()` is what
  `paintAsset()` hands the painter.
- `registry.js`: `asset()`, `part()`, `reference()`, `buildAsset()`,
  `makeRegistry()`, `runSource()`. `layoutFor()` reads how an asset is
  laid out for a person in the app (`name`, `groups` of parts, `panels`
  of settings, `labels`, `presets` that are its poses) and says what is
  wrong with it. An asset may say that it does not stand
  on the floor (`rests: false`) and where its user's eye is (`eye`). The
  top of the file lists everything an asset may declare: `far()` for its
  far version (or a setting named `detail` with a `far` choice, when every
  level of detail comes from the same parts, as the B-17G's do), `tier`, `poses`, `skin`, `layout` (measurements that
  several parts share), `eyes` (other places to look from, by name, each a
  composition of the same asset for some moment of its use), `sits` (where a man's joints are when he uses it),
  and, for a game that moves the parts itself, `hooks` (places it hangs
  things from: a muzzle, where an engine burns) and `moves` (the pivot,
  axis and degrees of every moving part). A part's function may return
  several shapes by name; each is then a part of its own.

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

## Surfaces: the painted skin

An asset's look close up is not in its triangles. `paintSkin()` paints one
sheet for the whole asset: each material's own look first, then the wear
layers the asset lists under `wear`. Wear is placed by the shape: chips on
outward edges, rust in chips and seams, dust on what faces up, grime in
inward corners and near the floor, streaks below edges. A joint between two
pieces is painted dark, because the game's light does not know it is there.

Baked light goes further, for an asset that asks for it with `shadowed()`:
soft shadow in crevices, at joints, in the gap under a part and under or
behind anything bigger. `_shadeField()` in `skin.js` marks the shape's
surfaces in a grid of small boxes and asks, for each point of the sheet, how
much surface there is in the space its face looks into. It holds no
direction of light, only where light of any kind has trouble getting to,
so it stays right under whatever light the game puts on the asset. Glass
casts none.

- A piece, for the skin, is triangles that share whole edges. Model separate
  things (each board, each nail) as separate blocks and the skin gives every
  board its own grain and a dark seam between neighbours.
- The colour given to a block tints its material. Bare `steel` and pale
  `enamel` stay grey whatever the tint.
- A layer is a small object with a `paint(c)` function; `c` is the point
  being painted (the list of what it holds is at the top of `skin.js`). A new
  kind of wear is a new function in `materials.js`, about ten lines.
- A point of the sheet covers one to four centimetres of a large asset
  (`c.dot` says how much, in metres). A line thinner than that, a joint
  between two sheets of metal or a row of rivets, is painted by the share
  of the point it covers. Painted as whole points it is a fat line; and
  by a test of the point's middle alone it is a row of dashes.
  `library/b17g/finish.js` has the few lines (`covers()`).
- `glass` is marked see-through on the sheet. What a renderer does with that
  is the game plugin's business: see `plugins/forty-below/CLAUDE.md`.
- A point is more than its colour. `paintSkin()` also keeps a second sheet
  in the same layout, `skin.surface`: how the surface leans at each point
  (from `high`, millimetres a layer raises or sinks it), how rough it is
  and how much of it is metal. A material gives the last two (`rough`,
  `metal` in `MATERIAL_LOOKS`); a layer that bares, dulls or wets a point
  changes them as it changes the colour.

## Pitfalls

- Painting a sheet takes one to three seconds at 1024 points square, and
  forty to fifty at 4096 for an asset of 35,000 triangles (baked light
  adds about a tenth). It is done once for each set of settings and
  kept. An asset can ask for a smaller sheet (`skin: 256`), a larger one,
  or none (`skin: false`).
- A sheet has one fineness (points to the metre) for the whole asset, set
  by how well its patches pack. An asset with an eye can ask that surfaces
  the eye cannot see be painted coarser (`skin: { size, unseen }`): the
  rest then gets finer. "Seen" is decided by `seenFrom()` through the
  game's lens, a whole patch at a time.
- An outward edge within 6.5 mm of another piece counts as a seam: it does
  not chip, and dirt reaches it. Leave real gaps real.
- `refine()` multiplies triangles fast. Refine only the part that needs it,
  and only as fine as the dents or grime that follow.
- A wash (`rust()`, `grime()`) is only as fine as the triangles under it.
  For something crisp, use `marks()`.
- `lathe()` closes a profile that does not start or end on the axis. Pass
  `open: true` for a band or a tube with no ends.

## Test

`node lab.js test kit`. No browser needed.

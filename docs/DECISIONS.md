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

### The kit: a lab kit, written for the game to adopt

The game already has a modelling kit (`MB` in its `src/models/kit.js`). The
lab does not build on it and does not copy from it. It has its own kit in
`core/kit/`, designed so that the game can take it later.

Why not build on `MB`:

- `MB` writes triangles straight into one flat list for the GPU. Nothing
  remembers which part a triangle belongs to, so there is no selecting a
  part, no ghosting the rest, no per-part check.
- It has no bevels, no way to bend or weather a finished assembly, and no
  measuring. The brief asks for all three as core operations. Adding them
  to `MB` means changing the game's file, which this round must not do, or
  keeping a patched copy, which is the silent fork the brief warns against.
- The checks should run without a browser. The lab kit is plain data in,
  plain data out, so the geometry checks run in Node in milliseconds.

What "designed for adoption" means here:

- Same world as the hangar's props: metres, y up, floor at y = 0, built at
  the origin facing +z, the game's left-handed frame.
- Same style as the game's source: classic scripts, one scope, no packages,
  seeded randomness only.
- The kit never writes a vertex in the game's format itself. The plugin
  packs a Shape through the game's own `MB.vtx`, so a built asset is an
  `MB`-compatible list and `MB.put` can place it like any hangar prop.
- Material names in the kit map to the game's material codes in one plugin
  file.

What adopting it would cost the game: the kit's files (about 700 lines)
and each asset's source go into its page. Nothing is exported or converted.

Overlap, so nobody is surprised: `lathe`, `box`, `rod`, `ball`, `disc` do
jobs that `MB.tube`, `box`, `ell`, `disc` also do. The lab ones add bevels,
soft normals weighted by face area, parts and colours per point.

**Check this decision.** If you would rather the lab extend `MB` in the
game repo, that is a change to make with the game's developer, not here.

### Building blocks take named settings, not tagged arguments

The brief's example reads `tube(base(0), top(height), radius(...))`. The kit
uses `lathe({ profile, sides, bevel, colour })` instead. Why: a helper named
`top` cannot exist in a browser page (`window.top` is taken and cannot be
replaced), an object of named settings is ordinary JavaScript that every
reader already knows, and a misspelt or unknown name can be reported with
the valid ones.

### Parts are files, an asset is a folder

`library/<asset>/asset.js` declares the asset (what it is, its settings, how
the parts go together and are weathered as one). Every other `.js` file in
the folder is one part, named after its file. Why: the asset tree comes
straight from the folders, and the code panel shows a part's real file.

### Wear is of two kinds

Washes (`rust`, `grime`, `mottle`) shift the colour at each point: soft, and
free. Marks (`marks`) are small crisp shapes cut to fit the surface under
them, a few triangles each: chips, stains, rust blooms. Why: the game's
props have no painted texture, so colour per point is all a prop has, and
that is too coarse for a chip. Marks give crisp detail without a texture.

### One renderer: the game's files, read at build time, with three seams

The page holds 27 of the game's own source files (renderer, shaders, film
look, kit, hangar), read from the game's checkout when the page is built and
run unchanged. A hangar picture is the game's `hangarDraw()`; a sun picture
is its `renderFrame()`. The lab adds what stands in the frame, not how the
frame is drawn.

Three small seams (`plugins/forty-below/seam-*.js`) run just before one game
file each: one stands in for the aircraft models and game state the lab does
not load, one for the mission table, one keeps the hangar's floor clutter
that the game builds and then drops. Why seams and not a copy: a copy drifts
the day the game changes; a seam breaks loudly, and the plugin test says so.

The game was not changed. A cleaner hook on the game's side (a way to ask
for "the hangar without the bomber") would replace the wrapping in
`plugins/forty-below/adapter.js`. That is a request for the game's
developer, not something the lab does.

### The built page is not committed

`asset-lab.html` is written by `node lab.js build` and ignored by git. Why:
it holds the game's code and each asset's previous version, so it would
change with every commit to either repo and could never be kept current by a
check. One command makes it.

### Where the lights stand

- Hangar lamp: clear floor off the bomber's port wing, under a lit pendant,
  in view of the menu camera. The game-distance view uses the same place.
- Overcast doorway: four metres inside the open doors.
- High altitude sun: the play frame's light as the game starts it.
- Neutral: the lab's own. White key, grey fill, grey backdrop.

The places are the lab's choice. The light at them is the game's.

### Film look off

Exposure and screen gamma only. No bloom, film curve, colour grade, vignette
or grain. Why: it shows what the film look adds, and a picture without grain
is easier to compare.

### Tests that need the game fail without it

`plugin` and `render` tests need the game's checkout and Chromium. Without
the checkout they fail with one line saying so. Why: a quiet skip reads as a
pass.

### What the checks mean

- "Attached" means within 1 mm of the rest. A real joint has no gap; 1 mm
  cannot be seen at prop scale.
- "Pokes through" means a piece shows on two separate sides of another: a
  handle that comes out inside the cup. A piece that ends inside another is
  how parts are joined in this kit, and is fine. Something that really does
  pass through (an axle, a rope through a hole) is declared as a deviation.
- Brightness is judged against the hangar's own props in the same light, not
  against a fixed number. Why: "too dark" only means something next to what
  already stands in the scene. An asset may be a quarter darker than the
  darkest hangar prop and 15% brighter than the brightest.
- The geometry checks run for three seeds, the picture checks compare them.
- A deviation that allows something no check finds any more is a failure.
  Why: otherwise the list of deviations goes stale.

### The scale figure's numbers

1.74 m is the brief's figure. Period sources put the average soldier between
1.727 m (men entering the Army) and 1.757 m (AAF cadets). No height for ball
turret gunners in particular was found; 1.65 m is about the 15th percentile
of AAF gunners measured in 1942, so the smaller figure is "a small gunner",
not a documented average. Landmarks are from 4,000 USAF flyers measured in
1950. Sources: `docs/SIZES.md`.

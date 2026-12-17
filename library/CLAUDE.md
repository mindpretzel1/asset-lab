# library: the assets

One folder for each asset. The folder is the asset: its files are its parts.
`docs/ASSETS.md` lists them all with their settings and how they measure
(generated). `plugins/forty-below/STYLE.md` is the taste they are held to.

## What is in an asset folder

The oil drum is the example to copy.

- `library/oil-drum/asset.js`: `asset()` declares it: what it is, its status, its named
  settings (each with a note, and a range or choices), how its parts are
  joined, and its wear.
- One file for each part, named after the part (`library/oil-drum/body.js`),
  each calling `part()`. A
  part is a function from the settings to a Shape, one building step a line.
  Parts that share measurements may share a file, named after the first of
  them with a dash for a space (`library/turret-interior/hand-control.js`
  holds the hand control and its grips).
- An asset with paint of its own beyond wear (sheets of metal that differ,
  panel lines, markings) keeps it in a file of its own that calls
  `finish()`: layers laid before the wear. `library/b17g/finish.js` is the
  one to copy, and the name to use. It is the only file in an asset folder
  that is not a part.
- `library/oil-drum/reference/reference.js`: `reference()` holds what the
  asset is held to:
  dimensions with sources, period photos, a checklist answered from the
  contact sheet, deviations made on purpose, and what was not confirmed.
- The photos, beside it. They stay in the lab and never ship. A drawing
  of the real thing to scale can be registered there too (`drawings`:
  which way each view looks, where the asset's origin falls in it, its
  points to the metre); `node lab.js overlay <asset>` lays the model over
  it. The B-17G has one.

An asset with many parts or settings says how the app lays them out, in
its asset file: `groups` (its parts in a few plain groups), `panels` (which
settings pose it and which point its guns; the rest are its look), `labels`
(a setting's name in plain words), `presets` (the poses that get a
button) and `sides` (what its directions are called: a B-17's front is
its nose). `library/b17g/asset.js` is the one to copy. Nothing in them
changes what is built.

A part that a setting turns gets a handle on its hinge in the app, with
nothing more declared: the handle is drawn from the asset's `moves`, the
same pivots and axes the game is given. So a move must stand where the
part stands in every pose (the B-17G's are tipped with her when she sits
tail down).

An asset folder has no notes file of its own: its asset file and reference
describe it.

## Making or changing one

1. Read `core/kit/CLAUDE.md` and `plugins/forty-below/STYLE.md`.
2. Find the real thing first: dimensions with a source for each, photos with
   their date and rights. Say what could not be confirmed.
3. Build it in metres from real numbers, standing on the floor at the origin,
   facing +z. Model separate things as separate blocks.
4. `node lab.js check <asset>` until it passes; `node lab.js render <asset>`
   and look at the sheet; answer the checklist from what the sheet shows, not
   from what was intended.
5. `node lab.js docs`, then `node lab.js test`.

## Rules

- A reference dimension has a source (a number in the list of sources), or
  is `like` a row of the everyday sizes (`docs/SIZES.md`), or is a `landmark`
  of the scale figure.
- A check that fails for a good reason is allowed by a deviation that names
  it (the folding chair's bolts are one), never by loosening the check.
- A photo says what it shows, who took it, when, its rights and its source.
  A close-up of the material itself is marked as one.
- Status is `draft`, `approved` or `rejected`: `node lab.js status`.

## Pitfalls

- Blocks that only share a corner are one piece to the checks but separate
  pieces to the skin. A gap of a millimetre or two between boards is what
  gives the dark seam.
- A long bar on a slant wastes the skin's sheet: the folding chair has about
  2 mm to a painted point for that reason.
- The seed must change the picture by at least 1%, or the seeds check fails.
- A ring set on a face (a bezel, a stiffening rib) must stand on it, not
  sink into it: sunk, it cuts the face in two and the poke-through check
  says the face goes through the ring. Stand it half a millimetre off, or
  draw the rib into the face's own outline.
- A bracket to a thin wall ends inside the wall, square to it. One that
  arrives on a slant puts a corner out the far side.
- A choice setting's values may be whole sets of measurements: the turret
  interior's `composition` picks between the ball as built and combat views
  drawn for one eye each. Name every other composition as a pose, so that
  it is checked too, and record every difference as a deviation.
- `lathe()` closes a profile that does not start or end on the axis with a
  flat end. A ring (a cowling, a tyre's bead) needs `open: true` and a
  profile that returns to its first point, or its mouth is a disc.
- A plate round a shaft cannot be a sheet: the shaft shows on both sides
  of it. Draw the plate into the shaft's own outline (the B-17G's engine
  and its baffle are one turned shape).
- A bulkhead in a skin stands half a millimetre inside it, at a station
  the skin has a frame at, with its rim cut back: touching, not crossing,
  and not in the skin's plane.
- A hinged surface turns in a hollow in what carries it, on arms: built
  as one section cut in two at the hinge line, the two share corners and
  are one piece that is never checked (`library/b17g/asset.js`, `ring()`
  and `hinged()`).
- A door or a pane is a piece of its own, half a millimetre inside the
  skin's opening. Sharing the opening's corners it is one piece with the
  skin, and what goes through it goes unnoticed.
- A part that is all glass is drawn as glass; one that is glass and
  metal is drawn as metal. A turret's dome and its guns are two parts.
- Name a pose for each end of every moving part's travel, in the company
  it keeps there. Two settings at their limits together may reach where
  neither does alone (a waist gun full down and full forward).
- A part the game will turn is built once, in one place, and then turned
  as a whole about its hinge (`turnAbout()` for a hinge line that leans).
  Bent section by section, a surface on a swept hinge shears; and a part
  that moves on its own is a part of its own, by name (the B-17G's
  `left flap` and `right flap` come from one function).
- Things several parts and the asset's `hooks` and `moves` must agree on
  (where a gun turns, which settings point it) go in one table in the
  asset's `layout`: `library/b17g/asset.js` has its guns there.
- Two rods that end at the same point become one piece. End them a little
  apart if something crosses there.
- A skin in lengths that can come off (the B-17G's `left outer wing`,
  `fin top`): close each length at both ends and stand it half a
  millimetre from the next. Sharing a rib's corners, two lengths are one
  piece that is not closed, and nothing is checked against its inside.
  The same goes for a flap's end at a rib: stop it short.

Test: `node lab.js test assets`.

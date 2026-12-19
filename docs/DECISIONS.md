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

`status: 'draft' | 'approved' | 'rejected'` in `asset.js`. The page shows it;
`node lab.js status` changes it (see "The page shows status but does not set
it" below). Why: one place, and a status change shows up in a diff.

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

What adopting it would cost the game: the kit's files (about 1,100 lines
with the materials and the skin painter)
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

Later the same day: an asset now has a painted texture after all (see
"Surfaces: one painted skin for each asset"). Washes and marks stay; the
five props use the skin for chips and rust.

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

### Surfaces: one painted skin for each asset

Asked for during the round: the shapes were good, the surfaces flat. The
game's hangar pass has one way to carry detail finer than a triangle: a
texture on the mesh, which is how the aircraft get their skins. So an asset
gets one sheet, painted by code from the shape (`core/kit/skin.js`), and the
plugin hands it to the game as that texture. Why this and not a lab shader:
the lab must show what the game will show, through the game's renderer.

- The materials and the wear are a shared library (`core/kit/materials.js`),
  not written into each prop.
- Wear is placed by the shape, read once for every point of the sheet: how
  far to an outward edge, to an inward corner, to another piece, how far
  below an edge, which way it faces, how high it is.
- The earlier washes (`surface.js`) stay. They colour corners of triangles,
  and now tint the material under the skin.
- Learned from the game's aircraft skin (`game:src/models/skin.js`):
  wear in layers over a base, streaks that start at a seam and run one way,
  chips that show the metal under the paint. Not copied: that painter is
  written for one aircraft's panels.

### What shines is the game's rule, and it limits the props

The game's mesh shader lets a point reflect only if its texture colour is a
neutral mid grey, and then as much as the material code allows. Found by
reading `game:src/shaders/mesh.js` and proved by three tests. What follows:

- Bare steel, tinplate and pale enamel are painted grey, and shine.
- Brass, coloured enamel and anything dark or near white are matt.
- The hangar's own props have no texture, so their material codes do
  nothing. Worth telling the game's developer.
- Worn spots are painted as bright grey metal so that they shine, and dirt
  is brown so that it does not: that is how "polished where worn, matt where
  dirty" is done here.

The lab does not change the shader. A wider rule is the game's to decide.

### Joints are painted dark

The game's hangar light has no shading in corners, so two boards side by
side read as one lit surface with a bright line where a bevel catches the
lamp. The skin darkens every point within 5 mm of another piece. It is a
painted shadow, the same in every light.

### A piece is one thing for the checks and another for the skin

The checks call triangles that share corners one piece: a nailed box is one
object and must not be reported as boards poking through boards. The skin
needs each board on its own (its own grain, a seam to its neighbour), so it
joins triangles only across whole shared edges. One helper, one switch.

### The page shows status but does not set it

An offline page cannot write to the repo. Status lives in the asset's own
file and is set from the command line (`node lab.js status`); the page shows
it and the command. Why not keep it in the browser: it would then be a
second place, and one that a commit does not carry.

### Sliders draw a small skin while they move

A full skin takes one to three seconds, too slow to follow a hand. While a
slider is dragged the page asks for a 256 point skin and draws at once; on
release it paints the full one. The quick picture is never what a link or
the command line gives.

### A comparison ends with game distance

`node lab.js compare` shows three close views and then the game's own menu
frame, and prints how much of each picture changed. Why: round 1 found that
props which differ a great deal close up differ by under 1% of the picture
at the menu's 18 m. A comparison that left that out would flatter the work.

### The round-1 report is a dated record

`docs/round-1/` holds the report and the stills it points to. It is not kept
up to date: it says what was true on its date, like this log.

## 2026-12-08: round 2

### The gunner's eye belongs to the asset

An asset that is used from inside says where its user's eye is (`eye` in
its `asset.js`, in its own coordinates). The viewer's `eye` view stands the
camera there with the lens the plugin reports for the game in play. Why: the
game's camera never leaves the gunner's eye, so that one frame is what the
asset is for, and it should be one click away while modelling. The lens is
the game's, read from its files, not a number kept here.

### Before and after are drawn by the game's own page

`node lab.js inplay` opens the game's built `index.html` through the game's
own test helper, starts a mission, holds a moment still and takes the frame.
Then the lab's asset is put into that running page and the same moment is
drawn again. Why: the "before" must be what the player sees, HUD and all,
and the "after" must be the same sky and the same instant. The game's
checkout is not written to; what is changed is a page in memory.

It depends on the game's `tools/lib/browser.js`, `collectScene`, `drawMesh`,
`drawGlass`, `SCN`, `MODELS.guns`, `__noint` and `FX.ring`. The plugin test
fails if any of them goes.

### Glass is the game's glazing where the game has glazing

The kit's `glass` is marked see-through on the painted sheet. In the play
frame a part that is all glass goes to the game's glazing pass, as an
aircraft's canopy does. In the hangar frame it stays a dark mirror, because
that pass has no glazing. Why: the lab shows what the game would show. The
round 1 lamp changes with this under the two play lights, where its glass
is now seen through.

### A new building block: part of a hollow ball

`dome()` builds a band of a ball with wall thickness and openings. Why: the
turret's shell is one, and its windows are openings between ribs that run
like lines of longitude. Cutting holes in a finished shape would need a
general cutter, which the kit does not have and this does not need.


### Hero assets are a tier, with their own rules

An asset says `tier: 'hero'` when the player sees it close for the whole of
play. It is then held to 5% on its dimensions instead of 10%, to a budget
recorded under its own name instead of one by size, and it must have a far
version. Why: a prop is seen from 18 m, so a 10% error and a size-class
budget were enough. The inside of the turret is seen from half a metre.

### A far version is a second builder, not a setting

`far('<asset>', settings => Shape)` builds what is drawn when the asset is
too far off for its detail to show. The check holds it to its triangle
budget and to the same box as the full version. Why a separate builder: a
"detail" setting would thread through every part, and the far version is
written differently anyway (a few plain blocks).

Not done: a check that the two look alike at the distance where they would
swap. The game has no such distance yet; it draws one version of everything.

### Moving parts are checked as named poses

An asset lists the positions it must be sound in (`poses`). Each is built
and checked for loose pieces and poke-through. Why: a belt that clears its
chute with the guns level can cut through it with the guns down, and the
default settings would never show it.

### The eye report is drawn by the lab, not read back from the renderer

`node lab.js eye` and the "from the eye" check work out what is seen with a
small picture of their own (`seenFrom()`): which triangle is nearest along
each line of sight. Why: it needs part names and distances, not colours;
it runs in Node; and it cannot be thrown off by light, film grain or glass.
It uses the game's lens, which the plugin reads from the game.

### A sheet spends its points where the eye can see

A hero asset's sheet has one budget. `skin: { size, unseen: 0.4 }` paints
any patch of surface that the eye cannot see at 0.4 of the fineness, and
the rest gets finer. Why: the game's camera in play never leaves the eye or
turns within the turret, so the back of the seat is never on screen. If the
game ever lets the gunner look round, `unseen` goes back to 1.

The sheet's patches are now packed with a skyline packer instead of in rows.
The round 1 props gained 3 to 8% in fineness from it; their sheets are laid
out differently than before, so a comparison with their previous version
shows small differences all over.

### A part file may hold the parts that share its measurements

The rule was one file for each part, named after the part. The turret's
interior has 23 parts; the shell, its panes and its ribs are built from one
list of openings, and three files could not share it. Now a file is named
after a part it declares (a dash for a space) and may hold others that
belong with it. Measurements that parts in different files share go in the
asset's `layout`, which every part receives beside the settings. Why: one
fact in one place matters more than one part in one file.

### A man who sits in an asset is part of its checks

An asset may say where a man's joints are when he uses it (`sits`).
`node lab.js check` then holds the pose to the scale figure's own limb
lengths (within 6%; the trunk may be up to 15% shorter, for a curled back)
and looks for 15 mm of give round every limb. Why: "a 1.65 m gunner fits"
is a claim about numbers, and a picture of a figure in a seat can be made to
look right with limbs of any length. The figure is still a lab tool: the
game shows no people.

### Rivets, writing and dials are paint

`rivets()`, `lettering()` and `dial()` paint onto the sheet. Why: the game
bakes one sheet per asset, a few hundred rivet heads as shapes would cost
thousands of triangles and as many pieces to check, and at arm's length a
7 mm head is a few points across either way. What is lost: a head has no
edge against the sky and takes no highlight of its own.

### The quick sheet scales with the asset

A `quick` picture painted every asset at 256 points square. The turret's
interior has 171 pieces; at 256 its patches ran together, colours bled and
the glass stopped being glass. Quick is now a quarter of the asset's own
sheet each way, and never under 256.

### 2026-12-08: A punched tube is a kit shape

The barrel jackets of the .50s are tubes with round holes, seen from a
hand's width in the turret. Painted holes do not let the barrel show
through, and the game has no cut-out materials. So `pierced()` builds the
tube with real eight-sided holes, closed and in one piece: 4,400 triangles
for a jacket, which is why it is a hero's shape and not for scenery.

### 2026-12-08: No drawing was laid under the guns

The round asked for a blueprint overlay if a clean side view was found. The
only square side view is a printed photograph in TM 9-225 (1942) of the
earlier gun, with a slotted jacket and a slide the turret gun does not have.
Its stations were measured (to about 4%) and are reference dimensions of
`twin-fifties` instead. An overlay of a different gun would have shown
differences that are not mistakes.

### 2026-12-08: A hero's seeds are compared close up

Two seeds must change 1% of an asset's picture. The guns are dark steel
whose wear is chipped edges and thin scrapes: from where the whole pair
fits the picture, one seed's wear is under a point wide and the check read
0%. A hero is made to be seen close, so its seeds are compared in the
close-up view, where the guns differ over 2%. The phosphate finish also had
nothing under it, so chips and scrapes showed nothing: it now wears to bare
steel, as these guns do.

### 2026-12-08: Two eyes: authentic and gameplay

From the gunner's true eye the interior is too crowded to play from: the
sight's case and head fill the middle of the frame. The interior stays
true; what moves is the camera. An asset may declare a `gameplayEye`
beside its `eye`: an offset from the true eye and a lens. The viewer shows
both (`eye`, the authentic view, and `eye-gameplay`), the sheet starts with
both, and `node lab.js inplay` sets the game's painting, authentic and
gameplay side by side.

The gameplay eye looks the same way as the true one, so the guns' aim stays
where it was in the frame. It is given relative to the true eye, so it
turns with the ball.

### 2026-12-08: The middle of the frame must be clear in the gameplay view

The eye report now says how much of the frame each part covers and how
much of its middle: the middle 40% of its width and of its height, a
starting figure. The check holds the gameplay view to it (a part over 2% of
the middle is a finding) and only reports it for the true eye, which cannot
be moved.

The turret interior does not meet it, and no camera place does: its round
window is 16 degrees from middle to edge, and that middle reaches 21. The
finding is allowed by a named deviation that says so, and the check prints
the numbers every time (40% of the middle blocked, the middle 20% clear).
The 58 degree lens of the game is kept: a wider one makes the window
smaller in the frame (62 degrees: 46% blocked). What would clear more is in
`docs/round-2/INTEGRATION.md`; each is a decision for the game.


### 2026-12-08: Named eyes replace the gameplay eye

The turret is to have two compositions, like a real gunner: riding in the
ball, then face to the sight when fighters come. So an asset no longer has
one `gameplayEye` but any number of named `eyes`. Each is given from the
true eye (right, up, back) and may bring settings the asset is built with
for that view, a near plane of its own, and a lens. The viewer's view is
`eye-<name>`; the sheet has a row for each; `node lab.js inplay` shows the
game as it is beside each of them.

A near plane of its own is honest only where the interior is drawn apart
from the world: into a picture, or in a pass of its own. Both are what
`docs/round-3/INTEGRATION.md` proposes.

### 2026-12-08: The game's own view is the budget for a view to play from

Replaces "the middle of the frame must be clear in the gameplay view". That
rule could not be met by the real ball, and it was the wrong measure: the
game's own painted view is not clear in the middle either (the sight's
frame is there), yet it plays well.

The lab now measures what the game's own view covers, in the game itself:
the two pictures its interior is painted into, and whatever of the frame
changes when its gun mesh is left out. It covers 29.3% of the frame and 3.1%
of its middle (window ring 10.2%, ribs and placards 6.6%, knees 6.5%, guns
4.0%, sight 1.1%, shell 0.8%). `node lab.js budget` writes that to
`plugins/forty-below/play-budget.js`; the plugin test measures again.

An eye that `plays` may cover no more of the frame and no more of its
middle. An eye may also hold parts to a share of the frame (`shares`). The
per-part middle rule is gone; the middle is still reported for every eye.

### 2026-12-08: The turret has two compositions; the one played from is a stage set

Accuracy serves the player (STYLE.md). The real ball cannot be played from:
from any eye in it at least two thirds of the frame is covered. So the
interior has a setting, `composition`. `as built` is the ball as it was,
and everything in its reference is held to it; the authentic eye and the
resting eye look at it. `at the sight` is a stage set for the eye named
`sight`: a wider window, the front of the shell open between four ribs,
the K-4 reduced to its glass, the guns drawn lower and further back, and
nothing else built. Each difference is a deviation in the reference with
its reason.

It is laid out as the game's own painted view is (ribs, glass, the ring for
the azimuth card), so that the game's reticle and card need not move, and
it is held to what that view covers: it covers 26% of the frame against the
painting's 29%, and 2.7% of its middle against 3.1%.

The stage set is one asset with the real one, not a second asset: it shares
the shell's and the guns' code, and is checked as a pose. An allowance may
be for one pose only (`'<pose>: <key>'`).

The guns fill about 4% of that frame. The 8 to 10% asked for cannot be had
with guns of true size and spacing: their share is their thickness over
their distance from the sight line. It would need jackets half as thick
again, or guns so close together that their muzzles stand in the middle of
the frame. Left as a decision.

### 2026-12-08: Baked light is soft shadow only, with no direction in it

The game's play pass casts no shadows and knows no inside, so a crevice in
the interior is lit as brightly as an open face. The sheet now says where
light has trouble getting to: `shadowed()` darkens a point by how much
surface there is in the space its face looks into, close by (crevices,
joints, the gap under a part) and further off (under or behind something
bigger). The interior and the guns both use it, at 0.6.

Nothing about where the light is goes into the sheet: no sun, no cast
shadow of one part on another across open space, no colour. So it holds
under any of the game's lights and under the painted interior's own
lighting in the last pass, and the game's light still does the shaping.
It only multiplies the paint; a point it darkens also stops shining in the
game's shader, which is right for a crevice.

It is found with a grid of boxes (at most 180 along the longest side), not
with rays: a 4096 sheet has 16 million points. It adds about a tenth to the
time a sheet takes to paint.

### 2026-12-08: The stage set is centred on the gun axis, its window sized to the game's ring

The true sight line is 19 mm left of the middle of the ball and 16 mm below
the bores. Seen from there the window's ring is off centre in the frame.
The game's last pass has the ring and the sight's glass written into it as
numbers (`FX.ring` 0.94, the glass 0.252 by 0.268 of the half height, the
azimuth card 0.58 below the middle), all centred. So the stage set's eye
and glass stand on the gun axis, and its window is 0.488 m of glass: from
the sight eye the ring's inner edge is then 0.94 of the half height from
the middle all round, the glass is where the reticle is clipped, and the
ring under it is where the card is drawn. The game can take the sight view
without moving any of those numbers.

From the sight eye the stage set now covers 28.3% of the frame (the game's
own view: 29.3%) and 2.7% of its middle (3.1%); the guns 3.9%.

### 2026-12-08: One combat view replaces the resting view and the sight stage set; four to choose from

Round 3's two views did not hold up. The resting view was too busy and not
centred. The sight view copied the painting's flat layout, so real-looking
parts stood in impossible places: a glass on a stem, a heavy ring with
nothing round it, barrels with no guns behind them.

So the interior has `as built` (its true eye is the authentic view, for
Hard and for a moment in the first mission) and combat views designed for
play. A combat view is centred and the same left and right, calm, framed
by the receivers at its outer edges, and holds together: the sight stands
on an arm from the window's ring, the guns are carried by arms from the
shell, the belts come out of ducts. The guns stay true size and true
distance apart.

Four are built, `near`, `between`, `back` and `framed`, which differ in
how far the eye is from the window, how heavy the window's frame is and
how much of the receivers shows. One will be kept. They are one table
(`COMBAT` in the asset) so that the other three go by deleting three
lines.

A combat view may cover 35% of the frame, not the painting's 29%: the
receivers are in it. So an eye's `plays` may be a number, the most of the
frame it may cover. Its middle is still held to the painting's; all four
are over that, and the deviation that allows it says why.

### 2026-12-08: An opening of a dome keeps its edges across the start of the turn

`dome()` dropped the edge of an opening given as `round: [-32, 32]`, so
the opening ended at the nearest grid line instead: up to `step` degrees
too wide. A rib 2 degrees wide beside it lost its shell. Edges are now
taken round the turn before the grid is made.

### 2026-12-14: The lab draws with the game's round 15 renderer, at its high level

The game's graphics round (its `docs/round-15/README.md`) gave its mesh
shader relief, roughness and metalness from a surface sheet, clear glass
and data baked at build time. The lab now follows:

- `paintSkin()` keeps a second sheet in the colour sheet's layout
  (`skin.surface`): how each point leans, how rough it is, how much of it
  is metal. Materials say the last two; layers that bare, dull or wet a
  point change them. `labMesh()` hands the sheet to the game as `srf`.
  The numbers are laid out as the game's own surface sheets are, so that
  nothing is converted.
- A part that is all `glass` becomes a mesh that is glass and nothing
  else (`glz` 2). The game draws it clear, in the hangar too.
- The lab's page runs the game's two baked files and draws at the high
  effects level, fixed in `adapter.js`. One level, so that a picture is
  one thing; the low level is the old renderer and is the game's own
  business to keep.
- A picture is kept by the game as it stands in its checkout
  (`gameStamp()`), not by its commit alone, so that a change the game's
  developer has not committed yet draws again.

Two notes that pinned the old shader were rewritten with their proofs in
`tests/plugin.test.js`: with no sheet a vertex's material code is now
believed; with a sheet it is not read, the surface sheet is.

Phosphate finish (`parkerized`) is a quarter metal on the surface sheet:
a guess, set so that the guns are as bright in the hangar as they were.

The twin fifties' two seed findings are allowed by a deviation, not by
more wear: the turret's four combat views are built on those guns and
are parked as they are.

The skin's grids of boxes are now sized to the shape, for assets tens of
metres long. Nothing changes for one under seven metres.


### 2026-12-15: The B-17G is built to one spec sheet, and its station zero is the nose tip

`docs/round-5/SPEC.md` holds every number `library/b17g/` is built from,
with how each was got. Two research files lie beside it as written.

Our ship is the block its serial says, B-17G-40-BO: natural metal, waist
windows opposite each other, the "stinger" tail. The research found that
the real 42-97163 flew with the 379th Bomb Group, not the 91st. The model
follows the game's `MARKINGS.md` all the same; changing the serial or the
unit is the game's call, and is listed in the round's report.

Stations are metres aft of the nose tip, taken from the three-view. The
manuals' own datum would put the wing 0.84 m further aft; the three-view
is believed because the one clearance that was read (70 in from propeller
to leading edge) fits it and not the other. No station diagram was found
to settle it.

The three-view (Kaboldy, Wikimedia Commons) is at two scales, 109.6
points to the metre along the aircraft and 101.8 across, and its landing
gear is drawn short. It is used for shape and for stations, never for a
height on the ground.


### 2026-12-15: The B-17G is blocked out whole before any part is detailed

`library/b17g/` holds every part of the aircraft at its size and place,
rough. Detail follows part by part, nearest the camera first. What was
decided on the way:

- **One source for three levels of detail.** A setting named `detail`
  (hero, mid, far) is handed to every part, which picks its own fineness
  or leaves itself out. The registry takes a `far` choice of that setting
  as the asset's far version, so no second model can drift from the first.
- **Budgets**, first guesses, in `plugins/forty-below/budgets.js`: 150,000
  triangles for the hero, 9,000 for a ship in the formation, 1,500 for one
  a long way off; the block-out uses 29,292, 8,098 and 1,038.
- **An aircraft stands where the game's bomber stands.** Under the hangar
  lights anything wider than 12 m is put on the centre line, nose to the
  doors, and the camera is kept inside the walls with a wider lens. The
  three-view tiles use the neutral light: no room holds a camera far
  enough back to see 32 m of aircraft undistorted.
- **A close-up may give its distance in metres** (`dist`). The viewer
  never brought a camera inside a subject's bounding sphere, which is
  right for a prop and wrong for the nose of an aircraft.
- **A dimension row may have settings of its own** (`set`): the aircraft
  is drawn parked, tail down, and its length is a flying-attitude number.
- **Main legs**: axle at station 5.75 (the drawing), hinge at 6.34, swing
  of 60 degrees up and forward. The hinge and the swing are guesses that
  put the wheel where photographs show it, half out of the nacelle.
- **Waist windows are glazed**, in a three-pane frame, as two photographed
  aircraft of the block have them; the spec sheet said open, and is
  corrected.
- **Waist windows stand at stations 12.8 to 13.8**, where the drawing has
  the left one. The first block-out had them a metre forward, at the
  drawing's right one, which is where the later staggered ships moved it
  to. The overlay showed it.
- **Where the manual and the three-view disagree on the wing, the manual
  stands.** The drawing gives a tip chord of about 2.1 m, the manual 2.718.
  The stated wing area, the aileron's area and the aileron's chord all fit
  the manual's figure and not the drawing's. The same goes for the
  tailplane. `node lab.js overlay b17g` shows both, so the difference is in
  plain sight.
- **The seeds check is allowed by a named deviation** until the finish is
  painted. It cannot be forgotten: the allowance itself fails the check as
  soon as two seeds differ.


### 2026-12-15: The B-17G's paint is code in a file of its own, in her own frame

`library/b17g/finish.js` paints her before any wear: sheets of Alclad that
differ, joints and dishing, doped fabric, olive drab against the glare,
rubber boots, the national insignia, and the group, squadron and tail
markings the game's `MARKINGS.md` gives. Exhaust and oil stains follow.

- **A file that is not a part.** `finish()` is a new declaration beside
  `part()` and `far()`. The paint of an aircraft is two hundred lines; in
  the asset file it would bury the settings.
- **Everything is placed in the aircraft's own frame**, level, nose tip at
  zero, so the paint is the same parked or flying, and at any sheet size.
- **Colours are the game's** (`USC` in its `src/models/b17.js`), so the
  new ship and the old agree where they are seen together.
- **Block capitals are strokes, not a bitmap** (`blockInk()`): a 48 in code
  letter drawn from a five-by-seven grid would be made of 17 cm squares.
- **Sizes**: fuselage star 48 in and wing star 60 in, 156 in from the tip
  (Boeing's drawing, in `MARKINGS.md`); codes 1.0 m, not the usual 48 in,
  so that the ship's letter fits aft of the waist window; tail number
  15 in; call letter 24 in. The fin's triangle is 1.45 m across, not the
  80 in the order gives: at 80 in it does not fit a G's fixed fin under
  the red. The red reaches 1.15 m down the fin, 2.0 m in from each wing
  tip and 1.4 m in from each tailplane tip, after the game's own extents.
- **Nose art areas are bare**: nothing is painted on either side of the
  nose between the cockpit and the chin turret.
- **A ship's seed** decides which sheets are bright and which dull (one in
  seven is darker, as a replaced or odd-batch sheet), and where her oil
  streaks run. The seeds check now passes on its own; the allowance for
  it is gone.
- **Gear retraction was turning the wrong way**, the pictures showed: the
  main wheels now swing up and forward to sit half out of the inboard
  nacelles, and the tail wheel swings up into the hull.


### 2026-12-15: A moving part is clip-checked against the asset as built

The brief asked for every moving part of the B-17G to be clipping-checked.
The poke-through check could not do it: a wheel folded into a wall, or a
gun barrel through the frame of its window, ends inside what it enters and
so reads as a joint.

- **Each pose is compared with the asset as built**, part with part
  (`checkPoses()`). No part may be more than 10 mm deeper inside another,
  closed, piece than it is as built; and two parts that do not pass
  through each other as built may not do so moved. Reason: a joint is as
  deep moved as it is built, so only what the movement itself pushes in is
  found. An absolute rule would flag every joint.
- **Depth is measured only into a closed piece.** A first version measured
  how far an edge stood either side of the face it crossed. It reported
  400 mm for a door 50 mm into a wall, because the wall's own diagonal
  crossed the door. Dropped for the depth of the deepest corner.
- **What it found on the B-17G at once**, all fixed in the model rather
  than allowed: the control surfaces shared corners with the wing and tail
  (one piece, never checked) and turned into them, so they now turn in a
  hollow on hinge arms; the folded main tyre cut the cowl flaps, so the
  legs' pin moved to the wing's lower skin (`trunnion`); the open bomb
  doors swung into the wing root, because the wing's underside passes
  below where the doors were hinged, so the bay is now narrower (153 to
  207 degrees round the hull) and the wing's end rib is its side wall;
  the top turret's guns cut the roof at 0 elevation, so their trunnions
  are 12 cm above it; the waist guns met their windows' sills at 60 down,
  so their travel is 50 down and their pivot is 4 cm inside the pane; the
  cheek guns' travel is 25 either way, not 35; a pilot's seat back stood
  through the cockpit's side window; the castored tail wheel's fork cut
  the belly, so it is now a strut with a fork below the belly, in a well.
- **Three things are allowed, each by name**: the main tyres' tops inside
  the wing (no wheel well is cut in the solid nacelle), the top turret's
  guns moving inside their dome, and the hand guns through their panes.
- **Limits recorded**: it compares parts, so it sees nothing inside one
  part, and nothing in a pair already deep in each other as built. The
  poses are single positions, not sweeps: a clip half way through a
  travel is only found if a pose stops there (`gear half way` does).
- **Moving parts added so that they could be checked**: cowl flaps, entry
  door, a blur for a running propeller, travel for the waist, cheek and
  radio room guns, the tail wheel's castor. Ranges not found in a source
  are in `docs/round-5/research/details.md` as recalled, and stay marked so.

### 2026-12-15: The game is told how each part moves, and the lab proves it

The game will not build the B-17G again for every frame: it takes the
parts once and turns them. So the asset now says how.

- **`moves`**: for each moving part, the pivot, the axis and the degrees
  for each unit of its setting; a gun's rise is carried by its turret's
  swing. **`hooks`**: places the game hangs things from: thirteen
  muzzles (with the way each points), the four engines, where each
  engine and each pair of tanks burns, three lamps, where the bombs
  leave. Both are in `library/b17g/asset.js`.
- **Why a check and not a note**: a table of pivots that is only written
  down goes wrong the first time a part is rebuilt. `node lab.js check`
  builds the asset at both ends of every setting and fails unless
  turning the parts gives the same shape to a millimetre, and unless
  every hook is still on its part in every pose. Every setting must be
  a move, or be named as one the game needs a shape for (`rebuilt`:
  level of detail, blade pitch, feathered, running, cowl flaps, wear).
- **What had to change in the aircraft**: every mover is a part of its
  own (left and right flap, aileron, elevator, bomb door; each
  propeller and cowling; each gun position), built once and turned as
  a whole. Flaps, ailerons and rudder were bent section by section
  before, which on a swept or raked hinge is a shear, not a turn; the
  aileron's hinge line is now exactly straight. The gun positions are
  one table (`guns`) that the parts, the hooks and the moves all read.
- **The tail wheel's fork** had its crown inside the tyre (one part, so
  never checked). The crown is now above the tyre, in the well, and the
  fork castors about the strut's own line.
- **Not yet parts that can be shot away**: wing tips, outer wing panels,
  the fin's top, the stabilisers' tips. The control surfaces, doors,
  cowlings and propellers are.
- **The turret interior's four combat views** each have a gun in or
  through a rib of the opened front. The clip check found it; the views
  are parked, so it is recorded as a deviation there, to be put right
  when one is picked.

### 2026-12-15: The B-17G's first detail passes, and what they left out

Stage 3 of the round, in the order the camera comes close: nose, engines,
cockpit, then the small fittings.

- **A second skin inside the hull** (`lining`), 8 mm in, wherever glass
  looks in: the nose, the flight deck, the radio room, the waist, the tail
  gunner's place. Without it the inside of the skin wore the outside's
  paint and markings. It is left open where a turret stands in the skin,
  and there is none in the bomb bay or the tail cone. Interior green
  forward of the bomb bay and bare metal aft is the common account of a
  late G, not a sourced one: it is in the report's list of what was not
  verified.
- **The inside is painted darker than it is** (bulkheads to 45%, the rest
  to 55 to 80%). The game's glass is clear, and a sunlit green bulkhead
  seen through it read as a yellow-green pane. A cabin seen from outside
  in daylight is dark.
- **Furniture stands on a floor**, every piece: the attached check wants
  it, and it is how the real thing is. No people, as the brief says.
- **Three windows a side in the nose**, the two small ones only in the
  hero version (`small: true`): at the formation's distance they are a
  few points across and cost triangles in the skin's lattice.
- **Eleven cowl flaps an engine** as hinged plates over two faces of the
  cowling each. The count was not found in a source; eleven is what the
  cowling's 24 faces allow with a fixed fairing over the top.
- **The exhaust pipe along each nacelle is not built.** Three attempts
  crossed the cowling, the nacelle, the wing and the folded wheel. The
  turbo's wheel and waste gate are there, so the underside reads; the
  pipe is the first thing a second pass on the engines should add.
- **Window frames are bars on the skin's own lattice**, 4 mm proud: a bar
  anywhere else on a faceted skin dips into it or floats.
- **Trim tabs, fuel caps, lamps, the ball turret's window and door, the
  dials and the cylinders' fins are paint**, not shape: they cost nothing
  at any distance and sharpen with the sheet.
- **The middle version keeps one cowl-flap cone and the plain engine**:
  it must stay under 9,000 triangles.

### 2026-12-15: A ship of the formation is the same asset with another seed

- **`ship`**: `ours` is our ship as the game's `docs/MARKINGS.md` has
  her, whatever the seed. `formation` is another ship of the 91st: her
  squadron (LG, OR, DF or LL), her letter and her tail number go by the
  seed, and one in four is an older ship still in olive drab over grey,
  with her markings in the colours that go with that. Wear already went
  by the seed.
- **Why a setting and not a second asset**: all levels of detail and all
  ships come from one source, as the brief asks; a fix to the hull is a
  fix to every ship.
- **The tail numbers are invented** (42-97058 to 42-97407, the block ours
  is from). They are not checked against real aircraft, and some will be
  real ships of other groups.
- **The viewer can draw the subject again at offsets** (`copies`), which
  is how a formation is looked at in the lab. Every copy is the same
  ship: a formation of different ships is the game's to draw, one bake
  to a seed.

### 2026-12-15: A running propeller is the game's own disc, placed by a hook

The first try was a lens of glass for the blur, drawn by the game's
glazing pass. Next to the game's formation it was plainly wrong: a dark
disc, where the game draws a faint smear of blades with yellow tips.

- **The game already has the right thing**: one flat square to a
  propeller and a shader that draws the whirling blades on it. So the
  asset no longer builds a blur. It gives a hook for each propeller
  (`kind: 'propeller'`: where, which way it faces, radius, blades, yellow
  tips, and whether it is turning), and the game draws its disc there.
- **The lab draws the same**: the viewer hands an asset's hooks to the
  host, and the game's plugin draws the game's disc at each propeller
  that turns. In the play frame only; the hangar frame has no such pass.
- **A running propeller is its hub alone**, with no blades: the disc
  stands for them.

### 2026-12-15: Budgets for the B-17G's three versions

In `plugins/forty-below/budgets.js` (`HERO_BUDGETS`), held by the check.

| version | for | triangles | sheet |
| --- | --- | --- | --- |
| hero | the hangar, the cinematics, our own ship | 150,000 (42,454 used) | 2048 now; 4096 for the final bake |
| mid | each ship of the formation, ten or more on screen | 9,000 (about 8,900 used) | 1024 |
| far | a ship a long way off | 1,500 (1,038 used) | 256 |

- **Measured against the game as it is** (its built page, 15 December):
  the game's own ship has 10,042 triangles, its formation ship 4,866
  and its distant one 1,404. So the far version is level with the game's
  (1,038), and the hero is four times the game's own ship.
- **The middle version is nearly twice the game's formation ship.** The
  9,000 was a first figure set before the game's was measured. With the
  seventeen ships the game flies, that is about 150,000 triangles where
  the game draws 83,000 today. Either the game can afford it (it is one
  draw to a ship either way) or the middle version comes down to about
  5,000: the cowlings, the nacelles and the turrets are where it would
  come from. Not decided here; it is in the report as a question.
- **The hero has room left** on purpose: wheel wells, the waist and radio
  room inside, the exhaust pipes and shoot-away sections are still to
  come.
- **The hero's sheet is 2048 while it is worked on**, because every
  picture and check paints it. At 2048 the edge of the anti-glare panel
  and small painted fittings show steps close up; 4096 halves them.

### 2026-12-15: How the B-17G is proposed to go into the game

`docs/round-5/INTEGRATION.md` is the note. Nothing in it is built in the
game, and the lab has no command yet that writes the baked file. What it
proposes, so that a later session does not propose the opposite by
accident:

- **Data baked at the game's build**, beside the game's own baked sheets:
  meshes in the game's layout, two pictures a version, the hooks and
  moves as tables. The hero in a file of its own, not in the page: the
  page is 1.5 MB and the hero's two 2048 pictures are 6 MB.
- **The ball turret stays where the game has it** ([0, -0.36, 7.3] added
  to every point), and the nose and tail move, because the real hull is
  0.6 m shorter than the game's and its turret 1.7 m further forward.
- **Formation ships as two plain sheets** with the game drawing code,
  letter and number on top, rather than a baked sheet for each ship. The
  asset has `finish` (bare metal or olive drab, in place of the seed's
  choice) and `lettered` (off: no code, letter or number) for that.
- **A formation ship is joined into one mesh and one glass mesh** when
  baked; only a ship that is shown moving its parts keeps them apart.
- **The tour's paint is thrown on the new hull's outside only**: not on
  the glass, the lining or anything inside.
- **Left open on purpose**: where the nose art goes on the new hull, and
  whether the middle version comes down to the game's 4,866 triangles.

The before and after pictures in the hangar were made from one camera in
both pages: the lab says where its camera stood, and the game's own page
is given the same through `HG.view`, which the game already honours. The
game's checkout was only read and opened.


### 2026-12-15: The B-17G's wings and fin come in lengths that can be shot away

The brief asks for panels that can be shot away. Each wing is now three
parts and the fin two, so a game can leave one off:

- `wings` is the inner wing of both sides, with the nacelles, tanks and
  flaps: it is never shot away. `left outer wing` and `right outer wing`
  start at the flap's end (8.58 m out); `left wing tip` and
  `right wing tip` start at the aileron's end (14.76 m). `fin top` is the
  fin above the rudder's top hinge.
- **Each length is closed at both ends and stands half a millimetre from
  the next.** The first try shared a rib's corners between two lengths.
  That made them one piece that was not closed, so the checks no longer
  knew the wing's inside, and the allowance for the folded tyre matched
  nothing: the stale-allowance rule is what caught it. Half a millimetre
  is far under what a picture shows and keeps each length a solid of its
  own, with a cap where it breaks.
- **`break` hooks say what goes with what.** `break: right outer wing`
  takes the outer wing, its aileron and its tip; `break: right wing tip`
  the tip alone; `break: fin top` the fin's top. Each hook is at the
  joint, for the smoke and the torn edge.
- **The middle version keeps the tip on the outer wing** (two lengths a
  side): the extra rib would put it over its 9,000. A long way off the
  wing is one piece.
- **The stabilisers' tips are not split.** The tailplane's span is one of
  the measured dimensions and is read from one part; splitting it needs
  the measure to read several, and a stabiliser's tip is a small thing to
  lose. Left for a later pass.
- **The split found a real clip that had been hidden.** The flap's end
  shared corners with the wing at its hinge, so the two were one piece
  and never checked against each other. Lowered, the flap swings 51 mm
  outboard, because its hinge is swept, into the outer wing's end rib.
  The flap now stops 56 mm short of the joint, and its front edge stands
  half a millimetre behind the recess's edge, so it is a piece of its own
  and is checked in every pose.

Paint did not change: the finish looks a length up by what it is a length
of, so a sheet line or a marking runs across a joint as before.

### 2026-12-15: The B-17G's exhaust pipes are built, a third sunk in the nacelle

The first detail pass left the exhaust pipes out after three tries that
crossed other parts. They are in now (`library/b17g/engines.js`, in the
`turbos` part):

- **One pipe an engine, low on the nacelle's flank**, from inside the
  nacelle's front under the cowl flaps to the turbo's housing. It lies a
  third sunk in the skin all the way, so what shows of it outside the
  nacelle is one length, which the poke-through check reads as a joint,
  not as a pipe through a wall. No trough is cut.
- **Under an inboard nacelle it keeps to the outer flank**, 52 degrees
  round from straight down, because the folded tyre fills the middle;
  under an outboard nacelle it is on the inner flank. Which flank is from
  memory of photographs and is listed as unconfirmed.
- **Where the turbo is travels in the layout** (`turbo` on each engine in
  `library/b17g/asset.js`): the pipe ends there and the exhaust stain in
  the finish starts there. The stain used to start 2.3 m behind every
  propeller, which under an inboard nacelle was two metres ahead of its
  turbo.
- **Heat-coloured steel is paint**: brown and blue-grey in bands along
  the pipe, dull, on every ship whatever her wear.

Hero only: the middle and far versions have no turbos and no pipes.

### 2026-12-15: The B-17G's second pass: gear, wheel wells, and the compartments aft

Three things the first pass left plain, done to the same rule (what a
window or the hangar's camera shows, no more):

- **A main leg is an oleo** with a bright piston and torque links behind
  it. The drag strut and retraction links are still left out: they fold
  as the leg swings, so each would need an angle that is not a plain turn
  with the `gear` setting, and the game is told every move as one turn.
- **The wheel wells are painted, not cut**: a dark opening on each
  inboard nacelle's underside, the shape of the folded tyre and the leg.
  Cutting them would open the nacelle and the wing's leading edge, which
  are solid; paint gives the hole from the turret and from the hangar
  floor for nothing.
- **The radio room, waist and tail gunner's place are fitted out**
  (`library/b17g/aft-compartments.js`): a floor each, ending in a
  bulkhead, and what stands on it. What and where is from memory of
  photographs and is listed as unconfirmed. Hero only.
- **The wings' roots show inside the radio room.** The wing's skin starts
  0.56 m from the centre line so that its end rib is the bomb bay's wall,
  and its trailing edge runs on to station 10.1, through the radio room.
  Rather than cut the wing there, its skin inside the hull is painted as
  the room's lining, and the floor lies between the two roots. Recorded
  as a deviation.

### 2026-12-15: The B-17G's sheets of metal differ half as much

Asked to look at the aluminium's panel tones, which read as a quilt in
the close-ups. They did: a sheet could be 0.64 to 1.14 times the metal's
tone, and from polished to dull. `VARIETY` in `library/b17g/finish.js`
now scales all of it (tone, polish, the odd replaced sheet, and a
camouflaged ship's fading), and is 0.5: half the first pass. The mean
tone and polish are unchanged, so the brightness check reads the same.

A consequence: our own ship's seeds no longer change 1% of her picture,
since the sheets' tones were most of what her seed chose. That is
allowed by a named deviation, not by loosening the check: our ship is
one aircraft, and the ships of the formation still differ by seed in
finish, code, letter and number.

### 2026-12-15: The bake: the B-17G as data in the game's own baked format

Asked to build the command that writes the B-17G as files the game can
load. `node lab.js bake b17g` (`plugins/forty-below/bake.js`). What was
decided, and why:

- **The game's own format, and the game's own vertex layout.** A file
  is a generated script that declares one constant, its bytes deflated
  and in base64, as `game:src/baked/sheets.js` is, so the game's own
  `bakedBytes` reads it. The mesh is stored as `mkMesh` takes it, with
  no index: the hero is 0.85 MB of 8.5 that way, and a smaller packing
  would have needed a reader the game does not have. The pictures are
  nine tenths of the weight.
- **A tables file and one file a version**, not one file: the tables
  and the far version are small enough for the page, the hero and the
  middle version want fetching when needed, and a script that declares
  a constant can be loaded by a script element at any time.
- **Never into the game.** Output goes to `out/bake/`; a folder inside
  the game's checkout is refused. The files are generated and are not
  kept in git here.
- **The bytes baked are the bytes the lab draws with.** The game's
  vertex builder and the lab's `pack.js` run under plain Node in a
  `vm`, as the game's own `tools/lib/shade.js` runs its models. Every
  block is read back by the game's reader before it is written.
- **Coats.** A version is a mesh; a coat is a pair of sheets on it.
  Our ship has one. A formation ship has two, bare metal and olive
  drab, with no code, letter or number: the game letters each ship by
  her seed, which is cheaper than a sheet a ship. A coat that moved a
  corner would stop the bake.
- **What a version is built with.** The hero: wheels down, engines
  stopped, blades as parts (so the hangar needs nothing set apart). The
  middle and far versions: wheels up, hubs without blades. The middle
  version is therefore 8,076 triangles as baked, not the 8,940 it has
  with blades.
- **2048 by default, `--sheet 4096` for a Steam build**, as asked. The
  option scales all three versions' sheets and writes to a folder of
  its own.
- **Tables are proven where they are baked.** The moves check ran only
  from the asset's usual settings. Tried from wheels up and from far
  off, two moves did not hold (the tail wheel's castor, the far ball
  turret); both are fixed in the asset, `checkMoves()` takes `coarser`
  for a version with fewer parts, and the bake proves each version's
  moves and writes no table that fails.
- **The loader is a file of the lab's**, `baked-model.js`, written with
  the game's names only so that it can be taken as it is, and run by
  the lab's own page so that it is tested: `labSheet()` makes its
  texture through it.

Found on the way: Node and the browser lay the same paint out on the
sheet differently, because their arithmetic differs in the last place
and that decides which of two equal patches is placed first. A bake is
whole in itself, so nothing is wrong in the game; but a bake is not byte
for byte what the lab's page shows (0.02% of the picture differs). A
tie-break in the kit's packing would make the two agree. Not done: it
would move every asset's sheet.

### 2026-12-15: The lab follows the game at its round 18

The game's checkout beside the lab was three rounds behind (`b022e66`).
It was brought up to `98efb59` (fast-forward, nothing written to the
game) before the bake was built, because the bake reads the game's
vertex layout and reader and should be proven against the game as it
is. Since `b022e66` the game sends a skin to the graphics card when it
is first drawn (`meshTex`, `skinUp`); nothing the lab uses was renamed.


### 2026-12-15: The lab is an app on a PC: a small server and Edge's own window

Asked for: something to double-click on a Windows PC, kept up to date,
with buttons that run the lab's commands. Decided, with nobody watching:

- **No packaged app.** Plain Node serves the page on 127.0.0.1 and Edge
  shows it in app mode (a window of its own, no address bar), with a
  profile of its own in the data folder so that the person's extensions
  cannot change how an asset looks. Nothing is installed but Git and Node.
- **The server is a background process; the launcher lasts a second.**
  So no console window stays open beside the app. It stops when its
  window does, told by a connection each window holds open, not by
  watching Edge's process: Edge may hand a window to a process that is
  already running and exit at once. Ten seconds' grace covers a reload
  and a laptop waking.
- **One port, 4517.** A browser keeps what a page stores by its address;
  a new port each time would forget it. What must not be lost (reviews,
  where the person left off) is kept by the server as files anyway.
- **It updates itself, fast-forward only.** Both checkouts are pulled at
  each start, main only, 30 seconds at most. Offline, or a checkout on
  another branch, or a build that fails: the last build is served and
  the window says so. If the lab's own code changed, the server starts
  a fresh copy of itself.
- **The data folder is beside the two checkouts**, in neither, and not
  in Documents: OneDrive moves Documents on many PCs, and one folder
  that holds everything is easy to find and to delete.
- **Nothing on the PC commits or pushes.** The server offers four
  commands (sheet, check, compare, overlay) and builds each from checked
  parts. Setting a status is not one of them: a verdict goes into the
  review and the next session applies it.
- **A request must come from the app's own page.** The address must be
  the server's (so a web site cannot name it by a trick of DNS), the
  sender must not be another site's page, and anything that changes or
  reveals something needs the token the page was served with.
- **The setup is one `.cmd` and the shortcuts are made by one PowerShell
  command.** Script files are forbidden on many PCs; a command is not.
  The icon is drawn by code, so no picture file is committed.
- **The commands need no Playwright on a PC.** `labPage()` drives the
  Edge that is there through its own remote-control protocol, with the
  same software renderer, and the app test proves the picture is
  identical to Playwright's.
- **Quality is the game's own table** (low, medium, high), is about the
  computer and not the view, and is never in a link. A window starts at
  medium, which a laptop's graphics turn smoothly; the command line
  always draws at high, so a picture a session makes never depends on
  whose PC it was.

Not tested, because it cannot be here: Windows itself. `docs/SETUP.md`
ends with the checklist to try and what to send back.

### 2026-12-15: The page is redesigned for a person who reviews

The page was a developer's inspector: a flat tree of thirty internal part
names, five tabs, drop-downs, and a first picture of the B-17 small and
dark under the hangar's rafters. It is now laid out for someone who looks
at an asset and says what is wrong with it. Viewing only: nothing edits.

Where the ideas come from. The usual review tools could not be opened
from here (the network allows a short list of hosts), so this is from
memory of them, not from a fresh look: the Sketchfab viewer (the model
fills the window, next to no chrome, numbered notes pinned to the model),
Blender's asset browser (a grid of pictures, a few catalogues down the
side), Unity's Look Dev (two versions under one camera with a line
dragged between them, lights as presets), Frame.io and Figma comments
(a numbered pin, the exact frame it was made on, a status).

- **It opens on the asset, whole, well lit, filling the picture.** A new
  key in the state, `fit`, stands the camera where every corner of the
  subject is just inside the picture. The old framing cleared the
  subject's bounding sphere, which leaves an aircraft 32 m wide and 6 m
  high small in a wide window. `fit` is a key of its own and the
  viewer's defaults are untouched, so every old link and every sheet a
  session renders means what it always meant.
- **The plain light first.** The window opens under the plugin's neutral
  light (`opens` in `lights.js`): all of it seen, nothing coloured by a
  mood. The hangar's lights are one click away.
- **The hangar camera stays below the roof.** It kept to the line of
  sight and was brought in until it was under the roof sheets, which
  left the rafters hanging between it and the aircraft, and its lens
  was widened without limit. Now it keeps its bearing, comes in to
  within the columns, stands under the rafters' lower chord (0.95 m
  under the roof line, read from `game:src/hangar/models.js` and checked
  by the plugin test), and its lens is never wider than the game's own
  in play. From some sides a B-17 does not all fit in that hangar; the
  picture is then cut off and a line under it says so, rather than
  bending the lens until it does. This changes what the command line
  draws of her under a hangar light too; `node lab.js check b17g` still
  passes.
- **Remembering.** With no link in the address the page opens where it
  was left. A link always wins.
- **Neutral greys.** Every colour of the interface has red, green and
  blue equal, so nothing round the picture tints how the asset is seen.
  Status and pass or fail are told by words and weight, not by green
  and red. The page test fails on any colour that is not a grey.
- **Parts in the asset's own few groups**, declared once in its own file
  (`groups`) and read by `layoutFor()`. The same for its settings
  (`panels`: Look, Pose, Guns), their short names (`labels`) and its
  poses (`presets`: Parked, In flight, Landing, Bombs away). Only this
  was added to the B-17G's file; nothing that changes what is built.
  The assets test fails if a group, panel, label or pose names
  something the asset does not have.
- **A part made of several pieces is one part.** Both flaps are "Flaps":
  the state names the declared part, and the viewer knows which pieces
  came from it (`from`). A link that names one piece still works.
- **Selecting never moves the camera.** A click on the model that made
  the view jump to a close-up lost the person's place. The camera is
  written as the same place measured from the new selection
  (`camFor()`); "Zoom to it" is a button.
- **Lights and views are buttons**, the settings' long notes are behind
  an "i", sliders that pose her are folded under "Fine-tune".
- **Three ways to compare**, each where a person would look for it: the
  older version left of a line across the picture; a photo or drawing of
  the real thing beside the model (a drawing poses the model and stands
  the camera where it was drawn from; a photo's angle is found by hand
  and kept); and the game's own camera.
- **The source tab is gone as a tab.** The code is still one fold away
  under Info: the code is the asset, but a reviewer rarely reads it.
- **Fixed on the way:** a slider being dragged painted a skin too small
  for an asset that gives its sheet's size as a bare number (the twin
  fifties): white blots. `quickSkin` in the viewer read only the long
  form.

### 2026-12-15: Review mode: eight questions, notes pinned on the model, one block of text

The app is for reviewing; this is the part that carries a person's
judgement back to a session. Nothing in it changes a repo.

- **One question at a time, eight in all**, each scored 1 to 5 with room
  for a comment: first impression, shape and proportions, close-up
  detail, surfaces, markings and paint, moving parts, under each light,
  anything broken. Each says in a sentence what to look at and what 1
  and 5 mean for it, and puts what it needs at hand (front, side and
  top; the asset's poses; the lights in turn). A question that does not
  fit is skipped, and "Moving parts" offers the skip itself on an asset
  with no poses. A wizard rather than a form: a form of eight sliders
  gets filled in without looking.
- **The questions live in one file**, `core/review/review.js`, which the
  page loads and Node requires. The page asks them and the same file
  writes the review out, so the two cannot drift. It is not in the kit's
  scope (`core/load-order.txt`): an asset file has no use for it, and it
  would have gone into the kit's reference.
- **A note is pinned on a spot of the model**, not on the screen: the
  spot is kept in the asset's own metres, so its pin follows the model
  as it is turned, and is drawn faint when the spot is on the far side.
  The note also keeps a link to the whole view as it was at that click.
- **The link format grew by one key, `pin`**, and nothing else changed:
  every older link opens as before. A link with a pin opens in the page
  with a ring on the spot, and `node lab.js view` draws exactly that
  picture from the command line. That is how a session sees what the
  person saw. The view is kept as the state it was (a named view stays a
  named view), not turned into camera numbers: a view that fills the
  picture then still fills one of another shape.
- **Clicks and pins work in the game's own view** as well: the plugin
  gives the hangar menu's camera in the asset's coordinates
  (`gameCamera()`). A click through a picture two versions share now
  uses the camera that picture was drawn with; it used the one the newer
  version would have had alone.
- **Approve and Reject go into the review only.** Nothing on the person's
  PC commits or pushes, so the asset's status stays the repo's, and the
  bar says "Your review: approved" beside it until a session has
  recorded it and the two agree.
- **"Copy review for Fable"** gives one block of plain text and keeps the
  same text as a dated file in the reviews folder (a download when the
  page is opened as a plain file). The text starts with the verdict and
  a short "what to do": the exact `node lab.js status` line, how to see
  a note, and what to fix first (the lowest scores, by name). An
  approval's notes are marked as suggestions, a rejection's as what to
  fix. A person's own words are quoted and never rewritten.
- **A review is kept as it is typed**, one small file an asset in the
  data folder, outside both checkouts. It keeps a mark of the asset's
  source, and says so when the asset has changed under it: the app
  fetches the latest version every time it starts, so a review begun
  yesterday may be about an older aircraft.
- **Starting again asks first.** A review is an hour of someone's
  attention.
- **A link is pasted into the window itself.** The app's window has no
  address bar, so a link from a review or from a session had nowhere to
  go. Ctrl+V anywhere outside a text box opens the first link in what
  was copied; "Open a copied link" in the menu does the same.
- **A camera the hangar has pulled in says so.** A view turned by hand
  under the plain light and then looked at under a hangar light is seen
  from inside the walls, much nearer. The page now says that the camera
  stands nearer than it was put, as it already said when a fitted view
  could not hold the whole.

### 2026-12-16: The lab follows a game that moves on without it

The app opened on a black window on a PC. The game's round 19 had added
`models/b17g.js`, which the hangar calls as it loads; the lab's list of
the game's files did not have it, so the hangar threw and every script
after it failed with it. The lab's tests had passed, against a copy of
the game five pull requests old. The app fetches the newest game every
time it starts, so this will happen again in some other form. Four
things now stand between that and a black window.

- **The game's files are picked by a rule, not listed one by one.**
  `plugins/forty-below/plugin.js` names the folders of the game the lab
  draws with (`takes`) and the files in them it has no use for
  (`leaves`); the order is the game's own `src/build-order.txt`. A file
  the game adds to one of those folders is run without anyone touching
  the lab. Going through the game's history, every file ever added to
  its models and baked folders was one the lab needed, and none added to
  its menus and screens was. The other rule considered, everything the
  game has less a list, would have run each new screen and sound file in
  a page with none of what they stand on. A folder or a seam's file that
  is gone from the game stops the build and names it; a name in `leaves`
  that the game no longer has is harmless and the plugin test says so.
- **One copy of the loader for baked models: the game's.** The game took
  the lab's loader in as `src/models/baked-model.js` at its round 19,
  byte for byte. The lab's own file is deleted and the page runs the
  game's, with the rest of that folder. Two copies would have declared
  every name twice in one scope, and one of them would have gone stale.
  The plugin test now fails on any function declared twice in the scope
  the game and the plugin share. For the game's developer: the note in
  the game's models folder that says a new loader "comes from the lab" is
  out of date; the file is the game's to keep now, and the lab only
  sends data.
- **A page that does not start says so.** The first script of the page
  (`core/browser/start.js`) watches the start. An error before the first
  picture is drawn puts a plain message over the whole window: what
  failed, in which of the game's or the lab's files and on which line,
  the two versions, and where the log is. The server writes the same
  into the log in capitals. A first picture that cannot be drawn counts
  as a failed start; an error after the start changes nothing in the
  window and is a line in the log.
- **The last page that started is kept, and offered.** When a page draws
  its first picture the server keeps that page, one HTML file in the
  data folder. A failed start offers it as the main action, and it opens
  with a line under the bar saying from which day it is. Nothing is
  rolled back in either checkout: going back in git on a person's PC
  would leave it in a state only a session could explain, and the next
  start would fetch the newest again anyway. The limit is said in the
  notes: the older page's buttons that run commands still run the newest
  files.
- **Every test run begins by fetching the game's latest main**, with the
  app's own fast-forward, and says which commit it tests. A checkout on
  main that cannot be brought up to date fails the run, after two more
  tries: a quiet pass against an old game is what let this through. A
  checkout put on a branch of its own is tested as it is, for the day
  someone needs to test against a game that is not main.
- **A test builds from both checkouts with Windows line ends.** Git for
  Windows checks text files out with CR LF. The app test makes the
  copies with git's own conversion (the setting Git for Windows turns
  on), the lab's from the working tree through an index of the test's
  own so that uncommitted work is covered and nothing is written into
  the repo. It builds the page there, opens it through the server,
  draws the same contact sheet to the identical bytes through a plain
  browser, and checks that a failed start still names the right line.
  Converting line ends by hand in the test was the alternative; git
  knows which files it leaves alone (the two `.cmd` files) and the test
  should not have a second opinion.

### 2026-12-16: Every program is started hidden, through one file

On the PC a stream of console windows opened and closed while the app
started. The server runs with no console, so each console program it
starts gets a window of its own unless told otherwise, and the build
asks git a dozen things (the lab's commit, each asset's earlier
version, the game's commit and stamp).

- **One file starts programs: `core/cli/quiet.js`.** It gives Node's own
  four calls with the hiding always on. The other way was to add the
  option at each of some twenty calls and have a test read each call's
  text; a call whose options sit in a variable or on the next line would
  have fooled that test. Now the test is simple and cannot be fooled:
  no other file may name Node's module at all.
- **Two things are not hidden: the app's own window and the file
  manager** (`spawnShown`, three calls). The hiding tells a program to
  start with its window hidden, and Edge would be entitled to obey. Both
  are window programs with no console, so nothing flashes.
- **Tests go through the same file**, so a test cannot be the next place
  it is forgotten.
- Not tested on Windows: there is none here. The test proves the option
  reaches every call.

### 2026-12-16: Settings feel live: stand-ins at once, paint on the side

A slider change on the twin fifties took 10 to 20 seconds on the PC with
"Working" over the picture. Measured here: building the shape 0.04 s,
painting the skin 23 s, upload 0.1 s (`docs/round-7/REPORT.md`). So the
work went where the time was.

- **Moves are found, not declared.** The window builds the new shape and
  compares it part by part with the last painted one; a part that has
  only moved is drawn as painted under that one move. The B-17G declares
  her moves for the game, the twin fifties declare none, and the assets
  were not to be changed. Comparing needs no declaration, works for
  every setting, and cannot disagree with what is built. It costs one
  build a step, which is a twentieth of a second.
- **A part that keeps its triangles carries its paint.** Each of the
  guns' parts holds both guns, so spacing is not a move of a part. The
  preview uploads the new corners with the old places on the sheet.
- **Painting is done by workers, with the kit's own painter cut into
  steps** (plan, bands of rows, finish), not by a second painter. Each
  worker runs the same scope text as the page. `paintSkin()` is the
  three steps in a row, and its output was held to the bytes it gave
  before the cut, on eleven asset and size pairs.
- **The painter itself was not made faster.** Three quarters of the
  guns' painting is a search that could be sped up, but any change there
  risks changing a byte of every picture the command line draws.
  Sharing the work out and not repeating it gave the times asked for.
- **What the shape says of each point is kept by the worker** (five
  numbers a point, for sheets up to 2048), so a change of paint alone
  only paints. A shape is known again by a mark of all its triangles;
  the smoothing group's number, which goes up with every build, is left
  out of it.
- **At most 8 workers**, one fewer than the cores. Each holds a plan of
  the sheet (tens of megabytes).
- **While a slider is dragged nothing is painted**, except a small skin
  when paint is all that changes. Before, every step of a drag painted
  a small skin and kept it, which pushed the full results out of the
  store; going back was never instant because of it.
- **`live: true` in a state, not a switch on the viewer.** The page asks
  for many pictures that must be the real thing (the library's cards,
  the contact sheet, the older version beside the newer). Only what
  follows the current view says `live`.
- **The window's "ready" means the painted picture is on screen**, so
  tests and links never see a stand-in.
- **No workers, no change:** where they cannot start, the page paints as
  it did.

### 2026-12-17: Turning the model broke flat, wireframe and silhouette: a clear that cleared nothing

In the app, turning the model in any way of drawing but Lit lost most of
the model, under the studio light and the sun. The live preview of round 7
was suspected; it was not that, and it was older than the app.

- **Cause.** The plain pass cleared colour and depth, then opened depth
  for writing. A clear obeys the mask, and the game's play frame hands
  over with depth shut, so depth was never cleared: each plain picture
  was drawn against the depth of every picture since the last lit one.
  From the camera of that lit picture everything still passed, which is
  why "turn in Lit, then switch" worked. Under the hangar's lights the
  game's own backdrop clears depth first, so they were never wrong.
- **Fix.** One line in `plugins/forty-below/adapter.js`: open depth, then
  clear.
- **The command line had it too.** A silhouette or wireframe drawn under
  the studio light or the sun after a picture from another side was
  missing parts: the contact sheet's two plain tiles, and any number read
  from a silhouette after a different view. Those pictures change with
  this fix, because they were wrong. Lit pictures do not change.
- **The test** turns the model by hand in each of the four ways of
  drawing under each of the four lights, and holds the window's own
  picture to the shape: 741 points across the picture, each asked of the
  triangles themselves. It was run against the old code to see it fail
  (6 of 16 turns, and the command line's silhouette).

### 2026-12-17: An aircraft is judged in play as the gunner's own ship

The review asked for the B-17G's underside to be worked through from the
ball turret, in the game's own view. `node lab.js inplay` could only put
an asset with an eye into the turret.

- **An aircraft with a ball turret and no eye is flown instead**: it takes
  the place of the game's own ship, bay and doors, moved so that its ball
  turret is at the gunner's eye, with the game's whirling discs at its
  propellers. Nothing of the game is changed or copied: the game's own
  `collectScene()` is wrapped in the lab's page, as before.
- **`--bare`** leaves the game's painted interior off, to see the whole
  frame. Without it the picture is what a player sees.
- **`--az` and `--el` had never turned the view.** The game works the
  turret's axes out in `updateTurret()` only, and the lab set the angles
  without calling it: every in-play picture so far looked straight down.
  Fixed in `playPage()`.
- **What the view showed.** The gunner sees his own ship at a few degrees:
  the wing's outer half at 2 to 5. Joints and rivets do not survive that,
  with or without finer filtering of the skin (tried: no difference).
  What reads is what hangs down, and broad stains. The underside work
  below was chosen by that.
- **Left for the game.** A lab hull has no hole for the ball: looking
  level, the play frame's near plane (0.22 m) cuts the belly overhead. The
  game's painted interior hides it today; a model with the ball's cut-out,
  or the nearer plane of the game's inner pass, would be the real answer.

### 2026-12-17: The B-17G gets the Cheyenne tail and serial 43-38936

- **The tail.** Built to the three-view the asset is already registered
  to: the hull now ends 22.07 m from the nose, the round housing and its
  two guns reach 22.66, and the gunner sits under a canopy that grows out
  of the fin's foot, with two tall panes and a small one a side, a sloping
  pane aft and a window in each flank. The canvas boot is gone, and with
  it the gap between the hull and the rudder that the stinger left open.
  The canopy is a closed fairing and base with an open frame standing on
  it: one open skin with its feet in the hull was read by the checks as
  the hull going right through it.
- **The serial.** 42-97163 was a real, named aircraft of another group
  ("Snow White", 379th, lost 13 September 1944). She is now 43-38936: a
  B-17G-100-BO, a block built with the Cheyenne tail, assigned to the
  324th Squadron of the 91st on 29 November 1944, with no name and no
  call letter recorded, flown home in May 1945. Source: the aircraft list
  at b17flyingfortress.de, whose histories are from Freeman and Osborne.
  The 91st's markings are unchanged; her tail number reads 338936.
- **Rejected:** 44-8135, a real DF-A from August 1944, because she was an
  H2X radar ship: no ball turret.
- **Known mismatches, recorded as deviations.** She joined in November,
  not in the summer of 1944 the game's markings note names. A block-100
  ship had her right waist window moved forward; ours are still opposite.
  The three-view has the hull's tail end a little taller than wide; ours
  is round.
- **The fin** was half as thick again as the three-view's front view has
  it, and the dorsal fin wider: both now follow the drawing.
- **The game still says 297163** in five of its own files. The round's
  report lists them for the game's developer.

### 2026-12-17: The B-17G's skin: long sheets, hairline joints

The review: the grid read as a grid. Fix it now; leave shine and the look
of the metal until after the game's lighting round.

- **Why it was a grid.** Every frame and every stringer line was a joint,
  14 mm wide and half as dark as the sheet, and each sheet was dished: a
  quilt of squares. And one point of the 2048 sheet covers 19 mm of her,
  so a line any thinner came out as dashes.
- **Now.** Sheets four frames long, in rows of 40 degrees round the hull,
  each row's joints shifted from the next row's; along a wing, four ribs
  long between three spar lines. A joint is 6 mm of shadow, painted by the
  share of each point it covers; frames, ribs and stringers under a sheet
  are fainter rows of rivets. The dishing of each sheet is gone, and a
  fifth of it is left between frames. Sheets differ less in tone and in
  polish than they did.
- **The kit** tells a layer how much of the model a point covers
  (`c.dot`). Nothing else in the kit changed.
- **Not touched:** how light the metal is and how sharply it mirrors.
- **By rule, not from Boeing's skin diagram:** none was found. Recorded
  as a deviation.

### 2026-12-17: The B-17G's underside: wells, lenses, aerials, stains

- **Wheel wells are built on the hero**: troughs in the inboard nacelles'
  own skin, a deep one for the tyre and a shallower one for the leg, in
  dark paint. The nacelle stays one closed piece, so every check still
  knows its inside. The wing's leading edge crosses the tyre's trough and
  is painted as its roof; the real well opens into the wing there.
  The middle and far versions keep painted wells: the middle version is
  at 8,972 of its 9,000 triangles.
- **Wing tip lamps are lenses**, 9 cm long, one above and one below each
  tip, on the hero. The game draws everything that is glass in its one
  glass colour, so they are glossy red and green paint. Not lit: a lit
  lamp is the game's to draw at the lamp's hook.
- **Belly aerials** on the hero, where the gunner sees them: a marker
  beacon rod aft of the ball, the trailing aerial's fairlead, a whip.
  Placed from memory of photographs, and listed as unconfirmed.
- **Stains.** Exhaust from each turbo now runs to the flap's trailing
  edge, wider, with a pale core behind the turbo. More oil under the
  nacelles. Thin lanes along the belly behind the bomb bay, the ball and
  the tail wheel.

### 2026-12-17: Two gizmos over the picture, and what they may not do

Asked for: an axis ball like a 3D editor's, and a handle for moving parts.
The lab views assets and does not edit them, so both are another way to do
what the page already did.

- **The axis ball** is in the top right corner of the picture, out of the
  way of the hints at the bottom. Red is the asset's right, green is up,
  blue is its front, as in the editors a person knows. Each end is also
  named in the asset's own words (`sides` in its asset file: the B-17G
  says Nose, Tail, Right wing, Left wing), because "front" of an aircraft
  is a guess and a colour alone tells nothing to someone who cannot tell
  red from green.
- **A click on an end keeps the distance.** The camera turns about what it
  looks at and stays as far off. Fitting again on every click would make
  the picture jump in size between a wing-on and a nose-on view. "Zoom to
  it" (Z) still fits. A second click on the end that faces you goes to
  the opposite side, which is otherwise hidden behind it.
- **Three colours that are not grey.** Rule: every colour of the page is a
  neutral grey, so that nothing tints how the asset is seen. The gizmos
  break it on purpose, with three muted colours, small, over the picture
  and gone with one key (X). The page test names exactly those three and
  fails on a fourth.
- **From below.** A hand could not turn the camera lower than 15 degrees
  under level, because the hangar has a floor. The studio light and the
  sun have none, and the underside is what this round is about: there the
  camera now goes to straight below. Which lights have a floor is the
  plugin's to say (`floor` in its lights).
- **Hinge handles come from the asset's moves**, the pivots and axes it
  already declares for the game. Nothing new is declared, and no part can
  be moved freely. A handle changes the setting its slider changes, in
  the slider's steps and within its limits, so the state, the link and
  the command line hold exactly what the picture shows. A part that is
  carried by another (a gun in a turret) shows both hinges.
- **The B-17G's moves now tip with her.** Her pivots were given for level
  flight; parked, she sits tail down and every handle floated beside its
  part. The moves now go through the same stance as the parts. The bake
  is not changed by it: every version is baked level, and the game sets
  her down on her wheels itself.
- **Not in a link, not in a command-line picture.** Whether the gizmos
  are shown is about the window and is remembered there, like the
  quality it draws at.

### 2026-12-17: Wording is neutral and descriptive

Asked for by the project's owner. Code, comments and docs call a thing by
what it is and refer to it as "it"; an aircraft is not "she", and the
player's aircraft is not "our ship". Nothing is written as if its author
owned the work. The rule is number 9 in the root `CLAUDE.md`.

- **Existing text is reworded when it is touched**, not in one sweep: a
  sweep through every asset file and note would change hundreds of lines
  for no change in what is built, and bury real changes in review.
- Dated records (the round reports, earlier entries here) stay as
  written.
- Settings, labels and option names that the app shows or a link holds
  (the `ship` setting, the "Ours" choice) are not renamed by this rule
  alone: a rename there changes links, and is a decision of its own.

### 2026-12-17: The B-17G's serial is invented: 43-60417

The brief (the game's round 20): a tail number in the right form for a
1944 B-17G, from a range that never went to a B-17, so that it matches no
real aircraft.

- **Why.** Both serials used so far were real aircraft: 42-97163 ("Snow
  White", 379th Bomb Group, lost on 13 September 1944) and 43-38936 (a
  B-17G-100-BO of the 324th Squadron). A game puts its own story and its
  own damage on the aircraft it shows; a real serial puts that on a real
  ship and her crew.
- **The number.** 43-60417, tail number 360417. Joe Baugher's lists of
  USAAF serials (the index and the 1943 pages, as copied after his death;
  source 6 in `library/b17g/reference/reference.js`) end the 1943 series
  at 43-52437 (one copy) or 43-52438 (a later split). A serial above that
  was never allotted, so it belongs to no aircraft of any kind. The B-17Gs
  of the 1943 series are 43-37509 to 43-39508, Boeing's blocks 65 to 110
  (source 7, the production blocks at b17flyingfortress.de).
- **Not a cancelled block.** A range allotted to a cancelled contract
  would also match no built aircraft, but no source reachable this round
  could confirm one in the 43- series; the end of the series could be
  confirmed from two copies of the same list.
- **The formation's numbers too.** A formation ship's tail number came
  from 43-38874 to 43-39073, real B-17Gs. It now comes from 43-60500 to
  43-60999, the same invented range, which does not reach the player's
  aircraft's own number.
- **Checked:** `node lab.js check b17g` and `node lab.js test`. The game
  changes its own copies of the serial in its own round.

### 2026-12-17: The Quality switch means sharpness, not the game's levels

Reported: Low, Medium and High looked nearly the same in the app.

- **Finding.** Nothing was broken. The window used the game's own three
  levels, which trade effects for frames a second in play. In a still
  they come to 70%, 85% and 100% of the resolution and a faint corner
  shade.
- **Now the lab has its own three** (`LAB_QUALITY` in the plugin's
  adapter): half, one and two picture points to a screen point each way.
  Low also leaves out the shade where parts meet. The numbers before and
  after are in the report in the quality-levels folder under docs.
- **No level changes a material.** The game's lowest effects level does
  not read the surface sheet, so the old Low showed metal and paint
  differently. A window setting must not change what is being reviewed;
  Low now stops one effects level higher.
- **Medium is the command line's picture**, and stays the level a window
  starts at. A saved picture, a contact sheet and a comparison are drawn
  as Medium whatever the window is set to; the label claimed this before
  and the code did not do it.
- **High is capped at five million picture points**, for the memory of a
  laptop's graphics.
- **Not done: a larger painted skin at High.** It is the only thing that
  would sharpen a close-up, but it would show a skin the game does not
  get, and costs four times the painting. Left as a separate decision.
- **Not done: seeing an asset at the game's own Low or Medium.** That is
  a question about the asset in the game, so it would belong in a view
  (and its link), not in a setting of the window.

### 2026-12-17: The fin's call letter stands clear of the tail canopy

- **Found** when the game took in the bake with the Cheyenne tail: the
  call letter under the tail number was laid out for the old tail, its
  foot 0.68 m up the fin, and the tail gunner's canopy, whose top is
  0.84 to 0.90 m up along the fin's foot, hid a fifth of it.
- **Now** the letter's foot is 0.95 m up (5 cm clear of the canopy) and
  the tail number's 1.62 m, leaving 6 cm between letter and number and
  10 cm under the group's triangle, which stays where it was. Both keep
  their sizes (24 in and 15 in). The heights are one table in
  `library/b17g/finish.js` (`finLines`); the game letters its formation
  ships at the same heights.

### 2026-12-19: Four hangar props, made as a test: speaker, extinguisher, tool chest, fuel cans

Four new assets, all `draft`, none brought into the game: `pa-speaker-opus`,
`fire-extinguisher-opus`, `tool-chest-opus`, `jerry-cans-opus`. The suffix
names the attempt, so that another attempt at the same props can stand
beside them.

- **What each is.** The kind of each was a choice, made from the period
  photos the Library of Congress holds (in each reference):
  - fuel cans: the US five gallon can of the September 1942 OWI photo, with
    its single X, G and QMC, and a screw cap. The US and British copies of
    the German can were both on the stations; the US one was chosen because
    a dated photo of it was found.
  - fire extinguisher: a British two gallon soda-acid extinguisher. The
    stations were RAF stations, and a February 1943 photo shows Britain
    supplying extinguishers to the American air forces under reciprocal
    aid. No photo inside an Eighth Air Force hangar showing one was found.
  - tool chest: a steel box with a peaked ("hip roof") lid and a leather
    strap handle, as in the row of boxes at an Army Air Forces base in a
    1942 OWI photo. Collectors say the makers kept leather handles through
    the war.
  - loudspeaker: a re-entrant horn, as in the 1941 FSA photos of public
    address horns. On the stations the system was British (recalled as
    Tannoy); which horn hung in the hangars was not found.
- **Relief, not shape, for pressings.** The cans' X, their seam and their
  letters are millimetres raised on the painted sheet (`finish.js`), not
  triangles: they show in the light, cost nothing, and leave the broad
  faces flat for the cans that rest on them.
- **Shared measurements as functions in `layout`.** A helper at the top of a
  part file is not seen by the other part files, so what several parts and
  the finish must agree on is a function in the asset's `layout`: where each
  can lies (`places`), where the horn hangs (`hornAt`), the chest's rounded
  rings (`ring`).
- **The loudspeaker hangs** (`rests: false`): its origin is the back of the
  wall plate, so the game can put it on a wall or a column at any height.
  The horn tips at most 30 degrees: further, its flare meets the yoke.
- **Two seeds allowances, not a looser check.** The tool chest and the
  loudspeaker are dark and plain, and their seeds differ by 0.6 to 0.9% of
  the three-quarter picture, under the check's 1%, although each seed
  changes their tone, dents, wear and (in the chest) where the tools lie.
  Each reference allows it with the reason. The check counts a point as
  changed above 16 levels of 255, which a change of tone on a dark paint
  seldom reaches: a question for the check, left for a separate decision.
- **Checked:** `node lab.js check` on each, and `node lab.js test`.

### 2026-12-19: Jerry cans (`jerry-cans-sonnet`): a pile standing two high, X painted not built

- **What**: a pile of US 5 gallon fuel cans (345 x 165 x 470 mm), three abreast
  and two deep on the bottom tier, one fewer a tier above, on timber battens.
  Status `draft`; not brought into the game.
- **Upright, not lying.** A first version laid the cans on their wide faces
  (as in the 1942 Louisiana photograph). Seen from any hangar angle they read as
  ammunition boxes: the handle and spout are in the end view. Standing, with the
  X face to the player, the handle block and spout give the silhouette.
- **The pressed X is skin relief, not geometry** (`pressedX()` in the asset
  file, a local layer: the kit is not changed). A built X stands 4 mm out of
  the face and passes through the X of the next can or touches it in a plane;
  the checks rejected both. As relief it costs no triangles. It does not show
  in the silhouette.
- **A can stands on the handle plates of the can below** (touching within
  1 mm), so a tier is attached to the one under it, and the pile needs two
  tiers at least (`tiers` has a minimum of 2).
- **Dimensions** are one dealer datasheet of a modern 20 litre can
  (345 x 165 x 470 mm) checked against a modern copy of the US can and the
  lab's own table: all within 3%. The datasheet's page could not be opened
  here; this is said in the reference.

### 2026-12-19: Fire extinguisher (`fire-extinguisher-sonnet`): a British two gallon cylinder

- **Chosen from the evidence there is.** The only photograph found of an
  extinguisher meant for American air forces in England (OWI, 1943, "British
  tables and fire extinguishers" for them under reciprocal aid) shows riveted
  cylinders with a domed shoulder, a short neck, a strap handle and a
  placard. The lab models that, not the US one-quart brass carbon
  tetrachloride pump (the more usual US choice), for which no photograph at a
  base in England was found.
- **Type and colour are guesses** and are marked so in the reference: the
  photograph is black and white and its labels cannot be read. Red is the
  default (British practice for water types); olive drab is offered.
- **Height 0.525 m** is scaled from the photograph against a glove and checked
  against one museum record of a 1933 British soda-acid extinguisher (0.49 m);
  neither the maker's catalogue nor a measured wartime example was reached.
- Body and handle are one dented piece of steel; the brass cap is built apart
  so that it stays true. Rivets are painted (`rivets()`), not built.

### 2026-12-19: Tool chest (`tool-chest-sonnet`): a drawered machinist's chest, not the Army's portable box

- **The one period photograph found of mechanics' tool boxes at an airfield**
  (Wayne County Airport, 1942) shows portable boxes with a lid and a hasp, not
  a chest with drawers. The brief asks for a "tool chest": the lab builds the
  three-drawer steel machinist's chest of the Craftsman and Kennedy kind
  (25 x 14.5 x 13 in, from one dealer's chest), painted olive drab as the
  Army's own M6 chest was. This is recorded in the reference as a deviation.
- **Closed drawers.** The case is one block with a front plate for each
  drawer. An open drawer needs a hollow case, and the checks (a drawer
  through the case's face) make that costly for little gain in the game.
- A spanner and a rag lie on the lid so that it is not displayed; they are
  parts of the asset (`spanner`, `rag`) and sit on the lid within 1 mm.
- **Mirrored text.** Lettering on a +z face needs `across` = -x: the game's
  frame is left-handed, and a first version came out mirrored. The jerry
  cans' and the extinguisher's lettering were corrected too.

### 2026-12-19: PA loudspeaker (`pa-speaker-sonnet`): wall-hung, `rests: false`

- **What**: a spun aluminium trumpet horn with a dark driver can, in a strap
  yoke on a swivel post, on a flat arm braced to a wall plate. Settings `tilt`
  and `swing` aim it. Status `draft`; not brought into the game.
- **It does not stand on the floor.** A horn "on a bracket" hangs on a wall.
  The asset declares `rests: false`, so the floor check is not run, and is
  built with the plate's lower edge at y = 0 (the game places it, a couple of
  metres up). A floor-standing mast was the other choice: the horn is 0.4 m
  across and would be a speck on a 2.5 m post.
- **A straight trumpet, not a folded reflex horn.** All three photographs
  found (FSA, 1938 to 1941) show simple trumpets with a dome-capped driver.
- **Sizes are weak.** The horn is 0.39 m long and about 0.37 m across the
  mouth from two dealer or catalogue titles that the lab's network could not
  open; the driver and the bracket are guesses. Said in the reference.
- No cable, plate or markings: real company names are not allowed, and a
  cable needs a route to the wall that changes with `tilt` and `swing`.

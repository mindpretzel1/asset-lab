# Round 5: how the game takes the B-17G

For whoever works in the game's repository. Nothing here has been done to
the game: it was read at commit `98efb59` (round 18), opened headless for
pictures and counts, and not changed. The bake and its loader are built
and tested in the lab. The steps in the game are written from reading its
code, and none of them has been run there.

## Key points

- **`node lab.js bake b17g` writes the ship as data**, in the format of
  the game's own `src/baked` files: four generated scripts in
  `out/bake/b17g/`, each declaring one constant. The lab never writes
  into the game; you take the files.
- **One small file reads them**: `plugins/forty-below/baked-model.js`,
  written with the game's names only (`bakedBytes`, `srfSheet`, `mkMesh`).
  Take it as it is.
- **Hangar first, then the formation.** The hangar is one ship that
  stands still: two meshes replace nine draws. The formation is where the
  cost is.
- **The weight is the pictures.** The hero is 8.5 MB as a file and the
  game's page is 1.5 MB today. Whether the game stays one file is a
  choice to make: see step 1.
- **Not baked**: corner shade, each formation ship's code, letter and
  number, a feathered propeller, open cowl flaps. See the end.

## What the bake writes

```bash
node lab.js bake b17g
```

It needs the game's checkout beside the lab (or `FORTY_BELOW_DIR`), reads
it, and takes 48 seconds. `--only mid` bakes one version; `--check` says
whether the files are up to date; `--out <folder>` writes elsewhere (a
folder inside the game is refused).

| File | Constant | What | Size | Sent compressed |
| --- | --- | --- | --- | --- |
| `b17g.js` | `B17G` | the tables: hooks, moves, `parked`, and each version's settings as built | 24 kB | 3 kB |
| `b17g-hero.js` | `B17G_HERO` | our ship: 44,014 triangles, one coat (`ours`), 2048 sheets | 8.5 MB | 6.3 MB |
| `b17g-mid.js` | `B17G_MID` | a formation ship: 8,076 triangles, two coats (`bare`, `drab`), 1024 sheets | 3.5 MB | 2.6 MB |
| `b17g-far.js` | `B17G_FAR` | a distant ship: 906 triangles, two coats, 256 sheets | 0.24 MB | 0.18 MB |

"Sent compressed" is the file through `gzip -9`, which is about what a web
server sends: the base64 costs a third on disk and almost nothing on the
wire.

**For a Steam build**, `node lab.js bake b17g --sheet 4096` doubles every
sheet (4096, 2048, 512) and writes to `out/bake/b17g-4096/`. Nothing else
changes: the meshes and tables are the same. Measured: the hero is 24.2
MB, the middle version 11.5 MB (two coats at 2048), the far one 0.83 MB;
the bake takes 155 seconds; the hero's two sheets are 179 MB on the
graphics card with their smaller copies.

Every file carries a `stamp`: sixteen letters made from the lab's kit, the
asset's files, the packer, the three game files the bake runs
(`core/math.js`, `models/kit.js`, `models/skin.js`) and the sheet's size.
If the game changes its vertex layout or its reader, the stamp changes and
`--check` says so.

### The format

A version, as written:

```
const B17G_MID={stamp:'…',size:1024,n:24228,
 parts:[["right bomb door",0,24,0], … ,["glazing",23418,150,1],["nose",23568,660,1]],
 mesh:{f:0,d:'…'},
 coats:{
  bare:{col:{f:1,d:'…'}, srf:{f:0,d:'…'}},
  drab:{col:{f:1,d:'…'}, srf:{f:0,d:'…'}}}};
```

- `mesh`: `n` vertices in the game's own layout (`VSZ` floats: place,
  normal, colour, material code, panel place, sheet place), no index,
  exactly what `mkMesh` takes. `bakedBytes(e.mesh, e.n*VSZ*4)` gives the
  bytes.
- `parts`: name, first vertex, vertices, and 1 if the part is all glass.
  Parts lie end to end; the glass ones are last.
- `coats`: for each paint, the colours (`col`) and the surface sheet
  (`srf`: relief, roughness, metalness, laid out as `srfSheet` wants),
  each `size` x `size` points of four bytes. Glass is already painted the
  game's glass colour (`GLASSC`).
- `{f, d}` is what `pack()` in the game's `tools/bake.js` writes:
  deflated, base64, `f` 1 if stored as differences from four bytes to the
  left. The bake reads every block back through the game's own
  `bakedBytes` before it writes the file.

The tables:

```
const B17G={stamp:'…',sheet:2048,
 parked:{pivot:[0,-2.79,-5.75],axis:[1,0,0],degrees:-7.25},
 hero:{file:"b17g-hero.js",name:"B17G_HERO",triangles:44014,coats:["ours"],
  built:{detail:"hero", gear:1, ballTurn:180, …},
  hooks:[{name:"muzzle: chin turret, left",kind:"muzzle",at:[…],aim:[…],on:"chin turret guns"}, …],
  moves:[{name:"main gear",setting:"gear",parts:["main gear"],pivot:[…],axis:[1,0,0],per:60,from:1,min:0,max:1}, …]},
 mid:{…}, far:{…}};
```

Each version has tables of its own, because a coarser version has fewer
parts and is built with other settings (a formation ship has her wheels
up). "Parts the game turns" and "Hooks" below say how to read them.

### The loader

`bakedModel(e, coat, apart)` in `plugins/forty-below/baked-model.js`:

- `e`: a version (`B17G_HERO`). `coat`: one of its paints by name.
- `apart`: names of the parts to make meshes of their own, to turn or
  leave off. Everything else is joined.
- It returns `solid` and `glass` (the joined rest, in two meshes: glass is
  made with `glz` 2 and goes with the transparent things), `part[name]`
  for each part set apart, the two textures `tex` and `srf` (shared by
  every mesh), and `of(name)`: a part's vertices, for the hangar's paint.

It unpacks when called: for the hero that is 41 MB of bytes through the
game's own `inflateRaw`. `bakedSkin()` in the same file sets the colour
texture up as `skinUp` does, at once rather than on first draw.

## Steps

### 1. Get the files into the page

1. Run the bake in the lab. Copy `baked-model.js` into `src/models/` after
   `skin.js` in `src/build-order.txt`.
2. Put `b17g.js` (24 kB) and `b17g-far.js` (0.24 MB) in `src/baked/` and
   in the build order: they are small and wanted from the first frame.
3. Decide where `b17g-hero.js` and `b17g-mid.js` live. The game is one
   file today, `index.html`, 1.5 MB. Two ways:
   - **Beside the page** (what I would do for the web): each is a script
     that declares one constant, so a `<script src>` added when it is
     wanted loads it, from a web server or from disk, with no fetch and
     no parsing of your own. The hero is wanted on entering the hangar
     and for the cinematics; the middle version before a mission starts.
     The game is then three files, not one.
   - **In the page**: add both to the build order. The game stays one
     file, of 13.8 MB (10 MB sent compressed), and the browser reads all
     of it before the first frame. `node tools/perf.js load` says what
     that costs.
4. Whether the two big files are committed to the game or made at its
   build is yours to choose. They are generated: the lab does not keep
   them in git.

### 2. The hangar

Today (`src/hangar/scene.js`, the lines that put her on the floor), and
what replaces each:

| Today | With `H = bakedModel(B17G_HERO, 'ours')` |
| --- | --- |
| `hgPut(MODELS.b17own.body, sm, 1, …)` | `hgPut(H.solid, sm2, 1, …)` and `hgPut(H.glass, sm2)` |
| `hgPut(HGM.gear, sm)` (`buildGear()`) | nothing: she is baked with her wheels down |
| four `hgPut(HGM.blades, …)` | nothing: engines stopped, blades on |
| `MODELS.ball.body`, `MODELS.guns`, `MODELS.ball.yoke` | nothing: the ball is baked stowed, guns aft (`ballTurn` 180) |
| `hgCaster(MODELS.b17own.geo)` | `hgCaster` on `H.of('fuselage')`, moved to where she stands (below) |
| `hgBlob(±4.75, …)` under the main wheels | at ±3.22: her track is 6.44 m |

Nothing is set apart, so the whole ship is two meshes. The hangar's pass
already draws a `glz` 2 mesh as glass (it does so for the lamps' lenses).

**Where she stands** (`sm2`). The ship is baked level, with the tip of
her nose at the origin. `B17G.parked` is the turn that stands her on her
wheels: -7.25 degrees about the x axis through her main wheels' contact
with the ground, [0, -2.79, -5.75]. So: turn by `parked`, then move so
that that point is on the floor where the game's main wheels stand now.
Both tail wheel and main wheels then touch; the lab's check holds her so.
`HG_PITCH` (6.3 degrees) and `HG_SHIP` become those two numbers, and
`HG_WHEEL` is no longer needed. The game has `acBasis` and `m4basis` for a
turn about an axis.

**The tour's paint.** See "The hangar's tour paint" below: the cells and
`hgCaster` stay, the places are restated, and `hgCaster`'s slices start
at `z0 = -14.8` in the old hull's frame, which must cover the new hull.

**Measure**, before and after, with the game's own two tools:
`node tools/cost.js` (per effects level: load time, texture memory, and
for the hangar, a mission view and the opening the draw calls, triangles
and frame time) and `node tools/perf.js load` (the address to the first
frame and the hangar's first seconds, on a slowed machine).

- Time from choosing the hangar to its first frame: fetch, the three
  `bakedBytes` calls, two 2048 texture uploads with their smaller copies.
  In Node the game's `inflateRaw` unpacks all three versions (60 MB) in
  0.6 s (1.8 s at 4096); a browser tab should be near that and a phone
  several times slower. If it is too slow, the blocks are plain raw deflate, which the
  browser's own `DecompressionStream('deflate-raw')` reads off the main
  thread.
- Frame time in the hangar at each effects level: 44,014 triangles where
  there were 10,042 plus the gear, blades and ball.
- Memory: two 2048 sheets with their smaller copies are 45 MB on the
  graphics card; the mesh is 7.4 MB there. While unpacking, the page also
  holds the 8.5 MB text and 41 MB of bytes; drop the constant's blocks
  once the textures are made if that matters.
- The picture: the hangar's test stills, side by side. Her metal takes
  the light from the surface sheet, not from a material code, so check
  the low effects level too, where the game reads only the code.

### 3. The formation

Today (`src/models/registry.js`, `src/rendering/collect.js`,
`src/cinema/opening.js`, `src/hangar/scene.js` for the hardstands):

| Today | With the baked versions |
| --- | --- |
| `MODELS.b17nmf = buildB17('nmf', 1)` | `bakedModel(B17G_MID, 'bare')` |
| `MODELS.b17od = buildB17('od', 1)` | `bakedModel(B17G_MID, 'drab')` |
| `MODELS.b17far = [nmf, od]` | `bakedModel(B17G_FAR, 'bare').solid` and `'drab'`: the far version has no glass part |
| `drawMesh(M.body, m, …)` | `drawMesh(F.solid, m2, …)` and `drawGlass(F.glass, m2)`; `drawAircraft` in `src/rendering/drawlists.js` already draws a model's `body` and `glass` this way, for the fighters |
| `M.props`: four discs at `B17.engPos(i)` | four discs at the hooks `propeller 1` to `4` of `B17G.mid.hooks`: `at`, `radius` 1.7655, three blades |
| the tint `[.3, .31, .25]` for an olive drab ship in the opening | none: the coat is olive drab |
| bomb doors: the belly's cut-out, `MODELS.bay[1]`, `MODELS.doorL/R` | set `left bomb door` and `right bomb door` apart and turn each by its move (`bombDoors`, 0 to 90) |

`m2` is `m` with the ship moved by [0, -0.36, 7.3] first (see "Where she
sits"), so that a formation ship's turret is where the game's is.

A formation ship is baked in flight: wheels up, hubs without blades (the
game's discs are her propellers), no code, letter or number. Two meshes
and the discs for each ship, where the game has one mesh and the discs
now: the glass is a mesh of its own. The game letters each ship itself, by her
seed, as it lays the tour's marks on ours: that is not built on either
side.

**The bomb bay on a formation ship.** The middle version has the two
doors as parts and nothing behind them: open, they hang under a closed
belly. From 26 m that reads as doors open. The dark opening and the bombs
are on the hero only; for the formation, either keep the game's own
`MODELS.bay[1]` under the new hull or ask the lab for an opening on the
middle version. Not built.

**Measure**, with `node tools/cost.js` (its mission view and its opening)
and `node tools/perf.js play`:

- Frame time in play with the whole formation in view, at each effects
  level: a ship is 8,076 triangles where the game's is 4,866, so
  seventeen are 137,000 against 83,000. If that is too many, the far
  version (906) can take over nearer than it does now, or the middle
  version can come down to about 5,000 (cowlings, nacelles and turrets).
- The distance at which the far version takes over: it should not be
  seen to change.
- Memory: two coats of two 1024 sheets are 22 MB on the graphics card;
  the far version's are 1.4 MB.
- Start of a mission: fetch and unpack of the middle version (3.5 MB of
  text, 18 MB of bytes).
- The look from the ball turret at a ship 60 m off, against today's
  still: at that size the game's painted panel lines read more strongly
  than the new ship's.

### 4. After those two

- **Our own ship in play** (`collect.js`, `MODELS.b17own.body` hung above
  the turret). The hero's engines are where the real ones are, much
  nearer the hull: look forward from the turret before building on it.
  Set `ball turret` apart and do not draw it: the player is in it. The
  propellers are the game's discs at the hero's `propeller` hooks, with
  `propeller blades 1` to `4` set apart and drawn only when an engine
  stops.
- **Moving parts**: turrets and guns first (the formation's gunners
  firing), then doors, gear and control surfaces. Pass the names from
  the version's `moves` as `apart`.
- **The cinematics' cameras** against the new hull.

## Where she sits

The lab's ship is in metres, y up, nose toward +z, +x to starboard, with
the tip of the nose at the origin: a point's z is minus its station. y is
measured from the hull's datum line (`docs/round-5/SPEC.md`).

The game's ship (`B17` in `src/models/b17.js`) has her nose at z = 9.0,
her tail at -14.4 and the ball turret at `B17.EYE`, [0, -1.55, -3.5].
The two hulls are not the same size, so one of these has to give:

| | Game today | Lab (real) |
| --- | --- | --- |
| Length, nose to tail guns | 23.4 m | 22.78 m |
| Ball turret behind the nose | 12.5 m | 10.8 m |
| Engines out from the centre line | 4.75 and 9.6 m | 3.04 and 6.54 m |
| Propeller across | 3.54 m | 3.53 m |
| Stands tail down by | 6.3 degrees | 7.25 degrees |

- **Keep the turret where the game has it** and the gunner's world does
  not move: add [0, -0.36, 7.3] to every point of the lab's ship. Her nose
  is then at z = 7.3 and her tail guns' muzzles at -15.5. The baked files
  are in the lab's frame; the shift is one matrix, yours to apply.
- **The engines are much nearer the hull than the game's.** The inboard
  propellers turn 1.27 m from the centre line at their nearest, not 3 m.
  From the ball turret, looking forward, more of the view is propeller
  and nacelle than now. This is the real aircraft; it will change what
  the gunner sees ahead of him, and should be looked at in play before
  anything else is built on it.
- Everything the game places by hand on its ship moves with the hull:
  `B17.engPos()`, `B17.EYE`, `HG_SHIP`, the menu camera, the gear in the
  hangar (`HGM.gear`, `HG_WHEEL`), the nose art's place and the names
  (below). Each has a hook or a station in the lab to take it from.

## Parts the game turns

The game does not build the ship again for each frame. It takes each
moving part once and turns it. A version's `moves` say how.

A move is `{ name, setting, parts, pivot, axis, per, from, min, max,
after }`. To put its parts where the setting's `value` wants them, turn
them by `per` x (`value` - `from`) degrees, right-handed, about the line
through `pivot` along `axis` (a unit vector). `from` is the value the
version is baked with, and `min` and `max` are the setting's range. A move
with `after` is carried by that move: turn by its own first, then by the
one that carries it. A gun's swing may have no part of its own: it is
there to carry the gun's rise.

Two proofs stand behind the table. `node lab.js check b17g` builds the
asset at both ends of every setting and holds each part to within a
millimetre of where its move turns it. The bake does the same again from
the settings each version is baked with (a formation ship's wheels are up,
so her gear's `from` is 0), and writes no table that fails.

| What | Setting and range | Parts |
| --- | --- | --- |
| Main gear | `gear` 1 down to 0 up: 60 degrees forward about the pin at the wing's lower skin | `main gear` |
| Tail wheel | `gear`: 75 degrees up; `tailWheelTurn` -180 to 180 about its strut | `tail wheel strut`, `tail wheel` |
| Flaps | `flaps` 0 to 45 | `left flap`, `right flap` |
| Ailerons | `ailerons` -12 to 12 | `left aileron`, `right aileron` |
| Elevators | `elevators` -14 to 23 | `left elevator`, `right elevator` |
| Rudder | `rudder` -22 to 22 | `rudder` |
| Bomb doors | `bombDoors` 0 to 90 | `left bomb door`, `right bomb door` |
| Entry door | `entryDoor` 0 to 110 | `entry door` |
| Chin turret | `chinTurn` -86 to 86, `chinAim` -46 to 26 | `chin turret`, `chin turret guns` |
| Top turret | `topTurn` all round, `topAim` 0 to 85 | `top turret dome`, `top turret guns` |
| Ball turret | `ballTurn` all round, `ballAim` -90 to 0 | `ball turret` |
| Tail guns | `tailTurn`, `tailAim` -15 to 15 | `tail guns` |
| Waist guns | `waistTurn` -60 to 60, `waistAim` -50 to 30 | `left waist gun`, `right waist gun` |
| Cheek guns | `cheekTurn` -25 to 25, `cheekAim` -30 to 30 | `left cheek gun`, `right cheek gun` |
| Radio room gun | `radioTurn` -30 to 30, `radioAim` 20 to 85 | `radio gun` |
| Propellers | `propTurn` | `propeller 1` to `propeller 4` (hubs), `propeller blades 1` to `4` |

Thirty-four moves on the hero and the middle version; two on the far
version (its ball turret).

**What is not a turn** and is not in the bake:

- A feathered propeller (blades at 88 degrees) and any other blade pitch.
- Cowl flaps open: a second set of the four `cowling` parts.
- `parked` is in the tables, not a move: the whole ship turned 7.25
  degrees tail down about the main wheels' contact.

A running propeller needs nothing more: leave the `propeller blades`
parts off and draw the game's disc at the hook.

**The bomb bay.** The game cuts its doors out of the belly's skin and has
had them clip. Here the doors are parts hinged inside the bay's own
opening, with the bay, its bulkheads, racks and bombs behind them on the
hero, and the check holds them clear of the wing root and the ball turret
at every angle. No cut-out is needed.

**Parts that can be shot away.** The control surfaces, doors, cowlings,
propellers and every gun are parts and can be taken off. So are the
lengths of the wing and fin: `left outer wing`, `right outer wing`,
`left wing tip`, `right wing tip` and `fin top`. Each is closed where it
breaks, so leaving one off shows a rib, not a hole, and stands half a
millimetre from the next. A `break` hook at each joint lists in `takes`
the parts that go together (an outer wing takes its aileron and its tip).
The middle version has the outer wings only, with the tip on them; the
far version's wing is one piece. `wings` (the inner wing with the
nacelles) and `fin` stay. Not yet parts: the stabilisers' tips.

## Hooks: where the game hangs things

A version's `hooks`: 38 on the hero, 35 on the middle version, 33 on the
far one. They are in the ship's own frame as baked, so a hook `on` or
`in` a part that turns must be turned with it (a muzzle goes with its
gun: the same move). A hook stays in a coarser version's table when its
part is gone: a far ship has no guns, but still has the places her
muzzles flash from.

| Kind | Names | For |
| --- | --- | --- |
| `muzzle` | `muzzle: chin turret, left` and 12 more, each with the way it points | the formation's gunners firing: flash, tracer, sound |
| `engine` | `engine 1` to `engine 4` | engine sound |
| `fire` | `engine 1 fire` to `engine 4 fire`, and the four pairs of tanks | smoke and fire |
| `propeller` | `propeller 1` to `propeller 4`: place, facing, radius 1.77, three blades, yellow tips, turning or not | the game's own whirling disc (`propDisc`, `drawProps`) |
| `lamp` | wing tips (red, green), tail (white) | navigation lamps |
| `drop` | `bombs away` (hero) | where the bombs leave |
| `break` | `break: left outer wing`, `break: right outer wing`, `break: left wing tip`, `break: right wing tip`, `break: fin top`: the joint, and `takes`, the parts that go | a length shot away: which parts to stop drawing, and where the torn edge and smoke are |

The lab draws the propeller discs through the game's own shader at these
hooks, so its pictures of running engines are what the game would show.

## Formation ships

In the lab each seed is a different ship: squadron (LG, OR, DF, LL),
letter, tail number, how she has worn, and one in four in olive drab.
Painted into the sheet, each different ship would be a sheet of its own:
1.3 to 2 MB of text and 11 MB of memory apiece at 1024.

So the bake takes the cheapest way: **two coats** (`bare`, `drab`) with no
squadron code, letter or number, and the game draws those on top by seed,
as it lays the tour's markings on our ship now. The star, the group's
triangle and the red tail stay in the sheet: every ship of the group has
them. Where the code and the letter go on the hull, and the number on the
fin, is in `library/b17g/finish.js` (`markings`); those places are not in
the tables yet.

If six or eight whole ships are wanted instead, that is a change to the
bake's recipe (`RECIPES` in `plugins/forty-below/bake.js`): a coat for
each seed.

## The hangar's tour paint

The game throws each mark onto `MODELS.b17own.geo` like a lantern slide
(`src/hangar/paint.js`): nine rays square to her length find the skin and
its normals. That carries over as it is, given three things:

- **`geo` becomes the new hull's outside**: `H.of('fuselage')` from the
  loader, which is the part's vertices in the game's layout (and
  `H.of('wings')` if marks ever go there). That leaves out the glass, the
  `lining` (the second skin 8 mm inside, which a ray would otherwise find
  through a window) and everything inside. `hgCaster` reads places from
  the vertices, so shift them by [0, -0.36, 7.3] first, or cast in the
  lab's frame and set its `z0` to cover z from -22.8 to 0.
- **Places are restated as stations.** The game's numbers are in its old
  hull's frame. With the shift above, z = 7.3 - station. The nose art's
  place (`HG_ART`, 1.75 to 3.3 m behind the old nose, up to 0.55 above
  the axis) would fall across the new hull's nose windows, which run
  from station 1.2 to 2.66. The clear metal on the new hull is aft of
  them and below the cockpit's side windows, stations 2.7 to 4.4 on both
  sides, and a lower strip under the windows' sills from 1.9. The lab's
  finish paints nothing there but the sheets and their wear. Which of
  the two the artist gets is to be settled against photographs; it was
  not this round. The names by the windows move the same way: pilot and
  copilot to the cockpit's side windows (stations 3.5 to 4.4), navigator
  and bombardier to the nose windows (1.2 to 2.7), radio operator to the
  radio room's (8.7 to 9.3), the waist gunners to theirs (12.8 to 13.8),
  the tail gunner to his (21.2 to 21.75).
- **Patches keep working**: a patch is a cell with panel coordinates of
  its own, and does not read the ship's sheet.

Bombs, crosses, holes and lettering are the game's cells and stay the
game's. The lab's finish is what is under them: the metal, the anti-glare
panel, the boots, the insignia, the group's and squadron's markings.

One thing to check by eye: a mark thrown across a window's frame. The
frames stand 4 mm proud; the game already refuses a mark that straddles
an edge, which should cover it.

## A graphics upgrade later

A re-bake. The sheet's size is one number (`--sheet`), every surface is
painted by code, and nothing is drawn by hand. A smaller picture format
would cut the weight most: the sheets are stored without loss, and the
colours alone would be a fraction of their size as WebP or JPEG. That
needs a decoder on the game's side (the browser has one), and the surface
sheet does not take lossy packing kindly. It is the game's choice and is
not built.

## Not baked, and not looked at

- **Corner shade.** The game bakes a byte a vertex for its own meshes
  (`src/baked/shade.js`, by name). A baked model has none and is drawn
  without, as every lab asset is; the high level's screen pass shades
  where things meet. `shadeMesh` in the game's `tools/lib/shade.js` could
  make it from the baked vertices.
- **A formation ship's own code, letter and number**, and the places they
  go, as data.
- **A feathered propeller and open cowl flaps**: each needs a second
  shape.
- **The game's oil streaks, glow and damage** on the new meshes
  (`drawMesh`'s later arguments, holes, fire, a ship falling apart). The
  hooks say where; nothing was tried.
- **Phones, and the game's lower effects levels.**
- **Node and the browser paint the same sheet in two layouts.** A bake is
  whole in itself, so this does not touch the game; it means a bake is
  not byte for byte what the lab's page shows. Drawn in place of the
  lab's own ship, the baked one differs in 0.02% of the picture.

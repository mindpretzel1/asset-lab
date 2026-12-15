# Round 5: how the game would take the B-17G

For whoever works in the game's repository. Nothing here has been done to
the game: it was read at commit `b022e66`, opened headless for pictures and
counts, and not changed. Where this note says "proposed", it is not built.

## What there is to take

One source, `library/b17g/`, gives every ship at every distance. Three
settings choose which:

- `detail`: `hero`, `mid` or `far`.
- `ship`: `ours` (42-97163, DF-A, as the game's `docs/MARKINGS.md` has her)
  or `formation` (another ship of the 91st, by her seed).
- `seed`: which formation ship, and how every ship has worn.

Measured flying, wheels up, 15 December:

| | Lab: triangles | distinct corners | parts | sheet | builds in | paints in | Game today |
| --- | --- | --- | --- | --- | --- | --- | --- |
| hero | 44,014 | 38,277 | 60 | 2048 (4096 for the final bake) | 0.14 s | 12 s at 2048, 44 s at 4096 | its own ship: 10,042 |
| mid | 8,940 | 8,718 | 46 | 1024 | 0.03 s | 2.4 s | a formation ship: 4,866 |
| far | 906 | 865 | 8 | 256 | under 0.01 s | 0.35 s | the distant one: 1,404 |

The game's numbers are its meshes' own (`MODELS.b17own`, `b17nmf`,
`b17far`) counted in its built page. The middle version is nearly twice
the game's formation ship: see "Cost" below.

## Baked when the game is built, as data

The game already has the pattern: `tools/bake.js` runs painters under
plain Node and writes `src/baked/sheets.js` and `src/baked/shade.js`,
generated files of data that the page carries. The B-17G would be a third
such file, written by the lab at the game's build.

What a bake holds, for each version:

- **Meshes**, one to a part that moves on its own and one for everything
  that does not, in the game's own vertex layout. `labPack()` in
  `plugins/forty-below/pack.js` already turns a lab shape into that
  layout; it is what the lab draws with.
- **Two pictures**: the painted sheet, and the surface sheet (relief,
  roughness, metalness) the game's round 15 reads. `labSheet()` in the
  same file makes both from a painted skin. Glass has alpha 0 on the
  sheet, and a part that is all glass is marked for the game's glazing
  pass, as its canopy is.
- **Two small tables**: the hooks and the moves (below), as plain data.
- **A stamp**, so the game's cache knows when to bake again.

Not built: the command that writes that file. Everything it would call
exists and is tested (the build, the paint, the pack, the tables). It was
left because where the file goes and how it is split is the game's
developer's choice, and the lab may not write to the game's repository.

**Weight**, measured by deflating the raw pictures (a PNG is about the
same):

| | corners and triangles, packed small (proposed) | painted sheet | surface sheet |
| --- | --- | --- | --- |
| hero, 2048 | about 0.7 MB | 2.7 MB | 3.3 MB |
| hero, 4096 (painted once, to try it) | the same | 8.9 MB | 11.3 MB |
| mid, 1024 | about 0.16 MB | 0.73 MB | 0.90 MB |
| far, 256 | about 0.02 MB | 0.05 MB | 0.05 MB |

The game's whole page is 1.5 MB today. So:

- The hero cannot ride in the page as the baked sheets do now. It wants a
  file of its own, fetched when the hangar or a cinematic needs it. In
  memory a 4096 sheet is 64 MB, 85 MB with its smaller copies, and there
  are two of them.
- "Packed small" means corners stored once with a list of triangles,
  places as 16-bit numbers, and the two directions of a normal as two
  bytes: 12 bytes a corner. In the game's layout as it is, uncompressed,
  the hero is about 7 MB.
- The pictures are the weight, not the shapes. A formation ship's two
  1024 pictures are 1.6 MB for each different ship.

**The other way round** is possible and worth weighing: the shapes build
in a seventh of a second, so the game could carry the kit and the asset's
files (plain text, about 230 kB) and build the meshes at load, baking only
the pictures. `docs/round-2/INTEGRATION.md` set out both; this note
assumes data, as asked.

**A graphics upgrade later** is a re-bake: the sheet's size is one number
(`skin.size` in `library/b17g/asset.js`), every surface is painted by
code, and nothing is drawn by hand.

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
  is then at z = 7.3 and her tail guns' muzzles at -15.5.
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
moving part once and turns it. `moves` in `library/b17g/asset.js` says how,
and `node lab.js check b17g` proves each one: the asset is built at both
ends of every setting and each part must be where the turn puts it, to a
millimetre.

A move is `{ name, setting, parts, pivot, axis, per, after }`. The part's
place is a turn of `per` x the setting's value in degrees (right-handed)
about the line through `pivot` along `axis`. A move with `after` is
carried by that move: turn the part by its own move first, then by the
one that carries it.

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
| Propellers | `propTurn` | `propeller 1` to `propeller 4` |

Thirty-four moves in all. The pivots and axes are not copied here: they
are data, and the bake carries them.

**What is not a turn** and needs a second shape or a swap:

- A feathered propeller (blades at 88 degrees) and any other blade pitch.
- Cowl flaps open: a second set of the four `cowling` parts.
- A running propeller: the hub alone, and the game's own disc (below).
- `parked`: the whole ship turned 7.25 degrees tail down about the main
  wheels' contact, [0, -2.79, -5.75]. One transform, the game's to apply.

**The bomb bay.** The game cuts its doors out of the belly's skin and has
had them clip. Here the doors are parts hinged inside the bay's own
opening, with the bay, its bulkheads, racks and bombs behind them, and
the check holds them clear of the wing root and the ball turret at every
angle. No cut-out is needed.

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

`hooks` in the same file; 38 of them, each held to its part in every pose
by the check. They are in the ship's own frame as built with the settings
given, so a hook on a part that turns must be turned with it (a muzzle
goes with its gun: the same move).

| Kind | Names | For |
| --- | --- | --- |
| `muzzle` | `muzzle: chin turret, left` and 12 more, each with the way it points | the formation's gunners firing: flash, tracer, sound |
| `engine` | `engine 1` to `engine 4` | engine sound |
| `fire` | `engine 1 fire` to `engine 4 fire`, and the four pairs of tanks | smoke and fire |
| `propeller` | `propeller 1` to `propeller 4`: place, facing, radius 1.77, three blades, yellow tips, turning or not | the game's own whirling disc (`propDisc`, `drawProps`) |
| `lamp` | wing tips (red, green), tail (white) | navigation lamps |
| `drop` | `bombs away` | where the bombs leave |
| `break` | `break: left outer wing`, `break: right outer wing`, `break: left wing tip`, `break: right wing tip`, `break: fin top`: the joint, and `takes`, the parts that go | a length shot away: which parts to stop drawing, and where the torn edge and smoke are |

The lab draws the propeller discs through the game's own shader at these
hooks, so its pictures of running engines are what the game would show.

## Formation ships

Each seed is a different ship: squadron (LG, OR, DF, LL), letter, tail
number, how she has worn, and one in four in olive drab. Because the
markings are painted into the sheet, each different ship is a sheet of its
own: 1.6 MB of pictures and 8 MB of memory apiece at 1024.

Three ways, cheapest first:

1. **Two sheets** (bare metal, olive drab) with no squadron code, letter
   or number, and the game draws those on top by seed, as it lays the
   tour's markings on our ship now. The asset has the two settings for
   it: `finish` (`bare metal` or `olive drab` in place of the seed's
   choice) and `lettered` off. The star, the group's triangle and the
   red tail stay in the sheet: every ship of the group has them.
2. **Six or eight baked ships**, dealt round the formation. No change to
   the lab. About 10 to 13 MB of pictures to carry.
3. **The game paints at load** from the kit. 2.4 s a ship: too slow
   without a worker.

The first is the one I would build. Where the code and the letter go on
the hull, and the number on the fin, is in `library/b17g/finish.js`
(`markings`).

**Draw calls.** A formation ship should be one mesh and one glass mesh,
as now, with the game's discs for its propellers. The parts only need to
stay separate on a ship that is shown moving them: the hero, and any
formation ship whose turrets are to track. The bake should join the rest;
that joining is not built either.

## The hangar's tour paint

The game throws each mark onto `MODELS.b17own.geo` like a lantern slide
(`src/hangar/paint.js`): nine rays square to her length find the skin and
its normals. That carries over as it is, given three things:

- **`geo` becomes the new hull's outside**: the packed corners of
  `fuselage` (and `wings` if marks ever go there), in the game's layout,
  which is what `labPack()` writes. Leave out the glass, the `lining`
  (the second skin 8 mm inside, which a ray would otherwise find through
  a window) and everything inside.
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

## Cost

- **The middle version is nearly twice the game's formation ship**: 8,940
  triangles against 4,866. Seventeen ships are about 150,000 triangles
  where the game draws 83,000 now. If that is too many, about 5,000 is
  reachable: the cowlings, nacelles and turrets are where it would come
  from, and the far version (906) already stands in beyond a few hundred
  metres.
- **The hero is four times the game's own ship** and has 60 parts. In the
  hangar and the cinematics that is one ship; in play, our own ship seen
  from the turret is mostly wing and nacelle, and the bake could leave
  out what the gunner can never see.
- **Sheets**: see the weights above.

## Order to do it in

1. Bake the middle version, bare metal, as one mesh and its two pictures,
   and fly it in the formation in place of the game's ship. This tests
   the frame, the lighting and the cost with the least work.
2. Look forward from the turret with the engines where they really are.
3. The propeller hooks and the game's discs.
4. The hero in the hangar, parked, with the tour's paint thrown on the
   new `geo`.
5. Moving parts: turrets and guns first (the formation's gunners
   firing), then doors, gear and control surfaces.

## Not looked at

- The game's damage on the new ship: holes, fire, a ship falling apart.
  The hooks say where; nothing was tried.
- The cinematics' cameras against the new hull.
- Shade baked per corner (`src/baked/shade.js`) for the new meshes.
- Phones, and the game's lower effects levels.

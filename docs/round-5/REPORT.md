# Round 5: the B-17G

15 December 2026. The game was read at commit `b022e66` and not changed.

## Key points

- **A whole B-17G exists**, built to a spec sheet, lying on a three-view
  drawing of the real aircraft, in three versions from one source: hero
  (44,014 triangles), middle (8,940) and far (906).
- **Every stage was reached; none is finished.** Most parts had one
  detail pass, not two. The nose, engines and cockpit are furthest on.
  The radio room, waist and tail gunner's place have a first, plain
  fitting-out; the main legs have no bracing struts.
- **Everything that moves, moves, and is proved**: 34 moves and 38 hooks,
  checked at both ends of every travel and in 11 named poses. The game is
  told the pivot and axis of each part, so it can turn them itself.
- **The game's own bomber is the wrong shape in ways the player will
  see.** Its engines stand 4.75 and 9.6 m out; the real ones are at 3.04
  and 6.54 m. Its hull is 0.6 m too long and its ball turret 1.7 m too far
  back. Taking the new ship changes what the gunner sees ahead of him.
- **Our ship's serial belongs to another aircraft.** 42-97163 was "Snow
  White" of the 379th Bomb Group. The model follows the game's
  `MARKINGS.md` anyway; see "Decisions to check".
- **Nothing is in the game.** `docs/round-5/INTEGRATION.md` says how it
  would go in. The command that writes the baked file is not built.

## The whole plane

![the whole plane](whole-plane.jpg)

Over the three-view (red: the model; black: the drawing). The drawing is a
later G than ours, so its tail turret and right waist window differ on
purpose.

![over the drawing](overlay.jpg)

## Close-ups

![close-ups](close-ups.jpg)

What each shows, and what it does not:

- **Nose**: the bombsight, the bombardier's seat and panel, the chin
  turret's controller, the navigator's table, three windows a side, the
  joint ring. The Plexiglas has no other framing.
- **Chin turret**: turns and elevates, with canvas in its slots.
- **Engines**: cylinders, push rods, harness, eleven cowl flaps as plates
  that open, the turbos' wheels underneath, paddle blades with yellow
  tips. An exhaust pipe along each nacelle to its turbo (added after the
  first report), in heat-coloured steel.
- **Cockpit**: seats with armour, control wheels, the pedestal's levers,
  the panel with painted dials, frames round every pane.
- **Skin**: bare aluminium in sheets that differ, each dished a little,
  with a joint and a row of rivets; olive anti-glare panels; black boots.
- **Wings and tail**: flaps, ailerons, elevators and rudder turn on their
  hinges in hollows; trim tabs, fuel caps and lamps are paint.
- **Top turret, waist, radio room, ball turret**: there from outside, with
  guns that swing. Inside (added after the first report): a floor, the
  operator's table, receiver, seat and transmitter in the radio room;
  ammunition boxes and the ball turret's hanger in the waist; the tail
  gunner's saddle, knee pads, armour plate and ammunition boxes.
- **Bomb bay**: doors, bulkheads, racks and bombs. **Gear**: each main
  leg is an oleo with torque links; the wheel wells are painted, not cut;
  no bracing struts.

Close up, painted edges (the star, the letters, the anti-glare panel) show
steps. The sheet is 2048 while the ship is worked on; the final bake is
4096, which halves them.

### The second pass

Added after the first report, in the order the camera meets them: an
exhaust pipe along each nacelle to its turbo, painted wheel wells, main
legs as oleos, and the three compartments aft fitted out. The outer
wings, wing tips and the fin's top also became parts that can be shot
away (see "Moving parts").

![second pass](second-pass.jpg)

## Before and after

In the hangar, from the same camera in the game's own page and in the lab.
The lab's hangar has no clutter and no tour paint on the ship.

![hangar](before-after-hangar.jpg)

In formation. The game's frame is from its own page in play, from the ball
turret, a ship 58 m off. The lab's ship is the middle version at the same
size on screen.

![formation](before-after-formation.jpg)

What changed: the shape is the real one (engines, nose, tail, dihedral),
the propellers are the game's own discs, and the finish is metal that
takes the light. What is weaker: at this size the game's painted panel
lines read more strongly than the new ship's.

## Moving parts

![moving parts](moving-parts.jpg)

`node lab.js check b17g` passes 12 of 12. For moving parts it does three
things:

- **Nothing clips**, in 11 poses that put every part at the ends of its
  travel in the company it keeps there (gear half way, bombs away, guns
  to each side, opened up on the ground, and so on). It found real
  faults, all fixed in the model: the bomb doors swung into the wing
  root, the folded tyres cut the cowl flaps, the top turret's guns cut
  the roof, a seat back stood through a window.
- **Every move is a true turn**: the ship is built at both ends of each
  setting, and each part must be where turning it about its pivot puts
  it, to a millimetre. 34 moves.
- **Every hook stays on its part** in every pose: 38 hooks (13 muzzles,
  engines, fires, propellers, lamps, bomb release, five break points).

Three things are allowed by name: the hand-held guns pass through their
window panes, the top turret's guns move inside the dome, and the folded
main tyres' tops are inside the wing (no wheel well is cut).

**Parts that can be shot away** (added after the first report): each
outer wing with its aileron, each wing tip, and the fin's top are parts of
their own, each closed where it breaks, with a `break` hook that names
what goes with it. The control surfaces, doors, cowlings, propellers and
guns were parts already. Not split: the stabilisers' tips. Splitting the
wing also uncovered a real clip: the lowered flap swung 51 mm into the
outer wing's end rib. It is fixed, and the flap is now checked against the
wing in every pose.

## Levels of detail and the formation

![levels](levels.jpg)

| Version | For | Budget | Used | Sheet | The game's today |
| --- | --- | --- | --- | --- | --- |
| hero | hangar, cinematics, our ship | 150,000 | 44,014 | 2048 (4096 final) | 10,042 |
| mid | each formation ship | 9,000 | 8,940 | 1024 | 4,866 |
| far | a ship a long way off | 1,500 | 906 flying, 1,038 parked | 256 | 1,404 |

A formation ship is the same asset with `ship: formation` and a seed: her
squadron, letter, tail number and wear go by the seed, and one in four is
in olive drab.

![formation ships](formation-ships.jpg)

![a formation](formation.jpg)

## The spec sheet and the references

`docs/round-5/SPEC.md` is one page of the numbers the model is built to,
each marked read, derived, measured on the drawing, or guessed. The
research behind it is in `docs/round-5/research/`.

- **Block**: B-17G-40-BO, which is what serial 42-97163 is.
- **Main sources**: Boeing's own design analysis (Aviation, January
  1945), the pilot's manual (AN 01-20EF-1), Freeman and Watanabe, the
  Haynes manual's reprinted Air Force drawings, and a three-view by
  Kaboldy (Wikimedia Commons, CC BY-SA) for the overlay.
- **Held by the check**: span, length, both heights, the hull's width
  and depth, the tailplane's span, the track, the ball turret, all within
  5%. The span is exact and the standing height is 0.5% under.

## What stage was reached

| Stage | Reached |
| --- | --- |
| 0. The new renderer | done: surface sheets, clear glass, the game's baked files, the cache |
| 1. Research and plan | done: block, spec sheet, overlay |
| 2. The whole plane, rough | done, checked against the drawing |
| 3. Detail | one pass each on nose, engines, cockpit, skin, wings, tail; turrets and bay from the block-out; gear plain |
| 4. Moving parts and hooks | done and checked; outer wings, wing tips and fin top can be shot away, the stabilisers' tips not yet |
| 5. Materials and finish | one pass: metal by sheet, anti-glare, boots, glass, wear, oil and exhaust stains |
| 6. Levels and formation | three versions, seeded ships, budgets; integration written, not built |

## What could not be verified

- **A Boeing station diagram.** Stations are measured from the nose tip on
  a modern drawing that is good to about 3%.
- **Sizes not found anywhere**: the fuselage's widths along its length,
  the wing's height on the hull, cowlings and nacelles, the fin's
  outline, turrets, domes and windows, the bomb doors, where the main
  legs hinge, how much tyre shows retracted.
- **Travels recalled, not read**: the hand-held guns, the cheek guns
  (built 25 degrees either way so that they clear their windows).
- **How many cowl flaps** an engine has. Eleven are built.
- **Which flank of a nacelle its exhaust pipe runs along.** Built on the
  outer flank of the inboard nacelles and the inner flank of the outboard
  ones, from memory of photographs.
- **What stands in the radio room, waist and tail gunner's place**, and
  where; the side of a main leg its torque links are on; the outline of
  the wheel wells. All from memory of photographs.
- **Colours inside**: green forward of the bomb bay and bare metal aft is
  the common account, not a source.
- **Everything in the nose and cockpit**: sized from photographs.
- **Any photograph of 42-97163.**
- Two sites that hold the answers refused or could not be reached: the
  redrawn Boeing drawings at aerovintage.com and the Museum of Flight's
  field service manual.

## Decisions to check

1. **Whose aircraft she is.** The real 42-97163 was "Snow White", 527th
   Squadron, 379th Group, lost 13 September 1944. The 91st's DF-A that
   summer was 43-37613, a later block with staggered waist windows. I
   kept `MARKINGS.md` as it is and built the block its serial gives.
   Changing the serial, or the unit, is yours and the game's.
2. **The engines' real places** bring the inboard propellers to 1.27 m
   from the centre line. Look forward from the turret before building on
   it.
3. **The middle version is nearly twice the game's formation ship**
   (8,940 against 4,866). I set 9,000 before measuring the game. Keep it,
   or bring it to about 5,000.
4. **The hull's frame**: I propose keeping the ball turret where the game
   has it and letting the nose and tail move (the hull is shorter).
5. **Formation markings**: painted into each ship's sheet by her seed.
   Cheaper for the game is two plain sheets (bare metal, olive drab) and
   the game drawing code, letter and number on top. The asset can paint
   both ways (`finish`, `lettered`); which the game takes is open.
6. **Where the nose art goes** on the new hull: the game's present place
   falls across the nose windows.
7. **The inside is painted darker than its paint**, so that it reads dark
   through clear glass in sunlight.
8. **A running propeller is the game's own disc**, placed by a hook. The
   asset builds no blur.
9. **Formation ships' tail numbers are made up** from the seed.
10. **The turret interior's four parked views** each have a gun through a
    rib. The new clip check found it. Nothing was moved; it is recorded
    as a deviation there until one view is picked.

The reasons are in `docs/DECISIONS.md` and `docs/round-5/INTEGRATION.md`.

## Next step

Put the middle version into the game's formation in place of its own
ship, as one mesh and two pictures, and look at it from the turret. That
one trial answers the three questions that matter most: whether the frame
fits, what the engines' real places do to the view, and whether the cost
is bearable. It needs the bake command, which is the first thing to build
here.

After that, in the lab: the markings left off for the game to draw, the
stabilisers' tips as parts, the main legs' bracing struts and a second
pass on the compartments. The 4096 sheet was painted once to try it: it
works unchanged, takes 44 seconds, and its two pictures pack to 8.9 and
11.3 MB; it was not looked at close up.

# Asset Lab, round 1: report

8 December 2026. Game read at commit `edc0a1b`. The game's repo was not
changed.

## The short version

- **The lab works.** One command line and one offline page, both drawing
  through the game's own renderer. Five props are built, referenced and
  checked. All tests pass.
- **Close up, the new props are clearly better** than the hangar's. They have
  the right shapes (rolled rims, hoops, planks, a real lantern) and surfaces
  that read as enamel, painted steel and wood, with wear placed by the shape.
- **At the distance the game shows them, almost none of that is visible.**
  The hangar menu's camera is 18 m away. There the old and new props differ
  by 0.0% to 3.0% of a small crop of the frame. The mug cannot be seen at
  all.
- **So the answer to "did the lab make them visibly better" is: yes close
  up, no in the hangar as the game frames it today.** The lab is worth
  continuing only for things the player sees from near: the turret's inside,
  the guns, the aircraft. It is not worth spending more on hangar dressing.
- **The new props cost far more:** 6 to 25 times the triangles, and one
  1024 x 1024 painted sheet each, which takes 1.5 to 3 seconds to paint.

![before and after](before-after.jpg)

Each row is one prop. Left to right: the hangar's own and the lab's at
three-quarter view; the same two close up; the same two in the game's menu
frame at one picture point per frame point. All under the hangar's lamp
light with the film look on.

## What was built

| PR | What |
| --- | --- |
| [1](https://github.com/mindpretzel1/asset-lab/pull/1) | Repo skeleton: rules, map, decisions log, the style notes, and a check that keeps the docs true to the code |
| [2](https://github.com/mindpretzel1/asset-lab/pull/2) | The modelling kit: shapes that remember their parts, bevels, dents, washes, measuring, named settings, seeded randomness |
| [3](https://github.com/mindpretzel1/asset-lab/pull/3) | The viewer and the Forty Below plugin: pictures drawn by the game's own files, four lights, film look on or off, contact sheets, the scale figure |
| [4](https://github.com/mindpretzel1/asset-lab/pull/4) | Seven checks, and the table of everyday sizes they use |
| [5](https://github.com/mindpretzel1/asset-lab/pull/5) | The materials and wear library: one painted skin for each asset, wear placed by the shape |
| [6](https://github.com/mindpretzel1/asset-lab/pull/6) | The five props, each with dimensions, period photos, a checklist and its deviations |
| [7](https://github.com/mindpretzel1/asset-lab/pull/7) | The page's controls: tree, turning, settings, source, reference, checks, compare, share link |
| [8](https://github.com/mindpretzel1/asset-lab/pull/8) | Game distance in every comparison, the README, this report |

## The comparison

Made by `node lab.js compare <asset> --with <hangar prop>`. The command
prints how much of each picture changed. A point counts as changed when any
colour differs by more than 12 of 255.

| Prop | Triangles, old to new | Three-quarter | Close-up | Game distance |
| --- | --- | --- | --- | --- |
| mug | 48 to 1068 | 10.4% | 31.0% | 0.0% |
| drum | 194 to 4064 | 7.4% | 18.9% | 0.2% |
| crate | 96 to 1976 | 50.9% | 86.6% | 0.8% |
| lamp | 117 to 2942 | 79.1% | 89.7% | 3.0% |
| chair | 108 to 696 | 17.7% | 37.9% | 0.3% |

The full sheets: [mug](enamel-mug.vs.hangar-mug.jpg),
[drum](oil-drum.vs.hangar-drum.jpg), [crate](wooden-crate.vs.hangar-crate.jpg),
[lamp](hurricane-lamp.vs.hangar-lamp.jpg), [chair](folding-chair.vs.hangar-chair.jpg).

What I see in them:

- **Mug.** The old one is a faceted tube with a bent stick for a handle.
  The new one has a rolled dark rim, a strap handle and a few chips. Better
  close up. Invisible at 18 m.
- **Drum.** The old one is a plain cylinder. The new one has rolled hoops,
  a recessed head with two bungs, dents, rust on the rims. Better close up.
  At 18 m the hoops just show.
- **Crate.** The old one is a brown box. The new one is boards with seams,
  grain, nails, cleats and stains. The clearest gain. It is also a smaller
  crate: built to a sourced size (the M1917 ammunition box), where the
  hangar's is a larger box with no source. At 18 m the planks just show.
- **Lamp.** The old one is a glowing blob in a wire frame. The new one is a
  recognisable hurricane lantern. The largest change, and the only one that
  reads at 18 m, as a different shape round the same glow.
- **Chair.** Not like for like: the hangar has a plain chair, the brief
  asked for a folding one. The shape is right; the wood is the weakest
  surface of the five.

## What the lab could not do, or does badly

- **No clear glass.** The game's hangar pass draws nothing see-through. The
  lamp's globe is a shape that glows.
- **Only neutral grey shines.** That is the game's shader rule
  (`src/shaders/mesh.js`), proved by three plugin tests. Brass, coloured
  enamel and dark paint are matt. The hangar's own props have no texture, so
  their material codes do nothing at all. The game's developer should know.
- **No lettering.** No stencils on the drum or the crate.
- **The chair does not fold**, and its slanted bars waste the painted sheet:
  about 2 mm to a painted point.
- **Painted detail does not survive at 18 m.** Seen in the game-distance
  tiles above.

## What was not verified

- **Only one browser.** Everything ran in Chromium with its software
  renderer. No real graphics card, no Firefox, no Safari, no touch screen.
- **No CI.** The tests were run by hand in this session, on the tip of each
  pull request, not on every commit.
- **The props were never in the game.** They were drawn by the game's
  renderer inside the lab, standing in the game's hangar. Nothing was moved
  into the game, by design.
- **Compare with the previous version** was tried once by hand, from the
  command line and in the page, with an uncommitted change to the drum. It
  worked. No test covers it with a real earlier version, and no asset on
  `main` has one yet.
- **References.** All 17 photos are from the Library of Congress (FSA/OWI):
  American civilian and depot scenes. None is from an airfield in England.
  Wikimedia's image host and the Imperial War Museums refused the requests.
- **Per asset**, each reference lists what was not confirmed. The main ones:
  what mugs an American station used; whether a hurricane lantern stood in
  such a hangar at all; rope handles on a US crate (none seen); rust and
  paint colours (every close-up is black and white).
- **The small seated figure** is 1.65 m because the brief said so. No source
  for a ball turret gunner's height was found.
- **Triangle budgets** are first guesses, not measured against the game's
  frame rate.

## Decisions to check

All are in `docs/DECISIONS.md` with their reasons.

1. **The kit.** The lab has its own modelling kit and does not build on the
   game's `MB`. Reason: `MB` cannot remember parts, bevel, bend or measure,
   and changing it was out of bounds. The lab kit packs its output through
   the game's own `MB.vtx`, so the game could adopt it. This is the decision
   most worth a second opinion.
2. **Surfaces are one painted sheet per asset**, handed to the game as a
   mesh texture, the way the aircraft get their skins.
3. **Joints are painted dark**, because the hangar light does not shade
   corners.
4. **Shine follows the game's rule**; the lab does not change the shader.
5. **Status lives in the asset's source.** The page shows it and
   `node lab.js status` sets it.
6. **Where the lights stand** in the hangar is the lab's choice. The light
   there is the game's.
7. **The built page is not committed.** `node lab.js build` writes it.
8. **During the research, 13 hosts were added to this cloud environment's
   network allowlist**, approved when asked (as the research helper
   reported). Worth a look in the environment's settings if they should not
   stay.

## Is it worth continuing

Yes, with a narrower aim.

What the round showed to be worth having: every picture comes from the
game's own renderer; an asset is held to real dimensions and period photos
and the checks say when it drifts; wear comes from one shared library, so
the sixth prop is cheaper than the first; a reviewer can open one file,
turn the thing, read its source and send a link.

What it showed to be poor value: polishing props that the game shows at
18 m. The hangar's props are crude, but at that distance crude is nearly
enough.

## Recommended next step

One asset the player sees from near, taken all the way into the game with
the game's developer. Something inside the ball turret is the obvious
choice. That tests the two things this round could not: whether the kit and
a painted sheet can be adopted by the game at a cost it accepts (load time,
page size, the shine rule), and whether the gain shows where the camera is
close.

Before that, ten minutes of looking: build the page, open the five props,
and mark each approved or rejected.

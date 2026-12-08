# Round 3: what the game would need to take the turret's two views

Corrected in round 4: the resting view and the sight view described here
are gone. One combat view takes their place (four candidates:
`docs/round-4/REPORT.md`), with the authentic view kept for Hard and for a
moment in the first mission. The paths, the transition and the notes on
firing below still hold, with "combat" for "sight" and "authentic" for
"resting"; the numbers are rewritten once a candidate is picked.

For whoever works in the game's repository. Nothing here has been done to
the game; it was read at commit `edc0a1b` and not changed. This note
replaces `docs/round-2/INTEGRATION.md`: what still holds from there is
carried over at the end.

## What there is to take

| | Triangles | Sheet | What it is |
| --- | --- | --- | --- |
| `turret-interior`, as built | 34,974 | 4096 points square | the real inside of the ball, with the guns in it |
| `turret-interior`, at the sight | 22,876 | 4096 | a stage set of the same ball, for one eye: what one plays from |
| `twin-fifties` | 20,048 (inside both numbers above) | 2048 on its own | the two guns and their belts |

One asset, one setting (`composition`), three eyes:

| Eye | Looks at | Camera, from the gunner's true eye | Covers of the frame | Of its middle | What is in the middle |
| --- | --- | --- | --- | --- | --- |
| The game's painting today | | | 29.3% | 3.1% | the sight's frame |
| `sight` | the stage set | 20 cm forward, 19 mm right, 16 mm up: the middle of the ball | 28.3% | 2.7% | the glass's frame |
| `resting` | the ball as built | 6 cm back | 83.4% | 64.6% | the K-4's case 30%, the window's ring 20%, shell 8% |
| authentic | the ball as built | none: the true eye | 82.4% | 60.8% | the K-4's case and head 31%, the ring 21% |

Every number is from `node lab.js eye turret-interior`; the painting's is
measured in the game itself by `node lab.js budget`. "The middle" is the
middle 40% of the frame's width and of its height.
`node lab.js inplay turret-interior` draws the painting, resting and sight
side by side in the game's own page.

All three look the same way as the guns through the game's own 58 degree
lens. The sight view gets its openness from moving the eye forward, not
from a longer lens, so a fighter is the same size in every view.

### The sight view is laid out on the game's own numbers

The last pass has the painted interior's layout written into it. The stage
set is built so that none of it need move:

| In the game | Where | In the stage set, from the sight eye |
| --- | --- | --- |
| `FX.ring`, the round window's radius, inside which the pass makes glass | 0.94 of the half height | the ring's inner edge: 0.94 all round |
| the sight's glass, where `drawSight` clips the reticle and the pass puts its glints | 0.252 by 0.268 of the half height, at the middle | the glass: the same, at the middle |
| the azimuth card, `drawDial` | 0.58 below the middle, 0.2 in radius | a ring under the glass: the same |
| the ribs | at 33 degrees off level, four of them | the same |
| the gun mesh | 0.13 m below the eye | the guns: 0.13 m below the eye, 0.356 m either side (the game: 0.47) |

## The cheapest path: draw the 3D interior into the pictures the game already has

The game does not draw its interior in 3D today, and need not start.
`src/ui/interior.js` paints the ring, ribs and sight into one canvas and
the knees into another; they become `frameTex` and `bodyTex`, and the last
pass (`src/shaders/post.js`) lays them over the picture by their alpha,
lights them (`il`: a base level, the glare outside, sun patches, gun
flash), shifts them a little as the turret swings and the guns kick
(`FX.frameOff`, `FX.bodyOff`), and mirrors the frame faintly in the panels.

The interior is fixed to the camera. So what the camera sees of it never
changes, and can be drawn once: **render the 3D interior from each view's
camera into a picture with alpha, and give the game that picture in place
of the one it paints.** Everything after `buildInterior()` stays as it is.

What the picture must be:

- **One for each view**: sight, resting, and authentic if Hard mode wants
  it. 16:9, as wide as the game paints its own (`min(HW, 1920)`).
- **Unlit paint.** The last pass does the lighting, so the picture holds
  only the sheet's own colour: material, wear, the baked soft shadow, and
  for the sight view the quiet edges. That is exactly what the lab's sheet
  holds; no light of the lab's goes in.
- **Alpha**: 1 where a part is, 0 where one looks out, and a few
  hundredths for glass (the game paints its own sight glass at 0.02 to
  0.05).

Where it gets drawn, either of two ways:

1. **By the lab, when the game is built.** The lab already knows, for
   every point of the frame, which triangle the eye sees and where that
   lies on the sheet (`seenFrom()`; the eye check uses it). Writing that
   out as a picture is a small command. It does not exist yet: it is the
   natural first job of the next round. The game then ships two or three
   pictures and no interior mesh at all.
2. **By the game, at load.** Ship the mesh and its sheet, draw the mesh
   once into a texture with the near plane the view asks for, then drop
   both. More to ship and to load, nothing gained in play.

The guns in the sight view should stay a real mesh, as the game's are now.
They are the one part of the interior that moves. The stage set puts them
where the game's near plane does no harm: they come into the frame 0.38 m
from the eye, and the game draws from 0.22 m. So the sight picture is
rendered without the guns, and the game draws `twin-fifties` where it now
draws `MODELS.guns`, with its own recoil and heat glow.

Cost in play: two texture reads in a pass that already makes them. In
memory, a 1920 by 1080 picture is 8 MB; the 64 MB sheet never reaches the
player's machine.

### What this path loses

- **Parallax.** The picture shifts as one piece with `FX.frameOff`. The
  sight's glass does not slide against the ring behind it, nor the ring
  against the sky, as they would for a head that moves.
- **Movement inside.** Nothing in a picture recoils, shakes apart or feeds.
  In the sight view that costs little: only the guns show, and they are a
  mesh. In the resting view the receivers and belts are in the picture and
  cannot move, so firing from the resting view would look dead (see the
  transition, below: firing leans in).
- **Light that knows the shape.** The pass lights the picture evenly, with
  moving sun patches. No highlight slides along a rib, and nothing shines:
  the play shader's shine is not in a picture. The baked shadow is.
- **Sharpness above the picture's size.** On a screen wider than 1920 the
  picture is stretched, as the painting is today. Baking at 3840 costs
  33 MB a picture.
- **The knees.** The stage set has none. Left as the game paints them, on
  top, they add up to 6.5% and take the view over the painting's own 29.3%.

### The two views and the lean, on this path

Two pictures, and one number: how far the gunner has leaned in, 0 to 1.

- At 0 the pass shows the resting picture, at 1 the sight picture.
- Between, it shows the resting picture growing about the window's middle
  while the sight picture fades in over it. The round window's inner edge
  is 0.49 of the half height in the resting picture and 0.94 in the sight
  picture, so the resting picture grows by 1.9 times. Its window's middle
  is 0.046 right of the frame's middle and 0.039 above it, and must end at
  the middle.
- `FX.ring` goes from 0.49 to 0.94 with it, so that the pass's glass stays
  inside the ring. The sight glass's glints fade in with it: in the
  resting view the glass is small and elsewhere.
- The gun mesh fades in over the last third, as the picture's own guns
  leave the frame.

It is a zoom and a cross-fade standing in for a 26 cm move of the head. At
0.4 s it will read as a lean. Held half way it would not: the two pictures
are different sets.

## The proper fix, for the graphics round: an interior pass of its own

Draw the world as now. Then clear the depth and draw the interior mesh in
a pass of its own:

- **its own near plane**, 0.05 m, and a far plane of 2 m. Nothing in the
  ball is further off, and the world's planes stay as they are;
- **the camera at an offset from the gunner's eye**: the view's own (the
  table above), so the lean is a real camera move along the gun axis;
- **light that knows it is inside**: what comes through the windows, the
  baked soft shadow, and shine on bare metal;
- **glass that can be clear**: today the play pass's glazing hides three
  tenths of what is behind it.

That gives back everything the pictures lose: parallax, parts that move,
recoil that shakes the whole frame in depth. It also lets the resting view
fire.

One thing stays as it is on either path: the sight view and the resting
view are different sets, by design. With a pass of its own the lean is a
camera move in the ball as built, during which the K-4's case, the guards
and the fittings fade out, the window's ring grows, the shell opens and
the guns drop to where they are drawn. That is an animation of the
composition (it is a list of numbers in `library/turret-interior/asset.js`),
not only of the camera. It was not built this round.

## The transition between the views

- **Lean in on a wave's first callout**, lean back a few seconds after the
  last fighter of the wave is gone. Riding in the ball between attacks is
  then the resting view, and the fight is always the sight view.
- **Firing leans in**, at once, whatever the view. A gunner fires through
  his sight, and on the cheapest path the resting view cannot show its
  guns firing.
- **A key to toggle**, for the player who wants to look at the ball, or
  who wants the sight view early.
- **A setting: always use the sight view.** For players who find the
  crowded view tiring, and for anyone playing for score.
- **Gentle by default**: about 0.4 s in and 0.8 s out, eased at both ends,
  no overshoot. **Instant when "reduce motion" is on** (`OPT.calmMotion`,
  which already sets `VIS.motion` to 0): cut from one picture to the
  other.
- **Authentic** (the true eye, the ball as built) is kept as a third
  preset: on Hard in place of the resting view, and for a short moment in
  the first mission's intro, where the player is shown what the gunner
  really had in front of him before the lean in.

Not looked at: what the HUD does during the lean. The reticle and the
azimuth card are drawn for the sight view's layout; in the resting view
the glass is smaller and the card's ring is not there, so they should be
dimmed or hidden until the lean is done.

## Firing should move the guns

The sight view makes the guns the one bright thing at the edges. They
should be alive. In the stage set each gun's bore is 0.356 m to the side of
the eye and 0.13 m below it; its jacket runs from 0.03 m ahead of the eye
to 0.73 m, its muzzle is at 0.74 m. (The game's own are at 0.47, 0.13 and
0.985.)

- **Recoil.** The game already slides its gun mesh back by `s.kick * 0.012`
  m. Keep that for the receivers. The real barrel also slides in its
  jacket: `barrels` is a part of its own in `twin-fifties`, so it can be
  moved alone.
- **Muzzle flash.** The muzzles end behind the window's ring in the sight
  view, on purpose. The flash is then seen as light on the ring's inner
  edge and through the window beside it, not as a shape in the middle of
  the frame. The game's flash sprites (`collect.js`, at 0.47, -0.13,
  0.985) would move to the new muzzles; under "reduce flashing" they
  already soften.
- **Smoke off the jackets.** The jackets are pierced, and after a long
  burst smoke comes out of every hole. They are in full view: thin smoke
  rising along them, more with `tu.heat`, which the game already tracks
  for the glow.
- **Cases and links.** The game has both meshes (`MODELS.brass`,
  `MODELS.link`), a little over life size so that the eye catches them. In
  the real turret they leave through chutes and are never seen; the stage
  set has no chutes. Let them fall across the lower corners, as now: it is
  feel, and it is recorded here as a deviation the game makes.
- **The belts.** They show only in the resting view, four rounds each
  between chute and feedway, 23.6 mm from round to round. At the gun's
  rate, about 13 rounds a second, they move 0.31 m a second. On the
  cheapest path that is a small strip drawn over the picture and slid
  along; with an interior pass, the `belts` part moved along its own path.

## Do not build looking around the ball yet

Both views are made for a camera that never turns inside the ball:

- the stage set is a set. Turn the head a few degrees and its edges show:
  there is nothing behind the eye, and the guns hang in the air;
- the sheet is spent where each eye looks, and painted at three tenths of
  the fineness everywhere else;
- a picture is one direction of view and no other.

Looking around belongs with the interior pass, in the ball as built.

## Carried over from round 2, still true

- **Clear glass.** The play pass's glazing hides at least three tenths of
  what is behind it. The stage set leaves its side openings unglazed for
  that reason, and the last pass already treats the frame outside
  `FX.ring` as Plexiglas. With an interior pass, a glass that can hide
  less is wanted.
- **Brass that shines.** The shader takes shine from the sheet's colour:
  neutral grey shines, anything coloured does not. The cartridge cases are
  matt. A sheet channel that says "metal" would fix it for every asset.
- **Shadows inside.** The play pass casts none. Soft shadow is now baked
  into both sheets (`shadowed()` in the kit), with no direction of light
  in it, so it holds under any of the game's lights.
- **Cut-outs.** There are none, so the jackets' holes are real holes:
  about 8,900 triangles for the two jackets.
- **Sheets are baked when the game is built**, never painted at load: the
  interior's 4096 sheet takes about 47 s to paint here. A 4096 sheet is
  64 MB in memory, 85 MB with its smaller copies. On the cheapest path it
  is not shipped.
- **The kit.** The assets are made by `core/kit/`, plain JavaScript with
  no dependencies. Ship the result (corners and baked pictures), not the
  kit. `plugins/forty-below/pack.js` turns a kit shape and its sheet into
  the game's own mesh layout, for the guns.

## Not looked at

- Frost, breath, cracks and damage over the new pictures. They are drawn
  by the same pass over the same two textures, so they should carry over;
  it was not tried. The cracks are placed with `FX.frameOff` and `FX.ring`
  and need the lean's numbers too.
- How the game's tracers line up with the new muzzles.
- Frame time. The lab measures triangles and memory, not speed.
- The sight view on a screen that is not 16:9.

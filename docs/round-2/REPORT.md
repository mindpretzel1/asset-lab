# Asset Lab, round 2: report

8 December 2026. Game read at commit `edc0a1b`. The game's repo was not
changed.

## The short version

- **Both hero assets are built, checked and merged**: the inside of the
  Sperry ball turret (`turret-interior`) and its two Browning AN-M2 guns
  (`twin-fifties`). The interior holds the guns: 34,974 triangles of a
  60,000 budget, one 4096 sheet. All 461 checks in the seven test suites
  pass.
- **The real interior is too crowded to play from.** From the gunner's true
  eye, solid parts fill 82% of the frame and 61% of its middle. The sight's
  case sits where the game's painting has sky.
- **There are now two views of the same model.** "Authentic" is the true
  eye. "Gameplay" moves the camera 8 cm down and 10 cm toward the window.
  It is better: solid over 68%, the middle fifth of the frame fully clear.
- **The rule you asked for, a clear middle 40%, cannot be met by moving the
  camera.** The round window is too small for it: 16 degrees from middle to
  edge, where the middle 40% reaches 21. The best camera place still has
  40% of that middle blocked, by the window's own ring. A wider lens makes
  it worse, not better, so I kept the game's 58 degrees. This needs your
  decision; the choices are listed under "Decisions to check".
- **Hero quality: the shapes and fit are there, the surfaces are not yet.**
  It reads at once as the inside of a ball turret with real guns, a 1.65 m
  man fits it by measurement, and every published dimension is within 5%.
  But flat sheet-metal surfaces are plain, nothing casts a shadow inside,
  the window is grey and the brass is matt. My view is at the end.

![the game's painting, authentic, gameplay](three-views.jpg)

Left to right, the same moment of mission 1 in the game's own frame: the
game as it is today; the 3D interior from the gunner's true eye; the same
model from the gameplay eye. Made by `node lab.js inplay turret-interior`.

## What was built

| PR | What |
| --- | --- |
| [9](https://github.com/mindpretzel1/asset-lab/pull/9) | The gunner's eye: the game's own camera in the lab, and the game's own frame for before and after |
| [10](https://github.com/mindpretzel1/asset-lab/pull/10) | Hero assets: tighter checks, far versions, poses, and what the eye sees in numbers |
| [11](https://github.com/mindpretzel1/asset-lab/pull/11) | The ball turret's interior, from the gunner's seat |
| [12](https://github.com/mindpretzel1/asset-lab/pull/12) | The twin .50s, and the interior with them in it |
| [13](https://github.com/mindpretzel1/asset-lab/pull/13) | Authentic and gameplay views, and the obstruction check |
| [14](https://github.com/mindpretzel1/asset-lab/pull/14) | This report and `INTEGRATION.md` |

## The interior

![the interior's contact sheet](turret-interior.jpg)

23 parts: the shell with its ribs and panes, the K-4 sight with its glass,
the hand control and grips with firing buttons, the range pedal and foot
rest, the seat, back rest and strap, ammunition boxes and chutes, switch
box, oxygen regulator, gear cases, guards, the door with hinges and
latches, charging handles and cables, the trunnions, and the guns.

| Check (`node lab.js check turret-interior`) | Result |
| --- | --- |
| Dimensions | ball 44 in across, K-4 sight width, depth and height: all within 5% |
| A 1.65 m man | fits: every limb within 4% of his own length, nothing pressed into him |
| Poses | guns level, half down, full down: holds together, nothing pokes through |
| Triangles | 34,974 of 60,000; far version 728 of 1,500 |
| Sharpness from the true eye | 91% of what is seen is sharp on a 1080-line screen |
| Near plane | nothing is cut open, from either eye |

## The guns

![the guns' contact sheet](twin-fifties.jpg)

![the guns close up](twin-fifties-close.jpg)

Ten parts: receivers, top covers, barrel jackets with real round holes,
barrels, recoil adapters, trunnion slides, retracting slides, firing
solenoids, belts and links. 20,048 triangles of 40,000; far version 208.

| Check (`node lab.js check twin-fifties`) | Result |
| --- | --- |
| Dimensions | 7 measured, all within 5%: overall 1.436 m (manuals: 1.429 to 1.450), receiver with buffer 0.724, jacket 0.697 long and 0.048 across, bores 28 in apart, cartridge 5.45 in |
| Moving parts | elevation through the full range in three poses: belts, chutes and cables hold together and nothing clips, in the guns alone and in the turret |
| Finish | dull dark grey phosphate, chipped to bare steel on edges, rubbed at covers, latches and slides |

No blueprint was laid under the guns. The only square side view found is a
printed photograph in TM 9-225 (1942) of the earlier gun, with a slotted
jacket. Its stations were measured instead and are the dimensions above.

## Authentic and gameplay

`node lab.js eye turret-interior` prints, for each view, how much of the
frame every part covers and how much of the frame's middle.

| View | Solid | Looks out | Middle 40% blocked | By what | Clear middle |
| --- | --- | --- | --- | --- | --- |
| Authentic | 82% | 18% | 61% | sight 31%, window ring 21%, shell 5% | none |
| Gameplay | 68% | 32% | 40% | window ring 31%, shell 5%, sight 3% | the middle 20% |

"Middle 40%" is 40% of the frame's width and of its height. Glass counts as
clear. The rule is checked in the gameplay view and only reported for the
true eye. The interior's failure of it is allowed by a named deviation that
states the reason, so it shows in every check run and is not hidden.

Why no camera place clears it: looking along the guns, the round window is
0.40 m of glass about 0.6 m away. Over a thousand camera places were tried
by measurement. Moving nearer the window brings the sight and the guns
inside the game's 0.22 m near plane, where they are cut open.

## Renderer limits, not worked round

- **The window and the sight glass are grey, not clear.** The game's
  glazing hides at least three tenths of what is behind it.
- **Brass is matt.** Only neutral grey shines in the game's shader.
- **No shadows inside.** Everything is as bright as everything else.
- **No cut-outs**, so the jackets' holes are real: about 8,900 triangles.
- **A 4096 sheet takes about half a minute to paint.** It must be baked
  when the game is built, not painted at load.

`INTEGRATION.md` says what the game would need for each.

## References used

All US government wartime documents, public domain, read at archive.org:

- "Sperry Lower Ball", Kingman Army Air Field training manual, about 1943.
- Index of Army Aeronautical Equipment, vol. 5, Armament, 1944 (the A-2
  turret's 44 in, the K-4 sight's dimensions, the basic gun's length).
- AN 01-20EF-1 and T.O. 01-20EF-1, B-17F and G pilot's instructions (keyed
  photographs of the turret's inside).
- TM 9-225 (1942), TM 9-1225 and TM 9-2200 (1943): the gun.
- TM 9-1990 (1942): ammunition, tip colours, the M2 link.
- AAF Historical Study No. 54 on gun turrets.

Not government: two Wikimedia Commons photographs (CC BY-SA, credited in
the references) used for colour and wear only; Wikipedia for the
cartridge's sizes; one forum thread where two owners measured the jacket's
first ring of holes. Each asset's `reference/reference.js` lists every
source, photo and its rights.

## What was not verified

- **Colours.** No wartime colour evidence was found. The interior's colours
  are a restoration's; the guns' phosphate finish is from memory.
- **Sizes nobody publishes:** the shell's wall thickness, the round
  window's diameter (0.40 m built; photographs say 0.40 to 0.50), where the
  eye is fore and aft (0.20 m behind the ball's middle built), the
  receiver's width (66 mm built).
- **The jacket's hole pattern**: counted from one photograph of one
  recovered gun.
- **Small fittings' places**, to about 5 cm: read from keyed photographs,
  not drawings. The guards and the placard are from a restoration; the
  placard's words are the game's.
- **Which way the solenoid sits**, and the recoil adapter's shape. The
  solenoid lies on the receiver's top plate because out over the buffer
  tube its corner stood outside the ball.
- **Corrected in round 3:** this report first said the game's reticle might
  live low in the frame. It does not. The circle four fifths down is the
  azimuth card (`drawDial` in the game's `src/ui/hud.js`), a HUD overlay.
  The reticle is drawn by `drawSight`, clipped to the sight's glass at the
  centre of the screen, and leaves the centre only with lead. The clear
  area stays centred.
- **Not built:** the supports holding the rear of each gun to the ball, the
  hydraulic unit, hand cranks, sockets and wiring, belts inside the chutes.
- **Never in the game.** Drawn by the game's renderer in the game's frame,
  but nothing was moved into the game. Chromium's software renderer only.
- **Frame time.** Triangles and memory are measured; speed is not.
- **The page's layout.** A longer label in the view list shifted the
  picture and broke two page tests. The labels were shortened; the layout
  itself was not made sturdier.

## Decisions to check

All are in `docs/DECISIONS.md` with their reasons.

1. **What to do about the middle of the frame.** Pick one or more: accept a
   smaller clear middle (20% is clear now); widen the round window toward
   0.50 m, which the photographs allow; let the interior be drawn with a
   nearer near plane; or keep the game's painting for play and use the 3D
   interior for moments. (Answered in round 3: two views, resting and
   sight; see `docs/round-3/`.)
2. **The gameplay camera keeps the game's 58 degree lens.** You asked for a
   slightly wider one. Measured, wider is worse for the middle (62 degrees:
   46% blocked) because the window gets smaller in the frame. It is one
   number in the asset if you want it anyway.
3. **The interior holds the guns** and paints them on its own sheet, so the
   game needs one mesh and one sheet for the gunner's view.
4. **Rivets, writing and dials are paint**, not shapes.
5. **A part file may hold parts that share measurements**, and an asset has
   a `layout` for measurements several parts share.
6. **A man who sits is part of the checks** for an asset that says how he
   sits.
7. **A hero's seeds are compared close up**, where its wear shows.
8. **The phosphate finish wears to bare steel.**
9. **No blueprint overlay** on the guns, for the reason above.
10. **The middle-40% failure is allowed by a named deviation**, not by
    loosening the rule. If you would rather it fail loudly until resolved,
    remove the deviation's `allows` line.

## How far the hero quality got

My honest view: about two thirds of the way.

What is there: the right things in the right places at the right sizes,
which is most of what makes it read as a ball turret; real geometry where
it matters close up (the jackets' holes, bevels on the castings, the
belts); wear put where hands, boots and belts go; rivets, a readable
placard, dials; and proof by numbers that a man fits and that nothing
clips through the guns' whole travel.

What is missing for it to hold up at a hand's width:

- The bare sheet-metal guards and chutes are large and plain: no dents,
  stencils or rivet lines. They are the weakest surfaces in the frame.
- No shadow. Under the sight and between the guns it looks flat. Baking
  light into the sheet is the next step that would help most.
- Small writing only reads as marks: a 5 mm letter is six points high.
- Grey glass and matt brass, which only the game's shaders can fix.
- The gunner's own body is not there. His shins would fill the edges of
  his own view.

Recommended next: settle the middle-of-frame question first, because it
decides where the camera stands and so where the sheet's detail should be
spent. Then bake light into the sheet.

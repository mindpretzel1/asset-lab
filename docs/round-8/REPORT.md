# Round 8: the B-17G reviewed, turning in every mode, two gizmos

17 December 2026. Three parts, in the order asked.

**One thing first.** The message said "Above is my review of the B-17G",
but the review itself did not arrive with it. Everything here acts on the
decisions the message listed. Anything that was only in the review has
not been seen, and is not answered.

In every picture but the two of the gizmos, the left half is before and
the right half is after.

## 1. Turning broke Flat, Wireframe and Silhouette

![turned by hand in wireframe, under the studio light](wireframe-turned.jpg)

**Cause.** Not the live preview. The lab's plain pass (every mode but
Lit) cleared the picture's depth while depth was shut for writing, and a
clear obeys that: nothing was cleared. Each plain picture was drawn
against the depth left by every picture since the last lit one. From the
camera of that lit picture everything still passed, which is exactly why
"turn in Lit, then switch" worked. It was only wrong under the studio
light and the sun; the hangar's own backdrop clears depth first.

**Fix.** One line in the game's plugin: open depth, then clear.

**The command line had it too**: a silhouette or wireframe drawn after a
picture from another side was missing parts. Those pictures are right
now.

**Test.** The page test turns the model by hand in each of the four
modes under each of the four lights and holds the window's picture to
the shape itself, at 741 points. Run against the old code it failed 6
of the 16 turns.

## 2. The B-17G

### The tail, and whose ship she is

![the tail](tail.jpg)
![the tail from the side](tail-side.jpg)

- **Cheyenne tail**, built to the three-view already in use. The hull
  ends 22.07 m from the nose; the round housing and its two guns reach
  22.65 m. The gunner sits under a canopy that grows out of the foot of
  the fin. The canvas boot is gone, and so is the gap between hull and
  rudder.
- **Serial 43-38936**, tail number 338936. A B-17G-100-BO: a block built
  with this tail. Assigned to the 324th Squadron, 91st Bomb Group, on 29
  November 1944; no name and no call letter are recorded for her, and
  she flew home in May 1945. Source: the aircraft list at
  b17flyingfortress.de, which cites Freeman and Osborne. The 91st's
  markings are unchanged.
- Rejected: 44-8135, a real DF-A, because she was a radar ship with no
  ball turret.
- **Recorded as known mismatches**: she joined in November, later than
  the summer of 1944 the game's markings note names; a block-100 ship
  had her right waist window moved forward, and ours are still opposite
  each other.

### The skin

![from above](skin-top.jpg)
![from the side](skin-side.jpg)

The grid read as a grid for two reasons: every frame and stringer was a
joint 14 mm wide, and every sheet was dished like a quilt. Now:

- sheets four frames long, each row's joints shifted from the next
  row's; on the wings, four ribs long between three spar lines;
- a joint is 6 mm of shadow, a hairline; frames and ribs under a sheet
  are faint rows of rivets;
- the dishing of each sheet is gone (a fifth of it is left between
  frames), and sheets differ less from one to the next in tone and tilt.

Shine and the look of the metal are **not touched**, as asked: that
waits for the game's lighting round.

The sheets are laid by rule. No Boeing skin diagram was found, and that
is recorded as a deviation.

**One thing left for the lighting round.** From straight below (a view
the app could not give before this round; it is the first gizmo picture
further down) each strip of the wing shows a wavy dark band. It is not
paint: measured on the sheet, each panel is one even tone. It is not the
dish between ribs either: flattening that changes nothing. It moves as
the camera moves, so it is a reflection: most likely the mirror finish
showing how the wing's mesh rounds from one station to the next, though
that last step is not proven. It is the look of the metal, so it is left
alone for now.

### The underside, and what the ball really sees

![the underside](underside.jpg)
![the underside, aft](underside-aft.jpg)
![a wheel well, gear up](well-up.jpg)
![a wheel well, gear down](well-down.jpg)
![the belly aft of the ball](belly-aft.jpg)

- **Real wheel wells** on the full version: a deep trough for the tyre
  and a shallower one for the leg, in dark paint, with the tyre half out
  of it when the gear is up, as on the real ship.
- **Exhaust** from each turbo runs back to the flap, wider, with a pale
  core. More oil under the nacelles; thin dirt lanes along the belly.
- **Aerials** under the belly: the marker beacon rod aft of the ball,
  the trailing aerial's fairlead and weight, a whip. Placed from memory
  of photographs and listed as unconfirmed.
- **Bomb doors**: one sheet each with rows of rivets on its stiffeners.

**From the ball.** A new way to look was built for this: the lab's
aircraft flown in the game as the gunner's own ship
(`node lab.js inplay b17g`, and `--bare` to leave the game's painted
turret interior off).

![from the ball, ahead and right](ball-ahead-right.jpg)
![from the ball, to the right](ball-right.jpg)
![from the ball, aft](ball-aft.jpg)
![from the ball, with the game's interior](ball-in-game.jpg)

What it shows is worth knowing before more work goes into the underside:

- The gunner's eye is 5 cm under the belly and about a metre under the
  wing, and the wing rises toward its tip. He sees the outer half of the
  wing at 2 to 5 degrees: the red band of a wing tip is four points
  high on the screen.
- At those angles a joint between sheets or a row of rivets does not
  survive. **What reads from the ball is what hangs down** (nacelles,
  turbos, the half-exposed tyres, aerials, open doors) **and broad
  stains.** That is where the work went.
- So the difference from the ball is real but modest. The fine detail
  pays off in the hangar and on other ships of the formation.
- The gunner cannot look above level in the game, so most of his own
  ship is out of the picture most of the time.

### Wing tip lamps

![a wing tip](tip-lamp.jpg)

Small lenses, 9 cm long, one above and one below each tip: red on the
left, green on the right. The glowing patch is gone. They are glossy
paint, not glass, because the game draws all glass in one colour. A lit
lamp is the game's to draw, at the lamp's hook.

### Kept

The olive drab anti-glare panels.

### Shape: what else there was

The score of 2 was mostly the tail. Looking for more against the
three-view:

- **Fixed:** the fin was about half as thick again as drawn, and the
  dorsal fin too wide.
- **Seen and left:** the hull's tail end is a little taller than wide in
  the drawing, and ours is round. A late G had staggered waist windows,
  an enclosed radio room gun and bulged cheek windows; none is built.
  The tailplane's thickness was not checked.

### The bake

All three versions bake from the final source (stamp
`b0f9bafff6d40c49`), and each is read back by the game's own reader:

| version | triangles | sheet | size |
| --- | --- | --- | --- |
| full | 46,124 | 2048, one coat | 8.3 MB |
| middle | 8,108 | 1024, two coats | 3.3 MB |
| far | 906 | 256, two coats | 0.22 MB |

`node lab.js bake b17g` writes them, into the lab's own output folder;
they are not committed, as before. The middle version keeps painted
wheel wells: at its fullest it is 28 triangles under its 9,000.

![the whole ship](whole.jpg)

### For the game's developer

Nothing in the game was changed. The bake is made from the lab's main
branch with `node lab.js bake b17g`, as last time. When it is taken in:

- The game still says **297163** and the 42-97 block in five files:
  `src/models/b17g.js`, `src/models/b17.js`, `src/ui/cards.js`,
  `src/hangar/paint.js`, `docs/MARKINGS.md`.
- Parts: `tail gun boot` is gone. New: `tail turret`, `tail canopy`,
  `tail canopy lining`, `tail canopy glazing`, `left wing tip lamp`,
  `right wing tip lamp`.
- She is 22.654 m long; the hull itself ends at 22.07 m.
- The hull has no hole for the ball. Looking level from the ball, the
  near plane cuts the belly overhead; the game's painted interior covers
  it today.
- The gunner's own ship in play is still the game's own model. The lab
  only stands its aircraft in for the pictures above.

## 3. Gizmos

![the axis ball, and the view from below it now allows](gizmo-ball.jpg)
![a flap's handle being dragged](gizmo-hinge.jpg)

**The axis ball**, top right of the picture. Red is her right wing,
green is up, blue is her nose, each named in words as well. A click on
an end looks from that side; a second click on the end facing you goes
round to the other side. A drag on the ball turns the model. Beside it:
nearer, further, and a button that slides the view while dragged.

With it, the camera can now go **underneath**: under the studio light
and the sun there is no floor, so "from below" works there. Under the
hangar's lights there is a floor, and that end is greyed.

**Hinge handles.** Select a part that a setting moves (a flap, the gear,
a turret, the bomb doors, the rudder) and a coloured arc appears on its
real hinge, as long as the setting's travel, with a handle on it. Drag
the handle and the part moves, live. It is the same setting as the
slider, in the same steps, within the same limits, and the slider
follows. A gun shows two: its own rise, and the swing of its turret.

Nothing can be moved freely, so a link and the command line still say
exactly what is on screen.

**X** hides both and shows them again; the app remembers it.

The handles found a fault: the B-17G's hinges were declared for level
flight, and parked tail-down every one stood beside its part. They now
tip with her.

## Not done

- Shine and the look of the metal (held for the lighting round).
- A hole in the hull for the ball, waist stagger, the other late-G
  details listed under Shape.
- The four turret interior variants: parked, untouched.

## Tests

`node lab.js test` passes on every commit as merged, each run in a clean
checkout. On the last: docs 1, kit 169, checks 118, review 38, plugin
73, bake 43, render 72, assets 218, page 159, live 27, app 110.
`node lab.js check b17g`: 12 of 12.

One commit failed its first run: the docs check caught a note that named
a function one commit before the function arrived. The note was moved to
the later commit before anything was pushed.

## To see it

Restart the app: close its window, wait about ten seconds, and open
Asset Lab again. It then has the new B-17G, turning in every mode, and
the gizmos (X hides them).

The three parts are pull requests 36, 37 and 38 of the lab's repo, each
merged with a merge commit.

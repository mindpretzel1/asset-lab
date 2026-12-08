# Asset Lab, round 4: four combat views to choose from

8 December 2026. Game read at commit `edc0a1b`. The game's repo was not
changed.

## The short version

- **The resting view and round 3's sight view are gone.** The interior now
  has the ball as built, whose true eye is the authentic view (kept for
  Hard and for the first mission's moment), and a combat view.
- **The combat view is built four ways for you to pick from**: `near`,
  `between`, `back`, `framed`. They differ in the three things you named:
  the eye's distance from the window, the weight of the window's frame,
  and how much of the receivers shows.
- **All four meet the brief by check**: centred and the same left and
  right, no writing in view, receivers at the outer edges, nothing
  floating, and 21 to 26% of the frame covered (the painting: 29%; your
  limit: 35%).
- **One thing none of them matches the painting on: the middle of the
  frame.** The painting covers 3.1% of the middle 40%. These cover 7 to
  28%: a sturdier sight, and either the muzzles seen through the window or
  the window's ring crossing it. It is the main difference between the
  four, and the thing to weigh.
- **The guns are true size and true distance apart**, 15 cm lower than in
  the real ball so that one looks down on their covers.
- **My pick is `between`**; reasons below. The alpha export waits for
  yours.

![the four combat views](four-combat-views.jpg)

Top row: `near`, `between`. Bottom row: `back`, `framed`. The same moment
of mission 1, drawn by the game's own renderer in the game's own frame,
with its HUD. Made by
`node lab.js inplay turret-interior --eyes-only --columns 2`.

![the game's painting and the four](with-the-painting.jpg)

The game as it is today, then the four. Made by
`node lab.js inplay turret-interior --columns 3`.

## The four, in numbers

| | `near` | `between` | `back` | `framed` |
| --- | --- | --- | --- | --- |
| Eye, ahead of the gunner's true eye | 14 cm | 8 cm | 0 | 4 cm |
| Eye to the window's glass, about | 0.54 m | 0.60 m | 0.70 m | 0.65 m |
| Window's glass across | 0.49 m | 0.49 m | 0.40 m (true) | 0.40 m (true) |
| Window's ring, wide | 16 mm | 24 mm | 20 mm | 40 mm |
| Ribs, wide | 2 degrees | 3 | 2 | 4 |
| Ring's inner edge, from the middle of the frame | 0.81 of the half height | 0.73 | 0.52 | 0.56 |
| Guns, share of the frame | 9.6% | 10.7% | 14.2% | 11.7% |
| What shows of each gun | front of the receiver, adapter, jacket | the same, a little more | receiver with its cover from above, belt, feed duct, jacket | receiver with its cover, jacket |
| Muzzles | seen through the window | seen through the window | behind the ring | behind the ring |
| **Frame covered** | **21%** | **23%** | **24%** | **26%** |
| **Middle 40% covered** | **7%** | **10%** | **20%** | **28%** |
| What is in the middle | sight 4.5%, muzzles 2.7% | sight 4.5%, ring 3.3%, muzzles 2.2% | ring 13%, sight 4.5%, jackets 2.8% | ring 22%, sight 4.5%, jackets 1.2% |

Every number is from `node lab.js eye turret-interior`, except the ring's
place, measured the same way (from the eye, without a renderer). The
game's own view: 29.3% of the frame, 3.1% of its middle.

## What is the same in all four

- **Centred.** The eye is on the round window's centre line, so the window
  is in the middle of the frame and the glass in the middle of the window.
  The real eye is 19 mm left and 16 mm low.
- **The same left and right.** A gun either side at the same height, four
  ribs in an X. Only the wear differs from side to side.
- **Calm.** No placard, stencil or plate: the parts that carry them are
  not in a combat view. They are still on the ball as built. Ring and ribs
  are near black and flat away from the sight line.
- **Framed by the guns.** They are lowered 15 or 16 cm, so the eye is
  above them: receivers come in at the lower left and right edges, the
  barrels run from them toward the aim point.
- **Holds together.** The sight is the K-4's own glass, 78 mm wide, in a
  thin frame on a rail; the rail stands on the ring for the azimuth card;
  the ring is on an arm to the foot of the window's ring. Each gun is
  carried by an arm from the shell to its recoil adapter. Each belt comes
  out of a duct from the shell. The check that nothing floats passes in
  all four (`node lab.js check turret-interior`: 9 of 9).
- **The game's own lens**, 58 degrees. The eye moves; nothing in the sky
  changes size between the four.
- **Nothing is nearer than 0.27 m.** The game draws from 0.22 m, so the
  game could draw any of the four as it draws its guns today, with no near
  plane of its own. Round 3's sight view could not be.
- **The game's reticle and azimuth card need not move.** The glass is
  where `drawSight` clips the reticle and the ring is where `drawDial`
  draws the card, in all four.
- 25,452 triangles. From every one of the four, 99% or more of what is
  seen is sharp on a 1080-line screen.

## How they differ, in words

- **`near`**: leaning right in. A big window, a thin frame, the most sky.
  The middle is the clearest of the four. The guns are the least present:
  the front corners of the receivers and the jackets. The muzzles show
  through the window's lower corners.
- **`between`**: the same window from 6 cm further back, in a frame half
  as heavy again. More of each receiver. The ring just enters the middle
  40% at its sides.
- **`back`**: the true eye distance and the true 0.40 m window. The most
  gun: one looks down on the covers, the belts show at the edges with the
  ducts they come from, and the muzzles end exactly behind the ring. The
  cost is a small window: its ring is at half the frame's half height,
  close round the sight, and the azimuth card sits across its lower edge.
- **`framed`**: `back`'s window in a frame twice as heavy, from 4 cm
  nearer. It is the porthole feel on purpose, to show the upper end. A
  fifth of the frame's middle is ring.

## My pick

**`between`.** It keeps the reticle's surroundings open (ring at 0.73 of
the half height), has enough receiver either side to feel like sitting
between two guns, and its frame is heavy enough to read as structure
without being the subject.

If you want more gun than that, the cheapest change is `between` with
`back`'s guns: 5 cm further forward and 1 cm lower. It is two numbers in
one line. A mix of any two is: the four are one table (`COMBAT` in
`library/turret-interior/asset.js`), seven numbers each.

What I would not pick: `framed`. It is what you called a heavy porthole
ring in round 3, now at least attached to something.

## What I think is weakest

- **The receivers are dark.** The game lights from above, so their inboard
  sides are in shade; only tops and jackets catch light. In `near` and
  `between` they read as dark blocks more than as guns.
- **The feed ducts in `back`** are dark hoods at the left and right edges,
  level with the eye. They explain where the belts come from, and they
  are the least calm thing in any of the four.
- **Glass is grey.** The window and the sight's glass grey what is behind
  them by three tenths: the game's glazing, as in rounds 2 and 3. It is
  most felt in `near` and `between`, where the window is most of the
  middle.
- **The muzzles through the window** (`near`, `between`) are hazy for the
  same reason. Hidden behind the ring (`back`, `framed`) is tidier; seen
  is more honest, and will show the flash.

## Changes from the real ball

All are deviations in `library/turret-interior/reference/reference.js`,
each with its reason. In a combat view:

1. The eye is on the window's centre line and up to 14 cm ahead of the
   true eye.
2. The K-4's case is not drawn: a small reflector sight on an arm from the
   window's ring takes its place. Its glass is the K-4's, nearly upright.
3. The ring for the azimuth card is **invented**; the real K-4 has none.
4. The front of the ball is open between four ribs, with no side panes.
5. The window is 0.49 m in `near` and `between` (photographs allow 0.50),
   true in the others; its ring is narrower than the casting's in all.
6. The guns are 15 or 16 cm lower and up to 5 cm further forward. True
   size, true distance apart.
7. The arms that carry the guns and the ducts the belts come from are
   **invented**.
8. Nothing else is built: no hand control, pedals, guards, chutes, boxes,
   seat, door; no knees.
9. Everything but the guns is painted darker and flatter away from the
   sight line.
10. The middle of the frame is more covered than the painting's. The check
    reports it for each of the four, and this deviation allows it.

## Also changed

- **An eye to play from may be given its own limit**: `plays: 0.35`, your
  35%. Its middle is still held to the painting's.
- **`inplay` can lay its pictures out in rows** (`--columns`) and leave
  the game's own frame out (`--eyes-only`).
- **A fault in the kit's `dome()`**: an opening written across the start
  of the turn (`round: [-32, 32]`) lost its edge and came out up to 6
  degrees too wide. Found because a 2 degree rib lost its shell. Fixed,
  with a test.
- All 487 checks in the seven test suites pass.

## What was not verified

- **Only one moment.** Mission 1 at 3 s, guns pointing down, daylight. Not
  against a dark sky, cloud, or with the sun in the frame.
- **Not in motion.** No recoil, flash, slewing or shake. The game's guns
  were switched off for these pictures and its painting was not drawn.
- **The game's last pass was left as it is.** It treats what is inside
  0.94 of the half height as the window's glass. Each variant would need
  its own number there (the "ring's inner edge" row). In these pictures
  that pass still has 0.94.
- **16:9 only.** The receivers come in at the sides; a narrower screen
  shows less of them.
- **The alpha export** is not built: it waits for the pick.
- **Whether the invented parts are believable** to someone who knows the
  turret. They are plausible engineering, not history.
- As before: frame time, colours, and Chromium's software renderer only.

## What I need from you

1. **Pick one**, or a mix (say which numbers from which).
2. **Muzzles: seen through the window, or hidden behind the ring?** With
   true-size guns it follows from the window: the 0.49 m window shows
   them, the 0.40 m one hides them.
3. **Are the feed ducts worth their place** in `back`, or should the belts
   simply run out of the frame?

After the pick: the other three are deleted, the lab writes the chosen
view as a picture with alpha for the game's developer, and
`docs/round-3/INTEGRATION.md` is rewritten for one combat view.

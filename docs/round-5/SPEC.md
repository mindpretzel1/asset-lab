# The B-17G: what the model is built to

One page of the numbers `library/b17g/` is built from, each with how it was
got. The research behind it is `docs/round-5/research/spec.md` (dimensions,
the individual aircraft) and `docs/round-5/research/details.md` (what shows,
what moves). Where a number here differs from a research file, this page
says why.

How a number was got:

- **read**: read in a source that was opened. The source is named.
- **derived**: worked out from numbers that were read; the sum is shown.
- **drawing**: measured on the three-view (see below). Good to about 3%
  along the aircraft; not a dimensioned drawing.
- **guess**: judged from photographs and proportion. Nothing confirms it.

Sources, by the names used below:

- *Aviation 1945*: Wellwood Beall (Boeing's vice-president of engineering),
  "Design Analysis of the Boeing B-17 Flying Fortress", Aviation, January
  1945, pp. 121 to 144. Read as machine-read text of the scan.
- *Pilot's manual*: AN 01-20EF-1, Pilot's Flight Operating Instructions,
  B-17F and G, 1943. *Training manual*: AAF Manual 50-13, 1945.
- *Haynes*: Douglas, Boeing B-17 Flying Fortress Owners' Workshop Manual,
  which reprints Air Force drawings. Read as machine-read labels.
- *Freeman*: Freeman and Watanabe, B-17 Flying Fortress.
- The full list, with addresses, ends each research file.

## The aircraft

The game's `MARKINGS.md` gives our ship as B-17G 42-97163, "A" of the 324th
Bomb Squadron (DF), 91st Bomb Group, in the summer of 1944.

- The serial is a Boeing-built **B-17G-40-BO** (42-97058 to 42-97172),
  delivered in February 1944. The model is that block: natural metal from
  the factory, chin turret, the later moulded nose, waist windows opposite
  each other and glazed in a three-pane frame (photos of two aircraft of
  this block show them so), the original "stinger" tail guns, an open gun hatch
  over the radio room, the taller top turret dome, paddle-blade propellers,
  B-22 turbo-superchargers. Cheek guns were not fitted at the factory on
  this block; they were added at a modification centre in flat windows, the
  left one ahead of the right. (read: block list at b17flyingfortress.de,
  Squadron/Signal "B-17 in Action" no. 63, Freeman)
- **The real 42-97163 was not that ship.** It was "Snow White" of the 527th
  Bomb Squadron, 379th Bomb Group (FO-R, Kimbolton), lost on 13 September 1944. The
  91st's DF-A in the summer of 1944 was 43-37613, a B-17G-65-BO: a later
  block with staggered waist windows and factory cheek windows. (read:
  b17flyingfortress.de, citing Freeman and Osborne.) The model follows
  `MARKINGS.md`, which is the game's: its serial sets the block, its
  markings are the 91st's. Whether to change the serial or the unit is the
  game's decision; it is listed in the report.

## The three-view

`library/b17g/reference/three-view-kaboldy.png`: "Boeing B-17 Flying
Fortress" by Kaboldy, Wikimedia Commons, 2011, CC BY-SA 3.0. It shows a
late G (Cheyenne tail turret, staggered waist windows), so its tail end and
right waist window are not ours.

It is not to one scale. Along the aircraft it is 109.6 points to the metre
(the fuselage depth, the main wheel and the root chord agree on that);
across it is 101.8 (the span, both engine positions and the tailplane span
agree on that). It is used with those two scales, for the shape of the
fuselage's lines and for where things are along it. Its landing gear is
drawn short: on it the ball turret would touch the ground. The stance
below is worked out from heights that were read instead.

## Where station zero is

Stations here are **metres aft of the tip of the nose**, on the three-view.

The manuals measure from a datum "at or near the nose". Worked from their
centre of gravity figures, the root chord's leading edge is 205 in aft of
that datum (5.21 m); on the three-view it is 4.37 m aft of the nose tip.
The three-view is the one believed, because a number that was read agrees
with it and not with the other: the propellers clear the wing's leading
edge by 70 in (Aviation 1945), which puts the inboard propeller 2.77 m aft
of the nose tip on the three-view's wing (it is drawn at 2.72) and would
put it 3.6 m aft, beside the pilots' seats, on the other. So the manuals'
datum is taken to lie about 0.84 m ahead of the nose tip. That could not be
checked against a station diagram: none was found.

## Overall

| What | Value | Metres | Got |
| --- | --- | --- | --- |
| Span | 103 ft 9.38 in | 31.633 | read: Aviation 1945, Haynes |
| Length, nose to the muzzles of the tail guns, "stinger" tail | 74 ft 8.9 in | 22.781 | read: Aviation 1945, both manuals (74 ft 9 in) |
| Height to the top of the fin, tail down | 19 ft 1 in | 5.817 | read: Aviation 1945, both manuals. 19 ft 2.5 in in two books |
| Height to the top of the fin, tail up | 24 ft 6.91 in | 7.491 | read: Freeman |
| Fuselage on the ground | 7.25 degrees tail down | | derived: the wing's chord is 10 3/4 degrees to the ground (Aviation 1945, a fraction read from a poor scan) less 3.5 of incidence |
| Wheel track | 21 ft 1.5 in | 6.439 | read: Aviation 1945 |
| Tailplane span | 43 ft | 13.106 | read: Aviation 1945 |
| Propeller | 11 ft 7 in, three blades | 3.531 | read: Aviation 1945 |

## Fuselage

- A circle in section, largest (90 in, 2.286 m) at the cockpit and bomb
  bay and tapering to the tail, with a decking built on top of it from the
  cockpit to the back of the radio room that makes it 103 in (2.616 m)
  high there. (read: Aviation 1945, Haynes)
- The height datum of the model is the middle of that largest circle: the
  belly is 1.143 m below it, the top of the decking 1.473 m above.
- About 2.06 m wide where the inboard propellers turn. (derived: thrust
  line 3.039 m out, less the propeller's radius, less a clearance of about
  9 in that was read; the three-view gives 2.04)
- Frames 10 in apart ahead of the back of the radio room, 20 in behind it.
  (read: Aviation 1945)

Its lines, as [station, height] in metres (drawing, set to the two heights
above):

| Line | Points |
| --- | --- |
| Belly | 0, 0.08 · 0.18, -0.16 · 0.36, -0.36 · 0.55, -0.55 · 0.73, -0.62 · 1.8, -0.95 · 2.55, -1.00 · 3.65, -1.10 · 5.0, -1.143 · 12.4, -1.143 · 13.5, -1.06 · 14.6, -0.97 · 15.7, -0.88 · 17.9, -0.67 · 19.0, -0.58 · 21.1, -0.40 · 22.1, -0.33 |
| Crown (top of the round shell) | 0, 0.08 · 0.18, 0.37 · 0.36, 0.48 · 0.55, 0.59 · 0.73, 0.67 · 1.09, 0.81 · 1.46, 0.90 · 2.0, 1.02 · 2.74, 1.065 · 5.5, 1.143 · 7.0, 1.143 · 10.2, 1.04 · 12.4, 0.946 · 14.6, 0.837 · 16.8, 0.718 · 19.0, 0.55 · 21.2, 0.40 · 22.1, 0.33 |
| Decking (above the crown from 2.78 to 10.2) | 2.78, 1.065 · 3.1, 1.30 · 3.5, 1.45 · 3.65, 1.473 · 7.0, 1.473 · 8.0, 1.40 · 9.1, 1.25 · 10.2, 1.04 |

Where things are along it (drawing unless said):

| What | Station, m |
| --- | --- |
| Back of the Plexiglas nose | 0.73 |
| Chin turret, the axis it turns on | 1.20 |
| Astrodome | 1.95 |
| Foot of the windscreen | 2.78 |
| Pilots' seats | 4.0 (guess) |
| Top turret, its axis | 5.02 |
| Bomb bay (front spar to rear spar, on the centre line) | 5.23 to 7.84 (derived: 15% and 60% of the root chord) |
| Radio room | 7.84 to 10.2; its gun hatch 9.6 to 10.2 |
| Ball turret, its axis | 10.8; the middle of the ball 1.19 m below the datum |
| Dorsal fin starts | 10.8 |
| Waist windows, opposite each other | 12.8 to 13.8; from 0.24 m below the datum to 0.50 above: where the drawing has the left one, which the later staggered ships kept (it was the right one that moved forward) |
| Entry door, right side | 15.0 to 15.7 (guess) |
| Tail wheel | 16.3 |
| End of the fuselage; muzzles of the tail guns | 22.1; 22.781 |

## Wing

All read in Aviation 1945 unless said.

| What | Value |
| --- | --- |
| Section | NACA 0018 at the root, NACA 0010 at the tip |
| Root chord, on the centre line | 228 in (5.791 m), 41.06 in thick |
| Tip chord | 107 in (2.718 m). The three-view draws the tip narrower, about 2.1 m. The read figure stands: with it the wing's area comes to 1,449 sq ft against the 1,420 stated, and the aileron to 54 sq ft against 60; with the drawing's they come to 1,305 and 48 |
| Leading edge swept back | 8.25 degrees; the trailing edge then sweeps forward about 2.9 (derived) |
| Dihedral; incidence | 4.5 degrees; 3.5 degrees |
| Root chord's leading edge | station 4.365 (drawing: 4.53 at the fuselage side) and 0.47 m below the datum (guess) |
| Ailerons | span 229.87 in (5.839 m), middle 38 ft 10 in from the centre line, so 8.92 to 14.76 m out (derived); hinge line at 72.7% of the chord inboard, 78.6% outboard; 12 degrees up and down; a tab on the left one only |
| Flaps | split, under the trailing edge; span 24 ft 5 in each (7.441 m), chord 34.4 in (0.874 m), 45 degrees down |
| Spars | at 15% and 60% of the chord; ribs 15 to 18 in apart |

## Engines and propellers

| What | Value | Got |
| --- | --- | --- |
| Thrust lines from the centre line | 3.039 m and 6.539 m | read: labels on the general arrangement in Haynes (9 ft 11.64 in, then 11 ft 5.82 in more); the tailplane's tip is "directly aft of the outboard nacelle" (Aviation 1945) and is 6.553 m out; the three-view gives 3.00 and 6.53 |
| Propeller planes | station 2.77 inboard, 3.28 outboard | derived: 70 in ahead of the leading edge at the blade's inner tip (Aviation 1945) |
| Thrust lines above the datum | -0.20 m inboard, +0.07 m outboard | drawing (front view), and the dihedral |
| Engine | Wright R-1820-97: 55.1 in across (1.400 m), 48.2 in long (1.225 m), nine cylinders | read: Haynes, the engine's service manual |
| Cowling, outside | 1.47 m | guess (1.39 on the three-view) |
| Blade angles | 20 degrees fine, 80 coarse, 88 feathered; they turn clockwise seen from behind | read: Haynes, Training manual |

## Tail

| What | Value | Got |
| --- | --- | --- |
| Tailplane chord, greatest | 125 in (3.175 m) | read: Aviation 1945 |
| Tailplane tip chord | about 1.52 m | derived from its area, 331.1 sq ft; the three-view draws about 1.3 m, and a span 4% short |
| Tailplane leading edge on the centre line | station 16.25; 0.46 m above the datum; no dihedral | drawing |
| Elevators | hinge line at station 18.4; 23 degrees up, 14 down; a tab on each, next to the fuselage, 60 in by 11 in | drawing; read: Aviation 1945 |
| Fin and rudder | top 4.70 m above the datum | derived: 7.491 m tail up, less the height of the datum with the wheels down; the three-view gives 4.63 |
| Fin areas | fin 100.5 sq ft, dorsal fin 42.4, rudder 38.8 | read: Aviation 1945 |
| Rudder | hinge line from station 19.07 at its foot to 19.5 at its top; 22 degrees each way; a tab at its lower trailing edge | drawing; read: Aviation 1945 |

## Landing gear and stance

| What | Value | Got |
| --- | --- | --- |
| Main wheels | 56 in (1.422 m), 19 in wide, 3.22 m from the centre line: outboard of the single leg | read: Aviation 1945; the leg's side is recalled |
| Tail wheel | 26 in (0.660 m), smooth | read: Aviation 1945 |
| Main axles, wheels down | station 5.75 | drawing |
| Lowest point of the main tyres, fuselage level | 2.79 m below the datum | derived: the top of the fin less 7.491 m |
| Retraction | up and forward into the inboard nacelles, a part of each tyre left showing; the tail wheel goes right in | read: Aviation 1945 |
| Checks on the stance | tail down 7.25 degrees it gives 5.75 m to the top of the fin (19 ft 1 in is 5.817) and 0.39 m under the ball turret | derived |

## Guns and turrets

Thirteen .50 calibre M2 guns, each 57 in long with a 36 in barrel. Ranges
are in `docs/round-5/research/details.md`, section 0.1.

| Position | What was read | Built |
| --- | --- | --- |
| Chin turret (Bendix) | 86 degrees each side, 26 up, 46 down. No size found | housing about 0.8 m long (drawing) |
| Top turret (Sperry) | all the way round, 0 to 85 up. No size found | dome 1.0 m across, 0.44 m above the decking (drawing) |
| Ball turret (Sperry) | 44 in ball; all the way round, level to straight down | as the lab's `turret-interior`: 0.559 m radius, bores 0.711 m apart |
| Waist | one gun in each open window. No limits found | |
| Cheek | one each side in a flat window, left ahead of right | |
| Radio room | one gun in the open roof hatch | |
| Tail, "stinger" | two guns, about 30 degrees of swing in all | |

## Not found

A station diagram in inches and the datum's place; the fuselage's widths
along its length; the wing's height on the fuselage; cowling and nacelle
sizes; the fin's height and chords; the wheelbase; how much tyre shows
retracted; turret, dome and window sizes; the bomb doors' size and how far
they open; travel of the hand-held guns; any photograph of 42-97163.
Two sites that hold the answers (the redrawn Boeing drawings at
aerovintage.com, the Museum of Flight's field service manual) refused or
could not be reached.

# Round 2: where the work stands

Written when the session was paused (usage limit). It is a working note, not a report. Delete it when round 2 is done.

## Merged

- `mindpretzel1/asset-lab#9`: the gunner's eye view (`eye`, `eye-close`), `node lab.js inplay` (the game's own
  frame before and after), glass through the game's glazing pass, `dome()`.
- `mindpretzel1/asset-lab#10`: hero tier (5% tolerance, budgets by name, far versions, poses),
  `node lab.js eye`, sheets that spend their points where the eye looks, the skyline packer.

## On this branch, not merged, not passing the tests yet

Work in progress on the interior (`library/turret-interior/`), pushed so that it is not lost:

- `asset.js`, `shell.js` (shell, panes, ribs, round window and its ring), `guns.js` (placeholders),
  `sight.js` (K-4 and its glass), `controls.js` (hand control, grips, firing buttons), `feet.js` (range pedal,
  foot rest, interphone switch, charging handles).
- Kit: materials `painted aluminium`, `aluminium`, `parkerized`; layers `lettering()`, `dial()`, `rubbed()`,
  `oil()` in `core/kit/materials.js`. No tests for them yet; `docs/KIT.md` not regenerated.
- First numbers from the eye, 13,508 triangles: shell 22% of the frame, sight 19%, guns 12%, ribs 12%, hand
  control 4%, looks out over 28%. Nothing is cut by the near plane.

`node lab.js test assets` will fail until the interior has its reference, its far version and the trunnions.

## Still to do

1. Interior: ammunition boxes and chutes, seat and back pad, armour, door and latches, switch box, oxygen
   regulator, guards and placard, gear cases, trunnions, `far.js`, `reference/reference.js` with photos.
   Then wear (lettering, rubbed grips and pedals, oil), the 1.65 m gunner figure placed at the eye, the pose
   and eye checks, the contact sheet, and the before and after with `node lab.js inplay turret-interior`.
2. Twin .50s (`twin-fifties`): receivers, jackets with their holes, charging slides, feed and ejection, linked
   ammunition, mounts; try the blueprint overlay with `research/an-m2/blueprint-side-tm9-225-1942-fig3-4.png`
   (a 1942 side-on photograph, about 1.24 mm to a point; it shows the early slotted jacket). Then use the real
   guns in the interior in place of the placeholders.
3. `docs/round-2/INTEGRATION.md` and `docs/round-2/REPORT.md`.

## Settled so far (sources in `research/`)

- Ball 44 in outside (1.118 m); guns 28 in apart; eye 3/4 in left of centre and 5/8 in below the bores;
  the eye's fore-and-aft place is not in any source (0.20 m behind centre is used; the researcher says 0.25).
- K-4 sight hangs above the sight line with its glass below; ammunition boxes are inside the ball, across the
  upper front; firing button on top of each grip; range pedal left, foot rest and interphone switch right.
- The real window would fill about half the frame's height from the eye; the game's painted one fills 94%.

## For INTEGRATION.md (noted while working, not yet written up)

- The play pass has no shadows and no "inside": a closed ball is lit as if in the open.
- The glazing pass hides at least three tenths of what is behind it, so the window and the sight glass cannot
  be clear. Only neutral grey shines, so brass is matt.
- The near plane is 0.22 m; the gunner's own knees and hands would be nearer than that.
- The last pass treats everything inside `FX.ring` as the painted window's glass.
- A 4096 point sheet takes 20 to 30 seconds to paint: it has to be baked at build time.

## Research

`research/ball-turret/` and `research/an-m2/`: notes and pictures gathered by two helpers. Each notes file lists
rights per picture (US government manuals are public domain; two photographs are CC BY-SA, credited there).
The gun notes are a first version: the helper was stopped when the session paused.

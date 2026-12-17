# The Quality switch

17 December 2026. Asked: on a laptop with Intel Arc graphics, Low, Medium
and High look nearly the same in the app, even close up. What does each
change, and is it working?

## Finding

**It worked as built, and what it was built to do barely shows in a
still.** The three levels were the game's own. The game uses them to
keep its frame rate in play; the lab draws one picture and waits.

Measured in the window (856 x 772 screen points of picture):

| | Low | Medium | High |
| --- | --- | --- | --- |
| picture points, plain screen | 599 x 540 | 728 x 656 | 856 x 772 |
| picture points, screen scaled 150% | 599 x 540 | 1091 x 984 | 1284 x 1158 |
| effects | surface sheet not read | surface sheet | plus shade where parts meet |
| edge smoothing asked for | 2 samples | 4 | 4 |

So on a laptop screen Medium and High differed by 15% in points and a
faint corner shade, and Low by a softer picture. Nothing was broken:
every level did change the canvas, the effects level and the targets.

Two things were wrong beside that:

- **The label said a saved picture is always made at High. It was
  not.** A picture saved at Low was drawn with Low's effects. Saved
  pictures, contact sheets and comparisons are now always drawn as the
  command line draws them.
- **Low changed how materials look**, because the game's lowest level
  does not read the surface sheet (roughness, metal, relief). A window
  setting should not change what an asset looks like.

## What the levels mean now

How many points of picture are drawn to each point of the screen.

| | Low | Medium | High |
| --- | --- | --- | --- |
| points of picture to a screen point, each way | half | one | two, scaled down |
| picture points, plain screen | 428 x 386 | 856 x 772 | 1712 x 1544 |
| picture points, screen scaled 150% | 428 x 386 | 1284 x 1158 | 2355 x 2124 |
| effects | all but the shade where parts meet | all | all |
| for | a slow graphics card | everyday; what a saved picture has | reading thin lines, lettering and edges |

- Materials look the same at every level.
- Medium is exactly what the command line draws.
- High is capped at five million picture points, so a very large window
  on a fine screen gets a little under two to one.
- Each button's tooltip says what it does.

![the whole aircraft, laptop screen](whole-laptop-screen.jpg)
![the whole aircraft, plain screen](whole-plain-screen.jpg)

Top row: the old levels. Bottom row: the new. Each tile is the same 200
by 130 screen points of the window, enlarged three times.

## What the switch cannot do: close up

![close up, laptop screen](close-up-laptop-screen.jpg)

Close up, the levels still look alike, and that is correct. The limit
there is the painted skin, not the drawing: one point of the B-17G's
2048 sheet covers about 19 mm of it, and no level can draw finer than
the sheet. The sheet is also what the game gets, so a sharper one in the
lab would show something the game never will.

If sharper close-ups are wanted, that is a larger sheet for the asset
(4096 for the hero version: four times the painting time and the
memory), and a decision about the bake, not about this switch.

## Not known

- How fast High is on Intel Arc. The test machine has no graphics card.
  High draws four times Medium's points; if turning the model stutters
  there, Medium is the level to work at and High the one to stop and
  look with.
- Whether the old levels looked even more alike on that laptop than
  here: the screen's scaling there is not known.

## Tests

`node lab.js test`: all suites pass. The app test now counts the
canvas's own points at each level, holds Medium to the command line's
picture, and checks that a kept picture is Medium's whatever the window
is set to.

## To see it

Restart the app: close its window, wait about ten seconds, open Asset
Lab again.

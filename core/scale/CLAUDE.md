# core/scale: how big things are

- `mannequin.js`: the scale figure, `mannequin()`. A featureless grey figure
  1.74 m tall with dark bands at the eye, elbow, waist and knee; a seated
  one; and a smaller seated one (1.65 m) for the ball turret. `landmark()`
  gives the height of a band. It is a lab tool and never ships: the game
  shows no people.

- `everyday.js`: `EVERYDAY`, the table of ordinary sizes (a chair seat, a
  door, a drum, a rifle), each with where it was read and how far to trust
  it, and `SIZE_SOURCES`. A reference dimension can cite a row by its key.
  `docs/SIZES.md` is generated from this file and the figure.

Both are in the lab's scope. The figure is built with the kit, like an asset
(`core/load-order.txt` lists the scope).

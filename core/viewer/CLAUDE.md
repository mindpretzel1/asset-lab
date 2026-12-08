# core/viewer: from a state to a picture

`view.js` runs in the built page. The command line and the browser page both
call it, so a picture is the same in both.

A view is a plain `state` object (asset, part, settings, light, film, mode,
figure, camera). The same state always gives the identical picture, and
`link()` writes a state as the text after `#` in the page's address.

- `sheet()`: the contact sheet, twelve labelled tiles. Two are material
  close-ups (an upper edge, and by the floor) and one is the painted skin
  laid flat.
- `compare()`: two subjects under one camera, with a difference image.
- `tile()`: one picture. `frame()` draws it into the renderer's canvas.
- `look()` and `differ()`: numbers read from pictures, for the checks.
- `pick()`: the part under a point of the picture.
- `camOf()`: a state's camera as numbers a hand can turn.
- `catalogue()`: what there is to look at (assets, lights, views, figures).

The viewer knows nothing about the game. It draws through `LAB_HOST`, the
object the game plugin provides (`plugins/forty-below/adapter.js`).

## Pitfalls

- Built shapes and their uploaded meshes are kept (the last 14). A new
  setting value builds a new shape; old ones are freed in turn.
- Each built shape has its skin painted (`paintSkin()` in `core/kit/skin.js`),
  one to three seconds. That is why they are kept.
- The "game distance" tile is cut from a full 16:9 frame at one picture point
  per frame point. It shows the size the asset really has on screen, so do
  not scale it.

Test: `node lab.js test render`.

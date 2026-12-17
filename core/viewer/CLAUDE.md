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
- `overlay()`: the asset's flat outline, in red, over each drawing of the
  real thing that its reference registers (`drawings`): no perspective,
  as a drawing has none. It shows at once what is too long, too high or
  in the wrong place.
- `tile()`: one picture. `frame()` draws it into the renderer's canvas.
- `picture()`: a state as the app's window shows it: one whole frame, the
  game's own whole frame included, with a ring on the spot the state pins
  (`pin`: a point in the asset's own metres; a note from a review points
  at it). `node lab.js view` draws a link with it.
- Some views are from inside the asset, for one that declares an `eye`:
  `eye` is the game's own camera in play, standing at that eye (its lens and
  near plane come from the plugin, as `LAB_HOST.eye`): the authentic view.
  `eye-<name>` stands at one of the asset's named `eyes` instead: the asset
  is built with that eye's settings and seen through its lens and near
  plane, where it has its own. `eye-close` looks from the true eye at the
  selected part through a longer lens. `eyeCamera()` makes them all. Such
  an asset's sheet starts with the `eye` picture, full width, then one
  picture from each named eye.
- `hide` in a state leaves parts out, to see behind a wall. An asset can
  name its own sheet tiles (`sheet`, where it declares itself).
- `far: true` in a state shows the asset's far version. `copies` draws
  the subject again at each offset it lists (a formation of one ship);
  the camera still frames the first.
- The subject's hooks (its places for a game) go to the host with its
  meshes. The host may draw what the game hangs there: the game's plugin
  draws the game's own whirling disc at a propeller that is turning.
- A camera stands far enough back to fit the whole subject, and `zoom`
  shortens that, but never to inside the subject's own bounding sphere. A
  close-up of a part of something large (an aircraft's nose) gives `dist`
  instead: metres from what it looks at, and may give `at`: the point it
  looks at, in the asset's own frame. `camera()` does both.
- `fit: true` in a state makes a named view of the whole fill the
  picture: the camera stands where every corner of the subject is just
  inside it (`fitTo()`), whatever the picture's shape. Without it a wide
  aircraft is small in a wide picture, because a bounding sphere is as
  high as it is wide. The app's views all ask for it; a link without it
  means what it always meant.
- A host may have walls: `cameraFor()` hands every camera to the host's
  `indoors()`, which may bring it inside them. A view that fills the
  picture is then fitted again from where the camera was put
  (`heldFrom()`), through a lens no wider than the host allows; `cropped`
  on the camera says the subject does not all fit from there. A camera a
  hand has put is only brought in, not fitted again; `nearer` on it says
  it does not stand where it was put.
- A part is named in a state by its own name or by the declared part it
  was made from: `flaps` is both flaps (`from` on what is built).
- `look()` and `differ()`: numbers read from pictures, for the checks.
- `eyeReport()`: what the asset's eye sees, in numbers, through the game's
  lens (the work is done by `eyeReport()` in `core/checks/eye.js`).
- `hit()`: what is under a point of the picture: the piece, the declared
  part it belongs to, and where on it. `pick()` is the piece alone.
  `spot()` is the other way round: where a point of the asset falls in
  the picture. `covered()` says whether something stands in front of it.
  All three take the camera the picture was drawn through (`through`
  from `frame()`), so they agree with a picture that two versions share;
  `seen()` works that camera out for a state, the game's own included.
- `camOf()`: a state's camera as numbers a hand can turn. `camFor()`: the
  same camera measured from another selection, so that selecting a part
  does not move the view. `aim()`: a camera from any side that fills the
  picture.
- `hinges()`: for the part a state selects, the hinges a setting turns it
  about: each of the asset's `moves` that names it, and the move that
  carries that one (a gun's rise, then its turret's swing). Where the
  hinge line is as the asset stands in that state, its axis, the
  setting's limits and step, and degrees to one unit of the setting. The
  page draws a handle from it; nothing in a state says so.
- `catalogue()`: what there is to look at (assets with how each is laid
  out for a person, lights, views, figures).
- `quality()`: how finely the host draws (its own levels), for a window.
  The command line never asks. `kept()` draws one picture at the level a
  saved picture has and puts the window's level back.

The figure `in-place` is drawn where the asset's `sits` puts him, instead of
beside it. A `quick` state paints a sheet a quarter the size each way, and
never under 256 points: smaller, and a big asset's patches run together.

## For a window: nothing waits for paint

Painting a skin takes seconds; building the shape takes a twentieth of
one. A window (the app) therefore never paints on the page's own thread:

- `live: true` in a state means "do not wait". If the state's painted
  subject is not kept yet, `subject()` gives a stand-in (`standIn()`): the
  shape as newly built, compared part by part with the last painted
  subject of the same asset. A part that has only moved as a whole is
  that subject's painted mesh under the one move that takes the old
  points onto the new (`moveOf()`); a part that has changed shape but
  kept its triangles carries its paint along; any other is drawn in its
  plain colours. Nothing is declared for this by an asset.
- `prepare()` has the skin painted on the side by `LABPOOL` (`pool.js`):
  workers that each load the lab's scope and the assets, build the shape,
  and paint bands of the sheet with the kit's own painter (`skinPlan()`
  in `core/kit/skin.js`). The subject is then kept exactly as `subject()`
  would have made it. `has()` says whether it is there.
- A worker keeps, for the last shape at each sheet size, what the shape
  alone says of every point (edges, creases, gaps, shade). A change that
  is only paint (wear) is painted again from that, several times faster.
- The command line never says `live` and never starts a worker. The live
  test holds the window's result to the command line's, byte for byte.

The viewer knows nothing about the game. It draws through `LAB_HOST`, the
object the game plugin provides (`plugins/forty-below/adapter.js`).

## Pitfalls

- The eye views cannot be turned: the game's camera does not leave the eye.
- An asset that does not rest on the floor (`rests: false`) is hung so that
  its lowest point touches it (`lift`). Its own coordinates do not change.
- Built shapes and their uploaded meshes are kept (the last 14, fewer when
  their sheets are large). A new setting value builds a new shape; old ones
  are freed in turn.
- Each built shape has its skin painted (`paintSkin()` in `core/kit/skin.js`),
  one to three seconds. That is why they are kept.
- The "game distance" tile is cut from a full 16:9 frame at one picture point
  per frame point. It shows the size the asset really has on screen, so do
  not scale it.
- A stand-in borrows the meshes of a kept subject. When that subject is
  freed the stand-in is made again (`standIn()` checks), never drawn.
- Under a hangar light the shade on the floor is made from the meshes
  where they were painted; while a stand-in is shown it does not follow
  a moved part. The painted picture puts it right.

Test: `node lab.js test render`, and `node lab.js test live` for the
window's stand-ins and painting on the side.

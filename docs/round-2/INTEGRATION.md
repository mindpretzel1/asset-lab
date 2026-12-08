# Round 2: what the game would need to take these assets

Replaced in round 3 by `docs/round-3/INTEGRATION.md`: read that one. This
note is kept as round 2 left it.

Nothing here has been done to the game. It is a list for whoever works in
the game's repository, with the lab's measurements behind each point. The
game was read at commit `edc0a1b`.

## What there is to take

| Asset | Triangles | Far version | Sheet | What it is |
| --- | --- | --- | --- | --- |
| `turret-interior` | 34,974 | 728 | 4096 points square | the inside of the ball, with the guns in it |
| `twin-fifties` | 20,048 (inside the number above) | 208 | 2048 on its own | the two guns and their belts |

The interior builds the guns into itself and paints them on its own sheet,
so the game needs one mesh and one sheet for the gunner's view.

## Two views: authentic and gameplay

The interior is built to the real turret's measurements, and from the real
place of the gunner's eye it is too crowded to play from. The lab measures
this (`node lab.js eye turret-interior`):

| | Solid | Looks out | The middle 40% of the frame | Clear middle |
| --- | --- | --- | --- | --- |
| The game's painting today | not measured: a painted ring and struts | most of the frame | clear | not measured |
| Authentic: the true eye | 82% | 18% | 61% blocked (sight 31%, window ring 21%) | none |
| Gameplay: the camera moved | 68% | 32% | 40% blocked (window ring 31%, shell 5%) | the middle 20% |

The gameplay view is the same model. Only the camera moves: 8 cm down,
10 cm toward the window and 19 mm right onto the centre line, looking the
same way as the guns, through the game's own 58 degree lens. The asset says
so in one line (`gameplayEye` in `library/turret-interior/asset.js`), and
`node lab.js inplay turret-interior` shows the game's painting, authentic
and gameplay side by side in the game's own frame.

The game could offer both:

- **Gameplay** as the view one normally plays from.
- **Authentic** on Hard, or as a setting ("true gunner's eye").
- **A short authentic moment in the first mission's intro**: the player is
  shown what the gunner really had in front of him, then the camera eases
  down and forward to the gameplay place. It is one camera move between two
  known points, with no change of model or lens.

What the game needs for this: its interior camera must be able to stand at
an offset from the gunner's eye. Today the camera is at the eye and the
interior is a painting, so there is no such offset.

### The middle 40% cannot be clear with this model

The rule the lab checks is that the middle 40% of the frame (of its width
and of its height) stays clear in the gameplay view. With the model as
built, no camera place meets it. The reason is one number: the round
window is 0.40 m of glass about 0.6 m from the camera. Seen along the guns
it is 16 degrees from its middle to its edge, and the middle 40% of a
58 degree frame reaches 21 degrees to each side. The window's ring and the
shell round it cross the corners of that middle from every place a camera
can stand without the near plane cutting parts open. Over a thousand camera
places were tried; the best with the game's lens is the one built (40% blocked), and a
wider lens is worse, because it makes the window smaller in the frame
(62 degrees: 46% blocked; 54 degrees: 27%).

The check is told so by a named deviation in the interior's reference, and
reports the numbers every time. Three things would meet the rule, each a
decision for the game, none taken here:

1. **A smaller rule.** The middle 20% is fully clear and the middle 30% is
   about 16% blocked. If the reticle stays near the middle of the glass,
   that may be all that aiming needs.
2. **A bigger window, within the evidence.** Photographs put the round
   window between 0.40 and 0.50 m; 0.40 is built. A 0.50 m window would
   block less of the middle; how much was not measured. It moves an
   uncertain measurement toward what plays better, so it should be made
   knowingly.
3. **A nearer near plane for the interior.** The game draws nothing nearer
   than 0.22 m. With 0.10 m the camera could stand closer to the window.

Corrected in round 3: this note first said the game might draw its reticle
low in the frame. It does not. The circle four fifths down the frame is
the azimuth card (`drawDial` in `src/ui/hud.js`), a HUD overlay drawn over
everything. The reticle is drawn by `drawSight`, clipped to the sight's
glass at the centre of the screen; it sits on the sight line and leaves it
only with lead. So the area to keep clear is the centre.

## A 3D interior in place of the painted one, or under it

Today `src/ui/interior.js` paints the inside of the turret on a 2D canvas,
and the last pass treats everything inside `FX.ring` as the round window's
glass. The lab's in-play picture draws the 3D interior by wrapping the
game's `collectScene()` and switching the painting off. To do the same for
real the game would need:

- **A place in the scene for a mesh fixed to the camera.** The interior
  turns with the turret and the camera sits inside it, so it is drawn about
  the eye, in the turret's axes, after the world.
- **The round-window effect made optional.** With the painting off,
  `FX.ring` must be opened fully, or the pass darkens a ring that is no
  longer there.
- **Layering as a first step.** The painting can stay over the 3D interior
  (`node lab.js inplay turret-interior --with-painting` shows it). That
  keeps today's HUD, frost and breath effects working while the 3D interior
  is brought in, at the cost of the 3D parts showing only through the
  painting's window.
- **A decision about the gunner's body.** The game draws none. A 1.65 m
  man fits the model (the lab checks it), and his shins would fill the left
  and right edges of his own view.
- **The elevation.** The model turns with its `elevation` setting. Drawn
  about the eye in the turret's axes it needs no turning by the game.

## What the game's renderer would need

These are limits of the game's shaders as they are. The lab does not work
round them; the assets are built for what the shaders do today.

- **Clear glass.** Glazing in the play pass hides at least three tenths of
  what is behind it. The round window and the sight's glass come out as
  grey panes, never clear. A clear window needs a glass material that can
  hide less, and for the sight a reflection of the reticle in the glass.
- **Brass that shines.** The shader decides what shines from the sheet's
  colour: neutral grey does, anything coloured does not. The cartridge
  cases are matt. A sheet channel that says "metal" would fix this for
  every asset.
- **Shadows inside.** The play pass casts none. Under the sight, between
  the guns and the guards, everything is as bright as everything else; the
  lab paints grime into corners instead. Baked shadow in the sheet (below)
  is the cheap answer.
- **The near plane.** Nothing nearer than 0.22 m is drawn. The interior is
  built so that nothing comes nearer from either view; the grips are 0.40 m
  from the eye.
- **Cut-outs.** There are none, so the holes of the barrel jackets are real
  holes: about 8,900 triangles for the two jackets.

## Baked textures

The lab paints each sheet at load: material first, then wear, point by
point. That is right for the lab, where the code is the asset, and wrong
for the game:

- Painting the interior's 4096 sheet takes about half a minute on this
  machine. The game cannot do that at load.
- So the sheet is baked when the game is built, and the game ships a
  picture. This is the one place where a built file stands beside the
  code; it should be marked as generated and never edited.
- A 4096 sheet is 64 MB in memory uncompressed, 85 MB with its smaller
  copies. A compressed texture format would cut that to between an eighth
  and a quarter; no compressed textures were found in the game's source. The far version needs no sheet.
- The sheet is spent where the gunner looks: surfaces he cannot see are
  painted at three tenths of the fineness. From the true eye 91% of what is
  seen is sharp at 1080 lines; from the gameplay place 73%, because the
  sheet was spent for the true eye. If gameplay becomes the main view the
  sheet should be spent for it (one setting in the asset).
- Baking is also where light could be added: shadow under the sight and
  between the guns, painted into the sheet. The lab does not do this yet.

## Taking the kit

The assets are made by the lab's kit (`core/kit/`), about 1,400 lines of
plain JavaScript with no dependencies. Two ways to use them:

- **Ship the result.** A build step runs the lab, writes each asset's
  corners and its baked sheet, and the game loads those. The game takes no
  kit code. This is the smaller change, and the one this note assumes.
- **Ship the kit.** The game builds shapes at load, as it does its own
  props now, and only the sheets are baked. Shapes build quickly (the
  interior in 0.15 s), so this is possible, but the game then carries the
  kit and the asset files.

Either way the game needs the plugin's small packer
(`plugins/forty-below/pack.js`): it turns a kit shape and its sheet into
the game's own mesh layout.

## Memory and load

| | Interior (with guns) | Far version |
| --- | --- | --- |
| Triangles | 34,974 | 728 |
| Corners in memory, at about 32 bytes each | 3.4 MB | under 0.1 MB |
| Sheet in memory | 64 MB, 85 MB with smaller copies | none |
| Sheet on disk as PNG, about | 10 to 20 MB (not measured) | none |
| Build time for the shape | 0.15 s | under 0.01 s |
| Paint time for the sheet | about half a minute: bake it | none |

The triangle count is small beside the sheet. If memory is short, a 2048
sheet is a quarter of the size; the lab's eye check says how much of the
view goes soft (`skin` in the asset, then `node lab.js eye turret-interior`).

## Not looked at

- How the game's own gun mesh, muzzle flash and tracers line up with the
  model's muzzles. The lab can keep the game's guns in the picture
  (`--with-guns`) but has not compared the two.
- Frost, breath and damage effects over a 3D interior.
- Performance on a slow machine. The lab measures triangles and memory,
  not frame time.

# Asset Lab, round 3: report

8 December 2026. Game read at commit `edc0a1b`. The game's repo was not
changed.

## The short version

- **Both views exist.** The interior now has a *resting* view (the ball as
  built, crowded on purpose) and a *sight* view (a stage set of the same
  ball for one eye, open for combat). *Authentic*, the true eye, is kept as
  a third preset.
- **The sight view meets the painting's budget.** Measured in the game
  itself, the game's painted view covers 29.3% of the frame and 3.1% of its
  middle. The sight view covers 28.3% and 2.7%. The check holds it to the
  painting's numbers from now on.
- **It is laid out on the game's own numbers**, so the game's last pass,
  reticle and azimuth card need not move: the window's ring at 0.94 of the
  half height, the glass where the reticle is clipped, a ring where the
  azimuth card is drawn.
- **One thing is not as you asked: the guns fill 3.9% of the frame, not 8
  to 10%.** At true size and true spacing that is what they come to. More
  needs thicker guns (the game's own are 1.4 times life size) or guns in
  the middle of the frame. Your decision; see the end.
- **Baked light is in**, in both sheets: soft shadow in crevices, at
  contact points and under parts, with no direction of light in it, so it
  holds under the game's own lighting. It is subtle, not dramatic.
- **`INTEGRATION.md` is rewritten for the game's developer**: the cheapest
  path, the proper fix, the transition, firing, and why not to build
  looking around yet.
- **All 481 checks in the seven test suites pass.**

![the game's painting, resting, sight](three-views.jpg)

Left to right, the same moment of mission 1 in the game's own frame: the
game as it is today; the resting view; the sight view. Made by
`node lab.js inplay turret-interior`.

## The three views in numbers

| View | Covers of the frame | Of its middle 40% | What blocks the middle |
| --- | --- | --- | --- |
| The game's painting | 29.3% | 3.1% | the sight's frame |
| Resting | 83.4% | 64.6% | the K-4's case 30%, the window's ring 20%, shell 8%, pedals 5% |
| Sight | 28.3% | 2.7% | the glass's thin frame and its stem |
| Authentic (true eye) | 82.4% | 60.8% | the K-4's case 31%, the ring 21%, shell 5% |

From `node lab.js eye turret-interior`. The painting's numbers are measured
in the game by `node lab.js budget` and kept in
`plugins/forty-below/play-budget.js`; the plugin's test measures them again
and fails if the game's painting has changed.

What the painting's 29.3% is made of, for comparison with the sight view:

| The game's painting | | The sight view | |
| --- | --- | --- | --- |
| window ring | 10.2% | ring and ribs | 21.5% |
| ribs and placards | 6.6% | | |
| knees | 6.5% | (none) | |
| guns | 4.0% | guns | 3.9% |
| sight | 1.1% | glass frame, stem, card ring | 1.1% |
| shell | 0.8% | shell | 1.8% |

The sight view spends on ring and ribs what the painting spends on ring,
ribs and knees. Its ring is thicker than the painted one.

## The resting view

![the resting view](resting.jpg)

The ball as built, from 6 cm behind the true eye: the K-4's case over the
window, a receiver and its belt either side, the guards with their placard
and plate, the feed chutes in the upper corners, the pedals beside the
window. No coverage budget, as asked.

New in it this round: stencils on the feed chutes (`L.H. GUN 675 RDS`,
`R.H. GUN 500 RDS`), a maker's plate on the left guard, the guns' own wear
where the guns are drawn, and the baked shadow.

The ammunition boxes are above the top of the frame at a level gaze. Their
chutes are what shows.

## The sight view

![the sight view](sight.jpg)

How each line of the brief was met:

| Asked | Done | Shown by |
| --- | --- | --- |
| At least as open as the painting | 28.3% against 29.3%; middle 2.7% against 3.1% | the eye check, which fails above the budget |
| Glass and a thin frame in the middle | a glass the K-4's width in a 1.6 mm frame, where the game clips its reticle | `sight.jpg`; the reticle lies in it |
| The rest falls away, darker and flatter; nothing bright near the corners | everything but the guns is painted darker and flatter with angle off the sight line; the guards are not in the set | `sight.jpg`; checklist row in the reference |
| The sky the brightest thing | yes in this frame | `sight.jpg` |
| The guns frame the lower corners, angled in, lit, 8 to 10% | they run in from the lower corners toward the aim point, lit, jackets' holes countable. **3.9%, not 8 to 10%** | the eye check: `guns 3.9%` |
| Move the eye forward rather than zoom | eye 20 cm forward, the game's 58 degree lens kept | the asset's `eyes` |
| Record each change from reality | eight deviations, below | the asset's reference |

The stage set is 22,876 triangles (the ball as built: 34,974). It is a
pose of the same asset, so every check runs on it too:
`node lab.js check turret-interior` passes 9 of 9.

## Deviations made

All are in `library/turret-interior/reference/reference.js`, each with its
reason, and so in `docs/ASSETS.md`. At the sight:

1. **The eye is at the middle of the ball**: 20 cm ahead of the true eye,
   19 mm right and 16 mm up, on the gun axis. No man can lean that far in
   the real ball; the K-4's case is there.
2. **The K-4's case is not drawn**: only its glass, in a thin frame on a
   stem. The glass stands 6 cm ahead of its true place and nearly upright
   (11.5 degrees, not 45), where the game's painted glass is.
3. **A ring hangs under the glass.** The real K-4 has none. The game draws
   its azimuth card there.
4. **The round window is 0.49 m of glass, not 0.40 m**, in a narrower
   ring. You allowed up to 0.50. At 0.49 its ring stands exactly where the
   game's painted ring does.
5. **The front of the ball is open between four ribs.** The real ball is
   cast aluminium there with five small panels. With the real shell this
   eye's view is three quarters covered. No Plexiglas in the openings: the
   game's glazing would grey the sky and the guns.
6. **The guns are drawn 13 cm lower and 30 cm further back**, true size
   and true spacing. At their true height they are a bar across the frame
   with their muzzles in the window.
7. **Nothing else is built**: no hand control, pedals, guards, chutes,
   boxes, seat or door.
8. **Everything but the guns is painted darker and flatter** away from the
   sight line.

In the ball as built, one addition is unverified rather than a deviation:
the stencils and the plate. The round counts are the Kingman manual's;
that such stencils were there, and their wording, is from no photograph.

## Baked light

![before and after, in the game's light](baked-light-interior.jpg)

The resting view's upper left, enlarged, in the game's own frame and
light. Look under the switch box, where the chute meets the shell, around
the receiver's rear and under the sight's case.

![before and after, the guns in the lab's light](baked-light-guns.jpg)

The guns alone. Look where the belts meet the feedways, under the top
covers' edges and where the jackets meet the receivers.

- **What it is.** For every painted point, how closed in it is by the
  shape around it, near (2 cm) and wide (7 cm), plus how tight the crevice
  it sits in. The paint is darkened by up to six tenths of that. It is the
  kit layer `shadowed()`, one line in each asset's wear.
- **Compatible with the game's lighting**: nothing in it knows where a
  light is. It is the shadow of an overcast day, and the game's sun
  patches, glare and gun flash go on top as they do now.
- **Cost**: painting the interior's 4096 sheet goes from 43 s to 47.5 s;
  the guns' 2048 sheet from 22.1 s to 22.6 s. Nothing at all in play.
- **Honestly**: it helps, and it is subtle. Parts now sit on each other
  rather than float. It does not give the deep shadow under the sight that
  a real light through the window would. That needs the game's lighting to
  know the interior's shape (`INTEGRATION.md`, the proper fix).

## What was built

| PR | What |
| --- | --- |
| [15](https://github.com/mindpretzel1/asset-lab/pull/15) | The rule in `STYLE.md`: play first, then feel, then accuracy. The reticle corrected in round 2's report and notes |
| [16](https://github.com/mindpretzel1/asset-lab/pull/16) | Named eyes, and the game's own view measured as the budget for a view to play from |
| [17](https://github.com/mindpretzel1/asset-lab/pull/17) | The two views: riding in the ball, and at the sight |
| [18](https://github.com/mindpretzel1/asset-lab/pull/18) | Baked light: soft shadow in both sheets |
| [19](https://github.com/mindpretzel1/asset-lab/pull/19) | The stage set centred on the game's ring, this report and `INTEGRATION.md` |

## What `INTEGRATION.md` now says

- **Cheapest path**: the interior is fixed to the camera, so each view can
  be drawn once into the picture the game already paints
  (`src/ui/interior.js`) and lit by the last pass as now. Full quality,
  two texture reads in play. The guns stay a real mesh in the sight view.
  It loses parallax, movement inside the picture, and light that knows the
  shape. The lean is a zoom of the resting picture about the window with a
  cross-fade to the sight picture.
- **Proper fix**: a pass of its own for the interior with its own near
  plane (0.05 m), for the graphics round.
- **The transition**: lean in on a wave's first callout and on firing,
  back out after; a key; a setting to always use the sight view; about
  0.4 s, or instant with the game's reduce-motion setting on.
- **Firing**: recoil, flash, smoke off the jackets, cases and links, belt
  movement, each with where it is and what the game already has for it.
- **Not yet**: looking around the ball, and why the stage set cannot
  support it.

## What was not verified

- **The cheapest path is described, not built.** The lab draws each view
  in the game's frame with the game's renderer, as a 3D mesh. It does not
  yet write the per-view picture with alpha that the path needs. Whether
  the game's last pass lights such a picture well is untried.
- **The lean.** No transition was built or seen. The numbers for it
  (window 0.49 to 0.94 of the half height, 0.046 right and 0.039 up of
  centre in the resting view) are measured; how it feels is not.
- **Frost, breath, cracks and damage** over the new views. Not tried.
- **The sky as the brightest thing** was judged in one frame of mission 1,
  by eye. It is not a check. Against a dark sky or cloud the lit guns
  could be brighter than what is behind them.
- **The sight view on other screen shapes.** Measured at 16:9 only. The
  guns come in at the frame's sides, so a narrower screen will show less
  of them; how much was not measured.
- **The painting's budget** is measured at one moment (mission 1, 3 s) and
  one size (960 by 540). The painting does not change in play, but its
  gun mesh is measured without recoil.
- **Stencils and plate**: their wording, as above.
- **Frame time**, as before. Triangles and memory are measured; speed is
  not. Chromium's software renderer only.
- **Still open from round 2**: colours (no wartime colour evidence), the
  window's real diameter, small fittings' places to about 5 cm.

## Decisions for you

1. **The guns: 3.9% or 8 to 10%?** True size, true spacing gives 3.9%
   (the painting's own guns: 4.0%, at 1.4 times life size but further
   out). To reach 8 to 10% the jackets must be about half as thick again,
   or the guns pulled in until their muzzles stand in the window. I kept
   them true: by your new rule, playability is served already (the middle
   is clear), and fat guns cost accuracy for feel alone. If you want the
   heavier frame, it is one number (`gunsScale`, to be added) and one more
   deviation. **My recommendation: keep 3.9%, and look at it in motion
   before deciding.**
2. **The knees.** The painting has the gunner's knees (6.5%). The stage
   set has none, and with the painted knees on top it would be over
   budget (up to 35%). Keep the view open, or thin the ring to pay for
   knees? I left them out.
3. **No Plexiglas in the side openings.** Right for today's glazing, which
   greys what is behind it. With clear glass in the graphics round the
   panes can come back; say if you would rather have them now, grey.
4. **The ring under the glass for the azimuth card** is invented. If the
   card moves in the HUD, the ring should go.
5. **The window at 0.49 m**, a hair under the 0.50 you allowed, chosen so
   that the game's last pass need not change. Recorded.
6. **Firing leans in.** I wrote that into the transition because, on the
   cheapest path, the resting view cannot show its guns firing. It makes
   the resting view strictly a calm-stretch view. Check that this is the
   feel you want.
7. **Next round's first job**, if you agree: a lab command that writes
   each view as a picture with alpha, in the size and layout the game's
   `frameTex` has, so the game's developer can try the cheapest path by
   swapping one texture.
8. **The resting eye is 6 cm behind the true eye.** It shows a little more
   of the guards and chutes than the true eye does. Authentic stays the
   true eye. If two near-identical crowded views are one too many, resting
   could simply be authentic.

## How far the hero quality got

Round 2 ended at "about two thirds". This round closed two of its five
gaps: there is shadow now, and the plain sheet metal has stencils and a
plate. It did not close the others: small writing still reads as marks,
glass and brass still wait on the game's shaders, and the gunner's body is
not there.

The larger change is that the question "can one play from it" has an
answer that is measured, not argued: the sight view is as open as the
painting, in the painting's own layout.

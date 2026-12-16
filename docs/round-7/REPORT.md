# Round 7: two fixes from the app in use

16 December 2026. Both came from using the app on a Windows PC.

## 1. Console windows flashing at start

**Cause.** The app's server runs with no console. On Windows every
console program it starts then gets a window of its own unless told not
to, and the build asks git about a dozen things.

**Fix.** One file now starts every program, hidden
(`core/cli/quiet.js`); nothing else in the repo may start one, and a
test fails if anything tries. The app's own window and the file manager
are the two exceptions, on purpose: hiding them would hide the window.

**Not tested on Windows:** there is none here. The test proves the
option reaches every call.

## 2. Sliders

### Where the time went

Measured in the lab's own page on the test machine (4 cores, a software
renderer), one change of one setting, sheet 2048 points square:

| | twin fifties | B-17G |
| --- | --- | --- |
| building the shape | 0.04 s | 0.11 s |
| painting the skin | 23.1 s | 8.0 s |
| handing sheet and meshes to the graphics card | 0.12 s | 0.28 s |
| whole change, as the window did it | 24.5 s | 11.2 s |
| each step of a drag (the small skin) | 2.5 s | 1.8 s |

So the shape was never the cost, and nor was the upload: 94% of a change
on the guns was painting, on one core, on the thread the window lives
on. Of the painting, about three quarters on the guns is finding, for
every point of the sheet, how near it is to an edge, a crease or another
piece; the rest is the paint itself. On the B-17G it is the other way
round: her paint (panel lines, markings, stains) is most of it.

### What changed

1. **Parts that only move are moved, not rebuilt.** The window builds
   the new shape (a twentieth of a second) and compares it, part by
   part, with the one it last painted. A part that has only moved as a
   whole is drawn as it was painted, moved. Nothing is declared for
   this, so it works for every asset and every setting: the guns'
   elevation and forward; on the B-17G gear, flaps, ailerons,
   elevators, rudder, bomb doors, the entry door, every turret and gun,
   the propellers' turn, tail down or level.
2. **Parts that change shape show at once too.** If a part keeps its
   triangles (the guns' spacing, blade pitch, cowl flaps) its paint is
   carried along. If not (rounds on the belts, level of detail) it is
   shown in its plain colours until the paint arrives.
3. **Painting is off the window's thread, on the other cores.** The
   window never stops: "Painting" shows in a corner and the view can be
   turned meanwhile. One worker fewer than the computer has cores, at
   most 8.
4. **Paint alone is painted again from what is kept.** Each worker keeps
   what the shape said of every point. Wear, or anything else that
   leaves the shape as it is, skips the search.
5. **Earlier results are kept**, about nine at this sheet size. Dragging
   no longer fills that store with small skins, which is what pushed
   the earlier results out before.

### After

Same machine, 3 workers:

| | twin fifties | B-17G |
| --- | --- | --- |
| a step of a drag that moves parts | 0.05 to 0.08 s | 0.09 to 0.17 s |
| the painted picture after letting go | 6.4 to 6.7 s (was 24.5) | 4.7 to 5.9 s (was 11.2) |
| a change of paint only (wear) | 0.9 to 1.6 s (was 24.5) | 2.8 to 3.5 s (was 11.2) |
| back to a value seen before | 0.1 s | 0.1 s |

### What your 10 to 20 seconds should become

The test machine is not your laptop, so as ratios:

- **Moving** costs the build and a compare, on one core: about 1/300 of
  what a change cost before on the guns. Your 10 to 20 s becomes well
  under a tenth of a second, plus one frame from the graphics card.
- **The painted picture** costs about 6% of the old time that cannot be
  shared out, plus the rest divided by the number of workers. With 3
  workers that measured 0.27 of before. Your laptop should get 8
  workers; if its slower cores count for half, that is about a fifth of
  before: **10 to 20 s becomes about 2 to 4 s**, with the window usable
  throughout.
- **Wear** and other paint-only changes: about a twentieth of before on
  the guns here; on yours roughly **half a second to a second**. On the
  B-17G less is saved (about a third of before here), because her paint
  itself is the cost.
- **Going back** to a value already painted: at once.

These are estimates from ratios. The numbers to tell me, if it does not
feel like this: the asset, the setting, and how long "Painting" stayed.

### What stays exactly as it was

The command line and saved links paint as before, on one thread, and
give the identical picture. The painter was not changed, only cut into
steps: a test paints sheets whole and in bands and compares the bytes,
and another holds what the window ends up with (sheet, second sheet,
every corner's place, and the picture) to the command line's, byte for
byte, for the twin fifties and the mug.

### Known limits

- Under a hangar light the shade on the floor does not follow a moved
  part until the paint arrives.
- A moved part is shown with the paint of where it was. Dust lies on
  what faced up then, not now. The painted picture puts it right.
- The first picture of an asset still takes one full painting (now on
  the side, with the shape shown meanwhile).
- The library's small pictures are still painted on the window's thread.

## Tests

`node lab.js test`: eleven groups. New: `live` (27 checks), 5 in `kit`
for the painter in steps, 4 in `app` for hidden programs.

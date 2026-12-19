// The lid: a shallow steel box over the lift-out tray, 3 mm bigger all round than the case, so that rain runs off the seam.
part('tool-chest-sonnet/lid', ({ paint, chest: C }) => box({
  size: [C.width + 2 * C.lid, C.top - C.case - 0.0003, C.depth + 2 * C.lid], base: [0, C.case + 0.0003, 0], bevel: 0.006, colour: colour(paint), material: 'painted steel',
}))

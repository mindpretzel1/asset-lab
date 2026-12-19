// The case: a steel carcass, drawer openings and all closed up into one block (the drawers' fronts are on it as
// separate pieces, with a seam between each).
part('tool-chest-sonnet/case', ({ paint, chest: C }) => box({
  size: [C.width, C.case - C.plinth, C.depth], base: [0, C.plinth, 0], bevel: 0.004, colour: colour(paint), material: 'painted steel',
}))

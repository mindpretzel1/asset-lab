// The three drawer fronts: steel plates 10 mm thick standing out of the case's face, a 4 mm seam between each.
part('tool-chest-sonnet/drawers', ({ paint, chest: C }) => join([0, 1, 2].map(i => box({
  size: [C.width - 0.026, 0.082, 0.010], at: [0, 0.0325 + C.plinth + 0.041 + i * 0.086, C.depth / 2 + 0.004], bevel: 0.002, colour: colour(paint), material: 'painted steel',
}))))

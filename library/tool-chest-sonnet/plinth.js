// The foot: a steel plinth inside the case's outline, so that the case does not sit on its own edges.
part('tool-chest-sonnet/plinth', ({ paint, chest: C }) => box({
  size: [C.width - 0.03, C.plinth, C.depth - 0.03], base: [0, 0, 0], bevel: 0.002, colour: tone(colour(paint), 0.8), material: 'painted steel',
}))

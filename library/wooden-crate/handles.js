// A rope handle at each end: a loop of half-inch manila hanging between the cleats, its ends through the end board.
part('wooden-crate/handles', ({ length, width, height }) => {
  const x = length / 2 - 0.019, span = width / 2 - 0.045 - 0.012, y = height * 0.66       // just inside the cleats, two thirds up
  const loop = end => rod({
    path: [[end * (x - 0.012), y, -span], [end * (x + 0.012), y, -span], [end * (x + 0.02), y - 0.05, -span * 0.5], [end * (x + 0.02), y - 0.05, span * 0.5], [end * (x + 0.012), y, span], [end * (x - 0.012), y, span]],
    bends: 2, radius: 0.006, sides: 7, colour: colour('#a8946a'), material: 'cloth',
  })
  return join(loop(-1), loop(1))
})

// The box itself: 3/4 inch boards. Bottom and lid run the full size; the long sides stand between them; the ends
// fit between the sides. Each face is two boards with a hair of daylight between them.
part('wooden-crate/boards', ({ length, width, height, wood }) => {
  const T = 0.019, CLEAT = 0.019, GAP = 0.0014                  // board thickness, cleat thickness, the gap between two boards
  const L = length - 2 * CLEAT                                    // the cleats stand outside the ends
  const tint = colour(wood), material = wood === '#4d5238' ? 'painted wood' : 'wood'
  const board = (size, at) => box({ size, at, bevel: 0.0015, colour: tint, material })
  const pair = (make) => [make(-1), make(1)]                      // two boards side by side
  const wall = height - 2 * T                                     // the sides stand between bottom and lid
  return join(
    pair(s => board([L, T, width / 2 - GAP / 2], [0, T / 2, s * (width / 4 + GAP / 4)])),                       // bottom
    pair(s => board([L, T, width / 2 - GAP / 2], [0, height - T / 2, s * (width / 4 + GAP / 4)])),              // lid
    [-1, 1].flatMap(side => pair(s => board([L, wall / 2 - GAP / 2, T], [0, T + wall / 2 + s * (wall / 4 + GAP / 4), side * (width / 2 - T / 2)]))),   // long sides
    [-1, 1].map(end => board([T, wall, width - 2 * T], [end * (L / 2 - T / 2), T + wall / 2, 0])),             // ends
  )
})

// The body: an open box of sheet steel with a rolled rim. One loft up the outside and over the rim, and one down
// the inside to the floor, sharing the rim's inner ring: one closed piece with a real wall.
part('tool-chest-opus/body', ({ chest, ring, tint, seed, paint }) => {
  const L = chest.length, D = chest.depth, H = chest.body, T = chest.wall, R = 0.006
  const outside = loft({
    rings: [ring(L - 0.006, D - 0.006, R - 0.003, 0), ring(L, D, R, 0.003), ring(L, D, R, H), ring(L - T * 0.5, D - T * 0.5, R, H + 0.002), ring(L - 2 * T, D - 2 * T, R - T, H)],
    ends: ['flat', 'open'], sharpRings: [1, 2], colour: tint(paint, seed), material: 'painted steel',
  })
  const inside = loft({
    rings: [ring(L - 2 * T, D - 2 * T, R - T, H), ring(L - 2 * T, D - 2 * T, R - T, 0.004)],
    ends: ['open', 'flat'], inside: true, colour: tint(paint, seed), material: 'painted steel',
  })
  return join(outside, inside)
})

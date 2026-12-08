// The seat: two rails and five slats across them, level, its front on the top rung of the short bars.
part('folding-chair/seat', ({ seat, width, finish }) => {
  const material = finish === '#6a4a2c' ? 'wood' : 'painted wood', tint = colour(finish)
  const railX = width / 2 - 0.011 - 0.022 - 0.022, SLAT = 0.012, front = 0.205, depth = 0.37
  const rail = s => box({ size: [0.022, 0.032, depth], at: [s * railX, seat - SLAT - 0.016, front - depth / 2], bevel: 0.002, colour: tint, material })
  const slat = i => box({ size: [2 * railX + 0.05, SLAT, 0.062], at: [0, seat - SLAT / 2, front - 0.031 - i * 0.076], bevel: 0.003, colour: tint, material })
  return join(rail(-1), rail(1), [0, 1, 2, 3, 4].map(slat))
})

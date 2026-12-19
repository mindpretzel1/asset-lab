// The lift-out tray: an open steel tray as long and deep as the inside, less a finger's room, hanging on two
// ledges at the ends, with a divider down its length that is also the handle it is lifted by.
part('tool-chest-opus/tray', ({ chest, ring, tint, seed, paint }) => {
  const T = chest.wall, L = chest.length - 2 * T - 0.006, D = chest.depth - 2 * T - 0.006, top = chest.body - 0.006, deep = 0.058, R = 0.004, t = 0.0015
  const col = tint(paint, seed)
  const outside = loft({ rings: [ring(L, D, R, top - deep), ring(L, D, R, top), ring(L - 2 * t, D - 2 * t, R - t, top)], ends: ['flat', 'open'], sharpRings: [1], colour: col, material: 'painted steel' })
  const inside = loft({ rings: [ring(L - 2 * t, D - 2 * t, R - t, top), ring(L - 2 * t, D - 2 * t, R - t, top - deep + 0.002)], ends: ['open', 'flat'], inside: true, colour: col, material: 'painted steel' })
  const divider = box({ size: [L - 0.010, 0.050 + deep - 0.004, 0.0025], base: [0, top - deep + 0.0015, 0], bevel: 0.001, colour: col, material: 'painted steel' })
  // the ledges it hangs on: angles spot-welded to the end walls, square to them, their backs in the wall
  const ledge = s => box({ size: [0.012, 0.006, D * 0.7], at: [s * (chest.length / 2 - T - 0.0055), top - deep - 0.0035, 0], colour: col, material: 'painted steel' })
  return { tray: join(outside, inside, divider), ledges: join(ledge(-1), ledge(1)) }
})

// Timber battens (4 x 2 in) laid flat under the pile, across the way the cans stand in rows, to keep the bottom tier off
// the wet floor: one under each joint between two cans and one at each end. Rough sawn pine.
part('jerry-cans-sonnet/dunnage', ({ wide, can: C }) => {
  const step = C.width + 0.009, depth = 2 * C.depth + 0.04
  return join(Array.from({ length: wide + 1 }, (_, i) => box({ size: [C.batten[0], C.batten[1], depth], at: [(i - wide / 2) * step, C.batten[1] / 2, -(C.depth + 0.012) / 2], bevel: 0.002, colour: colour('#8a7a5c'), material: 'wood' })))
})

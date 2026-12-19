// A double-ended spanner left on the lid: a flat steel bar with an open jaw at each end, lying where it was put down.
part('tool-chest-sonnet/spanner', ({ chest: C }) => {
  const jaw = x => box({ size: [0.034, 0.005, 0.03], at: [x, 0.0025, 0], bevel: 0.001, colour: colour('#6b6b6b'), material: 'steel' })
  return join(box({ size: [0.17, 0.005, 0.016], at: [0, 0.0025, 0], bevel: 0.001, colour: colour('#707070'), material: 'steel' }), jaw(-0.098), jaw(0.098))
    .turn({ y: 24 }).move([0.1, C.top - 0.0007, 0.05])
})

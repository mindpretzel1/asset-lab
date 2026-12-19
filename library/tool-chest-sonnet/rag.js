// A shop rag, folded and dropped on the lid: oily grey cotton.
part('tool-chest-sonnet/rag', ({ chest: C }) => box({
  size: [0.17, 0.016, 0.12], at: [0, 0.008, 0], bevel: 0.006, colour: colour('#6a665a'), material: 'cloth',
}).turn({ y: -14 }).move([-0.16, C.top - 0.0007, -0.04]))

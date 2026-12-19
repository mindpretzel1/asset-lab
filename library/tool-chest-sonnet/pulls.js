// The drawer pulls: a steel bar on two posts, one to each drawer, worn bright where the fingers go.
part('tool-chest-sonnet/pulls', ({ chest: C }) => join([0, 1, 2].map(i => {
  const y = 0.0325 + C.plinth + 0.041 + i * 0.086, front = C.depth / 2 + 0.009
  return join(
    [-0.05, 0.05].map(x => box({ size: [0.010, 0.012, 0.018], at: [x, y, front + 0.0075 - 0.0015], colour: colour('#6d6d6d'), material: 'steel' })),
    rod({ path: [[-0.051, y, front + 0.0165], [0.051, y, front + 0.0165]], radius: 0.0045, sides: 6, colour: colour('#7a7a7a'), material: 'steel' }))
})))

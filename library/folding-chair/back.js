// The back: two slats between the tops of the long bars, set into them.
part('folding-chair/back', ({ width, back, finish }) => {
  const material = finish === '#6a4a2c' ? 'wood' : 'painted wood', tint = colour(finish)
  const reach = width / 2 - 0.006                  // the slat ends stop inside the bars
  // the long bars lean back: a slat lower down sits further forward
  const slat = (y, tall) => box({ size: [2 * reach, tall, 0.014], at: [0, y, -0.215 + (back - y) * 0.549], bevel: 0.003, colour: tint, material }).turn({ x: -28 }, [0, y, -0.215 + (back - y) * 0.549])
  return join(slat(back - 0.045, 0.07), slat(back - 0.16, 0.05))
})

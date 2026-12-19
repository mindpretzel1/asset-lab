// The wall plate: a steel plate with four bolts through its corners (heads standing 4 mm proud).
part('pa-speaker-sonnet/plate', ({ pa: P }) => {
  const [w, h, t] = P.plate
  const bolt = (x, y) => box({ size: [0.014, 0.014, 0.006], at: [x, y, t + 0.0015], bevel: 0.002, colour: colour('#5d5f5c'), material: 'steel' })
  return join(
    box({ size: [w, h, t], base: [0, 0, t / 2], bevel: 0.0015, colour: colour('#3c4040'), material: 'painted steel' }),
    [-1, 1].flatMap(sx => [0.035, h - 0.035].map(y => bolt(sx * (w / 2 - 0.03), y))))
})

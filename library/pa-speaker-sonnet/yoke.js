// The yoke: a flat steel strap bent into a U that stands on the swivel post and holds the horn by a pin in each arm.
part('pa-speaker-sonnet/yoke', ({ pa: P }) => {
  const low = P.arm + 0.0585 + 0.0005, high = P.axis, half = 0.126, tint = colour('#3c4040')
  const pin = s => rod({ path: [[s * (half + 0.0015), high, P.post], [s * 0.0805, high, P.post]], radius: 0.007, sides: 6, colour: colour('#6d6d6d'), material: 'steel' })
  return join(
    rod({ path: [[-half, high, P.post], [-half, low + 0.002, P.post], [half, low + 0.002, P.post], [half, high, P.post]], bends: 2, section: [0.026, 0.004], across: [0, 0, 1], colour: tint, material: 'painted steel' }),
    pin(-1), pin(1))
})

// The arm: a flat steel bar standing on edge out of the plate, a round strut from low on the plate to the arm's end, and
// the swivel post the yoke turns on.
part('pa-speaker-sonnet/arm', ({ pa: P }) => {
  const t = P.plate[2], tint = colour('#3c4040')
  return join(
    box({ size: [0.008, 0.045, P.post + 0.03 - t], base: [0, P.arm - 0.0225, (t + P.post + 0.03) / 2 - 0.001], bevel: 0.001, colour: tint, material: 'painted steel' }),
    rod({ path: [[0, 0.05, t - 0.002], [0, P.arm - 0.012, P.post - 0.02]], radius: 0.007, sides: 6, colour: tint, material: 'painted steel' }),
    lathe({ profile: [[0, P.arm + 0.02], [0.013, P.arm + 0.02], [0.013, P.arm + 0.0585], [0, P.arm + 0.0585]], sides: 10, at: [0, 0, P.post], colour: colour('#6d6d6d'), material: 'steel' }))
})

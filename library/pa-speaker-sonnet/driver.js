// The driver unit on the horn's back: a dark steel can with a domed cap, and a terminal box on its side.
part('pa-speaker-sonnet/driver', ({ pa: P }) => join(
  lathe({ profile: [[0, 0], [0.03, 0.002], [0.055, 0.012], [0.066, 0.035], [0.068, 0.065], [0.069, 0.1], [0, 0.1]], sides: 20, bevel: 0.001, colour: colour('#2c302d'), material: 'painted steel' }).turn({ x: 90 }).move([0, P.axis, P.post - P.pivot]),
  box({ size: [0.03, 0.026, 0.034], at: [0, P.axis - 0.073, P.post - P.pivot + 0.055], bevel: 0.002, colour: colour('#2c302d'), material: 'painted steel' })))

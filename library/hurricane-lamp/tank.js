// The tank (the "fount"): a squat drum crimped to its base, a sloping shoulder, and the filler cap on the shoulder.
part('hurricane-lamp/tank', ({ finish }) => {
  const material = finish === '#8c8c8c' ? 'steel' : 'painted steel', tint = colour(finish)
  const tank = lathe({
    profile: [
      [0, 0.004],                                  // the bottom is dished up: it stands on its rim
      [0.086, 0.004],
      [0.090, 0],
      [0.0985, 0],                                 // 7 3/4 in across the base
      [0.0985, 0.008],
      [0.095, 0.011],                              // the crimp where the base is rolled on
      [0.097, 0.016],
      [0.097, 0.048],
      [0.040, 0.074],                              // the shoulder, up to the burner
      [0, 0.074],
    ],
    sides: 20, bevel: 0.0015, colour: tint, material,
  })
  // the filler cap stands on the shoulder, toward the front
  const cap = lathe({ profile: [[0.013, 0.058], [0.013, 0.072], [0.0145, 0.073], [0.0145, 0.078], [0.011, 0.080], [0, 0.080]], sides: 12, bevel: 0.0008, at: [0, 0, 0.066], colour: tint, material })
  return join(tank, cap)
})

// How the guns are carried. Front: an Edgewater recoil adapter screwed on in place of the gun's own front trunnion,
// a spring housing round the root of the jacket with a trunnion pin either side; it slides into the front
// trunnion of the turret. Rear: a trunnion slide on each side plate, which fits the turret's rear supports.
// That they are there is from the turret's manual; their shapes are read from one photograph.
part('twin-fifties/adapters', ({ spacing, forward, steel }) => {
  const dark = { colour: colour(steel), material: 'parkerized' }
  const one = s => {
    const x = s * spacing / 2
    // in section, [radius, along the gun]: a closed loop that clears the jacket by half a millimetre
    const housing = lathe({ profile: [[0.0245, 0], [0.046, 0], [0.046, 0.012], [0.041, 0.016], [0.041, 0.072], [0.036, 0.08], [0.0245, 0.08], [0.0245, 0]], sides: 12, open: true, ...dark }).turn({ x: 90 }).move([x, 0, forward + 0.002])
    const pins = [-1, 1].map(d => rod({ path: [[x + d * 0.034, 0, forward + 0.044], [x + d * 0.06, 0, forward + 0.044]], radius: 0.011, sides: 10, ...dark }))
    return join(housing, pins)
  }
  return join(one(-1), one(1))
})

part('twin-fifties/trunnion slides', ({ spacing, forward, width, back, steel }) => {
  const dark = { colour: colour(steel), material: 'parkerized' }
  return join([-1, 1].flatMap(s => [-1, 1].map(d => box({ size: [0.012, 0.03, 0.07], at: [s * spacing / 2 + d * (width / 2 + 0.005), -0.06, forward + back + 0.06], bevel: 0.002, ...dark }))))
})

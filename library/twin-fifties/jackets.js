// The barrel jackets: a thin steel tube round each barrel, pierced so that air cools it, with the front barrel
// bearing in its end. Wartime guns have round holes; the 1942 manual's photographs still show long slots.
// The pattern here (six to a ring, 16 rings, 16 mm holes) is read from one photograph of a turret gun, not from a
// drawing: only "3 5/8 in from the end to the first ring" has a number, and that from two owners' rulers.
part('twin-fifties/jackets', ({ spacing, forward, jacket, steel }) => {
  const dark = { colour: colour(steel), material: 'parkerized' }, root = 0.004       // the jacket screws this far into the trunnion block
  const length = jacket + root, first = 0.1 + root, last = length - 0.092
  const tube = pierced({ radius: 0.024, thick: 0.002, length, holes: { across: 0.016, round: 6, rings: 16, from: first, pitch: (last - first) / 15 }, ...dark })
  // the bearing: a plug in the end of the jacket that the barrel slides in when it recoils
  const bearing = lathe({ profile: [[0, 0], [0.0218, 0], [0.0218, 0.012], [0.017, 0.018], [0, 0.018]], sides: 12, ...dark }).move([0, length - 0.012, 0])
  const one = join(tube, bearing).turn({ x: 90 })
  return join([-1, 1].map(s => one.move([s * spacing / 2, 0, forward - root])))
})

// The barrels: 36 in, of which the last 15 mm stands out of the bearing.
part('twin-fifties/barrels', ({ spacing, forward, jacket, steel }) => {
  const dark = { colour: colour(steel), material: 'parkerized' }
  const one = s => {
    const x = s * spacing / 2
    return join(
      rod({ path: [[x, 0, forward - 0.02], [x, 0, forward + jacket - 0.006]], radius: 0.0165, sides: 12, ...dark }),
      rod({ path: [[x, 0, forward + jacket - 0.004], [x, 0, forward + jacket + 0.015]], radius: 0.0125, sides: 12, ...dark }),
      disc({ at: [x, 0, forward + jacket + 0.0153], radius: 0.0065, sides: 12, facing: [0, 0, 1], colour: colour('#050505') }),     // the bore
    )
  }
  return join(one(-1), one(1))
})

// The retracting slides: how each gun is charged. A slide in a bracket low on the inboard side plate, in the rear
// set of holes, with a lever. In the turret the lever's wooden grip is taken off and a cable bolted on in its
// place; the cable runs forward over pulleys to a handle by the gunner's foot.
part('twin-fifties/retracting slides', ({ spacing, forward, width, back, steel }) => {
  const dark = { colour: colour(steel), material: 'parkerized' }, bright = { colour: colour('#6b6e70'), material: 'steel' }
  const one = s => {
    const x = s * spacing / 2 - s * width / 2, z = d => forward + back + d, in_ = d => x - s * d          // in_(d): d metres inboard of the side plate
    const bracket = box({ size: [0.008, 0.032, 0.3], at: [in_(0.0035), -0.055, z(0.2)], bevel: 0.002, ...dark })
    const slide = box({ size: [0.007, 0.014, 0.22], at: [in_(0.0105), -0.055, z(0.22)], bevel: 0.002, ...bright })
    const lever = rod({ path: [[in_(0.012), -0.055, z(0.3)], [in_(0.027), -0.035, z(0.32)]], radius: 0.005, sides: 8, ...dark })
    const bolt = ball({ at: [in_(0.027), -0.035, z(0.32)], radius: 0.007, sides: 8, rings: 4, ...bright })       // where the charging cable is made fast
    return join(bracket, slide, lever, bolt)
  }
  return join(one(-1), one(1))
})

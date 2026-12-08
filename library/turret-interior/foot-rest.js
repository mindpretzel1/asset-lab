// What the gunner's feet and free hands find either side of the round window. Left foot: the range pedal of the
// sight (press to close the reticle on a target's wing tips). Right foot: a plain rest, with the interphone
// switch just in front of it. Below each, the handle of a gun's charging cable.
// Which is which, and that they are there, is from the manuals; sizes and exact places are read from photographs.
// how far forward the inside of the shell is at a point (x, y): the feet of the brackets reach it
const shellAt = (radius, wall) => (x, y) => Math.sqrt((radius - wall) ** 2 - x ** 2 - y ** 2)

part('turret-interior/range pedal', ({ castings, radius, wall }) => {
  const toShell = shellAt(radius, wall)
  const cast = { colour: colour(castings), material: 'painted aluminium' }, x = -0.245, y = 0.095, z = 0.4
  const plate = box({ size: [0.078, 0.118, 0.01], at: [0, 0, 0], bevel: 0.003, colour: colour('#3a3c3d'), material: 'steel' })
  const treads = [-0.04, -0.02, 0, 0.02, 0.04].map(v => box({ size: [0.07, 0.006, 0.004], at: [0, v, -0.007], bevel: 0.001, colour: colour('#1a1a1a'), material: 'rubber' }))
  const pedal = join(plate, treads).turn({ x: 14 }).move([x, y, z])
  // its hinge at the heel, the arm that carries it from the shell beside the window ring, and the rod to the sight
  const hinge = rod({ path: [[x - 0.045, y - 0.06, z - 0.012], [x + 0.045, y - 0.06, z - 0.012]], radius: 0.006, sides: 8, ...cast })
  const arm = rod({ path: [[x, y, z + 0.002], [x, y, toShell(x, y) + 0.004]], radius: 0.012, sides: 10, ...cast })
  const strut = rod({ path: [[x, y - 0.06, z - 0.012], [x, y, z + 0.05]], radius: 0.006, sides: 8, ...cast })
  const link = rod({ path: [[x + 0.02, y + 0.05, z + 0.01], [-0.2, 0.11, 0.37], [-0.15, 0.1, 0.33]], radius: 0.004, sides: 6, bends: 1, colour: colour('#5a5d5f'), material: 'steel' })
  return join(pedal, hinge, arm, strut, link)
})

part('turret-interior/foot rest', ({ castings, radius, wall }) => {
  const toShell = shellAt(radius, wall)
  const cast = { colour: colour(castings), material: 'painted aluminium' }, x = 0.25, y = 0.095, z = 0.4
  const plate = box({ size: [0.095, 0.11, 0.008], at: [0, 0, 0], bevel: 0.003, colour: colour('#3a3c3d'), material: 'steel' })
  const heel = box({ size: [0.095, 0.014, 0.034], at: [0, -0.058, -0.014], bevel: 0.003, colour: colour('#3a3c3d'), material: 'steel' })      // the ledge the heel hooks on
  const pad = box({ size: [0.08, 0.09, 0.004], at: [0, 0.004, -0.006], bevel: 0.001, colour: colour('#1a1a1a'), material: 'rubber' })
  const rest = join(plate, heel, pad).turn({ x: 14 }).move([x, y, z])
  const arm = rod({ path: [[x, y, z + 0.002], [x, y, toShell(x, y) + 0.004]], radius: 0.012, sides: 10, ...cast })
  // the interphone switch: a button in a small box at the top of the rest, where the toe can press it
  const talk = join(box({ size: [0.04, 0.03, 0.03], at: [x, y + 0.064, z + 0.022], bevel: 0.004, colour: colour('#141517'), material: 'painted aluminium' }),
    lathe({ profile: [[0, 0], [0.009, 0], [0.009, 0.008], [0, 0.008]], sides: 10, colour: colour('#6e1c14') }).turn({ x: -90 }).move([x, y + 0.064, z + 0.007]))
  return join(rest, arm, talk)
})

// A charging handle hangs on its cable below each foot. Pull, and the cable (over two sets of pulleys) draws back
// the retracting slide on the inboard side of that gun.
part('turret-interior/charging handles', ({ radius, wall }) => {
  const toShell = shellAt(radius, wall)
  const steel = { colour: colour('#5a5d5f'), material: 'steel' }
  const one = side => {
    const x = side * 0.262, y = -0.135, z = 0.345
    const bar = rod({ path: [[x - 0.045, y, z], [x + 0.045, y, z]], radius: 0.011, sides: 10, colour: colour('#1b1a19'), material: 'rubber' })
    const eye = rod({ path: [[x, y, z], [x, y + 0.012, z + 0.022]], radius: 0.005, sides: 6, ...steel })
    // the cable: up to a pulley on the shell beside the window, then back along the gun to the slide
    const pulley = [side * 0.292, -0.118, toShell(0.292, 0.118) - 0.03]
    const up = rod({ path: [[x, y + 0.012, z + 0.022], pulley], radius: 0.0018, sides: 5, ...steel })
    const back = rod({ path: [pulley, [side * 0.302, -0.04, 0.2], [side * 0.297, -0.035, 0.014]], radius: 0.0018, sides: 5, ...steel })   // to the bolt of the slide's lever
    const wheel = lathe({ profile: [[0, -0.005], [0.016, -0.005], [0.013, 0], [0.016, 0.005], [0, 0.005]], sides: 12, ...steel }).turn({ z: 90 }).move(pulley)
    const bracket = rod({ path: [pulley, [pulley[0], pulley[1], toShell(pulley[0], pulley[1]) + 0.004]], radius: 0.006, sides: 6, ...steel })
    return join(bar, eye, up, back, wheel, bracket)
  }
  return join(one(-1), one(1))
})

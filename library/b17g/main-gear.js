// The landing gear. Each main wheel is on one leg that swings up and forward into its inboard nacelle, leaving
// part of the tyre showing; the tail wheel swings up into the hull.
part('b17g/main gear', ({ landing, detail, gear }) => {
  if (!detail && gear < 1) return join()
  const m = landing.main, sides = [8, 12, 28][detail], steel = colour('#8e9194'), black = colour('#1d1d1e')
  const one = side => {
    const top = [side * m.leg, m.trunnion[1], -m.trunnion[0]], axle = [side * m.leg, landing.ground + m.radius, -m.station], hub = [side * landing.track / 2, axle[1], axle[2]]
    const leg = rod({ path: [top, axle], radius: 0.085, sides: [4, 6, 14][detail], colour: steel, material: 'steel' })
    // a long way off, a wheel is a plain disc on its leg
    if (!detail) return join(leg, lathe({ profile: [[0, -0.2], [m.radius, -0.2], [m.radius, 0.2], [0, 0.2]], sides, colour: black, material: 'rubber' }).turn({ z: 90 }).move(hub))
    const stub = rod({ path: [axle, v3add(hub, [side * 0.1, 0, 0])], radius: 0.05, sides: 6, colour: steel, material: 'steel' })
    // the tyre, 56 in across and 19 in wide, turned onto its axle
    const tyre = lathe({ profile: [[0.28, -0.16], [0.45, -0.235], [0.62, -0.22], [0.7, -0.1], [m.radius, 0], [0.7, 0.1], [0.62, 0.22], [0.45, 0.235], [0.28, 0.16]], sides, colour: black, material: 'rubber' }).turn({ z: 90 }).move(hub)
    const wheel = lathe({ profile: [[0, -0.14], [0.29, -0.14], [0.29, 0.14], [0, 0.14]], sides, colour: steel, material: 'painted aluminium' }).turn({ z: 90 }).move(hub)
    return join(leg, stub, tyre, wheel).turn({ x: -m.swing * (1 - gear) }, top)
  }
  return join(one(1), one(-1))
})

part('b17g/tail wheel', ({ hull, landing, detail, gear }) => {
  if (!detail && gear < 1) return join()
  const t = landing.tail, sides = [8, 10, 20][detail], top = [0, t.pivot[1], -t.pivot[0]], axle = [0, t.axle, -t.station]
  const fork = (detail ? [-0.1, 0.1] : [0]).map(x => rod({ path: [v3add(top, [x, 0, 0]), v3add(axle, [x, 0, 0])], radius: 0.035, sides: detail ? 6 : 4, colour: colour('#8e9194'), material: 'steel' }))
  const tyre = lathe({ profile: detail ? [[0, -0.09], [0.24, -0.1], [0.31, -0.06], [t.radius, 0], [0.31, 0.06], [0.24, 0.1], [0, 0.09]] : [[0, -0.08], [t.radius, -0.08], [t.radius, 0.08], [0, 0.08]], sides, colour: colour('#1d1d1e'), material: 'rubber' }).turn({ z: 90 }).move(axle)
  // what it hangs from: the pivot's cross tube, on a post that stands on the hull's bottom frame
  const mount = detail ? [rod({ path: [v3add(top, [-0.15, 0, 0]), v3add(top, [0.15, 0, 0])], radius: 0.04, sides: 6, colour: colour('#8e9194'), material: 'steel' }),
    rod({ path: [top, [0, hull.belly(t.pivot[0]) - 0.03, -t.pivot[0]]], radius: 0.03, sides: 6, colour: colour('#8e9194'), material: 'steel' })] : []
  return join(mount, join(fork, tyre).turn({ x: t.swing * (1 - gear) }, top))
})

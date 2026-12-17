// The landing gear. Each main wheel is on one leg that swings up and forward into its inboard nacelle, leaving
// part of the tyre showing; the tail wheel swings up into the hull. A main leg is an oleo: a cylinder with a
// thinner, bright piston below it that carries the axle, and a pair of torque links behind them that keep the
// wheel pointing ahead. The struts that brace and fold the leg are not built.
part('b17g/main gear', ({ landing, detail, gear }) => {
  if (!detail && gear < 1) return join()
  const m = landing.main, sides = [8, 12, 28][detail], steel = colour('#8e9194'), black = colour('#1d1d1e')
  const one = side => {
    const top = [side * m.leg, m.trunnion[1], -m.trunnion[0]], axle = [side * m.leg, landing.ground + m.radius, -m.station], hub = [side * landing.track / 2, axle[1], axle[2]]
    const whole = rod({ path: [top, axle], radius: 0.085, sides: [4, 6, 14][detail], colour: steel, material: 'steel' })
    // a long way off, a wheel is a plain disc on its leg
    if (!detail) return join(whole, lathe({ profile: [[0, -0.2], [m.radius, -0.2], [m.radius, 0.2], [0, 0.2]], sides, colour: black, material: 'rubber' }).turn({ z: 90 }).move(hub))
    // the hero's leg: the cylinder down to 60% of the way, the piston from just inside it to the axle
    const down = t => v3lerp(top, axle, t), behind = (p, by) => v3add(p, [0, 0, -by])
    const cylinder = rod({ path: [top, down(0.6)], radius: 0.085, sides: 14, colour: steel, material: 'steel' })
    const piston = rod({ path: [down(0.57), axle], radius: 0.058, sides: 12, colour: colour('#c9ccd0'), material: 'steel' })
    // the torque links: from a lug on the cylinder's foot, back to their knee, and down to a lug at the axle
    const links = rod({ path: [behind(down(0.56), 0.06), behind(down(0.76), 0.24), behind(down(0.97), 0.03)], radius: 0.02, sides: 5, colour: steel, material: 'steel' })
    const leg = detail < 2 ? whole : join(cylinder, piston, links)
    const stub = rod({ path: [axle, v3add(hub, [side * 0.1, 0, 0])], radius: 0.05, sides: 6, colour: steel, material: 'steel' })
    // the tyre, 56 in across and 19 in wide, turned onto its axle
    const tyre = lathe({ profile: [[0.28, -0.16], [0.45, -0.235], [0.62, -0.22], [0.7, -0.1], [m.radius, 0], [0.7, 0.1], [0.62, 0.22], [0.45, 0.235], [0.28, 0.16]], sides, colour: black, material: 'rubber' }).turn({ z: 90 }).move(hub)
    const wheel = lathe({ profile: [[0, -0.14], [0.29, -0.14], [0.29, 0.14], [0, 0.14]], sides, colour: steel, material: 'painted aluminium' }).turn({ z: 90 }).move(hub)
    return join(leg, stub, tyre, wheel).turn({ x: -m.swing * (1 - gear) }, top)
  }
  return join(one(1), one(-1))
})

// The tail wheel: an oleo strut hung from the bulkhead ahead of its well, with a fork below the belly that
// castors about the strut's own line; the whole swings up and back into the hull.
part('b17g/tail wheel', ({ hull, landing, detail, gear, tailWheelTurn }) => {
  if (!detail && gear < 1) return join()
  const t = landing.tail, sides = [8, 8, 20][detail], steel = colour('#8e9194'), top = [0, t.pivot[1], -t.pivot[0]], axle = [0, t.axle, -t.station]
  const tube = (from, to, radius) => rod({ path: [from, to], radius, sides: detail ? 6 : 4, colour: steel, material: 'steel' })
  // the tyre, with the ends of its axle drawn into its own outline: they end inside the fork's legs
  const tyre = lathe({ profile: detail > 1 ? [[0, -0.14], [0.03, -0.14], [0.03, -0.09], [0.24, -0.1], [0.31, -0.06], [t.radius, 0], [0.31, 0.06], [0.24, 0.1], [0.03, 0.09], [0.03, 0.14], [0, 0.14]] : detail ? [[0, -0.14], [0.03, -0.14], [0.03, -0.09], [0.3, -0.09], [t.radius, 0], [0.3, 0.09], [0.03, 0.09], [0.03, 0.14], [0, 0.14]] : [[0, -0.08], [t.radius, -0.08], [t.radius, 0.08], [0, 0.08]], sides, colour: colour('#1d1d1e'), material: 'rubber' }).turn({ z: 90 }).move(axle)
  // a long way off: one leg and the wheel
  if (!detail) return join(tube(top, axle, 0.035), tyre)
  // the strut's foot is just above the tyre, in the well; the fork's crown is there, and the strut ends below it
  const foot = landing.tail.foot, strut = tube(top, v3lerp(top, axle, 0.44), 0.045)
  // the crown is in two halves that each start inside the strut: one bar through it would show on both sides
  const fork = join([-1, 1].map(x => tube(v3add(foot, [-x * 0.01, 0, 0]), v3add(foot, [x * 0.175, 0, 0]), 0.035)), [-0.145, 0.145].map(x => tube(v3add(foot, [x, 0, 0]), v3add(axle, [x, -0.03, 0]), 0.03)), tyre)
  // what it hangs from: the pivot's cross tube, on an arm from the bulkhead at the front of the well
  const well = hull.openings.find(o => o.name === 'tail wheel well')
  const mount = [tube(v3add(top, [-0.15, 0, 0]), v3add(top, [0.15, 0, 0]), 0.04), tube(top, [0, t.pivot[1], -(well.from + 0.01)], 0.03)]
  // three parts: what is bolted to the hull, the strut that swings up, and the fork that castors on the strut
  const up = { x: t.swing * (1 - gear) }
  return { 'tail wheel mount': join(mount), 'tail wheel strut': strut.turn(up, top), 'tail wheel': fork.turnAbout(axle, foot, -tailWheelTurn).turn(up, top) }
})

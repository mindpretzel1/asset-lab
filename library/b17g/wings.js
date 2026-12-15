// The wings. Each is one skin from inside the hull to the tip: a full section where nothing moves, a section
// with a recess under its trailing edge where the split flap lies, and a section that stops at the hinge line
// where the aileron is, in a hollow the aileron's round nose turns in. The left wing is the right one mirrored.
part('b17g/wings', ({ wing, detail }) => {
  const points = [3, 5, 12][detail], [flap0, flap1] = wing.flaps, [ail0, ail1] = wing.ailerons, tip = wing.span
  const cove = u => 1 - wing.flapChord / wing.at(u).chord
  // spanwise stations: the ribs that matter at every level, and more between them for the hero
  const between = (a, b, n) => Array.from({ length: n + 1 }, (v, k) => a + (b - a) * k / n)
  const rings = detail === 0
    ? [wing.root, 8.7, tip - 1.0, tip - 0.3, tip].map(u => wing.ring(u, { points }))
    : [
      ...between(wing.root, flap1, [0, 3, 10][detail]).map(u => wing.ring(u, { points, hollow: true, cove: cove(u) })),
      wing.ring(flap1, { points, hollow: true }), wing.ring(ail0, { points, hollow: true }),
      ...between(ail0, ail1, [0, 2, 8][detail]).map(u => wing.ring(u, { points, hollow: true, to: wing.aileronHinge(u) })),
      ...[ail1, tip - 0.6, tip - 0.3, tip - 0.1, tip].map(u => wing.ring(u, { points, hollow: true })),
    ]
  // three hinge arms carry each aileron
  const arms = detail < 2 ? [] : [9.4, 11.84, 14.3].map(u => rod({ path: wing.arm(u, wing.aileronHinge(u)), radius: 0.012, sides: 5, colour: colour('#8e9194'), material: 'steel' }))
  const right = join(loft({ rings, colour: colour('#b3b7bb'), material: 'aluminium' }), arms)
  return join(right, right.mirror('x'))
})

// The split flaps: plates under the trailing edge, from the hull to the outer wing. Each is one stiff plate on a
// straight hinge along its front edge.
part('b17g/flaps', ({ wing, detail, flaps }) => {
  if (!detail) return join()
  const [from, to] = wing.flaps, n = [0, 2, 8][detail], cove = u => 1 - wing.flapChord / wing.at(u).chord
  const stations = Array.from({ length: n + 1 }, (v, k) => from + (to - from) * k / n)
  const up = loft({ rings: stations.map(u => wing.flap(u, { from: cove(u) })), colour: colour('#a9adb1'), material: 'aluminium' })
  const right = up.turnAbout(wing.flapHinge(from), wing.flapHinge(to), -flaps)
  return { 'right flap': right, 'left flap': right.mirror('x') }
})

// The ailerons: fabric over a metal frame, doped silver. The wheel turned right lifts the right one. Each turns
// about its hinge line, which is swept and tilted with the wing.
part('b17g/ailerons', ({ wing, detail, ailerons }) => {
  if (!detail) return join()
  const [from, to] = wing.ailerons, n = [0, 2, 8][detail], points = [0, 2, 4][detail]
  const stations = Array.from({ length: n + 1 }, (v, k) => from + 0.01 + (to - from - 0.02) * k / n)
  const level = loft({ rings: stations.map(u => wing.hinged(u, { from: wing.aileronHinge(u), points })), colour: colour('#a3a6a8'), material: 'paint' })
  const hinge = [from, to].map(u => wing.point(u, wing.aileronHinge(u)))
  return { 'right aileron': level.turnAbout(hinge[0], hinge[1], ailerons), 'left aileron': level.turnAbout(hinge[0], hinge[1], -ailerons).mirror('x') }
})

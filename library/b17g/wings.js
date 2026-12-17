// The wings. Each is a skin from inside the hull to the tip: a full section where nothing moves, a section with
// a recess under its trailing edge where the split flap lies, and a section that stops at the hinge line where
// the aileron is, in a hollow the aileron's round nose turns in. The left wing is the right one mirrored.
// Each wing is in three lengths that a game can shoot away: the inner wing with the nacelles (`wings`), the
// outer wing from the flap's end, and the tip beyond the aileron. Each length is closed at both ends and stands
// half a millimetre from the next: sharing a rib's corners they would be one piece that is not closed, and the
// checks would no longer know the wing's inside. A long way off the wing is one piece.
part('b17g/wings', ({ wing, detail }) => {
  const points = [3, 5, 12][detail], [flap0, flap1] = wing.flaps, [ail0, ail1] = wing.ailerons, tip = wing.span
  const cove = u => 1 - wing.flapChord / wing.at(u).chord
  // spanwise stations: the ribs that matter at every level, and more between them for the hero
  const between = (a, b, n) => Array.from({ length: n + 1 }, (v, k) => a + (b - a) * k / n)
  const skin = rings => loft({ rings, colour: colour('#b3b7bb'), material: 'aluminium' })
  if (detail === 0) { const whole = skin([wing.root, 8.7, tip - 1.0, tip - 0.3, tip].map(u => wing.ring(u, { points }))); return join(whole, whole.mirror('x')) }
  const GAP = 0.0005, full = u => wing.ring(u, { points, hollow: true })
  const inner = skin([...between(wing.root, flap1, [0, 3, 10][detail]).map(u => wing.ring(u, { points, hollow: true, cove: cove(u) })), full(flap1)])
  const outerRings = [full(flap1 + GAP), full(ail0), ...between(ail0, ail1, [0, 2, 8][detail]).map(u => wing.ring(u, { points, hollow: true, to: wing.aileronHinge(u) })), full(ail1)]
  // the tip's round end: one rib fewer on the middle version, which pays for the rib at the joint
  const tipRings = [ail1 + GAP, ...(detail === 1 ? [tip - 0.6, tip - 0.25, tip] : [tip - 0.6, tip - 0.3, tip - 0.1, tip])].map(full)
  // three hinge arms carry each aileron
  const arms = detail < 2 ? [] : [9.4, 11.84, 14.3].map(u => rod({ path: wing.arm(u, wing.aileronHinge(u)), radius: 0.012, sides: 5, colour: colour('#8e9194'), material: 'steel' }))
  // the middle version keeps the tip on the outer wing: it has no triangles to spare for the rib between them
  if (detail === 1) { const outer = skin([...outerRings, ...tipRings.slice(1)]); return { wings: join(inner, inner.mirror('x')), 'right outer wing': outer, 'left outer wing': outer.mirror('x') } }
  const outer = join(skin(outerRings), arms), end = skin(tipRings)
  // The position lamps: a small lens of coloured glass above and below each tip, red on the left and green on the
  // right, each standing a centimetre out of the skin. They go with the tip when it is shot away.
  const lens = (side, tint) => ball({ at: wing.point(wing.lamp[0], wing.lamp[1], side), radii: [0.02, 0.012, 0.045], sides: 8, rings: 4, colour: colour(tint), material: 'paint' })
  const lamps = tint => join(lens(1, tint), lens(-1, tint))
  return { wings: join(inner, inner.mirror('x')), 'right outer wing': outer, 'left outer wing': outer.mirror('x'), 'right wing tip': end, 'left wing tip': end.mirror('x'), 'right wing tip lamp': lamps('#0b6e46'), 'left wing tip lamp': lamps('#8f120c').mirror('x') }
})

// The split flaps: plates under the trailing edge, from the hull to the outer wing. Each is one stiff plate on a
// straight hinge along its front edge.
part('b17g/flaps', ({ wing, detail, flaps }) => {
  if (!detail) return join()
  const [from, to] = wing.flaps, n = [0, 2, 8][detail], cove = u => 1 - wing.flapChord / wing.at(u).chord
  // The plate stops 56 mm short of the outer wing: its hinge is swept, so lowered it swings 51 mm outboard, and
  // would go into the outer wing's end rib.
  const END = 0.056, stations = Array.from({ length: n + 1 }, (v, k) => from + (to - END - from) * k / n)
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

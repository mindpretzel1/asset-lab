// The tailplane: two halves, each from inside the hull to its tip, stopping at the elevator's hinge line in a
// hollow the elevator's nose turns in.
part('b17g/tailplane', ({ tailplane, detail }) => {
  const points = [2, 4, 8][detail], [from, to] = tailplane.elevators, tip = tailplane.span
  const between = (a, b, n) => Array.from({ length: n + 1 }, (v, k) => a + (b - a) * k / n)
  const cut = u => ({ points, hollow: true, to: tailplane.elevatorHinge(u) })
  const rings = detail === 0
    ? [tailplane.root, tip - 0.6, tip].map(u => tailplane.ring(u, { points }))
    : [tailplane.ring(tailplane.root, cut(tailplane.root)), ...between(from, to, [0, 2, 6][detail]).map(u => tailplane.ring(u, cut(u))), ...[to, tip - 0.25, tip - 0.08, tip].map(u => tailplane.ring(u, { points, hollow: true }))]
  // three hinge arms carry each elevator
  const arms = detail < 2 ? [] : [0.9, 3.3, 5.7].map(u => rod({ path: tailplane.arm(u, tailplane.elevatorHinge(u)), radius: 0.012, sides: 5, colour: colour('#8e9194'), material: 'steel' }))
  const right = join(loft({ rings, colour: colour('#b3b7bb'), material: 'aluminium' }), arms)
  return join(right, right.mirror('x'))
})

// The elevators: fabric covered. The column pulled back lifts them. The two are on one tube across the hull,
// and turn as one about it.
part('b17g/elevators', ({ tailplane, detail, elevators }) => {
  if (!detail) return join()
  const [from, to] = tailplane.elevators, n = [0, 2, 6][detail], points = [0, 2, 4][detail]
  const stations = Array.from({ length: n + 1 }, (v, k) => from + 0.01 + (to - from - 0.02) * k / n)
  const right = loft({ rings: stations.map(u => tailplane.hinged(u, { from: tailplane.elevatorHinge(u), points })), colour: colour('#a3a6a8'), material: 'paint' })
  const up = shape => shape.turn({ x: elevators }, tailplane.point(0, tailplane.elevatorHinge(0)))
  return { 'right elevator': up(right), 'left elevator': up(right.mirror('x')) }
})

// The fin, from inside the hull to its round top, stopping at the rudder's hinge line in a hollow for its nose.
part('b17g/fin', ({ fin, detail }) => {
  const points = [2, 4, 8][detail], [from, to] = fin.rudder
  const between = (a, b, n) => Array.from({ length: n + 1 }, (v, k) => a + (b - a) * k / n)
  const cut = u => ({ points, hollow: true, to: fin.rudderHinge(u) })
  const rings = detail === 0
    ? [fin.foot, 2.0, 3.6, 4.4, fin.top].map(u => fin.ring(u, { points }))
    : [fin.ring(fin.foot, cut(from)), ...between(from, to, [0, 4, 10][detail]).map(u => fin.ring(u, cut(u))), ...[to, 4.45, 4.58, 4.66, fin.top].map(u => fin.ring(u, { points, hollow: true }))]
  // three hinge arms carry the rudder
  const arms = detail < 2 ? [] : [1.3, 2.6, 3.9].map(u => rod({ path: fin.arm(u, fin.rudderHinge(u)), radius: 0.012, sides: 5, colour: colour('#8e9194'), material: 'steel' }))
  const skin = rings => loft({ rings, colour: colour('#b3b7bb'), material: 'aluminium' })
  if (detail < 2) return join(skin(rings), arms)
  // the hero's fin is in two lengths, so that its top above the rudder can be shot away. They stand half a
  // millimetre apart, each closed (see the wings)
  const cap = rings.length - 5
  return { fin: join(skin(rings.slice(0, cap + 1)), arms), 'fin top': skin([fin.ring(to + 0.0005, { points, hollow: true }), ...rings.slice(cap + 1)]) }
})

// The rudder: fabric covered. It turns about its hinge line, which leans back with the fin.
part('b17g/rudder', ({ fin, detail, rudder }) => {
  if (!detail) return join()
  const [from, to] = fin.rudder, n = [0, 4, 10][detail], points = [0, 2, 4][detail]
  const stations = Array.from({ length: n + 1 }, (v, k) => from + 0.01 + (to - from - 0.02) * k / n)
  const straight = loft({ rings: stations.map(u => fin.hinged(u, { from: fin.rudderHinge(u), points })), colour: colour('#a3a6a8'), material: 'paint' })
  return straight.turnAbout(fin.point(from, fin.rudderHinge(from)), fin.point(to, fin.rudderHinge(to)), -rudder)
})

// The dorsal fin: a long low fairing from behind the radio room up into the fin's leading edge.
part('b17g/dorsal fin', ({ hull, fin, detail }) => {
  const stations = [[10.8, 13.5, 16.24], [10.8, 12.0, 13.5, 15.0, 16.24], [10.8, 11.3, 12.0, 12.8, 13.5, 14.2, 15.0, 15.7, 16.0, 16.24]][detail]
  // each section is a narrow arch standing on the hull, its foot inside the skin
  const arch = s => { const top = fin.dorsal(s), foot = hull.crown(s) - 0.08, w = fin.dorsalWidth(s); return [[-w, foot, -s], [-w * 0.5, (top + foot) / 2, -s], [0, top, -s], [w * 0.5, (top + foot) / 2, -s], [w, foot, -s]] }
  return loft({ rings: stations.map(arch), sharp: [2], colour: colour('#b3b7bb'), material: 'aluminium' })
})

// The tail gunner's canopy: the ridge under the rudder, from the fin's foot to the sloping pane he sights
// through. Forward it is a solid fairing round the fin's foot. Its glazed length is a solid base, which the
// hull's roof runs on through, and on that a frame with its panes left out. The panes are a part of their own,
// all glass, half a millimetre inside the frame; the hero's has a dull lining 8 mm inside it as well, because
// its own back would show through the glass, bright.
part('b17g/tail canopy', ({ canopy, hull, detail }) => {
  if (!detail) return join()
  const metal = { colour: colour(hull.metal), material: 'aluminium' }, dull = { colour: colour('#63676a'), material: 'painted aluminium' }
  const all = ['foot', 'sill', 'middle', 'eaves', 'roof'], upper = all.slice(1), stations = canopy.stations(detail)
  const fairing = loft(Object.assign({ rings: canopy.fairing(detail).map(s => canopy.ring(s, all)), sharp: [1, 3, 4, 5, 6, 8] }, metal))
  // the base starts a centimetre inside the fairing: on its end, the two would share a face. Its top is the
  // canopy's floor, dull
  const base = loft(Object.assign({ rings: [19.05, ...stations.slice(1)].map(s => canopy.ring(s, ['foot', 'sill'])), sharp: [0, 1, 2, 3], faces: (i, j) => j === 1 ? dull : true }, metal))
  // the frame stands half a millimetre off the base, a piece of its own; its seventh side, underneath, is left out
  const creases = { sharp: [0, 2, 3, 4, 5, 7], sharpRings: [stations.indexOf(canopy.roofEnd)] }, pane = (i, j) => canopy.pane(stations[i], stations[i + 1], j)
  const frame = loft(Object.assign({ rings: stations.map(s => canopy.ring(s, upper, 0, 0.0005)), ends: ['open', 'flat'], faces: (i, j) => j !== 7 && !pane(i, j) }, creases, metal))
  const panes = loft({ rings: stations.map(s => canopy.ring(s, upper, 0.0005, 0.0005)), ends: 'open', faces: (i, j) => j !== 7 && pane(i, j), material: 'glass' })
  if (detail < 2) return { 'tail canopy': join(fairing, base, frame), 'tail canopy glazing': panes }
  // the lining stops 8 mm short of the frame's ends, as it does of its sides
  const within = stations.map((s, k) => k === 0 ? s + 0.008 : Math.min(s, canopy.to - 0.008))
  const lining = loft(Object.assign({ rings: within.map(s => canopy.ring(s, upper, 0.008, 0.0005)), inside: true, faces: (i, j) => j !== 7 && !pane(i, j) }, creases, dull))
  return { 'tail canopy': join(fairing, base, frame), 'tail canopy lining': lining, 'tail canopy glazing': panes }
})

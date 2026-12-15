// The hull's skin: one sheet of aluminium through its frames, from the back of the Plexiglas nose to the tail
// guns, with its openings left out. The far version has no openings: its windows are paint.
part('b17g/fuselage', ({ hull, detail }) => {
  const sides = [10, 20, 40][detail], step = 360 / sides                    // far, mid, hero
  const stations = detail ? hull.stations([0, 0.8, 0.25][detail]) : hull.far
  const open = (i, j) => detail > 0 && hull.opening(stations[i], stations[i + 1], j * step, (j + 1) * step)
  // open at the front, where the Plexiglas nose is bolted on
  return loft({ rings: stations.map(s => hull.frame(s, sides)), ends: [detail ? 'open' : 'flat', 'flat'], faces: (i, j) => !open(i, j), colour: colour(hull.metal), material: 'aluminium' })
})

// Every pane that is part of the hull's own shape: the same frames, and only the faces that are glass.
part('b17g/glazing', ({ hull, detail }) => {
  if (!detail) return join()
  const sides = [10, 20, 40][detail], step = 360 / sides, stations = hull.stations([0, 0.8, 0.25][detail])
  const pane = (i, j) => { const o = hull.opening(stations[i], stations[i + 1], j * step, (j + 1) * step); return o && o.glass }
  return loft({ rings: stations.map(s => hull.frame(s, sides)), ends: 'open', faces: (i, j) => pane(i, j) ? true : false, material: 'glass' })
})

// The Plexiglas nose: one moulding, bolted to the first frame.
part('b17g/nose', ({ hull, detail }) => {
  const sides = [10, 20, 40][detail], stations = [[0.02, 0.2, 0.45, 0.73], [0.02, 0.1, 0.22, 0.36, 0.55, 0.73], [0.015, 0.05, 0.1, 0.18, 0.27, 0.36, 0.45, 0.55, 0.64, 0.73]][detail]
  return loft({ rings: stations.map(s => hull.frame(s, sides)), ends: ['flat', 'open'], colour: colour(hull.metal), material: detail ? 'glass' : 'aluminium' })
})

// The astrodome, over the navigator.
part('b17g/astrodome', ({ hull, detail }) => detail < 2 ? join() : ball({ at: [0, hull.top(1.95) - 0.1, -1.95], radius: 0.27, sides: 16, rings: 8, material: 'glass' }))

// Bulkheads: what closes the view along the inside of the hull, at the frames where the real ones are. Each is
// half a millimetre inside the skin, and its rim is cut back so that it does not lie in the skin's plane.
part('b17g/bulkheads', ({ hull, detail }) => {
  if (detail < 2) return join()
  const green = colour('#5d6b45')                                             // interior green
  return join(hull.frames.map(s => loft({ rings: [hull.frame(s, 40, 0.0005), hull.frame(s + 0.02, 40, 0.02)], colour: green })))
})

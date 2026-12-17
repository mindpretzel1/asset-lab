// The hull's skin: one sheet of aluminium through its frames, from the back of the Plexiglas nose to the tail
// guns, with its openings left out. The far version has no openings: its windows are paint.
part('b17g/fuselage', ({ hull: whole, detail }) => {
  const hull = whole.level(detail), sides = [10, 20, 40][detail], step = 360 / sides          // far, mid, hero
  const stations = detail ? hull.stations([0, 0.8, 0.25][detail]) : hull.far
  const open = (i, j) => detail > 0 && hull.opening(stations[i], stations[i + 1], j * step, (j + 1) * step)
  // open at the front, where the Plexiglas nose is bolted on
  return loft({ rings: stations.map(s => hull.frame(s, sides)), ends: [detail ? 'open' : 'flat', 'flat'], faces: (i, j) => !open(i, j), colour: colour(hull.metal), material: 'aluminium' })
})

// Every pane that is part of the hull's own shape: the same frames, and only the faces that are glass. They
// stand half a millimetre inside the skin, so that each is a piece of its own: what goes through a pane does
// not go through the skin.
part('b17g/glazing', ({ hull: whole, detail }) => {
  if (!detail) return join()
  const hull = whole.level(detail), sides = [10, 20, 40][detail], step = 360 / sides, stations = hull.stations([0, 0.8, 0.25][detail])
  const pane = (i, j) => { const o = hull.opening(stations[i], stations[i + 1], j * step, (j + 1) * step); return o && o.glass }
  return loft({ rings: stations.map(s => hull.frame(s, sides, 0.0005)), ends: 'open', faces: (i, j) => pane(i, j) ? true : false, material: 'glass' })
})

// The frames round every pane, and the bars that divide the larger windows: the windscreen's centre post and
// the posts either side of it, the pilots' side windows in three panes, the waist windows in three. Each is a thin
// bar standing on the skin, along the edges of the skin's own faces, so that it lies on the glass and never in it.
part('b17g/window frames', ({ hull, detail }) => {
  if (detail < 2) return join()
  const step = 9, all = hull.stations(0.25), metal = { radius: 0.004, sides: 4, colour: colour('#9da1a4'), material: 'painted aluminium' }
  // bars inside an opening: at these stations (round the hull) and at these degrees (along it)
  const bars = {
    windscreen: { degrees: [-18, 0, 18] }, 'cockpit side windows': { stations: [3.75, 4.0] },
    'waist windows': { stations: [13.0, 13.5] }, 'tail gunner\'s side windows': { stations: [20.75] },
  }
  const frames = hull.openings.filter(o => o.glass).flatMap(o => [1, ...(o.both ? [-1] : [])].flatMap(side => {
    const stations = all.filter(s => s >= o.from - 1e-6 && s <= o.to + 1e-6), [a0, a1] = o.angles, extra = bars[o.name] || {}
    const degrees = Array.from({ length: Math.round((a1 - a0) / step) + 1 }, (v, k) => a0 + k * step)
    const round = s => rod(Object.assign({ path: degrees.map(a => hull.skin(s, side * a, 0.0045)) }, metal))
    const along = a => rod(Object.assign({ path: stations.map(s => hull.skin(s, side * a, 0.0045)) }, metal))
    return [round(o.from), round(o.to), along(a0), along(a1), ...(extra.stations || []).map(round), ...(extra.degrees || []).map(along)]
  }))
  return join(frames)
})

// The main entry door, right rear, just ahead of the tailplane. It is hinged at its forward edge, on an upright
// line at the widest point of that edge, so that every point of the door swings out and away from the skin.
part('b17g/entry door', ({ hull, detail, entryDoor }) => {
  if (!detail) return join()
  const way = hull.openings.find(o => o.name === 'entry door'), step = [0, 18, 9][detail]
  const stations = hull.stations([0, 0.8, 0.25][detail]).filter(s => s >= way.from && s <= way.to)
  // the faces of the skin this version leaves out for it
  const angles = Array.from({ length: 360 / step + 1 }, (v, k) => k * step).filter(a => a + step / 2 > way.angles[0] && a - step / 2 < way.angles[1])
  const shut = loft({ rings: stations.map(s => angles.map(a => hull.skin(s, a, -0.0005))), closed: false, facing: [1, 0, 0], colour: colour(hull.metal), material: 'aluminium' })
  return shut.turn({ y: -entryDoor }, hull.skin(way.from, 90, -0.0005))
})

// The inside of the hull where glass shows it: a second skin 8 mm inside the first, with the same openings, in
// lengths that each run from one bulkhead to the next and close onto the skin at both ends. Without it the
// skin's own back shows through every window, bright, with the outside's paint on it. The crew's compartments
// forward are dull dark green; aft of the radio room the metal is bare, and in the shade. The bomb bay and the
// tail cone have none: no glass looks into them, and the wings and the tail go through there.
part('b17g/lining', ({ hull, detail }) => {
  if (detail < 2) return join()
  const sides = 40, step = 9, all = hull.stations(0.25), green = colour('#34453a'), bare = colour('#63676a')
  // where a turret stands in the skin, the lining is left open round it: [from station, to station, degrees round]
  const turrets = [[0.75, 1.65, 144, 216], [4.5, 5.23, -27, 27], [10.2, 11.4, 144, 216]]
  const standsIn = (s, a) => turrets.some(([from, to, a0, a1]) => s > from && s < to && [a, a - 360].some(d => d > a0 && d < a1))
  const length = (from, to, paint) => {
    const stations = [from + 0.03, ...all.filter(s => s > from + 0.06 && s < to - 0.04), to - 0.01]
    const rings = stations.map((s, k) => hull.frame(s, sides, k === 0 || k === stations.length - 1 ? 0.0006 : 0.008))
    const open = (i, j) => hull.opening(stations[i], stations[i + 1], j * step, (j + 1) * step) || standsIn((stations[i] + stations[i + 1]) / 2, (j + 0.5) * step)
    return loft(Object.assign({ rings, ends: 'open', inside: true, faces: (i, j) => !open(i, j) }, paint))
  }
  const painted = { colour: green }, metal = { colour: bare, material: 'painted aluminium' }
  return join(
    length(hull.nose, 2.78, painted), length(2.78, 5.23, painted), length(7.84, 10.2, painted),      // nose, flight deck, radio room
    length(10.2, 14.3, metal), length(14.3, 15.9, metal), length(19.9, hull.end, metal),             // the waist, and the tail gunner
  )
})

// The Plexiglas nose: one moulding, bolted to the first frame.
part('b17g/nose', ({ hull, detail }) => {
  const sides = [10, 20, 40][detail], stations = [[0.02, 0.2, 0.45, 0.73], [0.02, 0.1, 0.22, 0.36, 0.55, 0.73], [0.015, 0.05, 0.1, 0.18, 0.27, 0.36, 0.45, 0.55, 0.64, 0.73]][detail]
  return loft({ rings: stations.map(s => hull.frame(s, sides)), ends: ['flat', 'open'], colour: colour(hull.metal), material: detail ? 'glass' : 'aluminium' })
})

// What frames the Plexiglas: the ring of the joint where the nose is screwed to the first frame, and the frame of
// the flat sighting panel low in its front, which the bombsight looks through. Both stand on the surface.
part('b17g/nose frame', ({ hull, detail }) => {
  if (detail < 2) return join()
  const metal = { colour: colour('#9da1a4'), material: 'painted aluminium' }
  const joint = loft(Object.assign({ rings: [[0.705, -0.0005], [0.71, -0.004], [0.75, -0.004], [0.755, -0.0005]].map(([s, off]) => hull.frame(s, 40, off)), ends: 'open' }, metal))
  // the panel's outline on the nose: [station, degrees round from the top]; a rounded rectangle under the nose's tip
  const edge = (from, to, n) => Array.from({ length: n + 1 }, (v, k) => from + (to - from) * k / n)
  const outline = [...edge(158, 202, 11).map(a => [0.12, a]), ...edge(0.15, 0.39, 8).map(s => [s, 202]), ...edge(202, 158, 11).map(a => [0.42, a]), ...edge(0.39, 0.12, 9).map(s => [s, 158])]
  const panel = rod(Object.assign({ path: outline.map(([s, a]) => hull.skin(s, a, 0.0045)), radius: 0.004, sides: 4 }, metal))
  return join(joint, panel)
})

// The astrodome, over the navigator.
part('b17g/astrodome', ({ hull, detail }) => detail < 2 ? join() : ball({ at: [0, hull.top(1.95) - 0.1, -1.95], radius: 0.27, sides: 16, rings: 8, material: 'glass' }))

// Bulkheads: what closes the view along the inside of the hull, at the frames where the real ones are. Each is
// just inside the skin, and its rim is cut back so that it does not lie in the skin's plane.
part('b17g/bulkheads', ({ hull, detail }) => {
  if (detail < 2) return join()
  const green = colour('#34453a')                                             // dull dark green, as the lining
  // 0.7 mm inside: not the 0.5 mm of a door or a pane, whose corners it would share where one ends at a frame
  return join(hull.frames.map(s => loft({ rings: [hull.frame(s, 40, 0.0007), hull.frame(s + 0.02, 40, 0.02)], colour: green })))
})

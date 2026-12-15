// The bomb bay: two doors that are the belly between the wing spars, the catwalk between them, and the bombs.
// Each door is hinged along its outer edge and hangs open about upright.
part('b17g/bomb doors', ({ hull, detail, bombDoors }) => {
  if (!detail) return join()
  const bay = hull.openings.find(o => o.name === 'bomb doors'), step = [0, 18, 9][detail]
  const stations = hull.stations([0, 0.8, 0.25][detail]).filter(s => s >= bay.from && s <= bay.to)
  const angles = Array.from({ length: (180 - bay.angles[0]) / step + 1 }, (v, k) => 180 - k * step)
  const shut = loft({ rings: stations.map(s => angles.map(a => hull.skin(s, a))), closed: false, facing: [0, -1, 0], colour: colour(hull.metal), material: 'aluminium' })
  const right = shut.turn({ z: bombDoors }, hull.skin(bay.from, bay.angles[0]))
  return join(right, right.mirror('x'))
})

// The bombs, the racks they hang on and the catwalk between them. The racks stand against the bay's side walls;
// the catwalk and the racks' top beams run from the front bulkhead to the rear one.
part('b17g/bombs', ({ detail }) => {
  if (detail < 2) return join()
  const olive = colour('#4f5239'), green = colour('#5d6b45')
  // a 500 lb AN-M64: 56.8 in long, 14.2 in across, with a box fin
  const bomb = join(
    lathe({ profile: [[0, 0.72], [0.09, 0.66], [0.16, 0.5], [0.18, 0.3], [0.18, -0.2], [0.1, -0.55], [0.05, -0.72], [0, -0.72]], sides: 10, colour: olive, material: 'painted steel' }).turn({ x: 90 }),
    box({ size: [0.34, 0.34, 0.3], at: [0, 0, -0.61], colour: olive, material: 'painted steel' }),       // the box fin, round the tail's end
  )
  const side = x => join(
    [-0.72, -0.3, 0.12, 0.54].map(y => bomb.move([x * 0.42, y, -6.55])),
    [-6.1, -7.0].map(z => box({ size: [0.06, 2.0, 0.06], at: [x * 0.62, 0.06, z], colour: green })),      // the rack's two posts
    box({ size: [0.06, 0.06, 2.61], at: [x * 0.62, 1.05, -6.545], colour: green }),                        // its top beam, bulkhead to bulkhead
  )
  const catwalk = box({ size: [0.24, 0.3, 2.61], at: [0, -0.95, -6.545], colour: green })
  return join(side(-1), side(1), catwalk)
})

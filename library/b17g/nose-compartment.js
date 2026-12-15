// The nose compartment, as the Plexiglas shows it: the bombardier in front, on the centre line behind his sight;
// the navigator behind him at a table on the left wall. Everything stands on the floor, so that nothing has to be
// hung from a skin 1 mm thick. No people.
part('b17g/nose compartment', ({ detail }) => {
  if (detail < 2) return join()
  const wood = colour('#5a4a34'), ply = colour('#8a7250'), green = colour('#3f4a3a'), cloth = colour('#4f4a3a'), black = colour('#1c1d1e'), dark = colour('#2c2e30')
  const FLOOR = -0.53                                                          // the top of the floor
  // the floor: narrow where the nose is, wider behind; and the bombardier's step down to his sight
  const floor = join(
    box({ size: [1.0, 0.04, 0.62], at: [0, FLOOR - 0.02, -1.6], colour: wood, material: 'wood' }),
    box({ size: [1.4, 0.04, 0.9], at: [0, FLOOR - 0.02, -2.34], colour: wood, material: 'wood' }),
    box({ size: [0.44, 0.06, 0.6], at: [0, FLOOR + 0.03, -1.1], colour: wood, material: 'wood' }),
  )
  // a seat: a round post, a pad and a low back. `faces`: degrees its back is turned from facing forward
  const seat = (at, faces) => join(
    rod({ path: [[0, FLOOR - 0.01, 0], [0, -0.19, 0]], radius: 0.03, sides: 6, colour: green, material: 'painted steel' }),
    box({ size: [0.36, 0.06, 0.36], at: [0, -0.17, 0], bevel: 0.015, colour: cloth, material: 'cloth' }),
    box({ size: [0.34, 0.28, 0.05], at: [0, 0.0, -0.17], bevel: 0.015, colour: cloth, material: 'cloth' }),
  ).turn({ y: faces }).move([at[0], 0, at[1]])
  // The Norden bombsight: the stabiliser's box on the step, the sight head on it with its telescope to the left,
  // and the eyepiece the bombardier bends over. About 0.45 m tall, black crackle finish.
  const sight = join(
    box({ size: [0.28, 0.17, 0.32], at: [0, FLOOR + 0.145, -0.98], bevel: 0.02, colour: black, material: 'painted steel' }),
    ball({ at: [0.02, FLOOR + 0.3, -0.95], radii: [0.1, 0.09, 0.13], sides: 10, rings: 6, colour: black, material: 'painted steel' }),
    rod({ path: [[-0.17, FLOOR + 0.3, -0.93], [0.02, FLOOR + 0.3, -0.93]], radius: 0.045, sides: 8, colour: black, material: 'painted steel' }),
    rod({ path: [[0.02, FLOOR + 0.34, -0.98], [0.02, FLOOR + 0.45, -1.06]], radius: 0.022, sides: 6, colour: black, material: 'painted steel' }),
  )
  // the bomb control panel, on a stand at his left hand; the chin turret's controller, stowed at his right: a
  // column with its hand grips and the reflector sight on top
  const panel = join(box({ size: [0.06, 0.5, 0.06], at: [-0.42, FLOOR + 0.24, -1.35], colour: green }), box({ size: [0.07, 0.24, 0.36], at: [-0.43, FLOOR + 0.52, -1.35], bevel: 0.01, colour: dark, material: 'painted steel' }))
  const controller = join(
    rod({ path: [[0.42, FLOOR - 0.01, -1.4], [0.42, FLOOR + 0.62, -1.4]], radius: 0.025, sides: 6, colour: green, material: 'painted steel' }),
    [-1, 1].map(x => rod({ path: [[0.42 + x * 0.005, FLOOR + 0.5, -1.4], [0.42 + x * 0.12, FLOOR + 0.5, -1.4]], radius: 0.018, sides: 6, colour: black, material: 'painted steel' })),
    box({ size: [0.09, 0.1, 0.12], at: [0.42, FLOOR + 0.66, -1.4], bevel: 0.01, colour: black, material: 'painted steel' }),
  )
  // the cheek guns' ammunition boxes, against the right wall
  const boxes = [-1.75, -2.2].map(z => box({ size: [0.2, 0.26, 0.38], at: [0.38, FLOOR + 0.13, z], bevel: 0.01, colour: green, material: 'painted steel' }))
  // The navigator's table: plywood, along the left wall, on four legs; on it the radio compass box and the map case.
  const table = join(
    box({ size: [0.46, 0.03, 0.7], at: [-0.44, -0.02, -2.38], colour: ply, material: 'wood' }),
    [[-0.63, -2.07], [-0.25, -2.07], [-0.63, -2.69], [-0.25, -2.69]].map(([x, z]) => box({ size: [0.035, 0.5, 0.035], at: [x, FLOOR + 0.25, z], colour: green })),
    box({ size: [0.2, 0.15, 0.22], at: [-0.52, 0.07, -2.58], bevel: 0.01, colour: dark, material: 'painted steel' }),
    box({ size: [0.3, 0.04, 0.24], at: [-0.46, 0.015, -2.2], colour: colour('#6b5a3c'), material: 'cloth' }),
  )
  // the drift meter: a tube down through the floor beside the table
  const drift = rod({ path: [[-0.1, FLOOR - 0.01, -2.1], [-0.1, FLOOR + 0.42, -2.1]], radius: 0.035, sides: 8, colour: black, material: 'painted steel' })
  return join(floor, sight, seat([0, -1.62], 0), panel, controller, boxes, table, seat([0.08, -2.4], -90), drift)
})

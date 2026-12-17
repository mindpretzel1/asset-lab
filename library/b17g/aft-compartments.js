// The compartments aft of the bomb bay, as far as their windows show them: the radio room, the waist with the
// ball turret's hanger, and the tail gunner's place. Each has a floor that ends in a bulkhead, and everything
// else stands on the floor, so that nothing has to be hung from a skin 1 mm thick. No people.
part('b17g/aft compartments', ({ hull, guns, detail }) => {
  if (detail < 2) return join()
  const ply = colour('#8a7250'), green = colour('#3f4a3a'), cloth = colour('#4f4a3a'), black = colour('#1c1d1e'), steel = colour('#55585b'), wood = colour('#5a4a34')
  // a floor: a board from one station to another, its top at `y0` and `y1` there
  const floor = (from, to, y0, y1, width) => rod({ path: [[0, y0 - 0.015, -from], [0, y1 - 0.015, -to]], section: [width, 0.03], across: [1, 0, 0], colour: ply, material: 'wood' })
  // something that stands on a floor: a box whose foot is 1 cm in the board
  const stands = (size, x, top, station, look) => box(Object.assign({ size, at: [x, top + size[1] / 2 - 0.01, -station] }, look))

  // ---- the radio room: frames 7.84 to 10.2 ----
  // The floor is between the wings' root ribs, which come through here. The operator sits on the left facing
  // forward, at a table on the wall with the receiver on it; the transmitter stands by the back bulkhead.
  const ROOM = -0.62                                                           // the top of its floor
  const radioRoom = join(
    floor(7.855, 10.205, ROOM, ROOM, 1.1),
    rod({ path: [[-0.5, ROOM - 0.01, -8.2], [-0.5, 0.1, -8.2]], radius: 0.025, sides: 6, colour: green, material: 'painted steel' }),      // the table's leg
    box({ size: [0.5, 0.03, 0.5], at: [-0.7, 0.1, -8.2], colour: wood, material: 'wood' }),
    box({ size: [0.4, 0.22, 0.3], at: [-0.72, 0.22, -8.12], bevel: 0.01, colour: black, material: 'painted steel' }),                  // the receiver
    rod({ path: [[-0.42, ROOM - 0.01, -8.72], [-0.42, ROOM + 0.43, -8.72]], radius: 0.03, sides: 6, colour: green, material: 'painted steel' }),
    box({ size: [0.36, 0.06, 0.36], at: [-0.42, ROOM + 0.45, -8.72], bevel: 0.015, colour: cloth, material: 'cloth' }),
    box({ size: [0.34, 0.3, 0.05], at: [-0.42, ROOM + 0.62, -8.9], bevel: 0.015, colour: cloth, material: 'cloth' }),
    stands([0.4, 0.6, 0.42], 0.3, ROOM, 9.92, { bevel: 0.01, colour: black, material: 'painted steel' }),                              // the transmitter
  )

  // ---- the waist: the ball turret to frame 14.3 ----
  // The floor lies on the belly's frames and rises with them toward the tail. An ammunition box for each gun,
  // and the tube the ball turret hangs from, from the roof down into the ball.
  const WAIST = [11.45, 14.305], lift = 0.12
  const waistTop = s => mix(hull.belly(WAIST[0]), hull.belly(14.3), (s - WAIST[0]) / (WAIST[1] - WAIST[0])) + lift
  const ball = guns.find(g => g.name === 'ball turret').pivot
  const waist = join(
    floor(WAIST[0], WAIST[1], waistTop(WAIST[0]), waistTop(WAIST[1]), 0.68),
    stands([0.22, 0.26, 0.5], 0.2, waistTop(12.45), 12.45, { colour: wood, material: 'wood' }),
    stands([0.22, 0.26, 0.5], -0.2, waistTop(14.0), 14.0, { colour: wood, material: 'wood' }),
    // 16 mm short of the roof: the lining's faces there are that far inside the skin at most
    rod({ path: [[0, hull.crown(-ball[2]) - 0.016, ball[2]], [0, ball[1] + 0.53, ball[2]]], radius: 0.055, sides: 10, colour: steel, material: 'painted steel' }),
  )

  // ---- the tail gunner: frame 19.9 to the turret ----
  // He kneels on a saddle with his head up in the canopy and sights aft through its sloping pane: a saddle on a
  // post, a pad for each knee, the armour plate before him, and an ammunition box on each side.
  const TAIL = -0.2
  const tailGunner = join(
    floor(19.915, 21.8, TAIL, TAIL, 0.36),
    rod({ path: [[0, TAIL - 0.01, -20.7], [0, 0, -20.7]], radius: 0.022, sides: 6, colour: green, material: 'painted steel' }),
    box({ size: [0.16, 0.05, 0.26], at: [0, 0.01, -20.7], bevel: 0.015, colour: cloth, material: 'cloth' }),
    [-1, 1].map(side => stands([0.12, 0.04, 0.3], side * 0.1, TAIL, 21.1, { bevel: 0.01, colour: cloth, material: 'cloth' })),
    stands([0.34, 0.34, 0.012], 0, TAIL, 21.5, { colour: steel, material: 'steel' }),
    [-1, 1].map(side => stands([0.1, 0.15, 0.36], side * 0.2, TAIL, 20.9, { colour: wood, material: 'wood' })),
  )
  return join(radioRoom, waist, tailGunner)
})

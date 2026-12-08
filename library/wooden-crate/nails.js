// Nail heads: down each end of the lid and of the long sides, where the boards are nailed to the ends.
part('wooden-crate/nails', ({ length, width, height }) => {
  const L = length - 2 * 0.019, T = 0.019
  // a head is a low dome, its foot sunk in the wood. `up` is the way it faces.
  const head = (at, up) => lathe({ profile: [[0.0035, -0.001], [0.0035, 0.0004], [0.0018, 0.0011], [0, 0.0011]], sides: 6, colour: colour('#4a4a4a'), material: 'steel' })
    .turn(up === 'y' ? {} : { x: 90 * up }).move(at)
  const heads = []
  for (const end of [-1, 1]) {
    const x = end * (L / 2 - T / 2)
    for (const z of [-0.36, -0.12, 0.12, 0.36]) heads.push(head([x, height, z * width], 'y'))                             // lid into the end board
    for (const side of [-1, 1]) for (const y of [0.2, 0.42, 0.62, 0.84]) heads.push(head([x, y * height, side * width / 2], side))   // sides into the end board
  }
  return join(heads)
})

// The body: one turned profile, [radius, height], from the middle of the domed bottom out under the foot ring, up
// the wall and over the shoulder to the seat of the cap.
part('fire-extinguisher-opus/body', ({ body, paint }) => {
  const R = body.radius, T = body.wall, S = body.shoulder
  return lathe({
    profile: [
      [0, 0.016],                    // the bottom is dished up inside the foot ring
      [R - 0.010, 0.010],
      [R - 0.006, 0],                // the rolled foot ring it stands on
      [R - 0.001, 0],
      [R, 0.006],
      [R, 0.020],
      [R + 0.002, 0.024],            // a bead where the foot ring is rolled onto the wall
      [R, 0.028],
      [R, T],
      [R - 0.003, T + 0.018],        // the shoulder: a pressed dome
      [R - 0.011, T + 0.032],
      [R - 0.025, T + 0.042],
      [0.048, S],
      [0, S],
    ],
    sides: 24,
    bevel: 0.002,
    colour: colour(paint),
    material: 'painted steel',
  })
})

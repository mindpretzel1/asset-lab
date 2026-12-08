// The cup: one turned profile with a real wall, so that the inside shows. [radius, height], outside first, then
// over the rolled rim and down the inside.
part('enamel-mug/cup', ({ height, diameter, body, rim }) => {
  const R = diameter / 2, WALL = 0.0018, H = height
  const cup = lathe({
    profile: [
      [0, 0.002],                                  // the base is dished up a little: it stands on its edge
      [R - 0.010, 0.002],
      [R - 0.007, 0],
      [R - 0.003, 0],
      [R, 0.005],                                  // the turn from base to wall
      [R, H - 0.004],
      [R + 0.0018, H - 0.002],                     // the rolled rim: a bead standing out from the wall
      [R + 0.0010, H],
      [R - WALL, H],
      [R - WALL, 0.006],                           // down the inside
      [R - WALL - 0.004, 0.004],
      [0, 0.004],
    ],
    sides: 24,
    bevel: 0.0008,
    colour: colour(body),
    material: 'enamel',
  })
  return cup.paint({ colour: colour(rim), from: H - 0.0045 })       // the rim was dipped in a second colour
})

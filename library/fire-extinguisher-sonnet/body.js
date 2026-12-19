// The body: one turned profile, [radius, height], from the middle of the foot up: a rolled foot ring, the cylinder, a
// riveted seam ring at the shoulder, the dome and the neck. A cylinder of 24 flats, which the rivets are laid on.
part('fire-extinguisher-sonnet/body', ({ finish, ext: E }) => lathe({
  profile: [
    [0, 0.016],                                   // the bottom is dished up inside the foot ring
    [0.064, 0.016],
    [0.067, 0],
    [0.088, 0],                                   // foot ring, 17.6 cm across
    [0.088, 0.032],
    [E.radius, 0.036],
    [E.radius, 0.397],
    [0.0855, 0.402],                              // the seam ring where the dome is riveted on
    [0.0855, 0.428],
    [E.radius, 0.432],
    [0.0745, 0.449],                              // the dome
    [0.057, 0.468],
    [0.038, 0.485],
    [0.030, 0.490],
    [0.030, E.neck],                              // the neck
    [0, E.neck],
  ],
  sides: E.sides,
  bevel: 0.002,
  colour: colour(finish),
  material: 'painted steel',
}))

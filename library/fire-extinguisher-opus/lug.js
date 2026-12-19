// The lug on the back that hangs it on its wall bracket: a steel tab standing out from the wall with a slot in it,
// its root inside the body. Painted with the body.
part('fire-extinguisher-opus/lug', ({ body, paint }) => join(
  box({ size: [0.030, 0.008, 0.026], at: [0, 0.392, -(body.radius + 0.008)], bevel: 0.0015, colour: colour(paint), material: 'painted steel' }),
  box({ size: [0.030, 0.022, 0.006], at: [0, 0.381, -(body.radius + 0.018)], bevel: 0.0015, colour: colour(paint), material: 'painted steel' }),
))

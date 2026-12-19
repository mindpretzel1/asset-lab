// The brass cap screwed into the shoulder, with the strike knob on its plunger: struck, the plunger breaks the
// bottle of acid inside and the gas drives the water out. The cap's foot sits 3 mm down in its seat.
part('fire-extinguisher-opus/cap', ({ body }) => {
  const S = body.shoulder
  return lathe({
    profile: [
      [0, S - 0.003],
      [0.046, S - 0.003],
      [0.046, S + 0.022],            // the milled rim a spanner takes
      [0.043, S + 0.027],
      [0.020, S + 0.030],
      [0.008, S + 0.031],            // the plunger
      [0.008, S + 0.036],
      [0.021, S + 0.037],            // the knob
      [0.022, S + 0.043],
      [0.014, S + 0.049],
      [0, S + 0.051],
    ],
    sides: 18,
    bevel: 0.0012,
    colour: colour('#8a7340'),
    material: 'brass',
  })
})

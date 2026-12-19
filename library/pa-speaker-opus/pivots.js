// The pivots: on each side a boss pressed onto the horn's wall, through the yoke's arm, with a wing nut outside
// that is slacked off to tip the horn and done up again. They turn with the horn about their own axis.
part('pa-speaker-opus/pivots', s => {
  const steel = colour('#6a6a64')
  const side = k => join(
    rod({ path: [[k * 0.096, s.horn.pivot, 0], [k * 0.1225, s.horn.pivot, 0]], radius: 0.012, sides: 10, colour: s.tint(s.paint, s.seed), material: 'painted steel' }),
    rod({ path: [[k * 0.1255, s.horn.pivot, 0], [k * 0.1365, s.horn.pivot, 0]], radius: 0.006, sides: 8, colour: steel, material: 'steel' }),
    box({ size: [0.006, 0.040, 0.008], at: [k * 0.136, s.horn.pivot, 0], bevel: 0.0012, colour: steel, material: 'steel' }),
  )
  return s.hornAt(join(side(1), side(-1)), s)
})

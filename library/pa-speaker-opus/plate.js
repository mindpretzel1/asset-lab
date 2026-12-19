// The wall plate: a steel plate bolted to the wall or column, its back face the wall (z = 0).
part('pa-speaker-opus/plate', ({ paint, tint, seed }) => box({ size: [0.150, 0.220, 0.008], at: [0, -0.030, 0.004], bevel: 0.002, colour: tint(paint, seed), material: 'painted steel' }))

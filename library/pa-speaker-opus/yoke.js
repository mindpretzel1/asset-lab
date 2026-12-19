// The yoke: a U of flat steel bar round the horn, its arms up the horn's two sides to the pivots, its foot on the
// swivel. It swings with `aim`; the horn tips inside it.
part('pa-speaker-opus/yoke', s => {
  const W = 0.125, foot = -(s.mount.rise + 0.0005)          // the bar's middle; its underside rests 0.5 mm into the swivel
  const bar = rod({
    path: [[W, 0.024, 0], [W, -0.080, 0], [W - 0.010, foot + 0.035, 0], [0.060, foot + 0.003, 0], [-0.060, foot + 0.003, 0], [-(W - 0.010), foot + 0.035, 0], [-W, -0.080, 0], [-W, 0.024, 0]],
    section: [0.030, 0.006], across: [0, 0, 1], bends: 2, colour: s.tint(s.paint, s.seed), material: 'painted steel',
  })
  return s.yokeAt(bar, s)
})

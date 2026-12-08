// Two upright cleats nailed on each end: they stiffen the end board and give the rope something to pull against.
part('wooden-crate/cleats', ({ length, width, height, wood }) => {
  const CLEAT = 0.019, WIDE = 0.045
  const material = wood === '#4d5238' ? 'painted wood' : 'wood'
  const cleat = (end, side) => box({ size: [CLEAT, height, WIDE], at: [end * (length / 2 - CLEAT / 2), height / 2, side * (width / 2 - WIDE / 2)], bevel: 0.002, colour: colour(wood), material })
  return join([-1, 1].flatMap(end => [-1, 1].map(side => cleat(end, side))))
})

// The bell: one turned profile, [radius, along the axis], from the middle of the back plate out and forward over
// the flare to the rolled rim, then back down the inside to the floor of the throat.
part('pa-speaker-opus/bell', s => {
  const { horn, hornAt, paint, tint, seed } = s
  const R = horn.mouth, F = horn.length
  const bell = lathe({
    profile: [
      [0, 0.100],                    // the back plate, where the driver bolts on
      [0.085, 0.100],
      [0.096, 0.112],
      [0.101, 0.160],                // the outer wall of the fold: nearly straight
      [0.108, 0.215],
      [0.122, 0.260],
      [0.142, 0.300],                // the flare opens fast toward the mouth
      [0.166, 0.338],
      [0.186, 0.370],
      [R - 0.002, 0.392],
      [R + 0.003, F - 0.006],        // the rim, rolled over a wire
      [R + 0.002, F],
      [R - 0.005, F - 0.002],
      [R - 0.006, 0.389],            // down the inside of the bell, 3 mm of steel
      [0.164, 0.342],
      [0.138, 0.304],
      [0.118, 0.264],
      [0.104, 0.220],
      [0.096, 0.190],                // the floor of the throat, round the foot of the centre cone
      [0, 0.190],
    ],
    sides: 28,
    colour: tint(paint, seed),
    material: 'painted steel',
  })
  return hornAt(bell, s)
})

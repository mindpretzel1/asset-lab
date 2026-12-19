// The spout: a short neck with a thread ring and a screw cap (the water can has the wider cap of its clamp closure).
part('jerry-cans-sonnet/spouts', ({ wide, tiers, seed, place, shaped }) => {
  const top = 0.21
  const spout = water => lathe({
    profile: water
      ? [[0, top - 0.004], [0.034, top - 0.004], [0.034, top + 0.02], [0.039, top + 0.022], [0.039, top + 0.03], [0, top + 0.03]]
      : [[0, top - 0.004], [0.026, top - 0.004], [0.026, top + 0.012], [0.031, top + 0.014], [0.031, top + 0.026], [0.024, top + 0.03], [0, top + 0.03]],
    sides: 8, at: [-0.105, 0, 0], colour: colour('#6a6a5c'), material: 'steel',
  })
  return join(place(wide, tiers, seed).map(can => shaped(can, spout(can.water))))
})

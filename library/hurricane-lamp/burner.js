// The burner: a cone on the tank with the plate the globe sits on, and the wick knob out of its side.
part('hurricane-lamp/burner', ({ finish }) => {
  const material = finish === '#8c8c8c' ? 'steel' : 'painted steel', tint = colour(finish)
  const cone = lathe({ profile: [[0.041, 0.072], [0.041, 0.080], [0.030, 0.094], [0.046, 0.096], [0.046, 0.101], [0, 0.101]], sides: 20, bevel: 0.0008, colour: tint, material })
  const stem = rod({ path: [[0.025, 0.088, 0.02], [0.05, 0.088, 0.04]], radius: 0.0018, sides: 6, colour: colour('#5b5b5b'), material: 'steel' })
  const knob = lathe({ profile: [[0.008, -0.0015], [0.008, 0.0015], [0, 0.0015]], sides: 10, colour: colour('#5b5b5b'), material: 'steel' }).turn({ x: 90 }).turn({ y: -51 }).move([0.05, 0.088, 0.04])
  return join(cone, stem, knob)
})

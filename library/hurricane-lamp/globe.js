// The glass globe: a pear, widest a third of the way up. Lit, it is the lamp's glow; unlit, dark smoky glass.
part('hurricane-lamp/globe', ({ lit }) => {
  const glass = lathe({
    profile: [[0, 0.100], [0.034, 0.100], [0.050, 0.126], [0.056, 0.155], [0.051, 0.188], [0.038, 0.219], [0.034, 0.226], [0, 0.226]],
    sides: 20, colour: lit ? colour('#ffb45a') : colour('#6c6c6c'), material: lit ? 'flame' : 'glass',
  })
  // the flame sits low in the globe: the glass is brightest there and dimmer toward the top
  return lit ? glass.paint({ colour: colour('#ffd9a0'), from: 0.118, to: 0.159 }).paint({ colour: colour('#d98a3a'), from: 0.183 }) : glass
})

// What the ball hangs from: a trunnion in each end bell, on the axis the ball turns about when the guns rise and
// fall, and the stub of the hanger arm that comes down to it. These do not turn with the ball. The rest of the
// hanger, and all of the turret's outside, is not built this round.
part('turret-interior/trunnions', ({ radius }) => {
  const steel = { colour: colour('#3a3d3e'), material: 'painted steel' }
  const one = s => join(
    rod({ path: [[s * (radius - 0.006), 0, 0], [s * (radius + 0.065), 0, 0]], radius: 0.07, sides: 20, ...steel }),
    box({ size: [0.04, 0.3, 0.14], at: [s * (radius + 0.05), 0.15, 0], bevel: 0.004, ...steel }),
  )
  return join(one(-1), one(1))
})

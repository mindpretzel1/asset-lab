// What the gunner lies on. With the guns level he is on his back: the seat under his hips at the bottom of the
// ball, the back rest on the door behind his shoulders. Both are armour plate with a dark pad (the manuals say
// that much; thickness and sizes are not published and are read from photographs).
part('turret-interior/seat', ({ radius, wall }) => {
  const plate = { colour: colour('#3b3f3a'), material: 'painted steel' }, pad = { colour: colour('#1d1c1a'), material: 'cloth' }
  const armour = box({ size: [0.44, 0.008, 0.46], at: [0, -0.401, -0.03], bevel: 0.002, ...plate })
  const cushion = box({ size: [0.42, 0.04, 0.4], at: [0, -0.377, -0.04], bevel: 0.012, ...pad })
  // the front edge is scalloped in the middle, between the thighs
  const lobes = [-0.125, 0.125].map(x => box({ size: [0.15, 0.04, 0.09], at: [x, -0.377, 0.185], bevel: 0.012, ...pad }))
  const legs = [[-0.15, -0.2], [0.15, -0.2], [-0.15, 0.12], [0.15, 0.12]].map(([x, z]) =>
    rod({ path: [[x, -0.4, z], [x, -Math.sqrt((radius - wall) ** 2 - x ** 2 - z ** 2) - 0.004, z]], radius: 0.01, sides: 8, ...plate }))
  return join(armour, cushion, lobes, legs)
})

part('turret-interior/back rest', ({ radius, wall }) => {
  const plate = { colour: colour('#3b3f3a'), material: 'painted steel' }, pad = { colour: colour('#1d1c1a'), material: 'cloth' }
  const armour = lathe({ profile: [[0, 0], [0.24, 0], [0.24, 0.008], [0, 0.008]], sides: 28, bevel: 0.002, ...plate }).turn({ x: 90 }).move([0, 0, -0.474])
  const cushion = box({ size: [0.34, 0.34, 0.03], at: [0, -0.03, -0.452], bevel: 0.012, ...pad })
  // four studs hold the plate off the door
  const studs = [[-0.15, -0.15], [0.15, -0.15], [-0.15, 0.15], [0.15, 0.15]].map(([x, y]) =>
    rod({ path: [[x, y, -0.47], [x, y, -Math.sqrt((radius - wall) ** 2 - x ** 2 - y ** 2) - 0.004]], radius: 0.008, sides: 8, ...plate }))
  return join(armour, cushion, studs)
})

// the webbing strap across behind him, with its buckle: what keeps him in if the door comes open
part('turret-interior/strap', ({ radius, wall }) => {
  const inside = radius - wall, web = { colour: colour('#7a6f52'), material: 'cloth' }, steel = { colour: colour('#5d6062'), material: 'steel' }
  const out = s => v3norm([s * 0.35, -0.13, -0.405])                    // where each end is anchored, beside the door
  const strap = rod({ path: [v3scale(out(-1), inside - 0.02), [-0.18, -0.165, -0.427], [0.18, -0.165, -0.427], v3scale(out(1), inside - 0.02)], section: [0.045, 0.003], across: [0, 1, 0], bends: 1, ...web })
  const lugs = [-1, 1].map(s => rod({ path: [v3scale(out(s), inside - 0.028), v3scale(out(s), inside + 0.004)], radius: 0.008, sides: 8, ...steel }))
  const buckle = box({ size: [0.05, 0.055, 0.008], at: [0.06, -0.165, -0.424], bevel: 0.002, ...steel })
  return join(strap, lugs, buckle)
})

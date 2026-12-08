// The door: the cap of the ball behind the gunner, hinged at its lower edge, with two latches whose handles are
// pushed all the way up to lock. He gets in and out through it, from inside the aircraft, with the guns full down.
// That it is so is from the manuals; its size is not given (about 0.5 to 0.6 m across in the photographs).
const DOOR_OUT = 150.6                            // degrees from the gun axis where the door begins: 6 mm clear of the shell

part('turret-interior/door', ({ radius, castings, wall }) => {
  const cast = { colour: colour(castings), material: 'painted aluminium' }
  // a point on the door's rim (or a little inside the ball from it), `round` degrees round the gun axis
  const rim = (round, r = radius - 0.006) => [r * Math.sin(150 * DEG) * Math.cos(round * DEG), -r * Math.sin(150 * DEG) * Math.sin(round * DEG), r * Math.cos(150 * DEG)]
  // the panel in section, from the middle out along the inside (with its stiffening rib) and back along the outside
  const arc = (r, a) => [r * Math.sin(a * DEG), r * Math.cos(a * DEG)], open = 180 - DOOR_OUT, inside = radius - wall
  const section = [[0, inside], ...[6, 12, 18, 22].map(a => arc(inside, a)), arc(inside - 0.01, 22.6), arc(inside - 0.01, 25.4), arc(inside, 26), arc(inside, open),
    arc(radius, open), ...[24, 18, 12, 6].map(a => arc(radius, a)), [0, radius]]
  const panel = lathe({ profile: section, sides: 60, ...cast }).turn({ x: -90 })
  const round = a => [-Math.sin(a * DEG), -Math.cos(a * DEG), 0]                 // the way the rim runs there
  const block = (a, size) => rod({ path: [rim(a, radius - 0.03), rim(a, radius - 0.004)], section: size, across: round(a), ...cast })
  const hinges = [72, 108].map(a => block(a, [0.05, 0.03]))
  // a latch: the block whose bolt reaches over onto the shell, and its handle standing in toward the gunner
  const latches = [228, 312].map(a => {
    const at = rim(a, radius - 0.024), inward = v3scale(v3norm(at), -1), tip = v3mad(v3mad(at, inward, 0.07), [0, 1, 0], 0.03)
    return join(block(a, [0.04, 0.03]),
      rod({ path: [at, tip], radius: 0.006, sides: 8, colour: colour('#6b6e70'), material: 'steel' }),
      ball({ at: tip, radius: 0.014, sides: 10, rings: 5, colour: colour('#7d1d15'), material: 'paint' }))
  })
  return join(panel, hinges, latches)
})

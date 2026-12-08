// The two gear cases on the end bells: elevation on the left, azimuth on the right. What they are and which side
// they are on is from the manuals; sizes are from photographs.
// the two gear cases on the end bells, each with a clutch handle to free the ball for the hand cranks
part('turret-interior/gear cases', ({ castings, radius, wall }) => {
  const cast = { colour: colour(castings), material: 'painted aluminium' }, inside = radius - wall
  const one = s => {
    const out = v3norm([s * 0.43, 0.18, -0.02]), at = v3scale(out, inside - 0.075)
    const body = lathe({ profile: [[0, 0], [0.05, 0], [0.06, 0.008], [0.06, 0.05], [0.045, 0.062], [0.02, 0.066], [0, 0.066]], sides: 16, bevel: 0.003, ...cast }).turn({ z: s * 90 }).move([at[0] + s * 0.03, at[1], at[2]])
    const foot = rod({ path: [at, v3scale(out, inside + 0.004)], radius: 0.03, sides: 10, ...cast })
    const tip = [s * 0.325, 0.135, 0.03]
    const clutch = join(rod({ path: [[at[0] - s * 0.03, at[1], at[2]], tip], radius: 0.006, sides: 8, colour: colour('#6b6e70'), material: 'steel' }), ball({ at: tip, radius: 0.015, sides: 10, rings: 5, colour: colour('#7d1d15'), material: 'paint' }))
    return join(body, foot, clutch)
  }
  return join(one(-1), one(1))
})

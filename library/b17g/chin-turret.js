// The gun positions: thirteen .50 calibre guns. Each turret's guns point where its two settings say; the
// hand-held guns point where they are usually left.
// The way a turret's guns point: `turn` degrees to the right of dead ahead, `aim` degrees above level.
const pointing = (turn, aim) => { const t = turn * Math.PI / 180, a = aim * Math.PI / 180; return [Math.sin(t) * Math.cos(a), Math.sin(a), Math.cos(t) * Math.cos(a)] }
// a pair of guns `apart` metres from each other about a pivot, starting `from` metres along their aim
const pair = (fifty, pivot, turn, aim, apart, from, out, sides) => {
  const d = pointing(turn, aim), right = [Math.cos(turn * Math.PI / 180), 0, -Math.sin(turn * Math.PI / 180)]
  return [-1, 1].map(s => fifty({ at: v3mad(v3mad(pivot, right, s * apart / 2), d, from), aim: d, out, sides }))
}

// The Bendix chin turret: a drum under the nose that turns about its own upright axis.
part('b17g/chin turret', ({ hull, fifty, detail, chinTurn, chinAim }) => {
  if (!detail) return join()
  const at = [0, hull.belly(1.2) + 0.03, -1.2], sides = [0, 10, 24][detail]
  const drum = lathe({ profile: [[0, -0.42], [0.25, -0.4], [0.4, -0.28], [0.43, -0.1], [0.43, 0.05], [0, 0.05]], sides, colour: colour(hull.metal), material: 'aluminium' }).move(at)
  return join(drum, pair(fifty, v3add(at, [0, -0.2, 0]), chinTurn, chinAim, 0.26, 0.15, 0.9, sides / 2))
})

// The Sperry top turret: a Plexiglas dome behind the pilots, turning all the way round.
part('b17g/top turret', ({ hull, fifty, detail, topTurn, topAim }) => {
  if (!detail) return join()
  const at = [0, hull.top(5.02) - 0.05, -5.02], sides = [0, 10, 24][detail]
  return join(ball({ at, radius: 0.5, sides, rings: sides / 2, material: 'glass' }), pair(fifty, at, topTurn, topAim, 0.34, 0.35, 0.85, sides / 2))
})

// The Sperry ball turret, from outside. The lab's `turret-interior` is the same ball from within: 44 in across,
// bores 28 in apart, 24 in of barrel outside it.
part('b17g/ball turret', ({ hull, fifty, detail, ballTurn, ballAim }) => {
  const at = [0, -1.19, -10.8], sides = [6, 10, 24][detail]
  const shell = ball({ at, radius: 0.559, sides, rings: Math.max(3, sides / 2), colour: colour(hull.metal), material: 'aluminium' })
  return detail ? join(shell, pair(fifty, at, ballTurn, ballAim, 0.711, 0.3, 0.741, sides / 2)) : shell
})

// The tail guns: the original "stinger", two guns through a canvas boot at the very end of the hull.
part('b17g/tail guns', ({ hull, fifty, detail, tailTurn, tailAim }) => {
  if (!detail) return join()
  const at = [0, hull.middle(22.0), -22.0]
  // dead astern is turn 180; to the aircraft's right of that is then a smaller angle
  return join(pair(fifty, at, 180 - tailTurn, tailAim, 0.2, 0.05, 0.731, [0, 4, 8][detail]))
})

// The hand-held guns: one in each waist window, one in each cheek window, one in the radio room's roof hatch.
part('b17g/hand guns', ({ hull, fifty, detail }) => {
  if (!detail) return join()
  const sides = [0, 4, 8][detail], gun = (station, degrees, aim, out) => fifty({ at: hull.skin(station, degrees, -0.25), aim, out: out + 0.25, sides })
  return join(
    gun(12.2, 54, [1, -0.1, -0.3], 0.9), gun(12.2, -54, [-1, -0.1, -0.3], 0.9),          // waist, right and left
    gun(2.2, 67, [0.75, -0.05, 0.66], 0.7), gun(1.6, -67, [-0.75, -0.05, 0.66], 0.7),     // cheek, right and left
    gun(9.9, 0, [0, 0.6, -0.8], 0.9),                                                     // radio room
  )
})

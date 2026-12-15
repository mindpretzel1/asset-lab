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

// The Sperry top turret, behind the pilots, turning all the way round: its two guns. They start inside the dome.
part('b17g/top turret', ({ hull, fifty, detail, topTurn, topAim }) => {
  if (!detail) return join()
  // their trunnions are 12 cm above the roof: level and to the side, the barrels clear it
  return join(pair(fifty, [0, hull.top(5.02) + 0.12, -5.02], topTurn, topAim, 0.34, 0.3, 0.9, [0, 5, 12][detail]))
})

// Its Plexiglas dome: upright sides and a rounded top, a metre across. A part of its own, all glass, so that the
// game draws it as glass.
part('b17g/top turret dome', ({ hull, detail }) => {
  if (!detail) return join()
  const sides = [0, 10, 24][detail]
  return lathe({ profile: [[0, -0.08], [0.5, -0.08], [0.5, 0.14], [0.45, 0.3], [0.33, 0.42], [0.17, 0.49], [0, 0.51]], sides, material: 'glass' }).move([0, hull.top(5.02), -5.02])
})

// The Sperry ball turret, from outside. The lab's `turret-interior` is the same ball from within: 44 in across,
// bores 28 in apart, 24 in of barrel outside it.
part('b17g/ball turret', ({ hull, fifty, detail, ballTurn, ballAim }) => {
  const at = [0, -1.19, -10.8], sides = [6, 10, 24][detail]
  const shell = ball({ at, radius: 0.559, sides, rings: Math.max(3, sides / 2), colour: colour(hull.metal), material: 'aluminium' })
  return detail ? join(shell, pair(fifty, at, ballTurn, ballAim, 0.711, 0.3, 0.741, sides / 2)) : shell
})

// The tail guns: the original "stinger", two guns on one mount through a canvas boot at the very end of the hull.
// The boot stands on the hull's last frame and the guns start inside it, so that turned they go no deeper into
// the hull than they are at rest.
part('b17g/tail guns', ({ hull, fifty, detail, tailTurn, tailAim }) => {
  if (!detail) return join()
  const end = [0, hull.middle(hull.end), -hull.end], sides = [0, 4, 8][detail]
  const boot = lathe({ profile: [[0, 0.0005], [0.17, 0.0005], [0.16, 0.1], [0.1, 0.19], [0, 0.22]], sides: sides * 2, colour: colour('#4f4a3a'), material: 'cloth' }).turn({ x: -90 }).move(end)
  // dead astern is turn 180; to the aircraft's right of that is then a smaller angle
  return join(boot, pair(fifty, v3add(end, [0, 0, -0.07]), 180 - tailTurn, tailAim, 0.2, 0, 0.611, sides))
})

// The hand-held guns: one in each waist window, one in each cheek window, one in the radio room's roof hatch.
// Each turns about a point 4 cm inside its window's pane, where its mount is: any deeper and the barrel would
// meet the window's frame before the end of its travel.
part('b17g/hand guns', ({ hull, fifty, detail, waistTurn, waistAim, cheekTurn, cheekAim, radioTurn, radioAim }) => {
  if (!detail) return join()
  const sides = [0, 4, 8][detail], DEG = Math.PI / 180
  // the way a side gun points: `turn` degrees forward of straight out to its side, `aim` above level
  const out = (side, turn, aim) => [side * Math.cos(turn * DEG) * Math.cos(aim * DEG), Math.sin(aim * DEG), Math.sin(turn * DEG) * Math.cos(aim * DEG)]
  const gun = (station, degrees, aim, length, inside = 0.04) => fifty({ at: hull.skin(station, degrees, -inside), aim, out: length + inside, sides })
  // the radio room gun fires up and back through the open hatch, from a mount on the bulkhead behind it
  const radio = hull.skin(9.85, 0, -0.05), back = [Math.sin(radioTurn * DEG) * Math.cos(radioAim * DEG), Math.sin(radioAim * DEG), -Math.cos(radioTurn * DEG) * Math.cos(radioAim * DEG)]
  return join(
    gun(13.3, 76, out(1, waistTurn, waistAim), 0.9), gun(13.3, -76, out(-1, waistTurn, waistAim), 0.9),           // waist, right and left
    gun(2.2, 67, out(1, 45 + cheekTurn, cheekAim), 0.7), gun(1.6, -67, out(-1, 45 + cheekTurn, cheekAim), 0.7),   // cheek, right and left
    fifty({ at: radio, aim: back, out: 0.95, sides }),
    rod({ path: [v3mad(radio, back, 0.06), [0, radio[1] - 0.1, -10.21]], radius: 0.02, sides: 5, colour: colour('#3a3b3e'), material: 'parkerized' }),
  )
})

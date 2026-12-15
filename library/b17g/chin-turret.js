// The gun positions: thirteen .50 calibre guns. Each is built pointing dead ahead and then turned about the point
// its mount turns on, to where its two settings say: elevated first, then swung. A game that turns the parts
// itself (the asset's `moves`) then gets the same shape. Where each is, and its settings, is in the asset's `guns`.
const mounted = (settings, name, sides) => {
  const g = settings.guns.find(x => x.name === name), [turn, aim] = settings.heading(g, settings)
  const ahead = join(g.across.map(x => settings.fifty({ at: [g.pivot[0] + x, g.pivot[1], g.pivot[2] + g.from], aim: [0, 0, 1], out: g.out, sides })))
  return { at: g.pivot, turn, aim, guns: ahead.turn({ x: -aim, y: turn }, g.pivot) }
}

// The Bendix chin turret: a drum under the nose that turns about its own upright axis; its two guns rise and
// fall in it.
part('b17g/chin turret', settings => {
  const { hull, detail } = settings
  if (!detail) return join()
  const at = [0, hull.belly(1.2) + 0.03, -1.2], sides = [0, 10, 24][detail], m = mounted(settings, 'chin turret guns', sides / 2)
  const drum = lathe({ profile: [[0, -0.42], [0.25, -0.4], [0.4, -0.28], [0.43, -0.1], [0.43, 0.05], [0, 0.05]], sides, colour: colour(hull.metal), material: 'aluminium' }).move(at)
  return { 'chin turret': drum.turn({ y: m.turn }, at), 'chin turret guns': m.guns }
})

// The Sperry top turret, behind the pilots, turning all the way round. Its Plexiglas dome, upright sides and a
// rounded top, a metre across, is a part of its own, all glass, so that the game draws it as glass; it turns with
// the guns. The guns start inside it; their trunnions are 12 cm above the roof, so that level and to the side
// the barrels clear it.
part('b17g/top turret', settings => {
  const { hull, detail } = settings
  if (!detail) return join()
  const sides = [0, 10, 24][detail], m = mounted(settings, 'top turret guns', sides / 2), foot = [0, hull.top(5.02), -5.02]
  const dome = lathe({ profile: [[0, -0.08], [0.5, -0.08], [0.5, 0.14], [0.45, 0.3], [0.33, 0.42], [0.17, 0.49], [0, 0.51]], sides, material: 'glass' }).move(foot)
  return { 'top turret dome': dome.turn({ y: m.turn }, foot), 'top turret guns': m.guns }
})

// The Sperry ball turret, from outside. The lab's `turret-interior` is the same ball from within: 44 in across,
// bores 28 in apart, 24 in of barrel outside it. The whole ball turns and tips with its guns.
part('b17g/ball turret', settings => {
  const { hull, detail } = settings, sides = [6, 10, 24][detail], g = settings.guns.find(x => x.name === 'ball turret')
  const [turn, aim] = settings.heading(g, settings)
  const shell = ball({ at: g.pivot, radius: 0.559, sides, rings: Math.max(3, sides / 2), colour: colour(hull.metal), material: 'aluminium' }).turn({ x: -aim, y: turn }, g.pivot)
  // from far off, the ball alone: it still turns as its settings say, so that its moves hold at every distance
  if (!detail) return shell
  return join(shell, mounted(settings, 'ball turret', sides / 2).guns)
})

// The tail guns: the original "stinger", two guns on one mount through a canvas boot at the very end of the hull.
// The boot stands on the hull's last frame and the guns start inside it, so that turned they go no deeper into
// the hull than they are at rest.
part('b17g/tail guns', settings => {
  const { hull, detail } = settings
  if (!detail) return join()
  const end = [0, hull.middle(hull.end), -hull.end], sides = [0, 4, 8][detail]
  const boot = lathe({ profile: [[0, 0.0005], [0.17, 0.0005], [0.16, 0.1], [0.1, 0.19], [0, 0.22]], sides: sides * 2, colour: colour('#4f4a3a'), material: 'cloth' }).turn({ x: -90 }).move(end)
  return { 'tail gun boot': boot, 'tail guns': mounted(settings, 'tail guns', sides).guns }
})

// The hand-held guns: one in each waist window, one in each cheek window, one in the radio room's roof hatch.
// Each turns about a point 4 cm inside its window's pane, where its mount is: any deeper and the barrel would
// meet the window's frame before the end of its travel.
part('b17g/hand guns', settings => {
  const { detail } = settings
  if (!detail) return join()
  const sides = [0, 4, 8][detail], names = ['right waist gun', 'left waist gun', 'right cheek gun', 'left cheek gun', 'radio gun']
  const guns = Object.fromEntries(names.map(name => [name, mounted(settings, name, sides).guns]))
  // the radio room gun fires up and back through the open hatch, from a ball on a post from the bulkhead behind it
  const at = mounted(settings, 'radio gun', sides).at, dark = colour('#3a3b3e')
  const mount = join(ball({ at, radius: 0.04, sides: 8, rings: 4, colour: dark, material: 'parkerized' }), rod({ path: [v3add(at, [0, -0.012, -0.02]), [0, at[1] - 0.1, -10.21]], radius: 0.02, sides: 5, colour: dark, material: 'parkerized' }))
  return Object.assign(guns, { 'radio gun mount': mount })
})

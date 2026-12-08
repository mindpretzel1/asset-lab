// The two bungs in the top head: a 2 inch one to fill and pour by, a 3/4 inch one to let air in. Bare steel plugs.
part('oil-drum/bungs', () => {
  const plug = (radius, x) => lathe({
    profile: [[radius * 1.25, 0.856], [radius * 1.25, 0.864], [radius, 0.866], [radius, 0.872], [radius * 0.55, 0.872], [radius * 0.5, 0.866], [0, 0.866]],
    sides: 10, bevel: 0.001, at: [x, 0, 0], colour: colour('#6d6d6d'), material: 'steel',
  })
  return join(plug(0.032, 0.19), plug(0.015, -0.2))
})

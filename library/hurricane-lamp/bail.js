// The bail: the wire carrying handle, hooked into an ear on each tube. It swings; left alone it falls to one side
// or the other, never to quite the same place twice.
part('hurricane-lamp/bail', ({ bail, seed }) => {
  const chance = seeded(seed), side = chance() < 0.5 ? -1 : 1, fallen = bail * (0.8 + 0.2 * chance())
  const pivot = [0, 0.245, 0], path = []
  for (let i = 0; i <= 12; i++) { const a = i / 12 * Math.PI; path.push([0.0885 * Math.cos(a), 0.245 + 0.165 * Math.sin(a), 0]) }
  return rod({ path, radius: 0.002, sides: 5, colour: colour('#6a6a6a'), material: 'steel' }).turn({ x: side * fallen }, pivot)
})

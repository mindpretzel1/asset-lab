// The handle: a leather strap through two steel loops riveted to the flat of the lid, built with the lid shut and
// turned with it. Leather, not steel: the makers' boxes kept leather handles through the war.
part('tool-chest-opus/handle', ({ chest, lid }) => {
  const y = chest.body + 0.0025 + chest.skirt + chest.roof, steel = colour('#6e6e68')
  const loop = x => rod({ path: [[x, y + 0.001, -0.012], [x, y + 0.012, -0.010], [x, y + 0.014, 0], [x, y + 0.012, 0.010], [x, y + 0.001, 0.012]], radius: 0.003, sides: 6, colour: steel, material: 'steel' })
  // the strap's ends lie on the tops of the loops (where it is stitched round them), and it lies almost flat between, as a strap does when no hand holds it
  const strap = rod({ path: [[-0.075, y + 0.0195, 0], [-0.06, y + 0.021, 0], [-0.035, y + 0.0225, 0], [0.035, y + 0.0225, 0], [0.06, y + 0.021, 0], [0.075, y + 0.0195, 0]], section: [0.022, 0.005], across: [0, 0, 1], colour: colour('#33200f'), material: 'paint' })
  const L = chest.length, D = chest.depth, y0 = chest.body + 0.0025
  return join(loop(-0.075), loop(0.075), strap).turnAbout([L / 2, y0, -(D / 2 + 0.0022)], [-L / 2, y0, -(D / 2 + 0.0022)], lid)
})

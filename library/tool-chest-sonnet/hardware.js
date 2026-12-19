// The lid's key lock, its two hinges at the back, and the folding handle at each end on a pair of brackets.
part('tool-chest-sonnet/hardware', ({ chest: C }) => {
  const lock = join(
    box({ size: [0.044, 0.028, 0.004], at: [0, 0.34, C.depth / 2 + C.lid + 0.0015], bevel: 0.001, colour: colour('#8a6a2c'), material: 'brass' }),
    box({ size: [0.006, 0.012, 0.003], at: [0, 0.34, C.depth / 2 + C.lid + 0.0045], colour: colour('#1a1a1a'), material: 'steel' }))        // the keyhole
  const hinge = x => rod({ path: [[x - 0.03, C.case, -C.depth / 2 - 0.004], [x + 0.03, C.case, -C.depth / 2 - 0.004]], radius: 0.006, sides: 6, colour: colour('#6d6d6d'), material: 'steel' })
  const handle = s => join(
    [-0.07, 0.07].map(z => box({ size: [0.008, 0.03, 0.022], at: [s * (C.width / 2 + 0.0035), 0.205, z], bevel: 0.001, colour: colour('#6d6d6d'), material: 'steel' })),
    rod({ path: [[s * (C.width / 2 + 0.003), 0.205, -0.07], [s * (C.width / 2 + 0.036), 0.205, -0.07], [s * (C.width / 2 + 0.036), 0.205, 0.07], [s * (C.width / 2 + 0.003), 0.205, 0.07]], bends: 2, radius: 0.0045, sides: 6, colour: colour('#777777'), material: 'steel' }))
  return join(lock, hinge(-0.18), hinge(0.18), handle(-1), handle(1))
})

// A few tools in the tray, each lying half a millimetre above the tray's floor: two open-end wrenches and a
// screwdriver, either side of the divider. Bare forged steel; the screwdriver's handle is wood.
part('tool-chest-opus/tools', ({ chest, tools, seed }) => {
  if (!tools) return { tools: new Shape([]) }
  const rng = seeded(seed * 5 + 1), j = () => rng.between(-0.01, 0.01)
  const floor = chest.body - 0.006 - 0.058 + 0.002 + 0.0005, steel = colour('#6c6c68')
  const wrench = (x, z, len, yaw) => join(
    box({ size: [len, 0.004, 0.011], base: [0, floor, 0], bevel: 0.001, colour: steel, material: 'steel' }),
    box({ size: [0.026, 0.006, 0.030], base: [-len / 2 - 0.008, floor, 0], bevel: 0.002, colour: steel, material: 'steel' }),
    box({ size: [0.022, 0.006, 0.026], base: [len / 2 + 0.007, floor, 0], bevel: 0.002, colour: steel, material: 'steel' }),
  ).turn({ y: yaw }).move([x, 0, z])
  const driver = join(
    lathe({ profile: [[0, 0], [0.011, 0.004], [0.012, 0.090], [0.009, 0.100], [0, 0.100]], sides: 8, colour: colour('#6b4a2c'), material: 'wood' }),
    lathe({ profile: [[0, 0.098], [0.0035, 0.098], [0.0035, 0.230], [0.0015, 0.240], [0, 0.240]], sides: 6, colour: steel, material: 'steel' }),
  ).turn({ z: -90 }).turn({ y: rng.between(-6, 6) }).move([-0.12 + j(), floor + 0.012, 0.052 + 0.4 * j()])
  return { tools: join(wrench(0.06 + j(), 0.045 + 0.5 * j(), 0.13, rng.between(-8, 8)), wrench(0.10 + j(), -0.048 + 0.5 * j(), 0.16, rng.between(-8, 8)), driver) }
})

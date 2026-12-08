// The two boxes that hang from the underside of the ammunition boxes: the switch box on the left, the oxygen
// regulator on the right. What they are and which side they are on is from the manuals; sizes are from photographs.
// (The height of that underside is `boxFloor` in the asset's layout.)
const FITTINGS_Z = 0.3                            // how far ahead of the middle of the ball the two boxes hang

// the main switch box, "convenient to the gunner's left hand": sight, main power, and a selector for each gun
part('turret-interior/switch box', ({ boxFloor }) => {
  const sheet = { colour: colour('#8e9192'), material: 'aluminium' }, steel = { colour: colour('#6b6e70'), material: 'steel' }
  const x = -0.29, y = 0.19, z = FITTINGS_Z
  const body = box({ size: [0.13, 0.075, 0.05], at: [x, y, z], bevel: 0.004, ...sheet })
  const toggles = [-0.045, -0.015, 0.015, 0.045].map(d => join(
    lathe({ profile: [[0, 0], [0.007, 0], [0.007, 0.004], [0, 0.004]], sides: 10, ...steel }).turn({ x: -90 }).move([x + d, y - 0.012, z - 0.025]),
    rod({ path: [[x + d, y - 0.012, z - 0.028], [x + d, y - 0.003, z - 0.043]], radius: [0.0025, 0.0035], sides: 6, ...steel })))
  // the conduit leaves its top through a gland nut and goes up into the structure
  const nut = lathe({ profile: [[0, 0], [0.015, 0], [0.015, 0.012], [0, 0.012]], sides: 6, ...steel }).move([x, y + 0.0375, z])
  const conduit = rod({ path: [[x, y + 0.045, z], [x, boxFloor + 0.004, z]], radius: 0.011, sides: 10, colour: colour('#77797a'), material: 'aluminium' })
  return join(body, toggles, nut, conduit)
})

// the oxygen regulator, on the right: its face is toward the gunner
// (the bezel and the knob stand half a millimetre off the face: sunk into it they would count as poking through)
part('turret-interior/oxygen regulator', ({ boxFloor }) => {
  const black = { colour: colour('#141517'), material: 'painted aluminium' }
  const x = 0.285, y = 0.19, z = FITTINGS_Z
  const body = lathe({ profile: [[0, 0], [0.05, 0], [0.052, 0.006], [0.052, 0.045], [0, 0.045]], sides: 24, bevel: 0.002, ...black }).turn({ x: -90 }).move([x, y, z + 0.02])
  const bezel = lathe({ profile: [[0.024, 0.0005], [0.03, 0.0005], [0.03, 0.005], [0.024, 0.005], [0.024, 0.0005]], sides: 20, open: true, colour: colour('#6b6e70'), material: 'steel' }).turn({ x: -90 }).move([x, y + 0.012, z - 0.025])
  const knob = lathe({ profile: [[0, 0.0005], [0.012, 0.0005], [0.014, 0.004], [0.014, 0.012], [0, 0.014]], sides: 12, colour: colour('#7d1d15'), material: 'paint' }).turn({ x: -90 }).move([x - 0.02, y - 0.03, z - 0.025])
  const hanger = rod({ path: [[x, y + 0.04, z], [x, boxFloor + 0.004, z]], radius: 0.012, sides: 8, ...black })
  // the hose to his mask: corrugated rubber, lying back along the top of the gun, clear of his knee
  const hose = rod({ path: [[x + 0.03, y - 0.03, z], [0.335, 0.075, z - 0.04], [0.33, 0.062, 0], [0.29, 0, -0.1]], radius: 0.011, sides: 8, bends: 2, colour: colour('#1b1c1a'), material: 'rubber' })
  return join(body, bezel, knob, hanger, hose)
})

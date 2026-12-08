// The two guns, for now as plain blocks of the right size in the right place: the real ones are the asset
// `twin-fifties`. Bores 28 in apart, level with the middle of the ball; 24 in of each barrel stands outside it.
const BORES_APART = 0.711
part('turret-interior/guns', ({ radius }) => {
  const dark = colour('#232527'), x = BORES_APART / 2
  const muzzle = Math.sqrt(radius ** 2 - x ** 2) + 0.61, back = muzzle - 1.365      // the back plate; the buffer tube stands 64 mm behind it
  const one = join(
    box({ size: [0.085, 0.13, 0.65], at: [0, -0.02, back + 0.325], bevel: 0.004, colour: dark, material: 'steel' }),          // the receiver
    rod({ path: [[0, 0, back + 0.65], [0, 0, muzzle - 0.015]], radius: 0.024, sides: 16, colour: dark, material: 'steel' }),      // the barrel jacket
    rod({ path: [[0, 0, muzzle - 0.02], [0, 0, muzzle]], radius: 0.012, sides: 12, colour: dark, material: 'steel' }),
    rod({ path: [[0, 0.03, back - 0.064], [0, 0.03, back + 0.01]], radius: 0.019, sides: 12, colour: dark, material: 'steel' }),     // the buffer tube
  )
  return join(one.move([-x, 0, 0]), one.move([x, 0, 0]))
})

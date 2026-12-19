// Two spring catches on the front of the body near the ends, and the staple of the hasp between them: small
// pressings whose backs are set half a millimetre into the wall.
part('tool-chest-opus/catches', ({ chest }) => {
  const D = chest.depth, H = chest.body, steel = colour('#7a7a74')
  const plate = (x, w, h, y) => box({ size: [w, h, 0.005], at: [x, y, D / 2 + 0.002], bevel: 0.0012, colour: steel, material: 'steel' })
  return join(plate(-0.175, 0.030, 0.036, H - 0.024), plate(0.175, 0.030, 0.036, H - 0.024), plate(0, 0.016, 0.018, H - 0.016))
})

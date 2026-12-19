// The three grips: two end plates of pressed steel standing on the top section, and three bars between them, side by side
// through the thin way of the can. Seen from the front they make the can's flat-topped carrying handle.
part('jerry-cans-sonnet/handles', ({ wide, tiers, seed, paint, place, shaped }) => {
  const top = 0.21, bars = [-0.047, 0, 0.047], tint = tone(colour(paint), 0.92)
  const plate = x => box({ size: [0.005, 0.049, 0.134], at: [x, top + 0.0215, 0], colour: tint, material: 'painted steel' })
  const bar = z => rod({ path: [[-0.028, top + 0.0465, z], [0.148, top + 0.0465, z]], radius: 0.0065, sides: 6, colour: tint, material: 'painted steel' })
  const one = join(plate(-0.03), plate(0.15), bars.map(bar))
  return join(place(wide, tiers, seed).map(can => shaped(can, one)))
})

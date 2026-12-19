// The can bodies: three sections as the US can was made (a top, a middle and a bottom, joined by rolled seams, source 2),
// and the pressed X, which is painted into the surface relief (`pressedX()` in asset.js).
part('jerry-cans-sonnet/bodies', ({ wide, tiers, paint, seed, can: C, place, shaped }) => {
  const tint = colour(paint)
  const section = (y0, y1, inset, bevel, tone) => box({ size: [C.width - 2 * inset, y1 - y0, C.depth - 2 * inset], at: [0, (y0 + y1) / 2, 0], bevel, colour: tone, material: 'painted steel' })
  const one = c => join(
      section(-0.21, -0.17, 0, 0.008, c),             // bottom section
      section(-0.175, 0.145, 0.003, 0.006, c),         // middle section, a seam's width narrower
      section(0.14, 0.21, 0, 0.012, c))                // top section with the shoulder
  return join(place(wide, tiers, seed).map(can => shaped(can, one(tone(tint, can.tone)))))
})

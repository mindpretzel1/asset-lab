// The handle: a strap of the same steel, riveted on before enamelling. Out from the wall near the rim, down in a
// bow, back in near the base. Its ends stop inside the wall.
part('enamel-mug/handle', ({ height, diameter, body }) => {
  const R = diameter / 2, top = height * 0.80, low = height * 0.24, out = 0.034
  return rod({
    path: [[R - 0.001, top, 0], [R + out * 0.75, top + 0.002, 0], [R + out, (top + low) / 2 + 0.008, 0], [R + out * 0.55, low + 0.004, 0], [R - 0.001, low, 0]],
    bends: 2,
    section: [0.017, 0.0028],                      // 17 mm wide, under 3 mm thick
    across: [0, 0, 1],
    colour: colour(body),
    material: 'enamel',
  })
})

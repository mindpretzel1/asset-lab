// The carrying handle on the left: a steel loop, its two feet ending inside the wall. Painted with the body.
part('fire-extinguisher-opus/handle', ({ body, paint }) => {
  const R = body.radius
  return rod({
    path: [[-(R - 0.004), 0.300, 0], [-(R + 0.026), 0.305, 0], [-(R + 0.030), 0.330, 0], [-(R + 0.030), 0.380, 0], [-(R + 0.026), 0.392, 0], [-(R - 0.004), 0.395, 0]],
    radius: 0.006,
    sides: 8,
    bends: 1,
    colour: colour(paint),
    material: 'painted steel',
  })
})

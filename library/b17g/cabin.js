// The flight deck and the nose compartment, as far as they show through the glass.
part('b17g/cabin', ({ hull, detail }) => {
  if (detail < 2) return join()
  const green = colour('#5d6b45'), dark = colour('#26282a')
  // a seat on its pedestal, standing on the flight deck's floor
  const seat = x => join(box({ size: [0.3, 0.26, 0.3], at: [x, 0.5, -4.05], colour: green }), box({ size: [0.46, 0.08, 0.46], at: [x, 0.62, -4.05], colour: green }), box({ size: [0.46, 0.6, 0.07], at: [x, 0.93, -4.3], colour: green }))
  return join(
    box({ size: [1.7, 0.04, 2.45], at: [0, 0.36, -4.015], colour: green }),               // the flight deck's floor, bulkhead to bulkhead
    seat(-0.42), seat(0.42),
    box({ size: [0.9, 0.34, 0.06], at: [0, 0.84, -3.22], colour: dark }),                 // the instrument panel
    box({ size: [0.12, 0.32, 0.04], at: [0, 0.52, -3.22], colour: dark }),                // and the stand it is on
    box({ size: [1.0, 0.04, 1.49], at: [0, -0.55, -2.045], colour: green }),              // the nose compartment's floor
    box({ size: [0.44, 0.06, 0.6], at: [0, -0.5, -1.1], colour: green }),                 // the bombardier's step, forward of it
    box({ size: [0.3, 0.3, 0.3], at: [0, -0.32, -0.97], colour: dark }),                  // the bombsight
  )
})

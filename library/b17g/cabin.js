// The flight deck, as far as it shows through the glass.
part('b17g/cabin', ({ hull, detail }) => {
  if (detail < 2) return join()
  const green = colour('#5d6b45'), dark = colour('#26282a')
  // a seat on its pedestal, standing on the flight deck's floor
  const seat = x => join(box({ size: [0.3, 0.26, 0.3], at: [x, 0.5, -4.05], colour: green }), box({ size: [0.46, 0.08, 0.46], at: [x, 0.62, -4.05], colour: green }), box({ size: [0.42, 0.5, 0.07], at: [x, 0.88, -4.3], colour: green }))
  return join(
    box({ size: [1.7, 0.04, 2.45], at: [0, 0.36, -4.015], colour: green }),               // the flight deck's floor, bulkhead to bulkhead
    seat(-0.42), seat(0.42),
    box({ size: [0.9, 0.34, 0.06], at: [0, 0.84, -3.22], colour: dark }),                 // the instrument panel
    box({ size: [0.12, 0.32, 0.04], at: [0, 0.52, -3.22], colour: dark }),                // and the stand it is on
  )
})

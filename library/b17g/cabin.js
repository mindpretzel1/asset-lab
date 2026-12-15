// The flight deck, as far as it shows through the glass: two seats side by side with armour behind them, a
// control column with a half wheel before each, the pedestal with the throttles between them, the instrument
// panel under its glare shield, and behind the pilots the column the top turret stands on. No people.
part('b17g/cabin', ({ hull, detail }) => {
  if (detail < 2) return join()
  const green = colour('#3f4a3a'), cloth = colour('#4f4a3a'), black = colour('#17181a'), steel = colour('#55585b'), wood = colour('#5a4a34')
  const FLOOR = 0.38                                                           // the top of the flight deck's floor
  // a seat on its pedestal: pad, back, head rest, and the armour plate behind it
  const seat = x => join(
    box({ size: [0.3, 0.2, 0.3], at: [x, FLOOR + 0.1, -4.05], colour: green, material: 'painted steel' }),
    box({ size: [0.46, 0.08, 0.46], at: [x, FLOOR + 0.24, -4.05], bevel: 0.02, colour: cloth, material: 'cloth' }),
    box({ size: [0.42, 0.5, 0.07], at: [x, FLOOR + 0.5, -4.3], bevel: 0.02, colour: cloth, material: 'cloth' }),
    box({ size: [0.24, 0.16, 0.06], at: [x, FLOOR + 0.8, -4.31], bevel: 0.02, colour: cloth, material: 'cloth' }),
    box({ size: [0.44, 0.6, 0.02], at: [x, FLOOR + 0.42, -4.342], colour: steel, material: 'painted steel' }),
  )
  // A control column and its wheel: three spokes and the lower two thirds of a rim, open at the top.
  const column = x => {
    const hub = [x, FLOOR + 0.62, -3.62], arc = Array.from({ length: 9 }, (v, k) => { const a = (-120 + 30 * k) * Math.PI / 180; return [hub[0] + 0.17 * Math.sin(a), hub[1] - 0.17 * Math.cos(a), hub[2] - 0.03] })
    return join(
      rod({ path: [[x, FLOOR - 0.01, -3.5], [x, FLOOR + 0.5, -3.56], v3add(hub, [0, 0, 0.01])], radius: 0.022, sides: 6, colour: black, material: 'painted steel' }),
      ball({ at: v3add(hub, [0, 0, -0.01]), radius: 0.04, sides: 8, rings: 4, colour: black, material: 'painted steel' }),
      rod({ path: arc, radius: 0.012, sides: 5, colour: black, material: 'painted steel' }),
      [0, 4, 8].map(k => rod({ path: [v3add(hub, [0.004 * (k - 4), 0, -0.02]), arc[k]], radius: 0.01, sides: 4, colour: black, material: 'painted steel' })),
    )
  }
  // the pedestal between the seats: four throttle levers with silver knobs, and the propeller controls beside them
  const lever = (x, z, knob) => join(rod({ path: [[x, FLOOR + 0.5, z], [x, FLOOR + 0.66, z + 0.04]], radius: 0.006, sides: 4, colour: steel, material: 'steel' }), ball({ at: [x, FLOOR + 0.67, z + 0.042], radius: 0.016, sides: 6, rings: 4, colour: knob, material: 'painted steel' }))
  const pedestal = join(
    box({ size: [0.26, 0.54, 0.62], at: [0, FLOOR + 0.26, -3.72], bevel: 0.02, colour: black, material: 'painted steel' }),
    [-0.06, -0.02, 0.02, 0.06].map(x => lever(x, -3.6, colour('#b9bcbf'))),
    [-0.045, -0.015, 0.015, 0.045].map(x => lever(x, -3.78, colour('#5a3d28'))),
  )
  // the instrument panel, right across, with the glare shield over it
  const panel = join(
    box({ size: [1.2, 0.36, 0.05], at: [0, FLOOR + 0.5, -3.22], colour: black, material: 'painted steel' }),
    box({ size: [0.14, 0.34, 0.04], at: [0, FLOOR + 0.16, -3.22], colour: black, material: 'painted steel' }),
    box({ size: [1.1, 0.03, 0.22], at: [0, FLOOR + 0.69, -3.3], colour: black, material: 'painted steel' }),
  )
  // what the top turret stands on: a column from the floor to just under its ring
  const turret = lathe({ profile: [[0, -0.01], [0.19, -0.01], [0.19, 0.03], [0.07, 0.05], [0.07, 0.82], [0.19, 0.86], [0.19, 0.9], [0, 0.9]], sides: 10, colour: green, material: 'painted steel' }).move([0, FLOOR, -5.02])
  return join(
    box({ size: [1.7, 0.04, 2.45], at: [0, FLOOR - 0.02, -4.015], colour: wood, material: 'wood' }),                // the floor, bulkhead to bulkhead
    seat(-0.42), seat(0.42), column(-0.42), column(0.42), pedestal, panel, turret,
  )
})

// The four power plants. Everything here is built about a thrust line: a nacelle faired into the wing behind
// it, the ring cowl, the engine inside the cowl, and the propeller.
// A nacelle's sections, each [metres aft of the propeller, its middle below the thrust line, width, up, down].
// The inboard ones are longer: the main wheels fold into them. A nacelle starts at its firewall, under the cowl
// flaps; the gap between cowl and nacelle is where the cooling air leaves.
const NACELLE = {
  inboard: [[1.12, 0, 1.36, 0.68, 0.68], [1.5, 0, 1.42, 0.71, 0.72], [2.1, 0.02, 1.42, 0.7, 0.76], [3.0, 0.06, 1.36, 0.6, 0.78], [3.8, 0.12, 1.22, 0.45, 0.72], [4.6, 0.22, 1.0, 0.3, 0.55], [5.4, 0.36, 0.7, 0.2, 0.36], [6.0, 0.4, 0.3, 0.1, 0.08]],
  outboard: [[1.12, 0, 1.36, 0.68, 0.68], [1.5, 0, 1.42, 0.71, 0.72], [2.1, 0.02, 1.4, 0.68, 0.74], [2.8, 0.08, 1.2, 0.5, 0.66], [3.5, 0.2, 0.8, 0.3, 0.42], [4.2, 0.34, 0.36, 0.1, 0.1]],
}
// A long way off the cowl and the nacelle are one shape with fewer sections.
const NACELLE_FAR = {
  inboard: [[0.2, 0, 1.2, 0.6, 0.6], [0.5, 0, 1.47, 0.735, 0.735], [1.3, 0, 1.44, 0.72, 0.72], [2.1, 0.02, 1.42, 0.7, 0.76], [3.8, 0.12, 1.22, 0.45, 0.72], [6.0, 0.4, 0.3, 0.1, 0.08]],
  outboard: [[0.2, 0, 1.2, 0.6, 0.6], [0.5, 0, 1.47, 0.735, 0.735], [1.3, 0, 1.44, 0.72, 0.72], [2.1, 0.02, 1.4, 0.68, 0.74], [4.2, 0.34, 0.36, 0.1, 0.1]],
}

part('b17g/nacelles', ({ engines, detail }) => {
  const sides = [8, 12, 28][detail], sections = detail ? NACELLE : NACELLE_FAR
  return join(engines.map(e => loft({
    rings: (e.inboard ? sections.inboard : sections.outboard).map(([aft, drop, width, up, down]) => ovalRing({ at: [e.x, e.y - drop, -(e.disc + aft)], width, up, down, sides })),
    colour: colour('#b3b7bb'), material: 'aluminium',
  })))
})

// The ring cowl, and the ring of cowl flaps behind it. Built about a thrust line that points along +z.
part('b17g/cowlings', ({ engines, detail, cowlFlaps }) => {
  if (!detail) return join()                                                  // a long way off it is part of the nacelle
  const sides = [0, 12, 28][detail]
  // [radius, metres ahead of the propeller's plane]: the lip, the outside, back up the inside, and round to the lip
  const outline = [[0.5, -0.27], [0.53, -0.2], [0.6, -0.18], [0.69, -0.24], [0.735, -0.42], [0.735, -1.05], [0.715, -1.05], [0.715, -0.45], [0.67, -0.3], [0.56, -0.27], [0.5, -0.27]]
  const ring = lathe({ profile: outline, open: true, sides, colour: colour('#b3b7bb'), material: 'aluminium' })
  // the cowl flaps are hinged to its back edge and open outward, all together
  const open = cowlFlaps * Math.PI / 180, FLAP = 0.23
  const flaps = lathe({ profile: [[0.735, -1.05], [0.74 + FLAP * Math.sin(open), -1.05 - FLAP * Math.cos(open)]], open: true, sides, colour: colour('#a9adb1'), material: 'aluminium' })
  const one = join(ring, flaps).turn({ x: 90 })
  // one part to each engine: a cowling can be shot away
  return Object.fromEntries(engines.map(e => ['cowling ' + e.number, one.move([e.x, e.y, -e.disc])]))
})

// The engine as it shows in the cowl's mouth: the nose case, nine cylinders, and the baffle plate behind them.
// The cowl is carried by the cylinder heads; the crankcase runs back into the nacelle, which carries the engine.
part('b17g/engines', ({ engines, detail }) => {
  if (!detail) return join()
  const grey = colour('#6d7074'), sides = [0, 6, 10][detail]
  // the nose case, the crankcase, the baffle plate round it, and the back of the engine inside the nacelle
  const body = lathe({ profile: [[0, -0.1], [0.12, -0.1], [0.2, -0.22], [0.26, -0.4], [0.3, -0.75], [0.3, -0.93], [0.67, -0.93], [0.67, -0.96], [0.3, -0.96], [0.3, -1.2], [0, -1.2]], sides: sides + 2, colour: grey, material: 'painted aluminium' }).turn({ x: 90 })
  // each cylinder ends inside the cowl's wall (the mid version's cowl has too few sides for that, and no cylinders)
  const cylinders = detail < 2 ? [] : Array.from({ length: 9 }, (v, k) => { const a = k * 40 * Math.PI / 180; return rod({ path: [[0.22 * Math.sin(a), 0.22 * Math.cos(a), -0.62], [0.722 * Math.sin(a), 0.722 * Math.cos(a), -0.62]], radius: 0.085, sides, colour: colour('#4a4c4f'), material: 'steel' }) })
  const one = join(body, cylinders)
  return join(engines.map(e => one.move([e.x, e.y, -e.disc])))
})

// The propellers: Hamilton Standard Hydromatic, three paddle blades, 11 ft 7 in across.
part('b17g/propellers', ({ engines, detail, pitch, feathered, propTurn, running }) => {
  if (!detail) return join()                                                  // a long way off they are a blur
  const R = 3.531 / 2, black = colour('#1b1c1d'), around = [4, 6, 10][detail], along = [3, 5, 9][detail]
  const hub = lathe({ profile: [[0, 0.33], [0.06, 0.31], [0.11, 0.22], [0.13, 0.05], [0.13, -0.2], [0, -0.2]], sides: around + 2, colour: colour('#9a9da0'), material: 'steel' }).turn({ x: 90 })
  // a blade's chord and thickness along its length, as shares of the radius: a round shank, then a wide paddle
  const chord = curveThrough([[0.05, 0.13], [0.2, 0.17], [0.45, 0.3], [0.7, 0.31], [0.9, 0.24], [1, 0.07]]), thick = curveThrough([[0.05, 0.13], [0.2, 0.1], [0.45, 0.045], [1, 0.012]])
  const blade = angle => loft({
    rings: Array.from({ length: along + 1 }, (v, k) => 0.05 + 0.95 * k / along).map(f => {
      // the blade is set to `angle` at three quarters of its radius and twists along its length
      const b = Math.min(89, Math.atan(Math.tan(angle * Math.PI / 180) * 0.75 / f) * 180 / Math.PI) * Math.PI / 180
      const d = [Math.cos(b), 0, Math.sin(b)], n = [-Math.sin(b), 0, Math.cos(b)]
      return Array.from({ length: around }, (w, j) => { const a = j / around * Math.PI * 2; return v3mad(v3mad([0, f * R, 0], d, chord(f) / 2 * Math.cos(a)), n, thick(f) / 2 * Math.sin(a)) })
    }),
    colour: black, material: 'painted aluminium',
  })
  const one = angle => join(hub, [0, 120, 240].map(a => blade(angle).turn({ z: a }))).turn({ z: propTurn })
  // Running, the blades are a blur (a part of its own, below). The hub is then in two halves that each end inside
  // the blur's lens: one shaft through it would show on both sides of it.
  const nose = lathe({ profile: [[0, 0.33], [0.06, 0.31], [0.11, 0.22], [0.13, 0.05], [0.13, 0.004], [0, 0.004]], sides: around + 2, colour: colour('#9a9da0'), material: 'steel' }).turn({ x: 90 })
  const back = lathe({ profile: [[0, -0.004], [0.125, -0.004], [0.125, -0.2], [0, -0.2]], sides: around + 2, colour: colour('#9a9da0'), material: 'steel' }).turn({ x: 90 })
  // one part to each engine: each turns on its own, and one may be stopped while the others run
  return Object.fromEntries(engines.map(e => ['propeller ' + e.number, (running && feathered !== e.number ? join(nose, back) : one(feathered === e.number ? 88 : pitch)).move([e.x, e.y, -e.disc])]))
})

// A running propeller: a thin lens of smoked glass out to the blades' tips. All glass, so that the game draws it
// as it draws a canopy: seen through.
part('b17g/propeller blur', ({ engines, detail, feathered, running }) => {
  if (!detail || !running) return join()
  const blur = lathe({ profile: [[0, 0.012], [3.531 / 2, 0.003], [3.531 / 2, -0.003], [0, -0.012]], sides: [0, 16, 36][detail], colour: colour('#55554f'), material: 'glass' }).turn({ x: 90 })
  return join(engines.filter(e => feathered !== e.number).map(e => blur.move([e.x, e.y, -e.disc])))
})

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

// a nacelle's section `aft` of the propeller, between the two it is built through: [drop, width, up, down]
const nacelleAt = (e, aft) => {
  const list = e.inboard ? NACELLE.inboard : NACELLE.outboard, k = Math.max(1, list.findIndex(n => n[0] >= aft)), a = list[k - 1], b = list[k], t = (aft - a[0]) / (b[0] - a[0])
  return [1, 2, 3, 4].map(n => mix(a[n], b[n], t))
}
// The main wheels' wells, in the hero's inboard nacelles. Each is a trough in the nacelle's own underside: a deep
// one the folded tyre lies in, and behind it a narrower, shallower one for the leg, whose pin is in its roof.
// aft: [from, to] behind the propeller. round: [from, to] degrees round a right-hand nacelle from its top, at
// points its 28 sides have anyway. roof: the trough's roof, metres below the thrust line: above the folded tyre,
// and above the leg as it lies when folded. The throat is where the leg passes from its trough into the tyre's.
// LIP: the trough's walls stand this far inside its edge, in metres along and in degrees round, and the skin has
// a line of points as far outside it, so that the edge is a narrow rolled lip and not a slope a face wide.
const WELL = {
  tyre: { aft: [1.24, 2.9], round: [360 / 28 * 11, 360 / 28 * 16], roof: 0.07 },
  leg: { aft: [2.9, 3.59], round: [180, 360 / 28 * 16], roof: 0.44 },
  throat: { aft: [2.85, 2.95], round: [180, 360 / 28 * 16], roof: 0.44 },
}
const LIP = { along: 0.02, round: 1.6 }

part('b17g/nacelles', ({ engines, landing, detail }) => {
  const sides = [8, 12, 28][detail], sections = detail ? NACELLE : NACELLE_FAR, metal = { colour: colour('#b3b7bb'), material: 'aluminium' }
  const plain = e => loft(Object.assign({ rings: (e.inboard ? sections.inboard : sections.outboard).map(([aft, drop, width, up, down]) => ovalRing({ at: [e.x, e.y - drop, -(e.disc + aft)], width, up, down, sides })) }, metal))
  // with wells: more sections, and more points round each, where the troughs' edges are
  const welled = e => {
    const edges = [WELL.tyre, WELL.leg], mirror = a => e.x > 0 ? a : 360 - a
    const afts = [...new Set([...NACELLE.inboard.map(n => n[0]), ...edges.flatMap(w => w.aft.flatMap(a => [a - LIP.along, a, a + LIP.along]))])].sort((a, b) => a - b)
    const angles = [...new Set([...Array.from({ length: sides }, (v, k) => 360 / sides * k), ...edges.flatMap(w => w.round.flatMap(a => [a - LIP.round, a, a + LIP.round]))])].sort((a, b) => a - b)
    // is the skin's point there in a trough, and under which roof?
    const roofAt = (aft, a) => { const w = Object.values(WELL).filter(w => aft > w.aft[0] + LIP.along / 2 && aft < w.aft[1] - LIP.along / 2 && a > w.round[0] + LIP.round / 2 && a < w.round[1] - LIP.round / 2); return w.length ? Math.min(...w.map(w => w.roof)) : null }
    const turned = angles.map(mirror).sort((a, b) => a - b).map(mirror)                     // each point's place round a right-hand nacelle
    const roofs = afts.map(aft => turned.map(a => roofAt(aft, a)))
    const rings = afts.map((aft, i) => {
      const [drop, width, up, down] = nacelleAt(e, aft), ring = ovalRing({ at: [e.x, e.y - drop, -(e.disc + aft)], width, up, down, angles: angles.map(mirror).sort((a, b) => a - b) })
      return ring.map((p, k) => roofs[i][k] === null ? p : [p[0], e.y - roofs[i][k], p[2]])
    })
    // a face with a corner in a trough is the well's own wall or roof: dull dark paint, not the skin's bare metal
    const inWell = (i, j) => [roofs[i][j], roofs[i][(j + 1) % turned.length], roofs[i + 1][j], roofs[i + 1][(j + 1) % turned.length]].some(r => r !== null)
    return loft(Object.assign({ rings, faces: (i, j) => inWell(i, j) ? { colour: colour(landing.wellPaint), material: 'painted aluminium' } : true }, metal))
  }
  return join(engines.map(e => detail > 1 && e.inboard ? welled(e) : plain(e)))
})

// The ring cowl, and the cowl flaps behind it. Built about a thrust line that points along +z.
part('b17g/cowlings', ({ engines, detail, cowlFlaps }) => {
  if (!detail) return join()                                                  // a long way off it is part of the nacelle
  const sides = [0, 12, 28][detail]
  // [radius, metres ahead of the propeller's plane]: the lip, the outside, back up the inside, and round to the lip
  const outline = [[0.5, -0.27], [0.53, -0.2], [0.6, -0.18], [0.69, -0.24], [0.735, -0.42], [0.735, -1.05], [0.715, -1.05], [0.715, -0.45], [0.67, -0.3], [0.56, -0.27], [0.5, -0.27]]
  const ring = lathe({ profile: outline, open: true, sides, colour: colour('#b3b7bb'), material: 'aluminium' }).turn({ x: 90 })
  // The cowl flaps: plates hinged to the cowl's back edge, each two of the cowl's faces wide, round the sides and
  // the bottom. They open outward, all together. Across the top, where the nacelle runs up into the wing, there are
  // none: a fixed fairing closes the gap there.
  const open = cowlFlaps * Math.PI / 180, FLAP = 0.23, R = 0.735, BACK = -1.0505, TOP = [0, 1, 3][detail]      // faces each side of the top without flaps
  const rim = k => { const a = k / sides * Math.PI * 2; return [R * Math.sin(a), R * Math.cos(a), BACK] }
  const plate = (from, lift) => {
    // every point of a plate's back edge goes the same way: out along the plate's middle, and back
    const a = (from + 1) / sides * Math.PI * 2, out = FLAP * Math.sin(lift) + 0.005, front = [from, from + 1, from + 2].map(rim)
    const back = front.map(p => [p[0] + out * Math.sin(a), p[1] + out * Math.cos(a), p[2] - FLAP * Math.cos(lift)])
    return loft({ rings: [front, back], closed: false, facing: [Math.sin(a), Math.cos(a), 0], colour: colour('#a9adb1'), material: 'aluminium' })
  }
  const flaps = [], fairing = []
  for (let k = TOP; k < sides - TOP; k += 2) flaps.push(plate(k, open))
  for (let k = -TOP; k < TOP; k += 2) fairing.push(plate(k, 0))
  if (TOP % 2) fairing.push(plate(TOP - 2, 0))
  // the middle version has one ring for them all
  const cone = lathe({ profile: [[R, -1.05], [R + 0.005 + FLAP * Math.sin(open), -1.05 - FLAP * Math.cos(open)]], open: true, sides, colour: colour('#a9adb1'), material: 'aluminium' }).turn({ x: 90 })
  const one = detail < 2 ? join(ring, cone) : join(ring, flaps, fairing)
  // one part to each engine: a cowling can be shot away
  return Object.fromEntries(engines.map(e => ['cowling ' + e.number, one.move([e.x, e.y, -e.disc])]))
})

// The engine as it shows in the cowl's mouth: the nose case with the ignition harness round it and the governor on
// top, nine cylinders with a push rod tube to each, and the baffle plate behind them. The cowl is carried by the
// cylinder heads; the crankcase runs back into the nacelle, which carries the engine.
part('b17g/engines', ({ engines, detail }) => {
  if (!detail) return join()
  const grey = colour('#6d7074'), dark = colour('#3a3c3f'), sides = [0, 6, 10][detail]
  // the nose case (with the harness as a ridge round it), the crankcase, the baffle plate round it, and the back
  // of the engine inside the nacelle
  const harness = detail < 2 ? [] : [[0.215, -0.27], [0.25, -0.28], [0.25, -0.31], [0.23, -0.32]]
  const body = lathe({ profile: [[0, -0.1], [0.12, -0.1], [0.2, -0.22], ...harness, [0.26, -0.4], [0.3, -0.75], [0.3, -0.93], [0.67, -0.93], [0.67, -0.96], [0.3, -0.96], [0.3, -1.2], [0, -1.2]], sides: sides + 2, colour: grey, material: 'painted aluminium' }).turn({ x: 90 })
  // each cylinder ends inside the cowl's wall (the mid version's cowl has too few sides for that, and no cylinders)
  const round = f => Array.from({ length: 9 }, (v, k) => f(Math.sin(k * 40 * Math.PI / 180), Math.cos(k * 40 * Math.PI / 180)))
  const cylinders = detail < 2 ? [] : round((x, y) => rod({ path: [[0.22 * x, 0.22 * y, -0.62], [0.722 * x, 0.722 * y, -0.62]], radius: 0.085, sides, colour: dark, material: 'steel' }))
  // a push rod tube from the nose case to each cylinder's head, in front of the cylinder
  const pushRods = detail < 2 ? [] : round((x, y) => rod({ path: [[0.2 * x, 0.2 * y, -0.36], [0.6 * x, 0.6 * y, -0.57]], radius: 0.013, sides: 4, colour: colour('#1b1c1d'), material: 'painted steel' }))
  const governor = detail < 2 ? [] : box({ size: [0.09, 0.1, 0.12], at: [0, 0.25, -0.3], bevel: 0.01, colour: dark, material: 'painted steel' })
  const one = join(body, cylinders, pushRods, governor)
  return join(engines.map(e => one.move([e.x, e.y, -e.disc])))
})

// The turbo-superchargers and their exhaust pipes. Each engine's exhaust is gathered in a ring behind the
// cylinders and led back in one pipe along the outside of the nacelle, low on its flank, to a turbine wheel in
// a housing in the nacelle's underside: under an inboard nacelle the wheel is behind the main wheel's well and
// the pipe keeps to the outer flank, clear of the tyre; under an outboard one it is further forward. Heat has
// coloured the metal.
// A pipe's way along its nacelle: [metres aft of the propeller, degrees round from straight down toward its
// flank]. It starts inside the nacelle's front, under the cowl flaps, and ends in the wheel's housing.
const PIPE = {
  inboard: [[1.16, 52], [1.5, 52], [2.1, 52], [3.0, 50], [3.6, 36], [4.0, 14]],
  outboard: [[1.16, 40], [1.5, 40], [2.0, 30], [2.32, 12]],
}
part('b17g/turbos', ({ engines, detail }) => {
  if (detail < 2) return join()
  const burnt = colour('#5b4a40'), rust = colour('#6e4c38'), BORE = 0.07   // the pipe is 5 1/2 in across
  const section = nacelleAt
  return join(engines.map(e => {
    const aft = e.turbo, [drop, , , down] = section(e, aft), at = [e.x, e.y - drop - down, -(e.disc + aft)]
    // the wheel in its housing: a shallow dish below the skin, its back inside the nacelle
    const wheel = lathe({ profile: [[0, -0.03], [0.12, -0.03], [0.185, -0.018], [0.2, 0.005], [0.2, 0.1], [0, 0.1]], sides: 14, colour: burnt, material: 'steel' }).move(at)
    // the waste gate's pipe, back and down from the housing
    const gate = rod({ path: [v3add(at, [0, 0.03, -0.12]), v3add(at, [0, -0.05, -0.4])], radius: 0.055, sides: 8, colour: rust, material: 'steel' })
    // The exhaust pipe: on the flank away from the hull under an inboard nacelle, toward it under an outboard
    // one. It lies a third sunk in the skin, as in its trough, so it shows outside the nacelle in one length.
    const flank = (e.inboard ? 1 : -1) * Math.sign(e.x)
    const along = (e.inboard ? PIPE.inboard : PIPE.outboard).map(([back, round], k) => {
      const [drop, width, , down] = section(e, back), s = Math.sin(round * DEG), c = Math.cos(round * DEG), proud = k ? BORE * 0.35 : -BORE * 1.5
      return [e.x + flank * (width / 2 + proud) * s, e.y - drop - (down + proud) * c, -(e.disc + back)]
    })
    const pipe = rod({ path: [...along, v3add(at, [0, 0.03, 0.1])], radius: BORE, sides: 8, bends: 1, colour: rust, material: 'steel' })
    return join(wheel, gate, pipe)
  }))
})

// The propellers: Hamilton Standard Hydromatic, three paddle blades, 11 ft 7 in across.
part('b17g/propellers', ({ engines, propeller, detail, pitch, feathered, propTurn, running }) => {
  if (!detail) return join()                                                  // a long way off only their discs show
  const R = propeller / 2, black = colour('#1b1c1d'), around = [4, 6, 10][detail], along = [3, 5, 9][detail]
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
  const three = angle => join([0, 120, 240].map(a => blade(angle).turn({ z: a }))).turn({ z: propTurn })
  // Two parts to each engine, the hub and its three blades: each propeller turns on its own, and a game leaves
  // the blades off one that is running. Running, they are not built here either: the game draws a whirling
  // propeller itself, as a disc of its own, where this asset's hook for that propeller says (`_hooks` in
  // asset.js). The hub is all that is left to see. A feathered one stands still, and keeps its blades.
  return Object.fromEntries(engines.flatMap(e => {
    const at = [e.x, e.y, -e.disc], stopped = !running || feathered === e.number
    return [['propeller ' + e.number, hub.turn({ z: propTurn }).move(at)]].concat(stopped ? [['propeller blades ' + e.number, three(feathered === e.number ? 88 : pitch).move(at)]] : [])
  }))
})

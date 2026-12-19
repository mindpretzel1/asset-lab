// A stack of US-pattern 5 gallon steel fuel cans ("jerry cans", "blitz cans"): a pyramid of cans laid on their wide
// faces on two timber battens, spouts out, as they were piled at a supply dump or beside a flight line. Each can is
// 345 x 165 x 470 mm, olive drab, with three handles, a spout and the pressed X in both wide faces.
// One can is built once and placed many times; the stack's rows are a setting, so the pile can be shorter or taller.
const CAN = {
  width: 0.345, depth: 0.165, body: 0.42,          // across the wide face, through the thin way, shoulder to bottom
  face: 0.0795,                                     // the middle section's face, from the can's middle
  plate: 0.2555,                                    // the top of the handle's end plates above the can's middle: what the next can stands on
  batten: [0.09, 0.045],                            // dunnage under the pile: 4 x 2 in timber laid flat
}
// Where every can of the pile stands. wide: cans in the lowest tier of a row; each tier above has one fewer, standing
// across the joint of two below. Two rows, back to back. A can is { at, spout, yaw, tone, water }: the middle of its
// body, which way it faces (1: spout on its left from the front, -1: turned round), its small turn, how light its paint
// is. A can on the next tier stands on the handle plates of the cans below, so it touches them (within 1 mm).
function canLayout(wide, tiers, seed) {
  const rng = seeded(seed * 31 + 7), step = CAN.width + 0.009, out = []
  for (let tier = 0; tier < tiers; tier++) {
    const count = wide - tier, left = -(count - 1) / 2 * step
    for (let row = 0; row < 2; row++) for (let i = 0; i < count; i++) {
      out.push({
        at: [left + i * step + rng.between(-0.004, 0.004), CAN.batten[1] + CAN.body / 2 + tier * (CAN.plate + CAN.body / 2 + 0.0003), -row * (CAN.depth + 0.012) + rng.between(-0.006, 0.006) - (tier > 0 ? rng.between(0, 0.03) : 0)],
        spout: rng() < 0.5 ? 1 : -1,
        yaw: rng.between(-2.5, 2.5) * (tier > 0 ? 3 : 1),
        tone: rng.between(0.86, 1.1),
        water: tier === tiers - 1 && row === 0 && i === 0 && tiers > 1,       // one can of the top tier holds water
      })
    }
  }
  return out
}
// a point or direction of a can, built upright about its own middle, as it stands in the pile
function canPlace(can, p, direction = false) {
  const turned = v3turn(p, { y: can.yaw + (can.spout > 0 ? 180 : 0) }, [0, 0, 0])
  return direction ? turned : [turned[0] + can.at[0], turned[1] + can.at[1], turned[2] + can.at[2]]
}
// the same turn and move, for a shape built about a can's middle
function canShape(can, shape) { return shape.turn({ y: can.yaw + (can.spout > 0 ? 180 : 0) }).move(can.at) }
// The pressed X in the middle section of both wide faces: a ridge 22 mm wide from corner to corner, drawn into the
// skin's relief rather than built (a built X would pass through the X of the can above it). Needs no triangles and
// takes the light as a ridge does. A can's face is found from where the can lies.
function pressedX(cans) {
  const faces = cans.flatMap(can => [1, -1].map(side => {
    const across = canPlace(can, [1, 0, 0], true), up = canPlace(can, [0, 1, 0], true)
    return { at: canPlace(can, [0, -0.015, side * CAN.face]), across, up, n: v3cross(across, up).map(v => v * side) }
  }))
  const reach = [0.128, 0.122], len = Math.hypot(...reach)
  return { kind: 'pressed X', part: 'bodies', paint(c) {
    for (const f of faces) {
      const d = [c.p[0] - f.at[0], c.p[1] - f.at[1], c.p[2] - f.at[2]]
      if (Math.abs(v3dot(d, f.n)) > 0.002 || v3dot(c.n, f.n) < 0.7) continue
      const x = v3dot(d, f.across), y = v3dot(d, f.up)
      if (Math.abs(x) > 0.138 || Math.abs(y) > 0.132) return
      const line = Math.min(Math.abs(y * reach[0] - x * reach[1]), Math.abs(y * reach[0] + x * reach[1])) / len     // metres to the nearer arm
      if (line > 0.012) return
      const k = line < 0.007 ? 1 : (0.012 - line) / 0.005
      c.high += 2.4 * k
      if (k < 1) { c.col = c.col.map(v => v * 0.8) }                                    // the shoulder of the ridge is darker
      return
    }
  } }
}
asset('jerry-cans-sonnet', {
  about: 'a pile of US 5 gallon steel fuel cans standing two high, two deep, on timber battens',
  status: 'draft',
  settings: {
    wide: { default: 3, min: 3, max: 4, step: 1, note: 'cans side by side in the lowest tier (two rows deep; each tier above has one fewer)' },
    tiers: { default: 2, min: 2, max: 3, step: 1, note: 'how many cans high the pile is' },
    paint: { default: 'olive drab', options: { 'olive drab': '#4d5338', 'faded drab': '#6a6e52', grey: '#5f6366' }, note: 'the colour the cans were painted' },
    wear: { default: 0.5, min: 0, max: 1, note: 'how hard a life: chips, rust, scrapes, dirt' },
  },
  layout: { can: CAN, place: canLayout, shaped: canShape },
  assemble: parts => join(parts.bodies, parts.handles, parts.spouts, parts.dunnage),
  wear: ({ wear, wide, tiers, seed }) => {
    const cans = canLayout(wide, tiers, seed)
    return [
      ...cans.flatMap(can => [1, -1].flatMap(side => [
        // the pressed letters: G for gasoline on both faces, Q.M.C. on one face and U.S.A. on the other (source 2)
        lettering({ text: can.water ? 'W' : 'G', at: canPlace(can, [side * 0.105, 0.085, side * CAN.face]), across: canPlace(can, [-side, 0, 0], true), up: canPlace(can, [0, 1, 0], true), height: 0.04, colour: [0.1, 0.112, 0.05], part: 'bodies' }),
        lettering({ text: side > 0 ? 'Q.M.C.' : 'U.S.A.', at: canPlace(can, [0, -0.162, side * CAN.face]), across: canPlace(can, [-side, 0, 0], true), up: canPlace(can, [0, 1, 0], true), height: 0.02, colour: [0.1, 0.112, 0.05], part: 'bodies' }),
      ])),
      pressedX(cans),
      chips({ amount: 0.3 + 0.55 * wear, size: 0.005 }),
      rust({ amount: 0.2 + 0.5 * wear, part: 'bodies' }),
      rust({ amount: 0.1 + 0.25 * wear, part: 'handles' }),
      streaks({ amount: 0.2 + 0.4 * wear, length: 0.12 }),
      scuffs({ amount: 0.3 + 0.5 * wear }),
      polish({ amount: 0.5 * wear, reach: 0.01, part: 'handles' }),     // hands wear the grips bright
      stains({ amount: 0.2 + 0.4 * wear, size: 0.06, part: 'bodies' }),  // spilt fuel and rain tide marks
      dust({ amount: 0.45 }),
      grime({ amount: 0.3 + 0.4 * wear, floor: 0.1 }),
    ]
  },
})

// A public-address loudspeaker of the re-entrant ("reflex") horn kind that hung in hangars and on station buildings
// for announcements and music: a pressed steel bell folded back on itself round a centre cone, so that a long horn
// fits in a short one, with the driver unit on the back. It turns in a U-shaped yoke on a swivel at the end of an
// arm, and the arm is bolted to a plate on a wall or a hangar column.
asset('pa-speaker-opus', {
  about: 're-entrant horn loudspeaker in a yoke, on a wall arm',
  status: 'draft',
  // it hangs on a wall: its origin is the middle of the back of the wall plate, the wall is the plane z = 0
  rests: false,
  settings: {
    tilt: { default: 15, min: 0, max: 30, unit: 'degrees', note: 'how far the horn is tipped down in its yoke' },
    aim: { default: 8, min: -30, max: 30, unit: 'degrees', note: 'how far the yoke is swung on its swivel, left or right' },
    paint: { default: 'grey', options: { grey: '#55595b', 'olive drab': '#4a4f33', black: '#232323' }, note: 'the colour it was painted' },
    wear: { default: 0.5, min: 0, max: 1, note: 'how long it has hung in the damp: rust from the rim, dust on the bell, grime' },
  },
  layout: {
    // the horn, in metres along its axis from the back of its body (reference: sources 1 and 2)
    horn: { mouth: 0.198, length: 0.404, pivot: 0.17 },
    // the arm from the wall to the swivel, and how high the horn's pivot stands over the swivel
    mount: { reach: 0.30, rise: 0.170, swivel: 0.035 },
    // The horn where it hangs: a part of the horn is built along y from the back of its body to the mouth, then
    // moved so that its pivot is at the origin, laid along +z, tipped down by `tilt`, swung by `aim` and carried
    // out to the end of the arm. The yoke takes only the swing (`yokeAt`).
    hornAt: (shape, { horn, mount, tilt, aim }) => shape.move([0, -horn.pivot, 0]).turn({ x: 90 }).turn({ x: tilt }).turn({ y: aim })
      .move([0, mount.swivel + mount.rise, mount.reach]),
    // the paint as this one has it: no two faded alike
    tint: (paint, seed) => { const r = seeded(seed * 3 + 5), k = r.between(0.8, 1.2), w = r.between(-0.08, 0.08), c = colour(paint); return [c[0] * k * (1 + w), c[1] * k, c[2] * k * (1 - w)] },
    yokeAt: (shape, { mount, aim }) => shape.turn({ y: aim }).move([0, mount.swivel + mount.rise, mount.reach]),
  },
  poses: [
    { name: 'level', set: { tilt: 0, aim: 0 } },
    { name: 'down and left', set: { tilt: 30, aim: -30 } },
    { name: 'level and right', set: { tilt: 0, aim: 30 } },
    { name: 'down and right', set: { tilt: 30, aim: 30 } },
  ],
  assemble: (parts, { seed }) => join(parts.bell, parts.cone, parts.driver, parts.cable, parts.yoke, parts.pivots, parts.arm, parts.plate)
    .dent({ count: 4, depth: 0.010, size: 0.08, seed, from: 0.05, to: 0.5 })       // knocks in the bell from ladders and hoists
    .warp({ amount: 0.0008, scale: 0.15, seed }),
  wear: ({ wear }) => [
    chips({ amount: 0.2 + 0.5 * wear, size: 0.004 }),             // the rolled rim of the bell, the plate's edges
    rust({ amount: 0.2 + 0.6 * wear }),
    streaks({ amount: 0.3 + 0.5 * wear, length: 0.2 }),           // rain and condensation run down from the rim and the yoke
    dust({ amount: 0.4 }),                                          // nobody dusts a speaker at the top of a column
    grime({ amount: 0.4 + 0.3 * wear, floor: 0 }),
    shadowed({ amount: 0.6 }),                                      // the throat of the horn is dark all the way round
  ],
})

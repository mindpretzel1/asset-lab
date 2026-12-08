// The two Browning .50 calibre AN-M2 aircraft guns of a B-17's ball turret, as they are fitted in it: basic guns
// (fixed back plate, no grips), each fed from its outboard side, charged by a retracting slide on its inboard
// side, fired by a solenoid on its buffer tube, and carried in an Edgewater recoil adapter.
//
// Coordinates are the turret's: the middle of the ball is the origin, +z is the way the guns point, +x is the
// gunner's right, +y is up; the bores lie in the plane y = 0. `elevation` turns everything, as the ball does.
// Where a number comes from is in reference/reference.js.
asset('twin-fifties', {
  about: 'the ball turret\'s two .50 calibre AN-M2 guns, with their belts',
  status: 'draft',
  tier: 'hero',
  rests: false,
  skin: 2048,
  settings: {
    spacing: { default: 0.711, min: 0.66, max: 0.76, unit: 'm', note: 'bore to bore: 28 in on the turret\'s boresight chart' },
    forward: { default: 0.329, min: 0.2, max: 0.45, unit: 'm', note: 'how far ahead of the middle of the ball the front face of each receiver is. 0.329 leaves 24 in of barrel outside a 44 in ball' },
    elevation: { default: 0, min: -90, max: 0, unit: 'degrees', note: 'where the guns point: 0 level, -90 straight down' },
    rounds: { default: 8, min: 0, max: 12, step: 1, note: 'rounds of belt hanging from each feedway. In the turret all but the last four are inside the feed chute' },
    wear: { default: 0.55, min: 0, max: 1, note: 'how many missions: worn finish, bright feedways, oil and powder' },
  },
  // Measurements several parts share, along the gun from the front face of the receiver (z = 0 there, back is minus).
  layout: {
    width: 0.066,                               // the receiver across its side plates: not in any source; 2.6 in is a guess
    top: 0.045, bottom: -0.085,                 // its top and bottom plates above and below the bore (5.2 in high, off the 1942 plate)
    back: -0.645,                               // the rear face of the back plate (25.4 in, off the same plate)
    cover: [-0.31, -0.06],                      // where the top cover lies
    feedway: [-0.215, -0.075],                  // the slot under it that the belt crosses
    feedHeight: 0.017,                          // the middle of a round in the feedway, above the bore
    jacket: 0.697,                              // the barrel jacket ahead of the receiver (27.4 in, off the plate)
    steel: '#424346',                           // the dull dark grey of a phosphate finish
    // the belt's way out of the feedway, as [outboard of the bore, above it]: across the gun, over, and up to the chute
    beltPath: [[0, 0.017], [0.04, 0.017], [0.056, 0.03], [0.06, 0.072], [0.0645, 0.12], [0.03, 0.24]],
    pitch: 0.0236,                              // round to round in the belt (0.93 in: recalled, not from a manual)
  },
  poses: [{ name: 'guns level', set: { elevation: 0 } }, { name: 'guns half down', set: { elevation: -45 } }, { name: 'guns full down', set: { elevation: -90 } }],
  assemble: (parts, { elevation }) => join(Object.values(parts)).turn({ x: -elevation }),
  wear: ({ wear, elevation, spacing, forward, back, feedway, jacket }) => {
    const c = Math.cos(-elevation * DEG), k = Math.sin(-elevation * DEG), t = p => [p[0], p[1] * c - p[2] * k, p[1] * k + p[2] * c]
    const x = spacing / 2, z = d => forward + d, both = (dx, y, dz) => [t([-x - dx, y, z(dz)]), t([x + dx, y, z(dz)])], heads = []
    // rivets: two rows along each side plate, on both sides of both guns
    for (const side of [-0.0335, 0.0335]) for (const y of [0.034, -0.074]) for (let d = back + 0.04; d < -0.09; d += 0.045) heads.push(...both(side, y, d))
    return [
      // the finish chipped off corners and edges, a little differently on every pair of guns
      chips({ amount: 0.3 + 0.6 * wear, size: 0.012 }),
      polish({ amount: 0.25 + 0.6 * wear, reach: 0.006 }),
      scuffs({ amount: 0.3 + 0.6 * wear }),
      grime({ amount: 0.2 + 0.4 * wear, floor: 0 }),
      // dust and powder ash lie on the covers and the tops of the receivers, in patches
      dust({ amount: 0.3 + 0.4 * wear }),
      rivets({ at: heads, radius: 0.004 }),
      // hands: the covers and their latches, the charging levers, the back plates
      rubbed({ at: [...both(0, 0.05, -0.3), ...both(0, 0.05, -0.12), ...both(-0.06, -0.035, back + 0.32), ...both(0, 0.03, back)], reach: 0.05, amount: 0.3 + 0.6 * wear }),
      // belts: the mouth of each feedway, worn to bright steel
      rubbed({ at: [...both(0.033, 0.017, (feedway[0] + feedway[1]) / 2), ...both(-0.033, 0.017, (feedway[0] + feedway[1]) / 2)], reach: 0.045, amount: 0.5 + 0.5 * wear }),
      // oil from the receivers' undersides and the adapters; powder at the muzzles
      oil({ at: [...both(0, -0.085, -0.3), ...both(0, -0.085, -0.1), ...both(0, -0.04, 0.05)], reach: 0.05, amount: 0.3 + 0.6 * wear }),
      oil({ at: both(0, 0.01, jacket + 0.012), reach: 0.04, amount: 0.5 + 0.5 * wear }),
      // baked light: the barrel dark inside its jacket, soft shadow under the covers, the slides and the belts
      shadowed({ amount: 0.6 }),
    ]
  },
  sheet: [
    { label: 'the left gun from its feed side', view: 'side' },
    { label: 'three-quarter', view: 'three-quarter' },
    { label: 'from behind: back plates, buffer tubes, solenoids', view: 'back' },
    { label: 'from above', view: 'top' },
    { label: 'the painted skin, laid flat', view: 'skin' },
    { label: 'wireframe', view: 'three-quarter', mode: 'wire' },
    { label: 'the far version', view: 'three-quarter', far: true },
    { label: 'game distance (the hangar menu)', game: true },
  ],
})

// The far version: each gun a box and two rods.
far('twin-fifties', ({ spacing, forward, elevation, rounds, width, top, bottom, back, feedway, jacket, steel, beltPath, pitch }) => join([-1, 1].map(s => {
  const x = s * spacing / 2, dark = colour(steel)
  // the belt as one flat brass band along its path, as long as the rounds reach
  const band = []
  for (let i = 0, left = (Math.round(rounds) - 1) * pitch; i < beltPath.length && left >= 0; i++) {
    const a = beltPath[Math.max(0, i - 1)], b = beltPath[i], len = Math.hypot(b[0] - a[0], b[1] - a[1]), f = len > left ? left / len : 1
    band.push([x + s * (a[0] + (b[0] - a[0]) * f), a[1] + (b[1] - a[1]) * f, forward + feedway[0] + 0.07])
    left = len > left ? -1 : left - len
  }
  return join(
    box({ size: [width + 0.006, top - bottom + 0.008, -back], at: [x, (top + bottom) / 2 + 0.002, forward + back / 2], colour: dark }),
    rod({ path: [[x, 0, forward], [x, 0, forward + jacket + 0.015]], radius: 0.024, sides: 8, colour: dark }),
    rod({ path: [[x, 0.028, forward + back + 0.01], [x, 0.028, forward + back - 0.079]], radius: 0.019, sides: 6, colour: dark }),
    band.length > 1 ? rod({ path: band, section: [0.138, 0.022], across: [0, 0, 1], colour: colour('#8a6a2c') }) : [],
  )
})).turn({ x: -elevation }).named('far'))

// The inside of the Sperry lower ball turret (types A-2 and A-2A) of a B-17, as its gunner has it: curled on his
// back in a ball 44 inches across, eyes level with two .50 calibre guns, looking out between his feet.
//
// Coordinates: the middle of the ball is the origin. With the guns level, +z is the way they point, +x is the
// gunner's right and +y is up. Every part is built with the guns level; `elevation` then turns the ball.
// Where a number comes from is in reference/reference.js. Much of the layout is read from wartime photographs,
// not from drawings: the reference says which.
asset('turret-interior', {
  about: 'the inside of a B-17\'s Sperry ball turret, from the gunner\'s seat',
  status: 'draft',
  tier: 'hero',
  rests: false,
  skin: { size: 4096, unseen: 0.3 },            // the game's camera never turns in the ball: what it cannot see is painted coarser
  settings: {
    radius: { default: 0.559, min: 0.533, max: 0.61, unit: 'm', note: 'outside radius of the ball. The AAF\'s own figure is 44 in across; other sources say 42 to 48' },
    eyeBack: { default: 0.2, min: 0.1, max: 0.3, unit: 'm', note: 'how far behind the middle of the ball the gunner\'s eye is. No source gives it' },
    elevation: { default: 0, min: -90, max: 0, unit: 'degrees', note: 'where the guns point: 0 level, -90 straight down. The ball turns in its trunnions and everything inside turns with it' },
    castings: { default: 'dull dark green', options: { 'dull dark green': '#27301f', black: '#15161a', 'bare metal': '#8d9092' }, note: 'the paint on the cast parts. Wartime photographs are black and white; green is what restored turrets wear' },
    wear: { default: 0.55, min: 0, max: 1, note: 'how many missions: chipped paint, polished grips, oil and grime' },
  },
  // Measurements that several parts share. Not settings: nobody turns them.
  layout: {
    wall: 0.012,                                // the shell's thickness: not published; a guess for a casting
    windowGlass: 0.2,                           // radius of the round window's clear glass: read from photographs (0.20 to 0.25)
    windowRing: 0.245,                          // radius of the cast ring that holds it
    boxFloor: 0.335,                            // height of the underside of the ammunition boxes (y)
    // How the asset `twin-fifties` is set in this ball: bores 28 in apart, 24 in of each barrel beyond the skin
    // (the muzzle is 0.712 m ahead of the receiver's front), and the last four rounds of each belt out of its chute.
    gunsAt: radius => ({ spacing: 0.711, forward: Math.sqrt(radius ** 2 - 0.3555 ** 2) + 0.61 - 0.712, rounds: 4 }),
    // The Plexiglas panels. `out` is degrees from the gun axis (0 the middle of the round window, 90 level with the
    // gunner's ears, 180 the door); `round` is degrees round that axis (0 his right, 90 down, 180 his left, 270 up).
    panels: [
    { name: 'upper right', out: [34, 48], round: [309, 340] },
    { name: 'upper left', out: [34, 48], round: [200, 231] },
    { name: 'lower right', out: [34, 56], round: [26, 66] },
    { name: 'lower left', out: [34, 56], round: [114, 154] },
    { name: 'between the feet', out: [30, 50], round: [74, 106] },
    { name: 'right of the door', out: [122, 140], round: [-16, 16] },
    { name: 'left of the door', out: [122, 140], round: [164, 196] },
    ],
  },
  // 3/4 in left of the centre line and 5/8 in below the guns' bores: the boresight chart of the Kingman manual
  eye: ({ eyeBack, elevation }) => {
    const c = Math.cos(-elevation * DEG), s = Math.sin(-elevation * DEG), y = -0.016, z = -eyeBack
    return { at: [-0.019, y * c - z * s, y * s + z * c], ahead: [0, -s, c] }
  },
  // Where the game could stand its camera to play from. From the true eye the sight's case and head fill the
  // middle of the frame; 8 cm lower and 10 cm nearer the window, on the centre line, the camera looks under the
  // sight. It looks the same way as the guns, so the aim stays in the middle of the frame, and through the game's
  // own 58 degree lens: a wider one makes the window smaller in the frame, and the middle less clear.
  gameplayEye: { right: 0.019, up: -0.08, back: -0.10, fov: 58 },
  // The gunner, 1.65 m: on his back with the guns level, hips at the bottom of the ball, knees up beside his head,
  // feet on the pedal and the rest, hands on the grips. Worked out to fit; no source draws him to scale.
  sits: ({ eyeBack, elevation }) => ({
    stature: 1.65, eye: [-0.019, -0.016, -eyeBack], turn: -elevation,
    shoulders: [[-0.234, -0.14, -0.1 - eyeBack], [0.196, -0.14, -0.1 - eyeBack]],
    elbows: [[-0.245, 0.03, -0.03], [0.235, 0.03, -0.03]],
    hands: [[-0.215, 0.226, 0.22], [0.215, 0.226, 0.22]],
    hips: [[-0.105, -0.27, 0.13], [0.067, -0.27, 0.13]],
    knees: [[-0.22, 0.07, -0.05], [0.22, 0.07, -0.05]],
    ankles: [[-0.245, 0.06, 0.345], [0.25, 0.06, 0.345]],
    toes: [[-0.245, 0.19, 0.385], [0.25, 0.19, 0.385]],
    touches: ['seat', 'back rest', 'strap', 'grips', 'hand control', 'range pedal', 'foot rest'],
  }),
  poses: [{ name: 'guns level', set: { elevation: 0 } }, { name: 'guns half down', set: { elevation: -45 } }, { name: 'guns full down', set: { elevation: -90 } }],
  // everything rides in the ball except the trunnions it hangs from
  assemble: (parts, { elevation }) => {
    const { trunnions, ...ball } = parts
    return join(join(Object.values(ball)).turn({ x: -elevation }), trunnions)
  },
  wear: ({ wear, elevation, radius, wall, windowRing, windowGlass, panels, gunsAt }) => {
    // places are given with the guns level; the ball turns, and they turn with it
    const c = Math.cos(-elevation * DEG), k = Math.sin(-elevation * DEG), t = p => [p[0], p[1] * c - p[2] * k, p[1] * k + p[2] * c]
    const both = (x, y, z) => [t([-x, y, z]), t([x, y, z])], pale = [0.78, 0.77, 0.7]
    const label = (text, x) => lettering({ text, at: t([x, 0.207, 0.275]), across: [1, 0, 0], up: t([0, 1, 0]), height: 0.005, colour: [0.07, 0.07, 0.07], part: 'switch box' })
    // rivets: a row along the middle of every rib round every panel, and the screws of the window ring
    const inside = radius - wall, heads = []
    const on = (out, round, r = inside - 0.01) => t([r * Math.sin(out * DEG) * Math.cos(round * DEG), -r * Math.sin(out * DEG) * Math.sin(round * DEG), r * Math.cos(out * DEG)])
    for (const p of panels) {
      const [o0, o1] = p.out, [r0, r1] = p.round
      for (const out of [o0 - 0.8, o1 + 0.8]) { const n = Math.round((r1 - r0) * DEG * inside * Math.sin(out * DEG) / 0.035); for (let i = 0; i <= n; i++) heads.push(on(out, r0 + (r1 - r0) * i / n)) }
      for (const round of [r0 - 1.2, r1 + 1.2]) { const n = Math.round((o1 - o0) * DEG * inside / 0.035); for (let i = 1; i < n; i++) heads.push(on(o0 + (o1 - o0) * i / n, round)) }
    }
    const ringZ = Math.sqrt(inside ** 2 - windowRing ** 2) - 0.03, ringR = (windowRing + windowGlass + 0.008) / 2
    for (let a = 0; a < 360; a += 15) heads.push(t([ringR * Math.cos(a * DEG), ringR * Math.sin(a * DEG), ringZ]))
    return [
      chips({ amount: 0.2 + 0.5 * wear, size: 0.003 }),
      polish({ amount: 0.3 + 0.6 * wear, reach: 0.01 }),
      scuffs({ amount: 0.2 + 0.5 * wear }),
      grime({ amount: 0.3 + 0.4 * wear, floor: 0 }),
      dust({ amount: 0.25 }),
      // hands: the grips and the housings under them, the switches, the sight's knob, the clutches, the door latches
      rubbed({ at: [...both(0.215, 0.226, 0.22), ...both(0.215, 0.15, 0.18), t([-0.29, 0.18, 0.275]), t([-0.105, 0.19, 0.15]), ...both(0.325, 0.135, 0.03), ...both(0.179, 0.199, -0.463)], reach: 0.05, amount: 0.4 + 0.6 * wear }),
      // boots and shins: the pedal and the rest, the window ring beside them, the charging handles, the guards' upper edges
      rubbed({ at: [t([-0.245, 0.095, 0.39]), t([0.25, 0.095, 0.39]), ...both(0.2, 0.05, 0.47), ...both(0.262, -0.135, 0.345)], reach: 0.07, amount: 0.4 + 0.6 * wear }),
      rubbed({ at: both(0.29, -0.125, 0.16), reach: 0.12, amount: 0.3 + 0.5 * wear, part: 'guards' }),
      // belts: where they leave the boxes and where they turn into the guns
      rubbed({ at: [...both(0.412, 0.05, 0.19), ...both(0.31, 0.33, 0.19)], reach: 0.08, amount: 0.3 + 0.6 * wear, part: 'chutes' }),
      // oil: under the guns, out of the gear cases and the trunnions, off the hand control's drives
      oil({ at: [...both(0.356, -0.09, 0.15), ...both(0.4, 0.13, -0.02), ...both(0.54, -0.06, 0), ...both(0.1, 0.27, 0.3)], reach: 0.05, amount: 0.3 + 0.6 * wear }),
      rivets({ at: heads, radius: 0.005, part: 'ribs' }),
      // the guns bring their own rivets, hand wear and oil
      ...buildAsset('twin-fifties', { ...gunsAt(radius), wear, elevation }).wear.filter(l => ['rivets', 'rubbed', 'oil'].includes(l.kind)).map(l => ({ ...l, part: 'guns' })),
      label('SIGHT', -0.335), label('POWER', -0.305), label('L GUN', -0.275), label('R GUN', -0.245),
      lettering({ text: 'COMPUTING SIGHT\nTYPE K-4', at: t([0.07, 0.2, 0.15]), across: [1, 0, 0], up: t([0, 1, 0]), height: 0.005, colour: pale, plate: { colour: [0.03, 0.03, 0.03] }, part: 'sight' }),
      // the placard on the right guard faces up and inboard: it reads toward the gunner
      lettering({ text: 'EXIT ONLY WITH\nGUNS FULL DOWN', at: t([0.2586, -0.1744, 0.16]), across: t([0, 0, -1]), up: t([0.413, 0.911, 0]), height: 0.008, colour: pale, plate: { colour: [0.5, 0.07, 0.05] }, part: 'guards' }),
      dial({ at: t([0.285, 0.202, 0.275]), across: [1, 0, 0], up: t([0, 1, 0]), radius: 0.023, hand: 0.6, part: 'oxygen regulator' }),
    ]
  },
  sheet: [
    { label: 'the sight and hand control, from the eye', view: 'eye-close', part: 'sight' },
    { label: 'without the shell, three-quarter', view: 'three-quarter', hide: ['shell', 'panes', 'ribs', 'door'] },
    { label: 'from the front, through the window', view: 'front' },
    { label: 'from the side, without the shell, a 1.65 m gunner in his seat', view: 'side', hide: ['shell', 'panes', 'ribs', 'door', 'trunnions', 'guns', 'chutes', 'gear cases'], man: 'in-place' },
    { label: 'the painted skin, laid flat', view: 'skin' },
    { label: 'wireframe', view: 'three-quarter', mode: 'wire', hide: ['shell', 'panes', 'ribs', 'door'] },
    { label: 'the far version', view: 'three-quarter', far: true },
    { label: 'game distance (the hangar menu)', game: true },
  ],
})

// The far version: the ball as a plain ball with its window, two barrels and its trunnions. For when the turret
// is seen from outside and far off, where nothing inside it can be made out.
far('turret-interior', ({ radius, elevation, castings, windowRing, windowGlass }) => {
  const x = 0.711 / 2, muzzle = Math.sqrt(radius ** 2 - x ** 2) + 0.61, dark = colour('#232527')
  // the ball is cut off flat where the round window is (trim cuts below a height, so it is turned to cut and turned back)
  const flat = Math.sqrt(radius ** 2 - windowRing ** 2)
  const shell = ball({ radius, sides: 24, rings: 12, colour: colour(castings) }).turn({ x: 90 }).trim({ below: -flat }).turn({ x: -90 })
  const pane = disc({ at: [0, 0, flat + 0.001], radius: windowGlass, sides: 20, facing: [0, 0, 1], colour: colour('#59636a') })
  const barrels = [-x, x].map(bx => rod({ path: [[bx, 0, 0.3], [bx, 0, muzzle]], radius: 0.024, sides: 8, colour: dark }))
  const turning = join(shell, pane, barrels).turn({ x: -elevation })
  const trunnions = [-1, 1].map(s => join(
    rod({ path: [[s * (radius - 0.006), 0, 0], [s * (radius + 0.065), 0, 0]], radius: 0.07, sides: 10, colour: colour('#3a3d3e') }),
    box({ size: [0.04, 0.3, 0.14], at: [s * (radius + 0.05), 0.15, 0], colour: colour('#3a3d3e') })))
  return join(turning, trunnions).named('far')
})

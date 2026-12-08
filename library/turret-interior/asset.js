// The inside of the Sperry lower ball turret (types A-2 and A-2A) of a B-17, as its gunner has it: curled on his
// back in a ball 44 inches across, eyes level with two .50 calibre guns, looking out between his feet.
//
// Coordinates: the middle of the ball is the origin. With the guns level, +z is the way they point, +x is the
// gunner's right and +y is up. Every part is built with the guns level; `elevation` then turns the ball.
// Where a number comes from is in reference/reference.js. Much of the layout is read from wartime photographs,
// not from drawings: the reference says which.
// The interior has several compositions (the setting `composition`).
//
// `as built` is the ball as it was: everything in reference/reference.js is held to it. Its eye is the gunner's
// true eye, kept as the authentic view: for Hard, and for a moment in the first mission's intro.
//
// The others are combat views: the ball drawn again for one eye each, to play from. Spotting fighters is the
// game, and the real ball hides four fifths of the sky. A combat view is centred and the same left and right: the
// eye on the round window's centre line, the front of the ball open between a few ribs, the guns a little lower
// than they are so that one sits between them and sees their covers, and a small sight on an arm from the window's
// ring. Nothing else is built. None of this is true to the real turret: each difference is a deviation in the
// reference, with its reason. There are four to choose from; three will go.
//
// The openings: `out` is degrees from the gun axis (0 the middle of the round window, 90 level with the
// gunner's ears, 180 the door); `round` is degrees round that axis (0 his right, 90 down, 180 his left, 270 up).
const INSIDE = 0.547                              // the ball's inside radius, at its default size
const GLASS_FROM_EYE = 0.288                      // a combat view's sight glass, ahead of its eye: there the K-4's glass is as wide in the frame as the game's painted one

// What the four combat views differ in.
//   lean: how far ahead of the true eye the eye is (the true eye is 0.2 behind the middle of the ball)
//   windowGlass: radius of the round window's clear glass (photographs allow 0.20 to 0.25)
//   ring: how wide the cast ring round it is, from the glass to its outer edge
//   ribs: where the ribs from the ring to the shell are, degrees round the gun axis, and how wide, degrees
//   open: how far out from the gun axis the front of the ball is open, degrees
//   gunsDown, gunsBack: how far below and behind their true place the guns are drawn
const COMBAT = {
  near: { lean: 0.14, windowGlass: 0.244, ring: 0.016, ribs: [33, 147, 213, 327], ribWide: 2, open: 64, gunsDown: 0.15, gunsBack: -0.03 },
  between: { lean: 0.08, windowGlass: 0.244, ring: 0.024, ribs: [33, 147, 213, 327], ribWide: 3, open: 64, gunsDown: 0.15, gunsBack: 0 },
  back: { lean: 0, windowGlass: 0.2, ring: 0.02, ribs: [33, 147, 213, 327], ribWide: 2, open: 64, gunsDown: 0.16, gunsBack: -0.05 },
  framed: { lean: 0.04, windowGlass: 0.2, ring: 0.04, ribs: [33, 147, 213, 327], ribWide: 4, open: 60, gunsDown: 0.15, gunsBack: 0.01 },
}
// the angle at which a circle of a given radius across the gun axis meets the inside of the shell
const outAt = across => Math.asin(across / INSIDE) / DEG
const combat = ({ lean, windowGlass, ring, ribs, ribWide, open, gunsDown, gunsBack }) => {
  const windowRing = windowGlass + ring - 0.002, rib = 0.5, from = outAt(windowRing + 0.002) + rib
  return {
    windowGlass, windowRing,
    ringSection: { lip: 0.003, seat: 0.004, flange: 0.002 },
    // an opening between each two ribs, from the window's ring out to where the shell begins
    panels: ribs.map((at, i) => ({ name: 'opening ' + (i + 1), out: [from, open], round: [(i ? ribs[i - 1] : ribs[ribs.length - 1] - 360) + ribWide / 2, at - ribWide / 2] })),
    rib,
    gunsDown, gunsBack,
    rounds: 6,                                  // of each belt show: the feed duct takes them in above the gun's cover
    // no Plexiglas in the openings: the game's glazing hides three tenths of what is behind it, and here that is the sky and the guns
    glazed: false,
    // the glass stands on the window's centre line, GLASS_FROM_EYE ahead of the eye, nearly upright: where the game
    // draws its reticle. (Given from the K-4's own glass, which is 0.229 ahead of the middle of the ball.)
    glass: { ahead: lean - 0.2 + GLASS_FROM_EYE - 0.229, right: 0.019, up: 0.016, lean: 11.5, long: 0.09 },
    // only what the eye can see is built: the rest hung from the guns and the sight where they really are
    without: ['sight', 'sight fittings', 'hand control', 'grips', 'switch box', 'oxygen regulator', 'range pedal', 'foot rest', 'charging handles', 'guards', 'chutes',
      'ammunition boxes', 'gear cases', 'seat', 'back rest', 'strap', 'door', 'trunnions'],
  }
}
const COMPOSITIONS = {
  'as built': {
    windowGlass: 0.2,                           // radius of the round window's clear glass: read from photographs (0.20 to 0.25)
    windowRing: 0.245,                          // radius of the cast ring that holds it
    ringSection: { lip: 0.004, seat: 0.008, flange: 0.012 },    // the ring's lip over the glass, its seat under it, its flange on the shell
    panels: [
      { name: 'upper right', out: [34, 48], round: [309, 340] },
      { name: 'upper left', out: [34, 48], round: [200, 231] },
      { name: 'lower right', out: [34, 56], round: [26, 66] },
      { name: 'lower left', out: [34, 56], round: [114, 154] },
      { name: 'between the feet', out: [30, 50], round: [74, 106] },
      { name: 'right of the door', out: [122, 140], round: [-16, 16] },
      { name: 'left of the door', out: [122, 140], round: [164, 196] },
    ],
    rib: 1.6,                                   // how wide the rib round a panel is, degrees: about 15 mm
    gunsDown: 0, gunsBack: 0,                   // how far below and behind their true place the guns are drawn
    rounds: 4,                                  // of each belt show between its chute and its gun
    glazed: true,                               // the panels have their Plexiglas
    // the sight's glass: how far ahead of its true place it stands, how far it leans back, how long it is up its slope
    glass: { ahead: 0, right: 0, up: 0, lean: 45, long: 0.108 },
    without: ['combat sight', 'gun mounts', 'feed ducts'],    // parts that are not built
  },
  ...Object.fromEntries(Object.entries(COMBAT).map(([name, v]) => [name, combat(v)])),
}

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
    composition: { default: 'as built', options: COMPOSITIONS, note: 'the ball as it was built, or one of the combat views the game could play from (every difference is a deviation in the reference)' },
  },
  // Measurements that several parts share. Not settings: nobody turns them.
  layout: {
    wall: 0.012,                                // the shell's thickness: not published; a guess for a casting
    boxFloor: 0.335,                            // height of the underside of the ammunition boxes (y)
    // How the asset `twin-fifties` is set in this ball: bores 28 in apart, 24 in of each barrel beyond the skin
    // (the muzzle is 0.712 m ahead of the receiver's front). How many rounds of each belt show is the composition's.
    gunsAt: radius => ({ spacing: 0.711, forward: Math.sqrt(radius ** 2 - 0.3555 ** 2) + 0.61 - 0.712 }),
  },
  // 3/4 in left of the centre line and 5/8 in below the guns' bores: the boresight chart of the Kingman manual
  eye: ({ eyeBack, elevation }) => {
    const c = Math.cos(-elevation * DEG), s = Math.sin(-elevation * DEG), y = -0.016, z = -eyeBack
    return { at: [-0.019, y * c - z * s, y * s + z * c], ahead: [0, -s, c] }
  },
  // Other places to look from. Each is given from the true eye, and is on the round window's centre line (the true
  // eye is 19 mm left of it and 16 mm below). Each looks at the combat view of its own name and is one to play
  // from. The camera moves forward rather than using a longer lens: nothing in the sky grows or shrinks.
  // A combat view may cover up to 35% of the frame, not the 29% of the game's painting: the receivers are in it.
  eyes: Object.fromEntries(Object.keys(COMBAT).map(name => [name, { right: 0.019, up: 0.016, back: -COMBAT[name].lean, set: { composition: name }, plays: 0.35 }])),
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
  poses: [{ name: 'guns level', set: { elevation: 0 } }, { name: 'guns half down', set: { elevation: -45 } }, { name: 'guns full down', set: { elevation: -90 } }, ...Object.keys(COMBAT).map(name => ({ name, set: { composition: name } }))],
  // everything rides in the ball except the trunnions it hangs from; a composition leaves some parts out
  assemble: (parts, { elevation, composition }) => {
    const built = Object.fromEntries(Object.entries(parts).filter(([name]) => !composition.without.includes(name)))
    const { trunnions, ...ball } = built
    return join(join(Object.values(ball)).turn({ x: -elevation }), trunnions || [])
  },
  wear: ({ wear, elevation, radius, wall, composition, gunsAt, eyeBack }) => {
    const { windowRing, windowGlass, panels, gunsDown, gunsBack } = composition, staged = gunsDown > 0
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
      // (painted where the guns are drawn: a point of a lowered gun is asked about as if the gun were in its true place)
      ...buildAsset('twin-fifties', { ...gunsAt(radius), rounds: composition.rounds, wear, elevation }).wear.filter(l => ['rivets', 'rubbed', 'oil'].includes(l.kind))
        .map(l => ({ ...l, part: 'guns', paint(c) { const was = c.p; c.p = v3add(c.p, t([0, gunsDown, gunsBack])); l.paint(c); c.p = was } })),
      // baked light: soft shadow in the crevices, at the joints and under things. The game's play pass casts none.
      shadowed({ amount: 0.6 }),
      // a combat view is quiet away from the sight line: darker and flatter toward the edges of the frame, so that the
      // sky is the brightest thing in it. The guns are left as they are: they are meant to read.
      ...(staged ? [dimmed({ from: [0, 0, 0], ahead: t([0, 0, 1]), clear: 14, full: 34, amount: 0.75, except: ['guns'] })] : []),
      label('SIGHT', -0.335), label('POWER', -0.305), label('L GUN', -0.275), label('R GUN', -0.245),
      lettering({ text: 'COMPUTING SIGHT\nTYPE K-4', at: t([0.07, 0.2, 0.15]), across: [1, 0, 0], up: t([0, 1, 0]), height: 0.005, colour: pale, plate: { colour: [0.03, 0.03, 0.03] }, part: 'sight' }),
      // the placard on the right guard faces up and inboard: it reads toward the gunner
      lettering({ text: 'EXIT ONLY WITH\nGUNS FULL DOWN', at: t([0.2586, -0.1744, 0.16]), across: t([0, 0, -1]), up: t([0.413, 0.911, 0]), height: 0.008, colour: pale, plate: { colour: [0.5, 0.07, 0.05] }, part: 'guards' }),
      // stencils on the feed chutes: which gun, and how many rounds its box holds (the Kingman manual's numbers)
      lettering({ text: 'R.H. GUN\n500 RDS', at: t([0.389, 0.176, 0.19]), across: t([0, 0, -1]), up: t([-0.28, 0.96, 0]), height: 0.012, colour: [0.06, 0.06, 0.06], part: 'chutes' }),
      lettering({ text: 'L.H. GUN\n675 RDS', at: t([-0.389, 0.176, 0.19]), across: t([0, 0, 1]), up: t([0.28, 0.96, 0]), height: 0.012, colour: [0.06, 0.06, 0.06], part: 'chutes' }),
      // the turret's plate, on the left guard
      lettering({ text: 'LOWER BALL TURRET\nTYPE A-2\nSPERRY GYROSCOPE CO.', at: t([-0.2586, -0.1744, 0.16]), across: t([0, 0, 1]), up: t([-0.413, 0.911, 0]), height: 0.0055, colour: pale, plate: { colour: [0.03, 0.03, 0.03] }, part: 'guards' }),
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
far('turret-interior', ({ radius, elevation, castings, composition: { windowRing, windowGlass } }) => {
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

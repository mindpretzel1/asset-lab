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
  skin: { size: 4096, unseen: 0.4 },            // the game's camera never turns in the ball: what it cannot see is painted coarser
  settings: {
    radius: { default: 0.559, min: 0.533, max: 0.61, unit: 'm', note: 'outside radius of the ball. The AAF\'s own figure is 44 in across; other sources say 42 to 48' },
    eyeBack: { default: 0.2, min: 0.1, max: 0.3, unit: 'm', note: 'how far behind the middle of the ball the gunner\'s eye is. No source gives it' },
    elevation: { default: 0, min: -90, max: 0, unit: 'degrees', note: 'where the guns point: 0 level, -90 straight down. The ball turns in its trunnions and everything inside turns with it' },
    castings: { default: 'dull dark green', options: { 'dull dark green': '#27301f', black: '#15161a', 'bare metal': '#8d9092' }, note: 'the paint on the cast parts. Wartime photographs are black and white; green is what restored turrets wear' },
    wear: { default: 0.55, min: 0, max: 1, note: 'how many missions: chipped paint, polished grips, oil and grime' },
  },
  // 3/4 in left of the centre line and 5/8 in below the guns' bores: the boresight chart of the Kingman manual
  eye: ({ eyeBack, elevation }) => {
    const c = Math.cos(-elevation * DEG), s = Math.sin(-elevation * DEG), y = -0.016, z = -eyeBack
    return { at: [-0.019, y * c - z * s, y * s + z * c], ahead: [0, -s, c] }
  },
  poses: [{ name: 'guns level', set: { elevation: 0 } }, { name: 'guns half down', set: { elevation: -45 } }, { name: 'guns full down', set: { elevation: -90 } }],
  // everything rides in the ball except the trunnions it hangs from
  assemble: (parts, { elevation }) => {
    const { trunnions, ...ball } = parts
    return join(join(Object.values(ball)).turn({ x: -elevation }), trunnions)
  },
  wear: ({ wear }) => [
    chips({ amount: 0.2 + 0.5 * wear, size: 0.003 }),
    polish({ amount: 0.3 + 0.6 * wear, reach: 0.01 }),
    scuffs({ amount: 0.2 + 0.5 * wear }),
    grime({ amount: 0.3 + 0.4 * wear, floor: 0 }),
    dust({ amount: 0.25 }),
  ],
  sheet: [
    { label: 'the sight and hand control, from the eye', view: 'eye-close', part: 'sight' },
    { label: 'without the shell, three-quarter', view: 'three-quarter', hide: ['shell', 'panes', 'ribs', 'door'] },
    { label: 'from the front, through the window', view: 'front' },
    { label: 'from the side, without the shell', view: 'side', hide: ['shell', 'panes', 'ribs', 'door'] },
    { label: 'the painted skin, laid flat', view: 'skin' },
    { label: 'wireframe', view: 'three-quarter', mode: 'wire', hide: ['shell', 'panes', 'ribs', 'door'] },
    { label: 'the far version', view: 'three-quarter', far: true },
    { label: 'game distance (the hangar menu)', game: true },
  ],
})
